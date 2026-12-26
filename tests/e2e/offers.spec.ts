import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// What somebody can ask for. The names, prices and sentences are written out by hand, so a change to the price list cannot quietly agree with itself.
const JOBS = ["quotes", "orders", "bills", "collections"] as const;
type Job = (typeof JOBS)[number];
const NAME: Record<Job, string> = { quotes: "Quotes", orders: "Orders", bills: "Bills", collections: "Collections" };
const EVERY: Job[][] = Array.from({ length: 16 }, (_, n) => JOBS.filter((_, i) => n & (1 << i)));
const listed = (ids: Job[]) => (ids.length < 2 ? ids.map((i) => NAME[i]).join("") : `${ids.slice(0, -1).map((i) => NAME[i]).join(", ")} and ${NAME[ids.at(-1)!]}`);
const QUOTED = "We’ll quote this after we check your volume and system.";
const ASK: Record<Job, string> = { quotes: "Talk about quotes", orders: "Talk about orders", bills: "Talk about supplier bills", collections: "Talk about payment follow-up" };
const ticked = (page: Page, where: string) => page.locator(where).getByRole("checkbox", { checked: true }).evaluateAll((l) => l.map((e) => (e as HTMLInputElement).value));
/** The live site has no inquiry form yet and opens an email instead. What needs the form is skipped there, and everything else has to work in both. */
const needsForm = async (page: Page) => { await page.goto("/contact"); test.skip((await page.locator("form").count()) === 0, "This build has the form off."); };
const amounts = (text: string) => [...new Set(text.match(/\$\d{1,3}(,\d{3})*(\.\d\d)?/g) ?? [])];

test("all sixteen choices say the right price, survive a reload and Back, and reach the contact page", async ({ page }) => {
  for (const ids of EVERY) {
    const q = ids.length ? `?services=${ids.join(",")}` : "", what = ids.join("+") || "none", says = page.getByTestId("scope");
    await page.goto(`/pricing${q}#scope`);
    await expect.poll(() => ticked(page, ".scope"), what).toEqual(ids);
    const only = ids.length === 1 && ids[0] === "orders";
    await expect(says, what).toHaveAttribute("data-price", ids.length === 0 ? "none" : only ? "published" : "quote");
    const text = await says.innerText();
    if (ids.length === 0) {
      expect(text).toContain("Nothing picked yet.");
      expect(amounts(text)).toEqual(["$400", "$1,500"]);
    } else if (only) {
      expect(amounts(text)).toEqual(["$400", "$1,500", "$750"]);
      expect(text).toContain("The monthly fee starts the month after.");
      expect(text).toContain("If the trial misses the accuracy target we agreed on in writing, you get all of the setup fee back.");
    } else {
      expect(text, what).toContain(QUOTED);
      expect(text, what).toContain(listed(ids));
      // Orders keeps its own price beside a wider choice, and it is never the price of all of them.
      expect(amounts(text), what).toEqual(ids.includes("orders") ? ["$400", "$1,500"] : []);
      if (ids.includes("orders")) await expect(page.getByTestId("orders-alone")).toHaveText("Orders on its own is $400 a month for up to 1,000 orders a month, after a $1,500 setup. Your quote will have its own price for the jobs together.");
      else await expect(page.getByTestId("orders-alone")).toHaveCount(0);
    }
    const go = says.getByRole("link", { name: ids.length === 0 ? "Not sure? Tell us what’s slow" : ids.length === 1 ? ASK[ids[0]] : "Ask for a quote" });
    await go.click();
    await expect(page, what).toHaveURL(new RegExp(`/contact${q.replace("?", "\\?")}#call$`));
    await expect.poll(() => ticked(page, "main .jobs"), what).toEqual(ids);
    await page.goBack();
    await expect.poll(() => ticked(page, ".scope"), `${what}, Back`).toEqual(ids);
  }
});

