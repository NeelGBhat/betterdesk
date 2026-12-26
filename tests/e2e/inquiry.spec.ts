import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const FAIL = "That didn’t send. Your answers are still here. Please try again or email us.";
const events = (page: Page) => page.evaluate(() => (window as unknown as { __bdEvents?: string[] }).__bdEvents ?? []);

/** What the server's own check would accept: one job, and the order count that goes with it. */
async function fill(page: Page) {
  await page.locator("form").getByRole("checkbox", { name: "Orders" }).check();
  await page.locator("form").getByLabel("Name", { exact: true }).fill("Test Person");
  await page.locator("form").getByLabel("Company").fill("Example Supply (synthetic)");
  await page.locator("form").getByLabel("Work email").fill("test@example.com");
  await page.locator("form").getByLabel("What do you sell?").fill("Packaging");
  await page.locator("form").getByLabel("Emailed orders per day").selectOption("15 to 39");
  await page.locator("form").getByLabel("Current system").selectOption("QuickBooks Online");
}

test.beforeEach(async ({ page }) => {
  // The site has no analytics provider attached. Tests attach a sink to watch which events fire.
  await page.addInitScript(() => {
    const w = window as unknown as { __bdEvents: string[]; __bdSink: (n: string) => void };
    w.__bdEvents = [];
    w.__bdSink = (n) => w.__bdEvents.push(n);
  });
});

