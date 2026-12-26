import { gzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { FAQ, ORDERS_TERMS, PRICING } from "../../lib/pricing";
import { PUBLIC_ROUTES as ROUTES } from "../../lib/routes";

const NURSERY = "/industries/wholesale-nurseries", PACKAGING = "/industries/packaging", CLEANING = "/industries/cleaning-supplies";
const WIDTHS = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1600, 1728, 1920];
/** The space in the number holds the two together on one line. */
const CHANGE = /^Change PO\s7731$/;
const events = (page: Page) => page.evaluate(() => (window as unknown as { __bdEvents?: string[] }).__bdEvents ?? []);
const axe = async (page: Page) => {
  // The fixed bar hides whatever has scrolled under it, as every fixed bar does. The page is judged from its top, where the bar covers nothing.
  await page.evaluate(() => new Promise((go) => { scrollTo({ top: 0, behavior: "instant" }); requestAnimationFrame(() => requestAnimationFrame(go)); }));
  // Colours are judged at rest, not halfway through a fade.
  // Pictures lit by the scroll position never "finish", so only timed movement is waited for.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline).map((a) => a.finished.catch(() => undefined))));
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160) + " | " + (n.any[0]?.message ?? "")).join(" ;; ")}`)).toEqual([]);
};
// A space that keeps a size on one line is still a space.
const emailText = (page: Page) =>
  page.getByTestId("demo-email").first().evaluate((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.querySelectorAll(".sr-only").forEach((n) => n.remove());
    return c.textContent.replaceAll("\u00a0", " ");
  });
const total = (page: Page) => page.getByTestId("order-total").first();
const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(String(e)));
  // When a test changes the window size, the browser drops a picture it no longer needs. That is not a failure.
  page.on("requestfailed", (r) => { if (r.failure()?.errorText !== "net::ERR_ABORTED") problems.push(`failed ${r.url()} ${r.failure()?.errorText}`); });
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
    await expect(page.locator("h1")).toHaveText("We can’t find that page.");
    await expect(page.locator("main").getByRole("link")).toHaveText(["Go to the home page", "See the four jobs", "Talk to us"]);
    await page.getByRole("link", { name: "Go to the home page" }).click();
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
    await expect(page.locator("h1")).toHaveText("Spend less time entering orders and checking supplier bills.");
    for (const t of [
      "BetterDesk is a service for wholesale distributors. It prepares quotes, fills in emailed orders, checks supplier bills and drafts payment reminders, and your team approves the work.",
      "Demo with made-up orders.", "Start with one. Add another if the first one helps.", "Made-up customers and amounts.", "Here are made-up examples from four trades.",
      "“Can you price 300 boxes for Friday?”", "“The bill says twelve. Did we get twelve?”", "“We paid $300 on Tuesday.”",
      "That covers up to 1,000 orders a month. Setup is $1,500, once, half when you sign and half at go-live. BetterDesk is new, so the first two clients pay $750.",
      "You don’t pay anything or send any paperwork before you sign.", "You don’t need to send anything first.",
    ]) await expect(page.getByText(t, { exact: !t.startsWith("You don’t need") }).first()).toBeVisible();
    // The page in the order somebody decides: what it is, the example, the jobs, how they join, the day, the money, the trade, the setup, the checks, the price, the questions, the call.
    await expect(page.locator("main h2:not(.bench-say)")).toHaveText([
      "Check this order yourself.", "BetterDesk can help with four jobs.", "How the four jobs fit together.", "What changes on a normal day.", "How much time could it save you?",
      "What BetterDesk asks depends on what you sell.", "How setup works.", "How mistakes get caught.", /^Order entry costs\s*\$400\s*a month$/, "Questions you might have.", "Tell us about one order that gave you trouble.",
    ]);
    await expect(page.locator(".bench-say")).toHaveText(["A customer emails an order.", "BetterDesk looks up the item.", "It asks when something needs checking.", "Someone on your team approves it."]);
    await expect(page.locator(".lit")).toHaveText("Somebody in your office opens each of these emails, looks up the codes, works out the pack sizes and types it all in, and then there are quotes, supplier bills and late payments to get to.");
    const main = page.locator("main");
    await expect(main).toContainText("If the trial misses it, you get back everything you paid for setup.");
    await expect(main).toContainText("Quotes, supplier bills and payment reminders are priced for your business after we’ve looked at your volume and your system.");
    // An estimate is called one where it stands, and says what it leaves out.
    await expect(main).toContainText("This is an estimate, and we haven’t measured it with a customer yet.");
    await expect(main).toContainText("Setup isn’t included.");
    // Nothing offers to book a time while there is no booking page.
    await expect(page.getByRole("link", { name: "Talk to us" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Book a/ })).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "#demo");
  });

  test("pricing page shows the full offer, terms and questions", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.locator(".price-first")).toHaveText(/Order entry\s*\$400\s*a month/);
    await expect(page.locator(".price-first + p")).toHaveText("For up to 1,000 orders a month. Month to month, with 30 days’ notice.");
    await expect(page.locator(".fees > li")).toHaveText([/Setup\s*\$1,500\s*once\. Half upfront, half when it goes live\./, /The first two clients pay\s*\$750\s*for setup, once\./]);
    await page.locator("summary").filter({ hasText: "The terms for Orders, in full" }).click();
    // The terms as they were agreed, word for word.
    expect(ORDERS_TERMS).toEqual([
      "Half of setup is paid upfront and half at go-live.", "The monthly fee starts the month after go-live.", "Month to month, with 30 days’ notice.",
      "Before work starts, both sides agree in writing on an accuracy target. If the trial misses it, you get back everything you paid for setup.",
      "Up to 1,000 orders a month are included. Above that, we agree on a new price.", "Custom reports or extra systems are quoted separately.",
    ]);
    for (const t of [...ORDERS_TERMS,
      "Your five most common order formats.", "An item list that connects your customers’ wording to your item codes.", "A way to get approved orders into your system, agreed before you sign.",
      "A trial on your own past orders.", "Training for your team.", "The screen where your team checks and approves each order.", "Monitoring and fixes.", "New order formats and item list updates.", "A report of time saved and corrections made.",
      "This promise is for Orders. For the other jobs, your quote says what the trial has to show and what happens if it doesn’t.",
    ]) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
    // Every answer is in the page before anyone opens it, and opens with one press.
    for (const { q, a } of FAQ) {
      await page.locator("summary").filter({ hasText: q }).click();
      await expect(page.getByText(a, { exact: true }).first()).toBeVisible();
    }
  });

  test("no page calls a job planned, coming, live or in beta, and none shows a price we haven’t set", async ({ request }) => {
    const found: string[] = [], files = new Set<string>();
    const look = (where: string, text: string) => {
      for (const w of [/\bplanned\b/i, /coming soon/i, /future module/i, /not available yet/i, /\bbeta\b/i]) if (w.test(text)) found.push(`${where}: ${w} ${text.match(w)}`);
      // One monthly price is agreed. A figure with cents is somebody's own estimate.
      for (const [m, n] of text.replace(/<!-- -->/g, "").replace(/<[^>]*>/g, " ").matchAll(/\$([\d,]+)\s+(?:a|per|each)\s+month/g)) if (n !== "400") found.push(`${where}: ${m}`);
    };
    for (const p of ROUTES) {
      const html = await (await request.get(p)).text();
      look(p, html);
      for (const m of html.matchAll(/\/_next\/static\/[^"\\]+\.js/g)) files.add(m[0]);
    }
    // Our own code too, so nothing waits in a file that no page shows. The framework's files use some of these words for other things.
    for (const f of files) {
      const js = await (await request.get(f)).text();
      for (const [m, name, n] of js.matchAll(/\b((?:introSetup|setup|monthly|fee|price)Cents):(\d[\de]*)/g)) if ((PRICING as Record<string, unknown>)[name] !== Number(n)) found.push(`${f}: ${m}`);
    }
    expect(found).toEqual([]);
  });

  test("the words around the examples show only our own prices, or say that the figure is made up", async ({ page }) => {
    // Our offer. Every other amount belongs to an example, and stands on a sheet or beside a line that calls it made up.
    const ours = new Set(["$400", "$1,500", "$750"]);
    for (const r of ["/products", "/how-it-works", "/security", "/about", "/contact", "/privacy", "/terms", "/compare", "/sitemap", "/industries", "/industries/electrical-supplies"]) {
      await page.goto(r);
      for (const p of (await page.locator("main").innerText()).match(/\$[\d,]+(\.\d\d)?/g) ?? []) expect(ours.has(p), `${r}: ${p}`).toBe(true);
    }
  });

  test("other pages carry their agreed lines", async ({ page }) => {
    const heads: [string, string][] = [
      ["/products", "Four office jobs BetterDesk can help with."], ["/products/quotes", "Answer price requests without looking everything up."], ["/products/orders", "Check emailed orders instead of typing them in."],
      ["/products/bills", "Check supplier bills before anyone pays them."], ["/products/collections", "Know what a customer still owes before you remind them."],
      ["/complete-package", "All four jobs, set up one at a time."], ["/workflows", "Follow one order from the price to the payment."], ["/demo", "Try BetterDesk yourself."],
      ["/industries", "How it works in your trade."], [PACKAGING, "Turn “300 boxes” into the right number of bundles."], [CLEANING, "Keep a changed order from being entered twice."],
      ["/industries/electrical-supplies", "Two short reels can’t always replace a long one."], [NURSERY, "Enter plant orders without retyping them."],
      ["/how-it-works", "How BetterDesk works."], ["/pricing", "What BetterDesk costs."], ["/savings", "Estimate the time you’d save."], ["/compare", "When you don’t need BetterDesk."],
      ["/security", "Your team approves everything."], ["/about", "BetterDesk is new, and one person runs it."], ["/contact", "Talk to us about your orders."],
    ];
    for (const [path, h] of heads) { await page.goto(path); await expect(page.locator("h1"), path).toHaveText(h); }
    for (const id of ["quotes", "bills", "collections"]) {
      await page.goto(`/products/${id}`);
      await expect(page.locator("main").getByText("We’ll quote this after we check your volume and system.").first()).toBeVisible();
      expect(await page.locator("main").innerText()).not.toContain("$400");
    }
    await page.goto("/security");
    await expect(page.getByText("The examples use made-up data and don’t accept real orders.")).toBeVisible();
    await expect(page.getByText(/^(What you send in the inquiry form is used only to reply|If you email or call, we use what you tell us only to reply)\.$/)).toBeVisible();
    await expect(page.getByText("We haven’t been through an outside security audit, and we don’t hold a security certificate.")).toBeVisible();
    const sec = (await page.locator("main").innerText()).toLowerCase();
    for (const w of ["soc 2", "iso 2", "hipaa", "bank-level", "100% secure"]) expect(sec).not.toContain(w);
    for (const r of ["/privacy", "/terms"]) {
      await page.goto(r);
      await expect(page.getByText("needs legal review before launch")).toBeVisible();
    }
    await page.goto("/how-it-works");
    for (const s of await page.locator("main summary").all()) await s.click();
    for (const t of ["Someone on your team chooses the right answer, corrects it or asks the customer.", "For Orders that’s 20 past orders.", "It won’t send a quote or a reminder, pay a bill or take a payment. It won’t enter an order your team hasn’t approved."]) await expect(page.getByText(t)).toBeVisible();
    // Where people were sent before.
    for (const id of ["/how-it-works#setup", "/contact#call", "/#demo", "/workflows#quotes", "/workflows#orders", "/workflows#bills", "/workflows#collections", "/demo#sample-nursery", "/demo#sample-packaging", "/demo#sample-cleaning"]) {
      await page.goto("about:blank");
      await page.goto(id);
      await expect(page.locator(id.slice(id.indexOf("#"))), id).toBeInViewport();
    }
  });
});

for (const where of ["/", "/demo", NURSERY, "/products/orders"]) {
  test.describe(`order demo on ${where}`, () => {
    test.beforeEach(async ({ page }) => { await page.goto(where); });
    /** The home page shows the 300 boxes and nothing else: no names to choose from. */
    const solo = where === "/", cleaning = (page: Page) => page.getByRole("button", { name: "Cleaning supplies" }).click();
    const nursery = (page: Page) => page.getByRole("button", { name: "Nursery", exact: true });

    if (!solo) test("nursery: both sizes, changing the choice, approval and start again", async ({ page }) => {
      await nursery(page).click();
      const approve = page.getByRole("button", { name: "Approve order", exact: true });
      expect(await emailText(page)).toBe("Hi, can we get 12 lavender 1 gal, 6 boxwood 5 gal, 20 blue fescue 1 gal, and one of the big Japanese maples? Need it Thursday. Thanks, Dana, Example Landscaping");
      // One question, one reason, one subtotal. Nothing says it twice.
      await expect(page.locator(".demo").getByText("Which maple did Dana mean?")).toHaveCount(1);
      await expect(total(page)).toHaveText("$301.00");
      await expect(page.locator(".demo").getByText("Subtotal before the maple")).toBeVisible();
      await expect(page.getByTestId("answer-line")).not.toContainText("$");
      await expect(approve).toBeDisabled();
      await expect(page.getByText("Choose a size before you approve.")).toBeVisible();
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);

      await page.getByRole("radio", { name: /MAP-24/ }).check();
      await expect(total(page)).toHaveText("$541.00");
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await expect(total(page)).toHaveText("$396.00");
      await expect(page.getByTestId("answer-line")).toContainText(/MAP-15.*Japanese Maple.*\$95\.00/s);
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      // The lines nobody had to ask about are one press away, with their prices.
      // Every line stands above the total it is part of.
      const matched = page.locator(".demo .matched");
      await expect(matched.locator("li")).toHaveText([/LAV-01.*12 × price \$6\.50.*\$78\.00/s, /BOX-05.*\$108\.00/s, /FES-01.*\$115\.00/s, /Need it Thursday.*Wanted by Thursday/s]);
      await axe(page);

      await approve.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByTestId("approved")).toHaveText("Approved. In a real setup, this would now go into your system.");
      await expect(page.getByRole("radio", { name: /MAP-24/ })).toBeDisabled();
      // The button keeps its place, so a second tap cannot land on "Start again".
      await expect(page.getByRole("button", { name: "Approved", exact: true })).toBeDisabled();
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
      if (solo) await expect(page.locator(".sample")).toHaveCount(0); else await page.getByRole("button", { name: "Packaging" }).click();
      const guide = page.getByTestId("guide");
      expect(await emailText(page)).toBe("PO 1042. Please send 300 of the 12x12x12 boxes and 2 cases clear tape. Example Shipping Co.");
      await expect(page.locator(".demo").getByText("300 boxes ÷ 25 in a bundle = 12 bundles")).toBeVisible();
      await expect(guide).toHaveText("BetterDesk read the email and filled in the order. The tape matched your item list. Somebody should check the box count.");
      await expect(page.locator(".order-steps [aria-current=step]")).toHaveText("Your check");
      await expect(total(page)).toHaveText("$378.00");
      const approve = page.getByRole("button", { name: "Approve order", exact: true });
      await expect(approve).toBeDisabled();
      await expect(page.getByText("Confirm the 12 bundles before you approve.")).toBeVisible();
      const yes = page.getByRole("button", { name: "Yes, 12 bundles" });
      // Before anyone has said yes, the sum says what it assumes.
      await expect(page.locator(".demo").getByText("Total with 12 bundles", { exact: true })).toBeVisible();
      await yes.click();
      await expect(yes).toHaveAttribute("aria-pressed", "true");
      await expect(approve).toBeEnabled();
      await expect(page.locator(".order-steps [aria-current=step]")).toHaveText("Approval");
      // What approving does is said before anybody does it.
      await expect(page.locator(".demo").getByText("When you approve, the order goes into your system.")).toBeVisible();
      await expect(page.locator(".demo").getByText("Total with 12 bundles", { exact: true })).toHaveCount(0);
      await yes.click();
      await expect(approve).toBeDisabled();
      await expect(page.locator(".demo").getByText("Total with 12 bundles", { exact: true })).toBeVisible();
      // Asking puts it on hold, with a draft that goes nowhere. An answer lifts the hold.
      await page.getByRole("button", { name: "Ask the customer" }).click();
      await expect(page.getByTestId("bundle-question")).toContainText("A draft question for the customer. It hasn’t been sent.");
      await expect(page.getByTestId("bundle-question")).toBeFocused();
      await expect(page.getByTestId("held")).toContainText("Nothing is saved or sent.");
      await expect(approve).toBeDisabled();
      await axe(page);
      await yes.click();
      await expect(page.getByTestId("held")).toHaveCount(0);
      await expect(total(page)).toHaveText("$378.00");
      await approve.click();
      await expect(page.getByTestId("approved")).toBeVisible();
      await expect(guide).toHaveText("The order is approved. The codes, quantities and prices were already filled in, so all you had to check was the box count.");
      expect(await events(page)).toEqual(["demo_started", "demo_completed"]);
      await axe(page);
      // Start again stays on the same order, with nothing filled in.
      const again = page.getByRole("button", { name: "Start again" });
      await again.click();
      if (solo) await expect(again).toBeFocused();
      else {
        await expect(page.getByRole("button", { name: "Packaging" })).toHaveAttribute("aria-pressed", "true");
        await expect(page.getByRole("button", { name: "Packaging" })).toBeFocused();
      }
      await expect(yes).toHaveAttribute("aria-pressed", "false");
      await expect(approve).toBeDisabled();
    });

    if (solo) test("sends nothing over the network, and leads on to the harder one", async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => { if (r.method() !== "GET" || r.url().includes("/api/")) sent.push(`${r.method()} ${r.url()}`); });
      await page.getByRole("button", { name: "Yes, 12 bundles" }).click();
      await page.getByRole("button", { name: "Approve order", exact: true }).click();
      await page.waitForTimeout(300);
      expect(sent).toEqual([]);
      expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length + document.cookie.length)).toBe(0);
      await page.getByRole("link", { name: "Try a harder one: they ordered 8 yesterday and wrote 10 today" }).click();
      await expect(page).toHaveURL(/\/demo#sample-cleaning$/);
      await expect(page.getByRole("button", { name: "Cleaning supplies" })).toHaveAttribute("aria-pressed", "true");
    });
    if (solo) return;

    const change = (page: Page) => page.getByRole("radio", { name: CHANGE });
    const duplicate = (page: Page) => page.getByRole("radio", { name: "Ignore it as a duplicate" });
    const ask = (page: Page) => page.getByRole("radio", { name: "Ask the customer" });
    const boxes = (page: Page) => page.getByRole("textbox", { name: "How many boxes should the order show now?" });
    const approveChange = (page: Page) => page.getByRole("button", { name: "Approve change", exact: true });

    test("cleaning: a second email changes the first order, and only 10 is right", async ({ page }) => {
      await cleaning(page);
      expect(await emailText(page)).toBe("PO 7731. Make that 10 boxes for Friday. We had 8 on yesterday’s order. Same large nitrile gloves. Thanks, Example Property Services");
      await expect(page.locator(".demo").getByText("PO 7731 is already open. What should happen to it?")).toBeVisible();
      await expect(page.locator(".demo").getByText("Yesterday’s order was for 8 boxes and it hasn’t shipped.")).toBeVisible();
      // Yesterday's order as it stands, with nothing chosen and nothing to approve.
      await expect(total(page)).toHaveText("$74.00");
      await expect(page.getByTestId("answer-line")).toContainText(/GLV-N-L.*Nitrile Gloves, Large.*8 boxes × .*\$9\.25.*\$74\.00/s);
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
      await expect(approveChange(page)).toBeDisabled();
      await expect(page.getByText("Choose what happens to PO 7731 before you approve.")).toBeVisible();
      await expect(boxes(page)).toHaveCount(0);
      // The old way out made a second order. It is gone.
      await expect(page.getByText("New order", { exact: true })).toHaveCount(0);

      await change(page).check();
      await expect(boxes(page)).toHaveValue("");
      await expect(boxes(page)).toHaveAttribute("inputmode", "numeric");
      await expect(approveChange(page)).toBeDisabled();
      const why: [string, string][] = [
        ["2", "That’s how many they added. Enter the new total."],
        ["18", "That counts both emails. They changed the first order."],
        ["8", "That’s yesterday’s count. Today’s email changes it."],
        ["0", "Use a whole number, 1 or more."], ["-1", "Use a whole number, 1 or more."],
        ["1.5", "Use a whole number, like 5."], ["10 boxes", "Use a whole number, like 5."], ["1e1", "Use a whole number, like 5."],
        ["99999", "Use 9,999 or fewer."], ["11", "That isn’t the count in the email. Read the first line again."],
      ];
      for (const [typed, reason] of why) {
        await boxes(page).fill(typed);
        await expect(page.locator(".demo .how-many p")).toHaveText(reason);
        await expect(boxes(page)).toHaveAttribute("aria-invalid", "true");
        await expect(total(page)).toHaveText("$74.00");
        await expect(approveChange(page)).toBeDisabled();
      }
      await boxes(page).fill("");
      await expect(boxes(page)).not.toHaveAttribute("aria-invalid", "true");
      await expect(approveChange(page)).toBeDisabled();

      await boxes(page).fill("10");
      await expect(total(page)).toHaveText(/\$74\.00.*\$92\.50/);
      await expect(page.getByTestId("difference")).toHaveText("2 more boxes, $18.50 more");
      await expect(approveChange(page)).toBeEnabled();
      await axe(page);
      // A right answer that turns wrong closes the way to approval again.
      await boxes(page).fill("18");
      await expect(approveChange(page)).toBeDisabled();
      await expect(total(page)).toHaveText("$74.00");
      await boxes(page).fill("10");
      await approveChange(page).click();
      await expect(page.getByTestId("approved")).toHaveText("10 boxes on one order, for Friday. PO 7731 was changed and no second order was made. The two extra boxes add $18.50.");
      await expect(total(page)).toHaveText("$92.50");
      await expect(boxes(page)).toBeDisabled();
      await expect(change(page)).toBeDisabled();
      expect(await events(page)).toEqual(["demo_started", "demo_completed"]);
      await axe(page);

      // Nothing typed here is waiting in another order, or in this one after a fresh start.
      await page.getByRole("button", { name: "Start again" }).click();
      await expect(total(page)).toHaveText("$74.00");
      await change(page).check();
      await expect(boxes(page)).toHaveValue("");
      await boxes(page).fill("10");
      await page.getByRole("button", { name: "Packaging" }).click();
      await cleaning(page);
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
      await expect(total(page)).toHaveText("$74.00");
    });

    test("cleaning: stopping a duplicate is final and records no completion", async ({ page }) => {
      await cleaning(page);
      await change(page).check();
      await boxes(page).fill("10");
      await duplicate(page).check();
      await expect(page.getByTestId("stopped")).toHaveText("Ignored as a duplicate. Nothing was approved. PO 7731 still shows 8 boxes, but the email asked for 10.");
      await expect(total(page)).toHaveText("$74.00");
      await expect(approveChange(page)).toHaveCount(0);
      await expect(boxes(page)).toHaveCount(0);
      await expect(change(page)).toBeDisabled();
      await expect(page.getByTestId("approved")).toHaveCount(0);
      await expect(page.locator(".demo .ink-check")).toHaveCount(0);
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      expect(await events(page)).toEqual(["demo_started"]);
      await axe(page);
      await page.getByRole("button", { name: "Start again" }).click();
      await expect(page.getByRole("button", { name: "Cleaning supplies" })).toBeFocused();
      await expect(change(page)).toBeEnabled();
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    });

    test("cleaning: asking the customer holds the order and says that nothing was sent", async ({ page }) => {
      await cleaning(page);
      await change(page).check();
      await boxes(page).fill("10");
      await ask(page).check();
      await expect(page.getByTestId("held")).toHaveText("On hold. PO 7731 stays at 8 boxes until the customer answers. Nothing is saved or sent.");
      await expect(approveChange(page)).toBeDisabled();
      await expect(total(page)).toHaveText("$74.00");
      await expect(boxes(page)).toHaveCount(0);
      // A hold can be lifted, and the count starts empty.
      await change(page).check();
      await expect(page.getByTestId("held")).toHaveCount(0);
      await expect(boxes(page)).toHaveValue("");
      expect(await events(page)).toEqual(["demo_started"]);
    });

    test("after an approval there is one way on, and it opens nothing by itself", async ({ page }) => {
      const next = page.locator(".demo .order-next");
      await nursery(page).click();
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await page.getByRole("button", { name: "Approve order", exact: true }).click();
      await page.waitForTimeout(400);
      await expect(page.getByRole("button", { name: "Nursery" })).toHaveAttribute("aria-pressed", "true");
      await next.getByRole("button", { name: "check an order for 300 boxes" }).click();
      await expect(page.getByRole("button", { name: "Packaging" })).toBeFocused();
      await page.getByRole("button", { name: "Yes, 12 bundles" }).click();
      await page.getByRole("button", { name: "Approve order", exact: true }).click();
      await expect(next).toHaveText("Next, see the quote that came first or see pricing.");
      await next.getByRole("link", { name: "see the quote that came first" }).click();
      await expect(page).toHaveURL(/\/workflows#quotes$/);
      await expect(page.locator("#quotes")).toBeInViewport();
    });

    test("the demo sends nothing over the network", async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => { if (r.method() !== "GET" || r.url().includes("/api/")) sent.push(`${r.method()} ${r.url()}`); });
      await nursery(page).click();
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await page.getByRole("button", { name: "Approve order", exact: true }).click();
      await cleaning(page);
      await change(page).check();
      await boxes(page).fill("10");
      await approveChange(page).click();
      await page.waitForTimeout(300);
      expect(sent).toEqual([]);
      expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length + document.cookie.length)).toBe(0);
    });
  });
}

for (const where of ["/savings"]) {
  test.describe(`calculator on ${where}`, () => {
    test.beforeEach(async ({ page }) => { await page.goto(where); });
    const after = (page: Page) => page.getByTestId("calc-after");

    test("defaults, zero, 100 percent, bad input, high volume and reset", async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => { if (r.method() !== "GET") sent.push(r.url()); });
      const calc = page.locator("#calculator"), how = calc.locator("details");
      await expect(page.getByTestId("calc-time")).toHaveText("31.5 hours");
      await expect(after(page)).toHaveText("$450.50");
      await expect(calc.getByText("Before the one-time setup fee.")).toBeVisible();
      await expect(page.getByTestId("calc-cover")).toHaveText("At these numbers, the $1,500 setup fee is covered during month 4 of service. At the first two clients’ $750, during month 2.");
      await expect(calc.getByText("This is an estimate using your numbers, not a promise.")).toBeVisible();
      // Every step from the inputs to the answer is one press away.
      await how.locator("summary").click();
      await expect(how.locator("dt")).toHaveText(["Orders a month", "Hours of entry now", "Hours still spent checking", "What entry costs now", "Value of the time saved", "Our monthly fee", "Left after the fee"]);
      await expect(how.locator("dd")).toHaveText(["315", "52.5", "21", "$1,417.50", "$850.50", "−$400.00", "$450.50"]);
      await expect(page.getByTestId("calc-hours")).toHaveText("At $27 an hour, you’d need to save about 15 hours a month to cover the monthly fee.");
      expect(await events(page)).toEqual([]);

      const orders = page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ }), minutes = page.locator("#calculator").getByRole("textbox", { name: /^Minutes per order/ }), days = page.locator("#calculator").getByRole("textbox", { name: /^Working days a month/ }), hourly = page.locator("#calculator").getByRole("textbox", { name: /^Hourly cost/ });
      const share = page.locator("#calculator").getByRole("textbox", { name: /^Share of entry time saved/ });
      await orders.fill("0");
      await expect(after(page)).toHaveText("−$400.00");
      await expect(page.getByTestId("calc-says")).toHaveText("On these numbers, BetterDesk isn’t worth the fee.");
      await expect(page.getByTestId("calc-cover")).toHaveText("At these numbers, the $1,500 setup fee would never be covered.");
      await expect(orders).toBeFocused();
      expect(await events(page)).toEqual(["calculator_used"]);
      await axe(page);

      // 25 orders a day, then 15 short ones, then too few to be worth it whatever the sum says.
      await orders.fill("25");
      await expect(after(page)).toHaveText("$1,017.50");
      await expect(page.getByTestId("calc-says")).toHaveCount(0);
      await orders.fill("15");
      await minutes.fill("3");
      await expect(after(page)).toHaveText("−$144.85");
      await expect(page.getByTestId("calc-says")).toHaveText("On these numbers, BetterDesk isn’t worth the fee.");
      await minutes.fill("60");
      await orders.fill("5");
      await expect(page.getByTestId("calc-says")).toHaveText("You have few orders, but each one takes a long time. Time a few before you count on this.");
      await minutes.fill("10");
      await orders.fill("15");
      await hourly.fill("0");
      await expect(page.getByTestId("calc-hours")).toHaveCount(0);
      await hourly.fill("27");

      await share.fill("100");
      await expect(after(page)).toHaveText("$1,017.50");
      await share.fill("0");
      await expect(after(page)).toHaveText("−$400.00");

      for (const bad of ["", "   ", "-5", "abc", "1e3", "150", "5."]) {
        await share.fill(bad);
        await share.blur();
        await expect(share).toHaveAttribute("aria-invalid", "true");
        // No number is shown for a number that is not there. Only the fixed monthly price stays.
        await expect(page.getByTestId("calc-time")).toContainText("No result yet");
        await expect(after(page)).toContainText("No result yet");
        await expect(how.locator("dd").filter({ hasText: "No result yet" })).toHaveCount(6);
        await expect(page.getByTestId("calc-says")).toHaveText("Fix the marked numbers to see a result.");
      }
      await axe(page);
      await share.fill("60");
      await expect(after(page)).toHaveText("$450.50");

      // Exactly 1,000 orders a month is included. One more is a conversation, with no price attached.
      await days.fill("20");
      await orders.fill("50");
      await expect(page.getByTestId("calc-over")).toHaveCount(0);
      await expect(after(page)).toHaveText("$2,300.00");
      await days.fill("7");
      await orders.fill("143");
      await expect(page.getByTestId("calc-over")).toContainText("That is more than 1,000 orders a month.");
      await expect(after(page)).toHaveCount(0);
      await expect(page.getByTestId("calc-cover")).toHaveCount(0);
      await expect(how.getByText("Our monthly fee")).toHaveCount(0);
      await expect(page.getByTestId("calc-time")).toHaveText("100.1 hours");
      await expect(page.getByTestId("calc-over").getByRole("link", { name: "Talk to us about your volume" })).toHaveAttribute("href", "/contact?about=volume#call");
      await axe(page);
      await page.getByRole("button", { name: "Reset to starting numbers" }).click();
      await expect(after(page)).toHaveText("$450.50");
      await expect(page.getByTestId("calc-over")).toHaveCount(0);
      expect(await events(page)).toEqual(["calculator_used"]);
      expect(sent).toEqual([]);
    });
  });
}

test.describe("visitor journeys", () => {
  const nav = (page: Page) => page.getByRole("navigation", { name: "Main" });

  test("a packaging owner: home → packaging → 310 boxes → bills → a request that names Bills", async ({ page }) => {
    await page.goto("/");
    await nav(page).getByText("Industries", { exact: true }).click();
    await nav(page).getByRole("link", { name: /^Packaging/ }).click();
    await expect(page).toHaveURL(/\/industries\/packaging$/);
    await page.getByRole("radio", { name: "They haven’t answered" }).check();
    await expect(page.getByTestId("pack-check")).toContainText("A draft question for somebody to send:");
    await page.getByRole("link", { name: "Check your carton supplier’s bill" }).click();
    await expect(page).toHaveURL(/\/products\/bills/);
    await page.locator("main").getByRole("link", { name: "Talk about supplier bills" }).first().click();
    await expect(page).toHaveURL(/\/contact\?services=bills#call$/);
    await expect(page.locator("#call")).toBeInViewport();
    expect(await page.getByRole("checkbox", { checked: true }).evaluateAll((l) => l.map((e) => (e as HTMLInputElement).value))).toEqual(["bills"]);
    expect(await events(page)).not.toContain("book_call_clicked");
  });

  test("a clerk: the 300 boxes from the opening, then a changed order, to approval", async ({ page }) => {
    await page.goto("/");
    await page.locator("main").getByRole("link", { name: "Try the demo" }).click();
    await page.getByRole("button", { name: "Yes, 12 bundles" }).click();
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await expect(page.getByTestId("approved")).toHaveText("Approved. In a real setup, this would now go into your system.");
    await page.getByRole("link", { name: /^Try a harder one/ }).click();
    await page.getByRole("radio", { name: CHANGE }).check();
    await page.getByRole("textbox", { name: "How many boxes should the order show now?" }).fill("10");
    await page.getByRole("button", { name: "Approve change", exact: true }).click();
    await expect(page.getByTestId("approved")).toHaveText("10 boxes on one order, for Friday. PO 7731 was changed and no second order was made. The two extra boxes add $18.50.");
  });

  test("a bookkeeper: what was paid, who checks, and what the agreement says", async ({ page }) => {
    await page.goto("/products/collections");
    await page.getByRole("button", { name: "Check the payment" }).click();
    await expect(page.locator("main")).toContainText("$78.00");
    await page.getByRole("contentinfo").getByRole("link", { name: "Security" }).click();
    await expect(page).toHaveURL(/\/security$/);
    await page.locator("main").getByRole("link", { name: "privacy page" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await page.getByRole("contentinfo").getByRole("link", { name: "Contact" }).click();
    await expect(page.getByRole("button", { name: "Send inquiry" }).or(page.getByRole("link", { name: "Write the email" }))).toBeVisible();
  });

  test("somebody who isn’t sure it pays: compare → savings → told no", async ({ page }) => {
    await page.goto("/compare");
    await page.getByRole("link", { name: "Estimate the time" }).click();
    await expect(page).toHaveURL(/\/savings/);
    await page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ }).fill("4");
    await expect(page.getByTestId("calc-says")).toHaveText("On these numbers, BetterDesk isn’t worth the fee.");
    await page.goBack();
    await expect(page).toHaveURL(/\/compare/);
  });

  test("a buyer of all four: package → take one out → the request keeps the other three", async ({ page }) => {
    await page.goto("/complete-package");
    const scope = page.getByTestId("scope");
    await expect(scope).toHaveAttribute("data-price", "quote");
    await expect(scope).toContainText("Quotes, Orders, Bills and Collections");
    await page.locator(".scope").getByRole("checkbox", { name: /^Quotes/ }).uncheck();
    await expect(scope).toContainText("Orders, Bills and Collections");
    await scope.getByRole("link", { name: "Ask for a quote" }).click();
    await expect(page).toHaveURL(/\/contact\?services=orders,bills,collections#call$/);
    expect(await page.getByRole("checkbox", { checked: true }).evaluateAll((l) => l.map((e) => (e as HTMLInputElement).value))).toEqual(["orders", "bills", "collections"]);
  });

  test("a nursery: opening → the maple → pricing", async ({ page }) => {
    await page.goto(NURSERY);
    await page.locator("main .btn-primary").first().click();
    await page.getByRole("radio", { name: /MAP-24/ }).check();
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await page.locator(".demo .order-next").getByRole("link", { name: "see pricing" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
  });

  test("keyboard: skip link first, then the wordmark", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
});

test.describe("phone menu", () => {
  test("phone: the menu opens, closes with Escape and leads to a page", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/pricing");
    const menu = page.getByRole("button", { name: "Menu" });
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav).toBeHidden();
    await menu.click();
    await expect(nav.getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
    // The four products are already showing, so each is two presses away. The industries open on a press, and the products fold.
    await expect(nav.getByRole("link", { name: "Collections" })).toBeVisible();
    await nav.getByText("Industries", { exact: true }).click();
    await expect(nav.getByRole("link", { name: "Electrical supplies" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Collections" })).toBeHidden();
    await axe(page);
    // The page behind the menu can neither be scrolled nor reached with the keyboard.
    await expect(page.locator("#main")).toHaveAttribute("inert", "");
    for (let i = 0; i < 16; i++) { await page.keyboard.press("Tab"); expect(await page.evaluate(() => !document.activeElement?.closest("#main, footer"))).toBe(true); }
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(page.locator("#main")).not.toHaveAttribute("inert", "");
    await menu.click();
    await nav.getByRole("link", { name: "How it works" }).click();
    await expect(page).toHaveURL(/\/how-it-works$/);
    await expect(nav).toBeHidden();
  });
});

test.describe("the menus on a wide screen", () => {
  test("a list opens on a press, closes with Escape, a press elsewhere or a Tab past its end, and never on a passing pointer", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/pricing");
    const nav = page.getByRole("navigation", { name: "Main" }), products = nav.getByText("Products", { exact: true }), quotes = nav.getByRole("link", { name: /^Quotes/ });
    await products.hover();
    await page.waitForTimeout(400);
    await expect(quotes).toBeHidden();
    await products.click();
    await expect(quotes).toBeVisible();
    await axe(page);
    await page.keyboard.press("Tab");
    await expect(quotes).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(quotes).toBeHidden();
    await expect(page.locator(".nav-group summary").first()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(quotes).toBeVisible();
    for (let i = 0; i < 7; i++) await page.keyboard.press("Tab");
    await expect(quotes).toBeHidden();
    await products.click();
    // One list at a time.
    await nav.getByText("Industries", { exact: true }).click();
    await expect(quotes).toBeHidden();
    await expect(nav.getByRole("link", { name: /^Packaging/ })).toBeVisible();
    await page.mouse.click(200, 600);
    await expect(nav.getByRole("link", { name: /^Packaging/ })).toBeHidden();
    // Both lists stay inside the window at the narrowest width that has them.
    await page.setViewportSize({ width: 960, height: 700 });
    for (const name of ["Products", "Industries"]) {
      await nav.getByText(name, { exact: true }).click();
      const box = await page.locator(".nav-group[open] .nav-panel").boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(960);
    }
  });

  test("the bar says which page this is, on every page that is in it", async ({ page }) => {
    for (const [path, group] of [["/products/quotes", "Products"], ["/complete-package", "Products"], ["/industries/packaging", "Industries"]]) {
      await page.goto(path);
      await expect(page.locator(".nav-group[data-here] summary")).toHaveText(group);
      await expect(page.locator('.main-nav [aria-current="page"]')).toHaveCount(1);
    }
  });
});

test.describe("which maple: words, check and pictures", () => {
  const phrase = (page: Page) => page.locator(".demo").getByRole("link", { name: /the big Japanese maples/ }).first();

  test("the marked words lead to their check by keyboard, and nothing is chosen on the way", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(NURSERY);
    await expect(page.locator(".demo").getByText("Demo with made-up orders.")).toBeVisible();
    const check = page.getByRole("group", { name: "Which maple did Dana mean?" });
    await phrase(page).focus();
    await page.keyboard.press("Enter");
    await expect(check).toBeFocused();
    await expect(check).toBeInViewport();
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(total(page)).toHaveText("$301.00");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("radio", { name: /MAP-15/ })).toBeFocused();
    await page.keyboard.press("Space");
    await expect(total(page)).toHaveText("$396.00");
    await expect(page.getByRole("radio", { name: /MAP-15/ })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(total(page)).toHaveText("$541.00");
    await expect(page).toHaveURL(/wholesale-nurseries$/);
  });

  test("the green check appears only after a person approves", async ({ page }) => {
    await page.goto(NURSERY);
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    await expect(page.locator(".demo .ink-check")).toHaveCount(0);
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await expect(page.locator(".demo .ink-check")).toBeVisible();
    await page.waitForTimeout(600);
    await expect(page.locator(".demo .ink-check")).toBeVisible();
  });

  test("each width downloads one opening picture, made for it", async ({ browser }) => {
    for (const [width, crop] of [[390, "hero_phone"], [1023, "hero_phone"], [1024, "hero"], [1440, "hero"]] as const) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const pics: string[] = [];
      page.on("request", (r) => { const m = /\/photos\/(hero[a-z_]*)-/.exec(r.url()); if (m) pics.push(m[1]); });
      await page.goto(NURSERY, { waitUntil: "networkidle" });
      // The picture, and the few leaves that can leave it.
      expect(pics.sort(), String(width)).toEqual([crop, `${crop}_loose`]);
      await page.close();
    }
  });

  test("the order works with every picture blocked", async ({ page }) => {
    await page.route("**/*", (r) => (r.request().resourceType() === "image" ? r.abort() : r.continue()));
    await page.goto(NURSERY);
    await expect(page.getByRole("link", { name: "Try Dana’s order" })).toBeVisible();
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await expect(page.getByTestId("approved")).toBeVisible();
  });

  test("reduced motion keeps every result and drops the movement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(NURSERY);
    await page.getByRole("button", { name: "Packaging" }).click();
    await expect(total(page)).toHaveText("$378.00");
    await page.getByRole("button", { name: "Nursery" }).click();
    await page.getByRole("radio", { name: /MAP-24/ }).check();
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await expect(page.getByTestId("approved")).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test.describe("the pinned story", () => {
  const run = (page: Page) => page.locator(".story-run");
  const go = (page: Page, part: number) => page.evaluate((p) => {
    const el = document.querySelector(".story-run")!, r = el.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * p, behavior: "instant" });
  }, part);

  for (const [width, height] of [[1440, 900], [1024, 768], [1920, 1080]]) {
    test(`follows the scroll in both directions at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(NURSERY);
      const lines = [/LAV-01.*12 × \$6\.50 = \$78\.00/s, /BOX-05.*6 × \$18\.00 = \$108\.00.*FES-01.*20 × \$5\.75 = \$115\.00/s, /Two sizes match\. BetterDesk stops and asks\./];
      for (const i of [0, 1, 2, 1, 0]) {
        await go(page, [0.05, 0.4, 0.85][i]);
        await expect(run(page)).toHaveAttribute("data-step", String(i));
        const on = page.locator('.story-step[data-state="now"]');
        await expect(on).toHaveCount(1);
        await expect(on).toHaveText(lines[i]);
        await expect(on.locator(".story-shot")).toHaveCSS("opacity", "1");
        for (const l of await on.locator(".story-line").all()) await expect(l).toBeInViewport({ ratio: 1 });
        // The picture has real room, and the email it explains is on the same screen.
        expect((await on.locator("img").boundingBox())!.height).toBeGreaterThan(160);
        for (const l of await page.locator('.story-mail .part[data-state="now"]').all()) await expect(l).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test("is a plain list, with every line readable, when less movement is asked for or the window is very short", async ({ page }) => {
    const plain = async () => {
      expect(await run(page).evaluate((e) => getComputedStyle(e.querySelector(".story-pin")!).position)).toBe("static");
      expect(await page.locator(".story-step :is(.story-shot, .story-line)").evaluateAll((s) => s.every((x) => getComputedStyle(x).opacity === "1"))).toBe(true);
      expect(await page.locator(".story-line").count()).toBe(4);
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(NURSERY);
    await plain();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const [width, height] of [[1280, 500], [820, 1180], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto(NURSERY);
      await plain();
    }
  });
});