test("the package starts with all four and lets any of them go, and the address follows without filling up Back", async ({ page }) => {
  await page.goto("/pricing");
  await page.goto("/complete-package");
  await expect.poll(() => ticked(page, ".scope")).toEqual([...JOBS]);
  for (const id of ["quotes", "bills", "collections"] as const) await page.locator(".scope").getByRole("checkbox", { name: new RegExp(`^${NAME[id]}`) }).uncheck();
  await expect(page.getByTestId("scope")).toHaveAttribute("data-price", "published");
  await expect(page).toHaveURL(/\/complete-package\?services=orders$/);
  await page.locator(".scope").getByRole("checkbox", { name: /We get more than 1,000 orders a month/ }).check();
  await expect(page.getByTestId("scope")).toHaveAttribute("data-price", "quote");
  expect(amounts(await page.getByTestId("scope").innerText())).toEqual([]);
  await page.getByTestId("scope").getByRole("link", { name: "Ask for a quote" }).click();
  await expect(page).toHaveURL(/\/contact\?about=volume#call$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/complete-package\?about=volume$/);
  // The answer about the volume came back too, so nobody past the limit is shown the published price.
  for (const again of [async () => {}, async () => { await page.reload(); }]) {
    await again();
    await expect(page.locator(".scope").getByRole("checkbox", { name: /We get more than 1,000 orders a month/ })).toBeChecked();
    await expect(page.getByTestId("scope")).toHaveAttribute("data-price", "quote");
  }
  await page.locator(".scope").getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByTestId("scope")).toHaveAttribute("data-price", "none");
  await page.reload();
  await expect.poll(() => ticked(page, ".scope")).toEqual([]);
  const every = page.locator(".scope").getByRole("button", { name: "Select all four" });
  await every.press("Enter");
  await expect(page).toHaveURL(/\/complete-package$/);
  // It has nothing left to do, but whoever pressed it with the keyboard is still there.
  await expect(every).toHaveAttribute("aria-disabled", "true");
  await expect(every).toBeFocused();
  // One step Back leaves the page, however many times somebody changed their mind.
  await page.goBack();
  await expect(page).toHaveURL(/\/pricing$/);
});

test("a big order count stays with Orders whatever else is picked, and can be taken back", async ({ page }) => {
  await page.goto("/pricing?services=orders");
  const scope = page.getByTestId("scope"), many = page.getByRole("checkbox", { name: /We get more than 1,000 orders a month/ });
  await many.check();
  await expect(scope).toContainText("Orders, above 1,000 a month");
  await page.locator(".scope").getByRole("checkbox", { name: /^Bills/ }).check();
  await expect(scope.locator(".scope-name")).toHaveText("Orders and Bills");
  expect(amounts(await scope.innerText())).toEqual([]);
  await expect(scope.getByRole("link", { name: "Ask for a quote" })).toHaveAttribute("href", "/contact?services=orders,bills&about=volume#call");
  await many.uncheck();
  await expect(scope.getByRole("link", { name: "Ask for a quote" })).toHaveAttribute("href", "/contact?services=orders,bills#call");
});

