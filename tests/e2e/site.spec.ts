import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/how-it-works", "/demo", "/pricing", "/industries/wholesale-nurseries", "/security", "/about", "/contact", "/privacy", "/terms"];
const WIDTHS = [360, 768, 1280, 1600];
const events = (page: Page) => page.evaluate(() => (window as unknown as { __bdEvents?: string[] }).__bdEvents ?? []);
const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
};
const emailText = (page: Page) =>
  page.getByTestId("demo-email").first().evaluate((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.querySelectorAll(".sr-only").forEach((n) => n.remove());
    return c.textContent;
  });
const total = (page: Page) => page.getByTestId("order-total").first();
const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("requestfailed", (r) => problems.push(`failed ${r.url()}`));
  return problems;
};

test.beforeEach(async ({ page }) => {
  // The site has no analytics provider attached. Tests attach a sink to watch which events fire.
  await page.addInitScript(() => {
    const w = window as unknown as { __bdEvents: string[]; __bdSink: (n: string) => void };
    w.__bdEvents = [];
    w.__bdSink = (n) => w.__bdEvents.push(n);
  });
});

test.describe("every page", () => {
  for (const route of ROUTES) {
    test(`${route} loads cleanly, passes axe and never scrolls sideways`, async ({ page }) => {
      const problems = watch(page);
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await axe(page);
      for (const w of WIDTHS) {
        await page.setViewportSize({ width: w, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${route} at ${w}`).toBeLessThanOrEqual(0);
      }
      expect(problems).toEqual([]);
    });
  }

  test("titles and descriptions are unique", async ({ page }) => {
    const titles = new Set<string>(), descs = new Set<string>();
    for (const r of ROUTES) {
      await page.goto(r);
      titles.add(await page.title());
      descs.add((await page.locator('meta[name="description"]').getAttribute("content")) ?? "");
    }
    expect(titles.size).toBe(ROUTES.length);
    expect(descs.size).toBe(ROUTES.length);
  });

  test("every internal link resolves", async ({ page, request }) => {
    const seen = new Set<string>();
    for (const r of ROUTES) {
      await page.goto(r);
      for (const h of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) seen.add(h.split("#")[0] || "/");
    }
    for (const h of seen) expect((await request.get(h)).status(), h).toBe(200);
    for (const r of ROUTES) expect(seen.has(r), `${r} is linked`).toBe(true);
  });

  test("an unknown address is a real 404 with the agreed sentence", async ({ page }) => {
    const res = await page.goto("/no-such-page-here");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("This page isn't here. Go to the home page or book a call.")).toBeVisible();
    await page.getByRole("link", { name: "home page" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("security headers, old addresses and crawler rules", async ({ request }) => {
    const r = await request.get("/");
    const h = r.headers();
    expect(h["content-security-policy"]).toContain("default-src 'self'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toContain("camera=()");
    expect(h["x-powered-by"]).toBeUndefined();
    for (const [from, to] of [["/product/scout", "/how-it-works"], ["/solutions/commercial-cleaning", "/industries/wholesale-nurseries"], ["/app/inbox", "/demo"]]) {
      const red = await request.get(from, { maxRedirects: 0 });
      expect(red.status()).toBe(307);
      expect(red.headers()["location"]).toBe(to);
    }
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  });

  test("nothing from the old cleaning-contractor site remains", async ({ page }) => {
    for (const r of ROUTES) {
      await page.goto(r);
      const text = (await page.content()).toLowerCase();
      for (const word of ["commercial cleaning", "scout", "presence", "walkthrough", "clearline", "janitorial", "missed call"]) expect(text, `${r}: ${word}`).not.toContain(word);
    }
  });
});

test.describe("agreed copy and prices", () => {
  test("home", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Stop retyping emailed orders.");
    for (const t of [
      "A new service for small wholesalers. Explore a sample order.",
      "BetterDesk reads each order, matches it to your item codes and gets it ready for your system. Your team approves every one.",
      "Set up for you. Your customers keep ordering the way they do now.",
      "Orders arrive as PDFs, spreadsheets and quick emails.",
      "Someone types every line into your system.",
      '"The big ones, same as last time" takes a phone call to work out.',
      "BetterDesk does not guess when something is unclear. It asks. Nothing is entered until someone on your team approves it.",
      "We learn your items, your customers' wording and your most common order formats. When something changes, we update it.",
      "$1,500 setup, then $400 a month. The first two clients pay $750 for setup.",
      "How many orders did your team type today?",
      "Demo with made-up orders.",
    ]) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
    for (const [a, b] of [["An order arrives.", "Your customer emails you as usual."], ["BetterDesk prepares it.", "Items, sizes and quantities are matched to your list."], ["Your team checks it.", "Anything unclear is highlighted."], ["It goes into your system.", "No retyping."]]) {
      await expect(page.locator("ol li", { hasText: a })).toContainText(b);
    }
    await expect(page.getByRole("link", { name: "Book a 15-minute call" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Try the demo" }).first()).toBeVisible();
  });

  test("pricing page shows the full offer, terms and questions", async ({ page }) => {
    await page.goto("/pricing");
    const rows = page.locator("table tbody tr");
    await expect(rows).toHaveText([/Setup for the first two clients\s*\$750/, /Setup after that\s*\$1,500/, /Monthly service\s*\$400/]);
    for (const t of [
      "Half of setup is paid upfront and half at go-live.", "The monthly fee starts the month after go-live.", "Month to month, with 30 days' notice.",
      "Before work starts, both sides agree in writing on an accuracy target. If the trial misses it, the setup fee is refunded in full.",
      "Included volume is up to 1,000 orders a month. Above that, agree a new price.", "Custom reports or extra systems are quoted separately.",
      "Setup for their five most common order formats.", "An item list that connects customer wording to item codes.", "An approval screen where staff check every order.",
      "Entry into their system by an agreed method.", "Staff training.", "Monitoring, fixes, new formats and item updates each month.", "A monthly report of time saved and corrections made.",
      "Is there a long contract?", "No. It is month to month with 30 days' notice.", "What if we get few orders?", "Below about 10 a day, it probably isn't worth it, and we'll tell you.",
      "When do we pay?", "Half of setup to start, half when it goes live. Monthly fees begin the month after.", "What if it isn't accurate enough?",
      "We agree on a target in writing first. If the trial misses it, you get the setup fee back.", "What costs extra?", "Custom reports, extra systems and more than 1,000 orders a month.",
    ]) await expect(page.getByText(t, { exact: true })).toBeVisible();
  });

  test("no page shows a price that is not on the price list", async ({ page }) => {
    const allowed = new Set(["$750", "$1,500", "$400", "$95.00", "$240.00"]);
    for (const r of ["/how-it-works", "/industries/wholesale-nurseries", "/security", "/about", "/contact", "/privacy", "/terms"]) {
      await page.goto(r);
      const text = await page.locator("main").evaluate((m) => {
        m.querySelectorAll("section[aria-labelledby]").forEach((s) => { if (s.textContent?.includes("Demo with made-up orders.")) s.remove(); });
        return m.textContent ?? "";
      });
      for (const p of text.match(/\$[\d,]+(\.\d\d)?/g) ?? []) expect(allowed.has(p), `${r}: ${p}`).toBe(true);
    }
  });

  test("other pages carry their agreed lines", async ({ page }) => {
    await page.goto("/industries/wholesale-nurseries");
    await expect(page.locator("h1")).toHaveText("Plant orders in. No retyping.");
    await expect(page.getByText("made-up nursery data")).toBeVisible();
    await page.goto("/security");
    await expect(page.getByText("This website's demo uses made-up data and does not accept real orders.")).toBeVisible();
    await expect(page.getByText("Inquiry details are used only to reply.")).toBeVisible();
    const sec = (await page.locator("main").innerText()).toLowerCase();
    for (const w of ["soc 2", "iso", "hipaa", "bank-level", "100% secure"]) expect(sec).not.toContain(w);
    for (const r of ["/privacy", "/terms"]) {
      await page.goto(r);
      await expect(page.getByText("needs legal review before launch")).toBeVisible();
    }
    await page.goto("/how-it-works");
    for (const t of ["Emails, PDFs and spreadsheets.", "Unknown items, unclear sizes, unusual quantities, possible duplicates.", "Check, correct, approve.", "20 past orders, your item list and a short training session.", "Approve orders by itself, take phone orders or replace your accounting system."]) await expect(page.getByText(t, { exact: true })).toBeVisible();
  });
});

for (const where of ["/", "/demo"]) {
  test.describe(`order demo on ${where}`, () => {
    test.beforeEach(async ({ page }) => { await page.goto(where); });

    test("nursery: both sizes, changing the choice, approval and start again", async ({ page }) => {
      const approve = page.getByRole("button", { name: "Approve" });
      expect(await emailText(page)).toBe("Hi, can we get 12 lavender 1 gal, 6 boxwood 5 gal, 20 blue fescue 1 gal, and one of the big Japanese maples? Need it Thursday. Thanks, Dana, Example Landscaping");
      await expect(page.getByText("Flag: two sizes could match")).toBeVisible();
      await expect(total(page)).toHaveText("$301.00");
      await expect(page.getByText("Total so far")).toBeVisible();
      await expect(approve).toBeDisabled();
      await expect(page.getByText("Choose a maple size.")).toBeVisible();
      expect(await events(page)).toEqual([]);
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);

      await page.getByRole("radio", { name: /MAP-24/ }).check();
      await expect(total(page)).toHaveText("$541.00");
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await expect(total(page)).toHaveText("$396.00");
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      await axe(page);

      await approve.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByTestId("approved")).toHaveText("Approved. In a real setup, this would now go into your system.");
      await expect(page.getByRole("radio", { name: /MAP-24/ })).toBeDisabled();
      await expect(approve).toHaveCount(0);
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      expect(await events(page)).toEqual(["demo_started", "demo_completed"]);
      await axe(page);

      await page.getByRole("button", { name: "Start again" }).click();
      await expect(total(page)).toHaveText("$301.00");
      await expect(page.getByTestId("approved")).toHaveCount(0);
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Nursery" })).toBeFocused();
    });

    test("packaging: 12 bundles must be confirmed and the total stays $378.00", async ({ page }) => {
      await page.getByRole("button", { name: "Packaging" }).click();
      expect(await emailText(page)).toBe("PO 1042. Please send 300 of the 12x12x12 boxes and 2 cases clear tape. Example Shipping Co.");
      await expect(page.getByText("Flag: confirm 12 bundles")).toBeVisible();
      await expect(page.getByText("300 ÷ 25 = 12 bundles")).toBeVisible();
      await expect(total(page)).toHaveText("$378.00");
      const approve = page.getByRole("button", { name: "Approve" });
      await expect(approve).toBeDisabled();
      const box = page.getByRole("checkbox", { name: "Yes, 12 bundles is right" });
      await box.check();
      await expect(approve).toBeEnabled();
      await box.uncheck();
      await expect(approve).toBeDisabled();
      await box.check();
      await expect(total(page)).toHaveText("$378.00");
      await approve.click();
      await expect(page.getByTestId("approved")).toBeVisible();
      await page.getByRole("button", { name: "Start again" }).click();
      await expect(page.getByRole("button", { name: "Packaging" })).toHaveAttribute("aria-pressed", "true");
      await expect(box).not.toBeChecked();
    });

    test("cleaning: quantity rules, removal and both totals", async ({ page }) => {
      await page.getByRole("button", { name: "Cleaning supplies" }).click();
      expect(await emailText(page)).toBe("Same PO as yesterday I think, 7731. 10 boxes large nitrile gloves and the purple stuff again. Example Property Services");
      await expect(page.getByText("PO 7731 was already used yesterday. Is this a duplicate?")).toBeVisible();
      await expect(page.getByText("Flag: no confident match")).toBeVisible();
      const approve = page.getByRole("button", { name: "Approve" });
      await expect(total(page)).toHaveText("$92.50");

      await page.getByRole("radio", { name: /CLN-DEG-1/ }).check();
      const qty = page.getByLabel("How many?");
      await expect(qty).toHaveValue("");
      for (const bad of ["0", "-1", "1.5", "abc"]) {
        await qty.fill(bad);
        await expect(qty).toHaveAttribute("aria-invalid", "true");
        await expect(total(page)).toHaveText("$92.50");
      }
      await qty.fill("2");
      await expect(total(page)).toHaveText("$120.50");
      await expect(approve).toBeDisabled();
      await page.getByRole("radio", { name: "New order" }).check();
      await expect(approve).toBeEnabled();
      await axe(page);

      await page.getByRole("radio", { name: "Remove the line and ask the customer" }).check();
      await expect(total(page)).toHaveText("$92.50");
      await expect(page.getByText("Removed from this order. Marked to ask the customer.")).toBeVisible();
      await page.getByRole("radio", { name: /CLN-DEG-1/ }).check();
      await expect(page.getByLabel("How many?")).toHaveValue("");
      await expect(approve).toBeDisabled();
      await page.getByRole("radio", { name: "Remove the line and ask the customer" }).check();
      await approve.click();
      await expect(page.getByTestId("approved")).toBeVisible();
      await expect(total(page)).toHaveText("$92.50");
    });

    test("cleaning: stopping a duplicate is final and records no completion", async ({ page }) => {
      await page.getByRole("button", { name: "Cleaning supplies" }).click();
      await page.getByRole("radio", { name: "Remove the line and ask the customer" }).check();
      await page.getByRole("radio", { name: "Stop, it's a duplicate." }).check();
      await expect(page.getByTestId("stopped")).toContainText("Stopped as a duplicate. Nothing was approved.");
      await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
      await expect(page.getByRole("radio", { name: "New order" })).toBeDisabled();
      await expect(page.getByTestId("approved")).toHaveCount(0);
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      expect(await events(page)).toEqual(["demo_started"]);
      await axe(page);
      await page.getByRole("button", { name: "Start again" }).click();
      await expect(page.getByRole("radio", { name: "New order" })).toBeEnabled();
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    });

    test("the demo sends nothing over the network", async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => { if (r.method() !== "GET" || r.url().includes("/api/")) sent.push(`${r.method()} ${r.url()}`); });
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await page.getByRole("button", { name: "Approve" }).click();
      await page.getByRole("button", { name: "Cleaning supplies" }).click();
      await page.getByRole("radio", { name: /CLN-DEG-1/ }).check();
      await page.getByLabel("How many?").fill("7");
      await page.waitForTimeout(300);
      expect(sent).toEqual([]);
      expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length + document.cookie.length)).toBe(0);
    });
  });
}

for (const where of ["/", "/pricing"]) {
  test.describe(`calculator on ${where}`, () => {
    test.beforeEach(async ({ page }) => { await page.goto(where); });
    const after = (page: Page) => page.getByTestId("calc-after");

    test("defaults, zero, 100 percent, bad input, over-volume note and reset", async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => { if (r.method() !== "GET") sent.push(r.url()); });
      const result = page.getByTestId("calc-result");
      await expect(result).toContainText("52.5 hours");
      await expect(result).toContainText("$1,417.50");
      await expect(result).toContainText("$850.50");
      await expect(result).toContainText("−$400.00");
      await expect(after(page)).toHaveText("$450.50");
      await expect(page.getByText("This is an estimate using your numbers, not a promise.")).toBeVisible();
      expect(await events(page)).toEqual([]);

      const orders = page.getByLabel(/Orders a day/);
      const share = page.getByLabel(/Share of typing time saved/);
      await orders.fill("0");
      await expect(after(page)).toHaveText("−$400.00");
      await expect(page.getByText("At this volume, BetterDesk probably isn't worth it yet.")).toBeVisible();
      await expect(orders).toBeFocused();
      expect(await events(page)).toEqual(["calculator_used"]);
      await axe(page);

      await orders.fill("15");
      await share.fill("100");
      await expect(after(page)).toHaveText("$1,017.50");
      await share.fill("0");
      await expect(after(page)).toHaveText("−$400.00");

      for (const bad of ["", "   ", "-5", "abc", "1e3", "150"]) {
        await share.fill(bad);
        await expect(share).toHaveAttribute("aria-invalid", "true");
        await expect(page.getByTestId("calc-invalid")).toBeVisible();
        await expect(page.getByTestId("calc-result")).toHaveCount(0);
      }
      await axe(page);
      await share.fill("60");
      await expect(after(page)).toHaveText("$450.50");

      await orders.fill("60");
      await expect(page.getByTestId("calc-over")).toContainText("not a quote");
      await page.getByRole("button", { name: "Reset to starting numbers" }).click();
      await expect(after(page)).toHaveText("$450.50");
      await expect(page.getByTestId("calc-over")).toHaveCount(0);
      expect(await events(page)).toEqual(["calculator_used"]);
      expect(sent).toEqual([]);
    });
  });
}

test.describe("visitor journeys", () => {
  test("home → demo → pricing → book", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Demo" }).click();
    await expect(page).toHaveURL(/\/demo$/);
    await page.getByRole("link", { name: "see pricing" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
    await page.locator("main").getByRole("link", { name: "Book a 15-minute call" }).first().click();
    await expect(page).toHaveURL(/\/contact#call$/);
    await expect(page.getByText("Online booking is not set up yet.")).toBeVisible();
    expect(await events(page)).not.toContain("book_call_clicked");
  });
  test("industry page → how it works → calculator → inquiry", async ({ page }) => {
    await page.goto("/industries/wholesale-nurseries");
    await page.getByRole("link", { name: "How it works, step by step" }).click();
    await expect(page).toHaveURL(/\/how-it-works$/);
    await page.getByRole("link", { name: "Estimate what it could save" }).click();
    await expect(page).toHaveURL(/\/pricing#calculator$/);
    await expect(page.getByRole("heading", { name: "What could it save?" })).toBeInViewport();
    await page.locator("main").getByRole("link", { name: "Send an inquiry" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/pricing/);
  });
  test("security → how it works → contact", async ({ page }) => {
    await page.goto("/security");
    await page.locator("main").getByRole("link", { name: "how it works" }).click();
    await expect(page).toHaveURL(/\/how-it-works$/);
    await page.getByRole("contentinfo").getByRole("link", { name: "Contact" }).click();
    await expect(page.getByRole("button", { name: "Send inquiry" })).toBeVisible();
  });
  test("keyboard: skip link first, then the wordmark", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
});