test("the one match in the opening stands clear, inside the window, at every width", async ({ page }) => {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 768], [820, 1180], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto(NURSERY);
    const m = page.locator(".match");
    await expect(m).toHaveText(/“lavender 1 gal”\s*is\s*LAV-01/);
    const [a, words, stage] = await Promise.all([m.boundingBox(), page.locator(".poster-words").boundingBox(), page.locator(".poster").boundingBox()]);
    expect(a!.x, String(width)).toBeGreaterThanOrEqual(0);
    expect(a!.x + a!.width, String(width)).toBeLessThanOrEqual(width);
    expect(a!.y, String(width)).toBeGreaterThan(words!.y + words!.height);
    expect(a!.y + a!.height, String(width)).toBeLessThanOrEqual(stage!.y + stage!.height + 1);
  }
});

test.describe("the leaves in the opening", () => {
  const stage = (page: Page) => page.locator("[data-stage]");
  const to = async (page: Page, y: number) => { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(120); };
  /** A short sum of what is on the canvas, to tell two drawings apart. */
  const drawn = (page: Page) => page.locator(".leaves").evaluate((c: HTMLCanvasElement) => { const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { n++; h = (h * 31 + i + d[i]) % 1000000007; } return { n, h }; });

  test("follow the scroll both ways, and the same place always looks the same", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(NURSERY, { waitUntil: "networkidle" });
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
    await to(page, 72);
    const early = await drawn(page);
    await to(page, 300);
    await expect(stage(page)).toHaveAttribute("data-leaves", "live");
    await expect(page.locator(".poster-loose")).toHaveCSS("visibility", "hidden");
    const first = await drawn(page);
    expect(first.n).toBeGreaterThan(1000);
    await to(page, 460);
    expect((await drawn(page)).h).not.toBe(first.h);
    await to(page, 3000);
    await to(page, 300);
    expect(await drawn(page)).toEqual(first);
    await to(page, 72);
    expect(await drawn(page)).toEqual(early);
    await to(page, 0);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
    await expect(page.locator(".poster-loose")).toHaveCSS("visibility", "visible");
  });

  test("do nothing while the page rests", async ({ page }) => {
    await page.goto(NURSERY, { waitUntil: "networkidle" });
    await to(page, 300);
    const frames = await page.evaluate(() => new Promise<number>((done) => {
      let n = 0; const p = CanvasRenderingContext2D.prototype, was = p.clearRect;
      p.clearRect = function (...a) { n++; return was.apply(this, a); };
      setTimeout(() => { p.clearRect = was; done(n); }, 500);
    }));
    expect(frames).toBe(0);
  });

  test("stay on the tree for the keyboard, for less movement and when a file does not come", async ({ page }) => {
    await page.goto(NURSERY, { waitUntil: "networkidle" });
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(500);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(NURSERY, { waitUntil: "networkidle" });
    await to(page, 300);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route(/hero_loose/, (r) => r.abort());
    await page.goto(NURSERY);
    await page.waitForTimeout(600);
    await to(page, 300);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
  });

  test("fit the window at once after a resize, and are there again after Back", async ({ page }) => {
    const fits = () => page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".leaves")!; return Math.abs(c.width - c.getBoundingClientRect().width * Math.min(devicePixelRatio, 2)); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(NURSERY, { waitUntil: "networkidle" });
    await to(page, 300);
    await expect(stage(page)).toHaveAttribute("data-leaves", "live");
    await page.setViewportSize({ width: 1390, height: 800 });
    await expect.poll(fits).toBeLessThanOrEqual(1);
    await page.goto("/pricing");
    await page.goBack();
    await expect(stage(page)).toHaveAttribute("data-leaves", "live");
  });

  test("a resize across the two pictures starts again at rest, then follows", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(NURSERY, { waitUntil: "networkidle" });
    await to(page, 260);
    await expect(stage(page)).toHaveAttribute("data-leaves", "live");
    await page.setViewportSize({ width: 800, height: 1100 });
    await page.waitForTimeout(700);
    await to(page, 300);
    await expect(stage(page)).toHaveAttribute("data-leaves", "live");
    await to(page, 0);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
  });
});