test("the order count never sticks to another job, and reaches the message whatever was typed", async ({ page }) => {
  await page.goto("/pricing?services=quotes");
  await page.locator("header").getByRole("link", { name: "Pricing", exact: true }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await page.locator(".scope").getByRole("checkbox", { name: /^Orders/ }).check();
  await page.getByRole("checkbox", { name: /We get more than 1,000 orders a month/ }).check();
  await page.goBack();
  await expect.poll(() => ticked(page, ".scope")).toEqual(["quotes"]);
  await expect(page.locator(".scope-name")).toHaveText("Quotes");
  await expect(page.getByTestId("scope").getByRole("link", { name: ASK.quotes })).toHaveAttribute("href", "/contact?services=quotes#call");

  await page.goto("/savings");
  await page.getByRole("textbox", { name: /^Orders a day/ }).fill("60");
  await page.getByRole("link", { name: "Talk about orders" }).first().click();
  await expect(page).toHaveURL(/\/contact\?about=volume#call$/);
  const note = page.getByLabel(/^Anything else/);
  if (await note.count()) await expect(note).toHaveValue("We get more than 1,000 orders a month.");
  else await expect(page.locator('main a[href^="mailto:"]').first()).toHaveAttribute("href", /1%2C000%20orders/);
});

test("every way to a person keeps the jobs that are picked, the one in the bar too", async ({ page }) => {
  await page.goto("/pricing?services=bills,collections");
  const bar = page.locator("header").getByRole("link", { name: "Talk to us" }), end = page.locator(".closing .btn-primary");
  for (const link of [bar, end]) await expect(link).toHaveAttribute("href", "/contact?services=bills,collections#call");
  await expect(page.getByRole("link", { name: "Estimate the other jobs, or print this" })).toHaveAttribute("href", "/savings?services=bills,collections#estimate");
  await page.locator(".scope").getByRole("checkbox", { name: /^Collections/ }).uncheck();
  for (const link of [bar, end]) await expect(link).toHaveAttribute("href", "/contact?services=bills#call");
  await bar.click();
  await expect.poll(() => ticked(page, "main .jobs")).toEqual(["bills"]);

  // The package page offers all four until somebody takes one out.
  await page.goto("/complete-package");
  await expect(end).toHaveAttribute("href", "/contact?services=quotes,orders,bills,collections#call");
  await page.locator(".scope").getByRole("checkbox", { name: /^Quotes/ }).uncheck();
  await expect(end).toHaveAttribute("href", "/contact?services=orders,bills,collections#call");
  // Without a choice there is nothing to carry.
  await page.goto("/about");
  await expect(bar).toHaveAttribute("href", "/contact#call");
});

test("Talk to us in the bar leaves the contact page as it is", async ({ page }) => {
  await needsForm(page);
  await page.goto("/contact?services=orders,bills#call");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.locator("header").getByRole("link", { name: "Talk to us" }).click();
  await expect(page).toHaveURL(/\?services=orders,bills#call$/);
  await expect.poll(() => ticked(page, "main .jobs")).toEqual(["orders", "bills"]);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Test Person");
});

test("an address can only pick from our own list", async ({ page }) => {
  for (const [q, want] of [["services=orders,quotes,orders", ["quotes", "orders"]], ["services=quotes&services=bills", ["quotes", "bills"]], ["services=ORDERS", []], ["services=payroll", []], ["services=%3Cimg%20src%3Dx%3E", []], ["services=", []], [`services=${"quotes,".repeat(400)}bills`, ["quotes"]]] as const) {
    await page.goto(`/pricing?${q}`);
    await page.waitForTimeout(80);
    await expect.poll(() => ticked(page, ".scope"), q.slice(0, 40)).toEqual([...want]);
  }
});

test("the home page chooser carries every choice to the price", async ({ page }) => {
  for (const ids of EVERY) {
    await page.goto(`/${ids.length ? `?services=${ids.join(",")}` : ""}`);
    const link = page.locator(".chooser .btn-primary");
    await expect(link).toHaveText(ids.length === 0 ? "Choose services" : ids.length === 4 ? "Include all four" : ids.join() === "orders" ? "See the price for Orders" : `See how we’d price ${listed(ids)}`);
    await expect(link).toHaveAttribute("href", ids.length === 4 ? "/complete-package" : ids.length ? `/pricing?services=${ids.join(",")}#scope` : "/pricing#scope");
  }
});

test("each selection arrives in the inquiry exactly as it was picked", async ({ page }) => {
  await needsForm(page);
  // The request is answered here, so nothing is stored and nobody is written to.
  const got: { services: string[]; volume: string }[] = [];
  await page.route("**/api/inquiry", async (r) => { got.push(r.request().postDataJSON().answers); await r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }); });
  for (const ids of EVERY) {
    await page.goto(`/contact${ids.length ? `?services=${ids.join(",")}` : ""}`);
    const form = page.locator("form");
    await expect.poll(() => ticked(page, "main .jobs")).toEqual(ids);
    for (const [label, value] of [["Name", "Test Person"], ["Company", "Example Supply (synthetic)"], ["Work email", "test@example.com"], ["What do you sell?", "Packaging"]]) await form.getByLabel(label, { exact: true }).fill(value);
    await form.getByLabel("Current system").selectOption("Spreadsheet");
    await expect(form.getByLabel("Emailed orders per day")).toHaveCount(ids.includes("orders") ? 1 : 0);
    if (ids.includes("orders")) await form.getByLabel("Emailed orders per day").selectOption("15 to 39");
    await form.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByText("Thanks. We’ll reply within one business day.")).toBeVisible();
    expect(got.at(-1)!.services).toEqual(ids);
    expect(got.at(-1)!.volume).toBe(ids.includes("orders") ? "15 to 39" : "");
  }
  expect(got).toHaveLength(16);
});