test.describe("inquiry form", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
    test.skip((await page.locator("form").count()) === 0, "This build has the form off.");
  });

  test("has the agreed fields, choices and helper text, with nothing preselected", async ({ page }) => {
    await expect(page.getByText("Please don’t include customer orders or private information.")).toBeVisible();
    await expect(page.locator("form").getByRole("checkbox", { checked: true })).toHaveCount(0);
    // An order count is asked for only when it is about orders. Nobody has to make one up to ask about bills.
    await expect(page.locator("form").getByLabel("Emailed orders per day")).toHaveCount(0);
    await page.locator("form").getByRole("checkbox", { name: "Orders" }).check();
    await expect(page.locator("form").getByLabel("Emailed orders per day").locator("option")).toHaveText(["Choose one", "under 10", "10 to 14", "15 to 39", "40 or more"]);
    await expect(page.locator("form").getByLabel("Current system").locator("option")).toHaveText(["Choose one", "QuickBooks Online", "QuickBooks Desktop", "NetSuite", "Spreadsheet", "Other", "Not sure"]);
    await expect(page.locator("form").getByLabel("Emailed orders per day")).toHaveValue("");
    await expect(page.locator("form").getByLabel("Current system")).toHaveValue("");
    await expect(page.locator("input[type=file]")).toHaveCount(0);
    await expect(page.locator("#f-website")).toHaveAttribute("tabindex", "-1");
  });

  test("empty submit lists every required field, focuses the summary and sends nothing", async ({ page }) => {
    let posts = 0;
    page.on("request", (r) => { if (r.url().includes("/api/inquiry")) posts++; });
    await page.getByRole("button", { name: "Send inquiry" }).click();
    const alert = page.locator("form").getByRole("alert");
    await expect(alert).toContainText("Please fix these 5 fields");
    for (const f of ["Name", "Company", "Work email", "What do you sell?", "Current system"]) await expect(alert.getByRole("link", { name: f })).toBeVisible();
    await expect(page.locator("form").getByLabel("Phone")).not.toHaveAttribute("aria-invalid", "true");
    expect(posts).toBe(0);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
    await alert.getByRole("link", { name: "Work email" }).click();
    await expect(page.locator("form").getByLabel("Work email")).toBeFocused();
  });

  test("a failed send keeps every answer and shows the agreed message; the retry reuses the same key", async ({ page }) => {
    const keys: string[] = [];
    let fail = true;
    await page.route("**/api/inquiry", async (route) => {
      keys.push(route.request().postDataJSON().attempt);
      if (fail) return route.fulfill({ status: 502, contentType: "application/json", body: '{"ok":false,"code":"notify"}' });
      return route.continue();
    });
    await fill(page);
    await page.locator("form").getByLabel(/^Anything else\?/).fill("Synthetic test note");
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByTestId("inquiry-failed")).toContainText(FAIL);
    await expect(page.locator("form").getByLabel("Name", { exact: true })).toHaveValue("Test Person");
    await expect(page.locator("form").getByLabel(/^Anything else\?/)).toHaveValue("Synthetic test note");
    await expect(page.locator("form").getByLabel("Emailed orders per day")).toHaveValue("15 to 39");
    expect(await events(page)).toEqual([]);
    fail = false;
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByText("Thanks. We’ll reply within one business day.")).toBeVisible();
    expect(keys).toHaveLength(2);
    expect(keys[0]).toBe(keys[1]);
    expect(await events(page)).toEqual(["inquiry_sent"]);
    expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length)).toBe(0);
    expect(page.url()).not.toContain("example.com");
  });

  test("a dropped connection also keeps the answers, and edited answers get a new key", async ({ page }) => {
    const keys: string[] = [];
    await page.route("**/api/inquiry", async (route) => { keys.push(route.request().postDataJSON().attempt); await route.abort(); });
    await fill(page);
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByTestId("inquiry-failed")).toContainText(FAIL);
    await expect(page.locator("form").getByLabel("Company")).toHaveValue("Example Supply (synthetic)");
    await page.locator("form").getByLabel("Phone").fill("510 555 0100");
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByTestId("inquiry-failed")).toBeVisible();
    expect(keys).toHaveLength(2);
    expect(keys[0]).not.toBe(keys[1]);
  });

  test("a double click sends once", async ({ page }) => {
    let posts = 0;
    await page.route("**/api/inquiry", async (route) => { posts++; await new Promise((r) => setTimeout(r, 400)); await route.continue(); });
    await fill(page);
    const send = page.getByRole("button", { name: "Send inquiry" });
    await send.dblclick();
    await expect(page.getByText("Thanks. We’ll reply within one business day.")).toBeVisible();
    expect(posts).toBe(1);
  });

  test("the server refuses bad input that skips the browser checks", async ({ request, baseURL }) => {
    const answers = { services: ["orders"], name: "T", company: "C", email: "t@example.com", phone: "", sells: "S", volume: "15 to 39", system: "Other", notes: "" };
    const post = (data: unknown, headers: Record<string, string> = {}) => request.post("/api/inquiry", { data, headers: { origin: baseURL!, ...headers } });
    const attempt = "33333333-3333-4333-8333-333333333333";
    expect((await post({ attempt, website: "", answers: { ...answers, volume: "lots" } })).status()).toBe(422);
    expect((await post({ attempt, website: "", answers: { ...answers, extra: 1 } })).status()).toBe(400);
    // Jobs that aren't ours, twice the same one, or out of order never reach the store. Nor does an order count for something else, or orders without one.
    for (const [what, wrong, code] of [["unknown", { services: ["orders", "payroll"] }, 400], ["twice", { services: ["orders", "orders"] }, 400], ["out of order", { services: ["orders", "quotes"] }, 400], ["count without orders", { services: ["bills"] }, 422], ["orders without a count", { volume: "" }, 422]] as const) {
      expect((await post({ attempt, website: "", answers: { ...answers, ...wrong } })).status(), what).toBe(code);
    }
    expect((await post({ attempt, website: "", answers }, { origin: "https://elsewhere.example" })).status()).toBe(403);
    expect((await request.post("/api/inquiry", { multipart: { name: "x" }, headers: { origin: baseURL! } })).status()).toBe(415);
    expect((await request.get("/api/inquiry")).status()).toBe(405);
    const trap = await post({ attempt, website: "filled by a bot", answers });
    expect(trap.status()).toBe(200);
  });
});