test("a link to one sample opens it, and never throws away an answer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(CLEANING);
  await page.getByRole("link", { name: "Check PO 7731" }).click();
  await expect(page).toHaveURL(/\/demo#sample-cleaning$/);
  await expect(page.getByRole("button", { name: "Cleaning supplies" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("radio", { name: CHANGE }).check();
  // Looking at another problem and coming back keeps what was chosen.
  await page.locator(".desk-index").getByRole("link", { name: /A supplier’s bill/ }).click();
  await expect(page.locator("#orders")).toBeHidden();
  await page.locator(".desk-index").getByRole("link", { name: /An emailed order/ }).click();
  await expect(page.getByRole("radio", { name: CHANGE })).toBeChecked();
});

test("a change of mind while the container travels sends it home, and leaves one picture and one price", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/demo#sample-nursery");
  await expect(page.getByRole("radio", { name: /MAP-15/ })).toBeVisible();
  await page.locator(".demo").scrollIntoViewIfNeeded();
  const seen = await page.evaluate(async () => {
    const [small, big] = [...document.querySelectorAll<HTMLInputElement>(".demo input[type=radio]")];
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    small.click();
    await wait(110);
    big.click();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const travelling = document.querySelectorAll(".ghost").length;
    await wait(450);
    return { travelling, left: document.querySelectorAll(".ghost").length };
  });
  expect(seen).toEqual({ travelling: 2, left: 1 });
  await expect(page.locator(".order-total")).toContainText("$541.00");
  await expect(page.locator(".order-total")).not.toContainText("$396.00");
});

test("each page has its own title and description, and a picture for shared links", async ({ request }) => {
  const seen = new Set<string>();
  for (const path of ROUTES) {
    const html = await (await request.get(path)).text();
    const read = (re: RegExp) => html.match(re)?.[1] ?? "";
    const title = read(/<title>([^<]+)</), about = read(/<meta name="description" content="([^"]+)"/);
    expect(title, path).toBeTruthy();
    expect(about.length, path).toBeGreaterThan(20);
    expect(read(/<meta property="og:image" content="([^"]+)"/), path).toContain("opengraph-image");
    expect(read(/<meta property="og:image:alt" content="([^"]+)"/), path).toContain("Spend less time entering orders and checking supplier bills");
    seen.add(title).add(about);
  }
  expect(seen.size).toBe(ROUTES.length * 2);
});

test("tabbing through the bar never moves the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/pricing");
  const from = await page.evaluate(() => { scrollTo({ top: 1500, behavior: "instant" }); document.querySelector<HTMLElement>(".site-header a")!.focus({ preventScroll: true }); return scrollY; });
  expect(from).toBeGreaterThan(900);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => [scrollY, !!document.activeElement?.closest(".site-header")])).toEqual([from, true]);
  }
});