test("without a form the email starts with the right subject, and carries nothing anybody typed", async ({ page }) => {
  await page.goto("/contact?services=bills,collections");
  const mail = page.locator('main a[href^="mailto:"]').first();
  test.skip((await page.locator("form").count()) > 0, "This build has the form on.");
  await expect(mail).toHaveAttribute("href", /subject=Bills%20and%20Collections/);
  for (const ids of EVERY) {
    await page.goto(`/contact${ids.length ? `?services=${ids.join(",")}` : ""}`);
    await expect.poll(async () => decodeURIComponent((await mail.getAttribute("href"))!.match(/subject=([^&]*)/)![1]), ids.join()).toBe(ids.length === 0 ? "The part we do by hand" : ids.length === 4 ? "All four jobs" : ids.length > 1 ? listed(ids) : { quotes: "Price requests", orders: "Emailed orders", bills: "Supplier bills", collections: "Payment follow-up" }[ids[0]]);
  }
  await page.goto("/contact?services=orders,bills&about=volume");
  await expect(mail).toHaveAttribute("href", /body=Hi%2C%0D%0A%0D%0AWe%20get%20more%20than%201%2C000%20orders%20a%20month\./);
});

test.describe("savings", () => {
  const box = (page: Page, job: string, label: string) => page.getByRole("group", { name: job, exact: true }).getByLabel(label);

  test("nothing is guessed: empty boxes give no result, and a result needs a whole line", async ({ page }) => {
    await page.goto("/savings?services=quotes,bills");
    const out = page.getByTestId("each-result");
    await expect(page.getByRole("button", { name: "Any of the four" })).toHaveAttribute("aria-pressed", "true");
    for (const i of await page.locator(".each-job input").all()) await expect(i).toHaveValue("");
    await expect(out).toContainText("No result yet");
    await expect(page.locator(".each-says")).toHaveText("Fill in one job to see a result.");
    await box(page, "Quotes", "Price requests a month").fill("60");
    await box(page, "Quotes", "Minutes each, now").fill("10");
    await box(page, "Quotes", "Minutes each, with checking").fill("5");
    await expect(out).toContainText("No result yet");
    await box(page, "Quotes", "Hourly cost, with payroll taxes").fill("28");
    await expect(out).toContainText("5 hours");
    await expect(out).toContainText("$140.00");
    // One job is still missing, so the page says which one and doesn't work out what is left after a fee.
    await expect(page.locator(".each-out h3")).toHaveText("So far, without Bills");
    await page.getByLabel(/^Try a monthly fee/).fill("100");
    await expect(page.getByTestId("each-net")).toHaveText("Fill in every job you picked to see what’s left after it.");
    await page.locator(".each").getByRole("checkbox", { name: "Bills" }).uncheck();
    await expect(page.getByTestId("each-net")).toHaveText("$40.00 a month left after that fee, before setup.");
    await expect(page.locator("main")).toContainText("A number of your own. It isn’t a quote, and it isn’t sent to us.");
  });

  test("made-up numbers fill only the jobs that are picked, add up, and clear again", async ({ page }) => {
    await page.goto("/savings?services=quotes,orders,bills,collections");
    await page.getByRole("button", { name: "Fill in made-up numbers" }).click();
    // 60×5 + 315×6 + 80×4 + 25×3 = 2,585 minutes. 140 + 850.50 + 149.33 + 35 = 1,174.83 dollars.
    await expect(page.getByTestId("each-result")).toContainText("43 hours 5 minutes");
    await expect(page.getByTestId("each-result")).toContainText("$1,174.83");
    await expect(page.getByTestId("each-jobs").locator("dd")).toHaveText(["$140.00", "$850.50", "$149.33", "$35.00"]);
    await expect(page.getByTestId("each-says")).toContainText("At $1,174.83 a month you’d break even.");
    // No fee is assumed, and ours is not offered as the price of four jobs.
    expect(await page.locator(".each-out").innerText()).not.toContain("$400");
    await page.getByRole("button", { name: "Clear my numbers" }).click();
    await expect(box(page, "Quotes", "Price requests a month")).toHaveValue("");
    await expect(box(page, "Orders", "Orders a month")).toHaveValue("315");
  });

  test("the longer estimate stays open while somebody changes the jobs, and knows what a price covers", async ({ page }) => {
    await page.goto("/savings?services=quotes,orders");
    const picker = page.locator(".each-in");
    await picker.getByRole("checkbox", { name: "Quotes" }).uncheck();
    await expect(picker.getByRole("checkbox", { name: "Quotes" })).toBeVisible();
    await expect(picker.getByRole("checkbox", { name: "Quotes" })).toBeFocused();
    await expect(page.locator(".each-out")).toContainText("Orders on its own is $400 a month");
    await box(page, "Orders", "Orders a month").fill("5000");
    await expect(page.locator(".each-out")).not.toContainText("$400");
    await expect(page.locator("main").getByRole("link", { name: "Talk about orders" }).last()).toHaveAttribute("href", "/contact?about=volume#call");
  });

  test("the Orders numbers follow the short estimate until somebody changes them", async ({ page }) => {
    await page.goto("/savings");
    await expect(page.getByRole("button", { name: "Orders only" })).toHaveAttribute("aria-pressed", "true");
    await page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ }).fill("20");
    await page.getByRole("button", { name: "Any of the four" }).click();
    await expect(box(page, "Orders", "Orders a month")).toHaveValue("420");
    await box(page, "Orders", "Orders a month").fill("300");
    await page.getByRole("button", { name: "Orders only" }).click();
    await page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ }).fill("30");
    await page.getByRole("button", { name: "Any of the four" }).click();
    await expect(box(page, "Orders", "Orders a month")).toHaveValue("300");
  });

  test("odd input gets a plain sentence, a loss is said out loud, and nothing overflows", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/savings?services=bills");
    const n = box(page, "Bills", "Supplier bills a month"), row = page.getByRole("group", { name: "Bills", exact: true });
    for (const [typed, says] of [["1,200", "Leave out the comma."], ["-4", "Use zero or more."], ["forty", "Use numbers only."], ["2.5", "Use a whole number."], ["100001", "Use 100,000 or less."]]) {
      await n.fill(typed);
      await expect(row.locator(".err")).toHaveText(says);
      await expect(n).toHaveValue(typed);
    }
    await n.fill("100000");
    await box(page, "Bills", "Minutes each, now").fill("1440");
    await box(page, "Bills", "Minutes each, with checking").fill("0");
    await box(page, "Bills", "Hourly cost, with payroll taxes").fill("10000");
    await expect(page.getByTestId("each-result")).toContainText("2,400,000 hours");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await n.fill("40");
    await box(page, "Bills", "Minutes each, now").fill("5");
    await box(page, "Bills", "Minutes each, with checking").fill("8");
    await expect(page.getByTestId("each-says")).toHaveText("On these numbers it wouldn’t save any time, so don’t pay for it.");
    await expect(page.getByTestId("each-result")).toContainText("−2 hours");
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });

  test("on paper there is only the estimate, with the numbers behind it", async ({ page }) => {
    await page.goto("/savings?services=quotes,bills");
    await page.getByRole("button", { name: "Fill in made-up numbers" }).click();
    await page.emulateMedia({ media: "print" });
    const paper = page.locator(".printed");
    await expect(paper).toBeVisible();
    await expect(paper).toContainText("BetterDesk estimate: Quotes and Bills");
    await expect(paper).toContainText("This is an estimate using your numbers, not a promise.");
    await expect(paper).toContainText(QUOTED);
    await expect(paper.locator("tbody tr")).toHaveCount(2);
    for (const gone of [".site-header", ".site-footer", ".page-hero", ".each"]) await expect(page.locator(gone).first()).toBeHidden();
  });

  test("what somebody types there is never sent or kept", async ({ page }) => {
    await page.goto("/savings", { waitUntil: "networkidle" });
    const sent: string[] = [];
    // A picture further down may still arrive as the page grows. Anything else would be a message.
    page.on("request", (r) => { if (r.method() !== "GET" || !/^\/photos\/[\w.-]+$/.test(new URL(r.url()).pathname + new URL(r.url()).search)) sent.push(r.url()); });
    await page.getByRole("button", { name: "Any of the four" }).click();
    await page.getByRole("button", { name: "Fill in made-up numbers" }).click();
    await page.getByLabel(/^Try a monthly fee/).fill("250");
    await page.waitForTimeout(300);
    expect(sent).toEqual([]);
    expect(page.url()).toMatch(/\/savings$/);
    expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length + document.cookie.length)).toBe(0);
  });
});