for (const [path, tab] of [["/", /^300 of the 12x12x12 boxes/], [NURSERY, "Packaging"], ["/products/orders", "Packaging"]] as const) test(`the way into the demo takes the keyboard along on ${path}`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(path);
  await page.locator("main .btn-primary").first().focus();
  await page.keyboard.press("Enter");
  const hash = new URL(await page.locator("main .btn-primary").first().evaluate((a: HTMLAnchorElement) => a.href)).hash;
  await expect.poll(() => page.evaluate((h) => Math.round(Math.abs(document.querySelector(h)!.getBoundingClientRect().top)), hash)).toBeLessThanOrEqual(1);
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press("Tab");
  // Where there is one order there are no names to choose from, and the first stop is the words that need an answer.
  await expect(page.locator(hash).getByRole(path === "/" ? "link" : "button", { name: tab })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test("the open phone menu can be read with stronger contrast on", async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, contrast: "more" });
  const page = await c.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: /menu/i }).click();
  await expect(page.locator(".bar-glass")).toHaveCSS("background-color", /^rgb\(/);
  await c.close();
});

test("very large numbers stay on one line in the calculator", async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/savings");
    const inputs = page.locator("#calculator .sheet-row input");
    const whole = (id: string) => page.getByTestId(id).evaluate((e: HTMLElement) => e.scrollWidth <= e.clientWidth && e.offsetHeight < parseFloat(getComputedStyle(e).fontSize) * 1.5);
    // The most that still has a price, then the most that can be typed.
    for (const [i, v] of ["33", "999", "30", "500", "100"].entries()) await inputs.nth(i).fill(v);
    await expect(page.getByTestId("calc-after")).toHaveText(/^\$[\d,]+/);
    expect(await whole("calc-after")).toBe(true);
    for (const [i, v] of ["999", "100", "30", "500", "100"].entries()) await inputs.nth(i).fill(v);
    await expect(page.getByTestId("calc-time")).toHaveText("49,950 hours");
    expect(await whole("calc-time")).toBe(true);
  }
});