test("310 boxes: nothing is rounded, and each answer from the customer gives its own count", async ({ page }) => {
  await page.goto("/industries/packaging");
  const p = page.getByTestId("pack-check"), out = page.getByTestId("pack-check-result");
  await expect(p.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(out).toContainText("Not decided");
  await expect(p).toContainText("12 bundles leaves them 10 short. 13 bundles sends 15 they didn’t ask for.");
  await p.getByRole("radio", { name: "“300 is fine”" }).check();
  await expect(out).toContainText("12 × 25 = 300.");
  await p.getByRole("radio", { name: "“Send 325, then”" }).check();
  await expect(out).toContainText("13 × 25 = 325.");
  await p.getByRole("radio", { name: "They haven’t answered" }).check();
  await expect(out).toContainText("so we can send 300 or 325. Which would you like?");
  await p.getByRole("button", { name: "Start again" }).click();
  await expect(out).toContainText("Waiting for an answer.");
  await expect(p.getByRole("radio").first()).toBeFocused();
});

test("500 ft of cable: two short reels are offered only when the customer says two pieces will do", async ({ page }) => {
  await page.goto("/industries/electrical-supplies");
  const p = page.getByTestId("reel-check"), last = page.getByTestId("reel-check-result").locator(".paper-row").last();
  await expect(last).toHaveText(/Could be quoted\s*Not yet/);
  await p.getByRole("radio", { name: "Yes, one run" }).check();
  await expect(last).toHaveText(/Could be quoted\s*1 × 500 ft$/);
  await p.getByRole("radio", { name: "No, two pieces will do" }).check();
  await expect(last).toHaveText(/Could be quoted\s*2 × 250 ft\s*or 1 × 500 ft/);
  await p.getByRole("radio", { name: "They didn’t say" }).check();
  await expect(last).toHaveText(/Not yet/);
  await expect(page.getByTestId("reel-check-result")).toContainText("can it be two reels of 250?");
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});

test("the four examples on the product pages work there too, and lead on without leaving anybody behind", async ({ page }) => {
  for (const [id, does] of [
    ["quotes", async () => { await page.getByText("I’ll take this").click(); await expect(page.locator("#quotes")).toContainText("$378.00"); }],
    ["bills", async () => { await page.getByRole("button", { name: "Show the second slip" }).click(); await expect(page.getByTestId("bill-state")).toContainText("10 + 2 = 12."); }],
    ["collections", async () => { await page.getByRole("button", { name: "Check the payment" }).click(); await expect(page.getByTestId("payment-state")).toContainText("$78.00 is still open."); }],
  ] as const) {
    await page.goto(`/products/${id}`);
    await does();
    await page.locator(".closing").getByRole("link", { name: ASK[id] }).click();
    await expect(page).toHaveURL(new RegExp(`/contact\\?services=${id}#call$`));
  }
});