test("the bar takes the tone of the section under it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const bar = page.locator(".site-header");
  // The opening is a wall in the sun, and the bar stands on it.
  await expect(bar).toHaveAttribute("data-tone", "wall");
  const tiles = page.locator("main .tile");
  for (let i = 0; i < (await tiles.count()); i++) {
    const tone = await tiles.nth(i).evaluate((t) => { scrollTo({ top: scrollY + t.getBoundingClientRect().top + 60, behavior: "instant" }); return t.getAttribute("data-tone"); });
    await expect(bar).toHaveAttribute("data-tone", tone!);
  }
  await page.goto("/pricing");
  await expect(bar).toHaveAttribute("data-tone", "light");
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`a double tap on Approve approves once and keeps the order at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(NURSERY);
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    const box = (await (async () => { const b = page.getByRole("button", { name: "Approve order", exact: true }); await b.scrollIntoViewIfNeeded(); return b.boundingBox(); })())!;
    for (let i = 0; i < 3; i++) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(90); }
    await expect(page.getByTestId("approved")).toBeVisible();
    await expect(total(page)).toHaveText("$396.00");
    expect(await events(page)).toEqual(["demo_started", "demo_completed"]);
  });
}

test("no page breaks its own security rules", async ({ page }) => {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { broken: seen });
    document.addEventListener("securitypolicyviolation", (e) => seen.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  for (const path of ROUTES) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => (window as unknown as { broken: string[] }).broken), path).toEqual([]);
  }
});

test("the button in the menu bar stays on one line, inside the window, on every common phone width", async ({ page }) => {
  await page.goto("/");
  for (let width = 304; width <= 430; width += 2) {
    await page.setViewportSize({ width, height: 800 });
    const [height, menuEnd] = await page.evaluate(() => [document.querySelector(".header-cta .btn")!.getBoundingClientRect().height, document.querySelector(".menu-btn")!.getBoundingClientRect().right]);
    expect(height, String(width)).toBeLessThan(42);
    expect(menuEnd, String(width)).toBeLessThanOrEqual(width);
  }
});

test("the three sample names share one row on every common phone width", async ({ page }) => {
  await page.goto("/demo");
  for (let width = 320; width <= 430; width += 2) {
    await page.setViewportSize({ width, height: 800 });
    const tops = await page.locator(".sample").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size, String(width)).toBe(1);
    const past = await page.locator(".samples").evaluate((e) => Math.max(...[...e.querySelectorAll(".sample")].map((b) => b.getBoundingClientRect().right)) - e.getBoundingClientRect().right);
    expect(past, `past the edge at ${width}`).toBeLessThanOrEqual(0);
  }
});

test("somebody who stops with the ten boxes on the screen sees ten", async ({ page }) => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto(CLEANING);
    await page.mouse.move(width / 2, height / 2);
    const two = page.locator('[data-reveal="set"]');
    // By hand, to the first place where the two added boxes are wholly on the screen, and no further.
    for (let i = 0; i < 200; i++) {
      const r = await two.evaluate((e) => e.getBoundingClientRect().bottom - innerHeight);
      if (r <= 0) break;
      await page.mouse.wheel(0, Math.min(Math.max(r, 40), 400));
      await page.waitForTimeout(30);
    }
    await expect.poll(() => two.evaluate((e) => Number(getComputedStyle(e).opacity)), { message: `${width}`, timeout: 2500 }).toBe(1);
  }
});

test("words never lie on the boxes in the dark picture", async ({ page }) => {
  await page.goto(CLEANING);
  for (const width of [320, 390, 768, 1024, 1100, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const [end, cartons] = await page.evaluate(() => {
      const words = document.createRange(), art = document.querySelector<HTMLImageElement>(".change-art img")!, pic = art.getBoundingClientRect();
      words.selectNodeContents(document.querySelector(".change")!);
      // The top of the first carton, measured on the two renders.
      return [Math.max(...[...words.getClientRects()].map((r) => r.bottom)), pic.top + pic.height * (/_phone-/.test(art.currentSrc) ? 0.27 : 0.31)];
    });
    expect(end, `${width}`).toBeLessThan(cartons);
  }
});

test("a phone on its side shows the headline, the way in and the tree together", async ({ page }) => {
  for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430]]) {
    await page.setViewportSize({ width, height });
    await page.goto(NURSERY);
    const area = async (what: string) => (await page.locator(what).first().boundingBox())!, button = await area(".poster-do .btn"), art = await area(".poster-art img"), lead = await area(".poster-lead");
    expect(button.y + button.height, `${width}`).toBeLessThanOrEqual(height);
    expect(art.y, `${width}`).toBeLessThan(height * 0.4);
    expect(lead.x + lead.width, `${width}`).toBeLessThanOrEqual(art.x + 1);
  }
});

test("Dana’s email breaks into the same six lines at every wide width", async ({ page }) => {
  await page.goto(NURSERY);
  for (const width of [1024, 1180, 1280, 1366, 1440, 1600, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => { const e = document.querySelector(".story-mail")!; return Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); }), `${width}`).toBe(6);
  }
});

test.describe("text that arrives on scroll", () => {
  const state = (page: Page) => page.locator("[data-reveal]").evaluateAll((els) => els.map((el) => Math.min(...[el, ...el.children].map((c) => Number(getComputedStyle(c).opacity)))));

  test("is all there before anyone scrolls, and all there after", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    expect((await state(page)).every((o) => o === 1)).toBe(true);
    await page.mouse.move(600, 400);
    let moved = 0;
    for (let i = 0; i < 95; i++) {
      await page.mouse.wheel(0, 160);
      await page.waitForTimeout(16);
      moved = Math.max(moved, await page.evaluate(() => document.getAnimations().length));
    }
    expect(moved).toBeGreaterThan(0);
    // Whatever the speed, nothing may stay hidden: a waiting block plays by itself within half a second.
    await expect.poll(async () => (await state(page)).every((o) => o === 1), { timeout: 2000 }).toBe(true);
    // Pictures lit by the scroll position are tied to it for good. Everything timed has to be over.
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.timeline === document.timeline && a.playState === "running").length)).toBe(0);
  });

  test("text on screen never goes away and comes back, and the keyboard never sets it moving", async ({ page }) => {
    const watch = () => page.evaluate(() => {
      const w = window as unknown as { blink: string[]; moved: string[] };
      w.blink = []; w.moved = [];
      const full = new Set<Element>();
      const look = () => {
        for (const el of document.querySelectorAll("[data-reveal]")) {
          const r = el.getBoundingClientRect();
          if (r.top >= innerHeight - 2 || r.bottom <= 0) continue;
          if (Number(getComputedStyle(el).opacity) < 0.99) { w.moved.push(el.textContent!.slice(0, 20)); if (full.has(el)) w.blink.push(el.textContent!.slice(0, 20)); }
          else full.add(el);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    const result = () => page.evaluate(() => { const w = window as unknown as { blink: string[]; moved: string[] }; return { blink: w.blink, moved: w.moved.length }; });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.mouse.move(200, 400);
    await watch();
    for (let i = 0; i < 110; i++) { await page.mouse.wheel(0, 150); await page.waitForTimeout(16); }
    const scrolled = await result();
    expect(scrolled.blink).toEqual([]);
    expect(scrolled.moved).toBeGreaterThan(0);
    await page.goto("/");
    await page.mouse.move(200, 400);
    await page.mouse.wheel(0, 20);
    await page.waitForTimeout(100);
    await watch();
    for (let i = 0; i < 45; i++) { await page.keyboard.press("Tab"); await page.waitForTimeout(20); }
    expect(await result()).toEqual({ blink: [], moved: 0 });
  });

  test("a jump, the End key and reduced motion show finished text at once", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.querySelector(".closing")!.scrollIntoView());
    expect((await state(page)).every((o) => o === 1)).toBe(true);
    await page.goto("/");
    await page.keyboard.press("End");
    await page.waitForFunction(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2);
    expect((await state(page)).every((o) => o === 1)).toBe(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.mouse.move(600, 400);
    for (let i = 0; i < 25; i++) {
      await page.mouse.wheel(0, 300);
      expect((await state(page)).every((o) => o === 1)).toBe(true);
    }
  });

  test("never touches a form, a price, an order or a legal page", async ({ page }) => {
    for (const r of ROUTES) {
      await page.goto(r);
      expect(await page.locator("[data-reveal] :is(input, select, textarea, table, .demo, [aria-live]), :is(form, table, .demo) [data-reveal]").count(), r).toBe(0);
      if (r === "/privacy" || r === "/terms") await expect(page.locator("main [data-reveal]")).toHaveCount(0);
    }
  });
});

test.describe("footer", () => {
  test("every group, a plain note about what is made up, and a way back to the top", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/pricing");
    const foot = page.getByRole("contentinfo");
    for (const [g, links] of [
      ["Products", ["Quotes", "Orders", "Bills", "Collections", "The complete package"]], ["Learn", ["How it works", "Pricing", "Demo", "Workflows", "Savings", "Compare", "Security"]],
      ["Industries", ["Packaging", "Cleaning supplies", "Electrical supplies", "Wholesale nurseries"]], ["Company", ["About", "Contact", "Site map", "Privacy", "Terms"]],
    ] as const) await expect(foot.getByRole("list", { name: g }).getByRole("link")).toHaveText([...links]);
    await expect(foot).toContainText("The product pictures are computer-made and don’t show real stock.");
    await foot.getByRole("link", { name: "Back to top" }).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    for (const h of await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")))) expect(h).toMatch(/^tel:\+1\d{10}$/);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the words, prices, pages and the question are all there", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Pricing" })).toBeVisible();
    await nav.getByText("Products", { exact: true }).click();
    await expect(nav.getByRole("link", { name: /^Bills/ })).toBeVisible();
    // The opening is the picture, the email, the order it becomes and the four steps, one under the other, and the four jobs are links.
    await expect(page.locator(".bench-art img")).toBeVisible();
    await expect(page.locator(".bench-mail")).toBeVisible();
    for (const p of await page.locator(".bench-tag, .bench-says > li").all()) { await expect(p).toBeVisible(); await expect(p).toHaveCSS("opacity", "1"); }
    for (const s of await page.locator(".sheet").all()) await expect(s).toBeVisible();
    // Choosing jobs is a plain form that carries the choice to the contact page.
    await nav.locator('a[href="/products"]').click();
    await expect(page).toHaveURL(/\/products$/);
    await expect(page.locator(".scope .jobs-all")).toBeHidden();
    await page.locator(".scope").getByRole("checkbox", { name: /^Bills/ }).check();
    await page.locator(".scope").getByRole("checkbox", { name: /^Orders/ }).check();
    await page.locator(".scope").getByRole("button", { name: "Talk about these jobs" }).click();
    await expect(page).toHaveURL(/\/contact\?services=orders&services=bills$/);

    await page.goto(NURSERY);
    for (const s of ["MAP-15", "MAP-24", "$240.00", "$301.00"]) await expect(page.locator(".demo").getByText(s).first()).toBeVisible();
    await expect(page.locator(".demo noscript p")).toHaveText("Turn on JavaScript to choose a size and approve this order.");
    await expect(page.locator(".demo noscript p")).toBeVisible();
    await page.locator(".demo").getByRole("link", { name: /the big Japanese maples/ }).first().click();
    await expect(page.getByText("Which maple did Dana mean?")).toBeInViewport();
    // The story is a plain list, every line of the order shows, and what is folded opens without a script.
    await expect(page.locator(".demo .matched").getByText("LAV-01")).toBeVisible();
    await page.getByText("Read Dana’s email").first().click();
    await expect(page.getByTestId("demo-email").first()).toBeVisible();
    expect(await page.locator(".story-step :is(.story-shot, .story-line)").evaluateAll((s) => s.every((x) => getComputedStyle(x).opacity === "1"))).toBe(true);
    await page.goto("/pricing");
    await expect(page.locator(".fees")).toContainText("$1,500");
    await page.getByText("When do we pay for Orders?").click();
    await expect(page.getByText(FAQ.find((f) => f.q === "When do we pay for Orders?")!.a)).toBeVisible();
    // Buttons that need a script are not there without one.
    await page.goto("/savings");
    for (const b of await page.locator(".needs-js").all()) await expect(b).toBeHidden();
  });
});

test("retyping a number in the calculator moves nothing", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/savings");
    const field = page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ });
    const places = () => page.locator("#calculator").evaluate((el) => [...el.querySelectorAll(".sheet-row, .sheet-out, .results > div")].map((x) => Math.round(x.getBoundingClientRect().top - el.getBoundingClientRect().top)));
    const before = await places();
    await field.click();
    await field.press("End");
    for (const k of ["Backspace", "Backspace", "6"]) { await field.press(k); expect(await places(), `${width} ${k}`).toEqual(before); }
    await field.press("Backspace");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    expect(await places(), `${width} with the error up`).toEqual(before);
  }
});

test("the amber words keep their mark after a click, and a turned tablet shows no menu nobody opened", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo#sample-nursery");
  await page.locator(".ask").first().click();
  await page.waitForTimeout(150);
  await expect(page.locator(".check[data-lit]")).toHaveCount(1);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => {
    const w = window as unknown as { ghost: number };
    w.ghost = 0;
    const nav = document.querySelector(".main-nav")!;
    const look = () => { const c = getComputedStyle(nav); if (innerWidth < 960 && c.visibility === "visible" && Number(c.opacity) > 0) w.ghost++; requestAnimationFrame(look); };
    look();
  });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(350);
  expect(await page.evaluate(() => (window as unknown as { ghost: number }).ghost)).toBe(0);
});

test("browser text at 200% on a phone wraps instead of pushing the page sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 32 } });
  for (const r of ROUTES) {
    await page.goto(r);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("32px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), r).toBeLessThanOrEqual(0);
  }
});

test("browser text at 200% on a phone leaves every label room for whole words", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 32 } });
  // Text squeezed beside a figure runs one letter to a line. No page may do that, before or after its buttons have been used.
  const squeezed = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("main dt, main dd, main p, main h2, main h3, main h4, main label")].flatMap((e) => {
    if (!e.getClientRects().length || e.closest(".sr-only, table")) return [];
    const g = document.createRange();
    const words = [...e.childNodes].filter((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 5);
    return words.flatMap((n) => { g.selectNodeContents(n); const lines = new Set([...g.getClientRects()].map((r) => Math.round(r.top))).size, long = (n.textContent ?? "").trim().length; return long / lines < 3.2 ? [`${lines} lines: ${n.textContent}`] : []; });
  }));
  await page.goto("/workflows#quotes");
  await page.getByText("I’ll answer it").click();
  expect(await squeezed()).toEqual([]);
  await page.goto("/workflows#collections");
  await page.getByRole("button", { name: "Check the payment" }).click();
  expect(await squeezed()).toEqual([]);
  for (const r of ["/workflows#bills", "/workflows#orders", "/demo", "/demo#sample-cleaning", "/demo#sample-packaging", "/"]) {
    await page.goto("about:blank");
    await page.goto(r);
    expect(await squeezed(), r).toEqual([]);
  }
});

test("what a page shows fits in the first trip over a slow line", async ({ request }) => {
  // A server sends about 14.6 KB before it has to wait for an answer. One byte more costs a phone another 150 ms, and it has done so before.
  for (const url of ROUTES) {
    const file = await (await request.get(url)).text(), shown = file.slice(0, file.indexOf("self.__next_f"));
    expect(gzipSync(shown).length, url).toBeLessThan(13_800);
    // The scripts' own data comes after everything there is to read. The home page tells the whole story, so there it may take a second trip. Nowhere else.
    expect(gzipSync(file).length, `${url}, whole file`).toBeLessThan(url === "/" ? 21_500 : 13_800);
  }
});

test("the first Tab after opening the phone menu goes into the menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator(".nav-group summary").first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("link", { name: "BetterDesk" }).first()).toBeFocused();
});

test("whatever gets the focus is on the screen, and a tap never throws the page", async ({ page }) => {
  const seen = () => page.evaluate(() => { const r = document.activeElement!.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight && r.height > 0; });
  for (const [width, height] of [[390, 844], [320, 256], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    await page.goto("about:blank");
    await page.goto("/demo#sample-packaging");
    await page.getByRole("button", { name: "Yes, 12 bundles" }).focus();
    await page.keyboard.press("Space");
    await page.locator(".demo .approve").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("approved")).toBeVisible();
    expect(await seen(), `approved ${width}`).toBe(true);
    await page.getByRole("button", { name: "Start again" }).focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    expect(await seen(), `again ${width}`).toBe(true);
    await page.goto("/workflows#collections");
    await page.getByRole("button", { name: "Check the payment" }).focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    expect(await seen(), `payment ${width}`).toBe(true);
  }
  // Approve pressed near the bottom of the window: the page goes no further than it takes to read the answer.
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("about:blank");
  await page.goto("/demo#sample-packaging");
  await page.getByRole("button", { name: "Yes, 12 bundles" }).click();
  await page.locator(".demo .approve").evaluate((e) => window.scrollBy({ top: e.getBoundingClientRect().bottom - innerHeight + 12, behavior: "instant" }));
  const before = await page.evaluate(() => scrollY);
  await page.locator(".demo .approve").click();
  await page.waitForTimeout(900);
  await expect(page.getByTestId("approved")).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollY) - before).toBeLessThan(200);
});

test("nothing moves under somebody who is typing", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("about:blank");
    await page.goto("/demo#sample-cleaning");
    await page.getByText(CHANGE).click();
    const top = (sel: string) => page.locator(sel).first().evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
    const from = await top(".demo .approve"), box = page.getByRole("textbox", { name: /How many boxes/ });
    for (const n of ["1", "10"]) { await box.fill(n); await page.waitForTimeout(n === "1" ? 0 : 750); expect(await top(".demo .approve"), `${n} at ${width}`).toBe(from); }
    await page.goto("/savings");
    const line = await top("#calculator details"), orders = page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ });
    // A pause on 1, an empty box, a small number, and more than a thousand orders a month.
    for (const n of ["1", "", "8", "100", "25"]) { await orders.fill(n); await page.waitForTimeout(750); expect(Math.abs(await top("#calculator details") - line), `${n} orders at ${width}`).toBeLessThanOrEqual(2); }
  }
});

test("every zero is a plain oval: no monospace face and no slashed-zero setting anywhere", async ({ page }) => {
  for (const r of [...ROUTES, "/no-such-page-here"]) {
    await page.goto(r);
    await page.evaluate(() => document.fonts.ready);
    const bad = await page.evaluate(() => {
      const out = new Set<string>();
      for (const el of document.querySelectorAll("body, body *")) {
        const s = getComputedStyle(el);
        if (/mono|courier|consolas|menlo/i.test(s.fontFamily)) out.add(`${el.tagName} ${s.fontFamily}`);
        if (/slashed-zero/.test(s.fontVariantNumeric) || /"zero"(?! 0)/.test(s.fontFeatureSettings)) out.add(`${el.tagName} ${s.fontVariantNumeric} ${s.fontFeatureSettings}`);
      }
      return [...out];
    });
    expect(bad, r).toEqual([]);
  }
});

test("a new page opens at the top and Back returns to the same place", async ({ page }) => {
  await page.goto("/");
  const link = page.locator('footer a[href="/pricing"]');
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(1000);
  await link.click();
  await expect(page.getByRole("heading", { level: 1, name: "What BetterDesk costs." })).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: /^Spend less time/ })).toBeAttached();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 40);
});

test.describe("contact form", () => {
  test.beforeEach(async ({ request }) => { test.skip(!(await (await request.get("/contact")).text()).includes("<form"), "This build has the form off."); });
  // Every reply here is made up by the test. Nothing reaches a server, a database or an inbox.
  const answers = { Name: "Sam Sample", Company: "Example Supply", "Work email": "sam@example.com", "What do you sell?": "Sample goods" };
  const fill = async (page: import("@playwright/test").Page) => {
    for (const [label, value] of Object.entries(answers)) await page.locator("form").getByLabel(label, { exact: true }).fill(value);
    await page.locator("form").getByRole("checkbox", { name: "Bills" }).check();
    await page.getByLabel("Current system").selectOption({ index: 1 });
    await page.getByLabel(/^Anything else\?/).fill("A made-up note.");
  };

  test("a name typed before the scripts are ready is kept", async ({ page }) => {
    let open = () => {};
    const ready = new Promise<void>((go) => { open = go; });
    await page.route("**/_next/static/**/*.js", async (r) => { await ready; await r.continue(); });
    await page.goto("/contact", { waitUntil: "commit" });
    await page.getByLabel("Name", { exact: true }).fill("Sam");
    open();
    await page.waitForLoadState("load");
    await page.waitForTimeout(400);
    await page.locator("form").getByLabel("Company").fill("Example Nursery");
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Sam");
  });

  test("missing answers are listed with links, and nothing already typed is lost", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator(".err")).toHaveCount(0);
    await page.locator("form").getByLabel("Company", { exact: true }).fill("Example Supply");
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByText("Please fix these 4 fields:")).toBeVisible();
    await expect(page.locator(".err").filter({ hasText: /phone/i })).toHaveCount(0);
    await page.getByRole("alert").getByRole("link", { name: "Work email" }).click();
    await expect(page.getByLabel("Work email")).toBeFocused();
    await expect(page.locator("form").getByLabel("Company", { exact: true })).toHaveValue("Example Supply");
  });

  test("a failed send keeps every answer, and trying again reuses the same attempt", async ({ page }) => {
    const attempts: string[] = [];
    let fail = true;
    await page.route("**/api/inquiry", async (r) => {
      attempts.push(r.request().postDataJSON().attempt);
      await new Promise((d) => setTimeout(d, 150));
      await r.fulfill(fail ? { status: 502, json: { ok: false, code: "failed" } } : { status: 200, json: { ok: true } });
    });
    await page.goto("/contact");
    await fill(page);
    await page.getByRole("button", { name: "Send inquiry" }).dblclick();
    await expect(page.getByTestId("inquiry-failed")).toBeVisible();
    expect(attempts).toHaveLength(1);
    for (const [label, value] of Object.entries(answers)) await expect(page.locator("form").getByLabel(label, { exact: true })).toHaveValue(value);
    await expect(page.getByLabel(/^Anything else\?/)).toHaveValue("A made-up note.");
    await expect(page.locator("form").getByRole("checkbox", { name: "Bills" })).toBeChecked();
    await expect(page.getByLabel("Current system")).not.toHaveValue("");
    expect(page.url()).not.toContain("Sample");
    fail = false;
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByRole("status").filter({ hasText: /./ })).toBeFocused();
    expect(attempts).toHaveLength(2);
    expect(attempts[1]).toBe(attempts[0]);
  });
});

test.describe("used before the scripts are ready", () => {
  /** Holds every script file back until told to let go. */
  async function slowly(page: Page, route: string) {
    let open = () => {};
    const ready = new Promise<void>((go) => { open = go; });
    await page.route("**/_next/static/**/*.js", async (r) => { await ready; await r.continue().catch(() => undefined); });
    await page.goto(route, { waitUntil: "commit" });
    await page.locator("footer").waitFor();
    return open;
  }

  test("a size picked early counts, and the order can be approved", async ({ page }) => {
    const open = await slowly(page, NURSERY);
    await page.getByRole("radio", { name: /MAP-24/ }).check();
    await expect(total(page)).toHaveText("$301.00");
    open();
    await expect(total(page)).toHaveText("$541.00");
    await expect(page.getByTestId("answer-line")).toContainText("MAP-24");
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await expect(page.getByTestId("approved")).toBeVisible();
  });

  test("a number typed early is part of the sum", async ({ page }) => {
    const open = await slowly(page, "/savings");
    await page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ }).fill("30");
    await expect(page.getByTestId("calc-after")).toHaveText("$450.50");
    open();
    // 30 × 10 × 21 ÷ 60 × $27 × 60% − $400
    await expect(page.getByTestId("calc-after")).toHaveText("$1,301.00");
    await expect(page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ })).toHaveValue("30");
  });

  test("a job, a change and a moved slider all count when they came early, on top of what the address says", async ({ page }) => {
    const ticked = () => page.locator("main input[name=services]:checked").evaluateAll((l) => l.map((e) => (e as HTMLInputElement).value));
    let open = await slowly(page, "/pricing");
    await page.getByRole("checkbox", { name: /^Quotes/ }).check();
    await page.getByRole("checkbox", { name: /^Collections/ }).check();
    open();
    await expect(page.getByTestId("scope")).toContainText("Quotes and Collections");
    await expect(page).toHaveURL(/\?services=quotes,collections$/);
    await page.getByRole("checkbox", { name: /^Bills/ }).check();
    expect(await ticked()).toEqual(["quotes", "bills", "collections"]);

    open = await slowly(page, "/contact?services=orders#call");
    await page.getByRole("checkbox", { name: "Bills" }).check();
    open();
    await expect(page).toHaveURL(/\?services=orders,bills#call$/);
    await expect.poll(ticked).toEqual(["orders", "bills"]);

    open = await slowly(page, "/");
    await page.getByRole("slider", { name: /emailed orders a day/ }).fill("30");
    open();
    await expect(page.getByTestId("back-hours")).toContainText("63");

    open = await slowly(page, "/products/orders");
    await page.getByRole("radio", { name: CHANGE }).check();
    open();
    await page.getByRole("textbox", { name: "How many boxes should the order show now?" }).fill("10");
    await page.getByRole("button", { name: "Approve change", exact: true }).click();
    await expect(page.getByTestId("approved")).toContainText("10 boxes on one order, for Friday.");
  });

  test("the story can be read while the scripts are missing", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await slowly(page, NURSERY);
    await page.locator(".story-run").scrollIntoViewIfNeeded();
    const boxes = await page.locator(".story-step").evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom]; }));
    expect(boxes).toHaveLength(3);
    expect(boxes[1][0]).toBeGreaterThanOrEqual(boxes[0][1]);
    expect(boxes[2][0]).toBeGreaterThanOrEqual(boxes[1][1]);
  });
});

test.describe("what a screen reader hears in the demo", () => {
  test("each answer is spoken once, and the result takes the focus", async ({ page }) => {
    await page.goto("/demo#sample-nursery");
    const said = page.locator(".demo [role=status]");
    await expect(page.getByRole("radio", { name: /MAP-15/ })).toBeVisible();
    await expect(said).toHaveText("");
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    await expect(said).toHaveText(/15 gal.* chosen at \$95\.00\. Total \$396\.00\./);
    await page.getByRole("button", { name: "Approve order", exact: true }).click();
    await expect(page.locator(":focus")).toContainText("Approved. In a real setup, this would now go into your system.");
    await page.getByRole("button", { name: "Start again" }).click();
    await expect(said).toHaveText("Started this order again.");
    await page.getByRole("button", { name: "Cleaning supplies" }).click();
    await expect(said).toHaveText("Cleaning supplies sample order.");
    await page.getByRole("radio", { name: CHANGE }).check();
    await page.getByRole("textbox", { name: /How many boxes/ }).fill("18");
    await expect(said).toHaveText("That counts both emails. They changed the first order.");
    await page.getByRole("textbox", { name: /How many boxes/ }).fill("10");
    await expect(said).toHaveText("10 boxes. $74.00 becomes $92.50.");
    await page.getByRole("radio", { name: "Ignore it as a duplicate" }).check();
    await expect(page.locator(":focus")).toContainText("Ignored as a duplicate. Nothing was approved.");
  });

  test("the arrow keys never stop an order by accident", async ({ page }) => {
    await page.goto("/demo");
    await page.getByRole("button", { name: "Cleaning supplies" }).click();
    const fresh = page.getByRole("radio", { name: CHANGE }), stop = page.getByRole("radio", { name: "Ignore it as a duplicate" });
    await fresh.focus();
    await page.keyboard.press("Space");
    await expect(fresh).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(stop).toBeFocused();
    await expect(stop).not.toBeChecked();
    await expect(page.getByTestId("stopped")).toHaveCount(0);
    await page.keyboard.press("Space");
    await expect(page.getByTestId("stopped")).toBeVisible();
  });
});

test("the calculator says its result once the typing stops", async ({ page }) => {
  await page.goto("/savings");
  const said = page.locator("#calculator [role=status]");
  await expect(said).toHaveText("");
  await page.locator("#calculator").getByRole("textbox", { name: /^Orders a day/ }).fill("30");
  await expect(said).toHaveText("63 hours saved each month. $1,301.00 a month after the fee, before setup.");
});

test("on paper every fold is open and no label lies on the picture", async ({ page }) => {
  await page.goto(NURSERY);
  await page.emulateMedia({ media: "print" });
  const art = await page.locator(".poster-art picture img").first().boundingBox(), tag = await page.locator(".match").boundingBox();
  expect(tag!.y).toBeGreaterThanOrEqual(art!.y + art!.height - 1);
  await page.goto("/pricing");
  const folded = await page.locator("main details").evaluateAll((l) => l.filter((d) => d.getBoundingClientRect().height < d.querySelector("summary")!.getBoundingClientRect().height + 8).length);
  expect(folded).toBe(0);
});

test("with forced colours every button and choice has an edge", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/demo");
  const bare = await page.locator(".btn, .pick").evaluateAll((l) => l.filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).borderTopWidth) < 1).map((e) => e.textContent));
  expect(bare).toEqual([]);
});
