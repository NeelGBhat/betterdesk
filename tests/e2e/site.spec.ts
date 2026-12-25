import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/how-it-works", "/demo", "/pricing", "/industries/wholesale-nurseries", "/security", "/about", "/contact", "/privacy", "/terms"];
const WIDTHS = [320, 360, 768, 1280, 1600];
const events = (page: Page) => page.evaluate(() => (window as unknown as { __bdEvents?: string[] }).__bdEvents ?? []);
const axe = async (page: Page) => {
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
    await expect(page.getByText("This page isn’t here. Go to the home page or talk to us.")).toBeVisible();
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
      "A new service for small wholesalers.",
      "BetterDesk reads each order, matches it to your item codes and gets it ready for your system. Your team approves every one.",
      "Dana’s order is ready, except for one line. Pick the maple, then approve it.",
      "Common names, botanical names and shorthand can all lead to the same item on your list.",
      "300 boxes ÷ 25 in a bundle = 12 bundles. You confirm it.",
      "Same PO number as yesterday? It asks before anything goes in twice.",
      "A person on your team approves every order. Always.",
      "BetterDesk does not guess when something is unclear. It asks. Nothing is entered until someone on your team approves it.",
      "We agree on the target in writing before work starts, then test BetterDesk on your own past orders.",
      "We set it up and test it on those orders. If it misses the target, you get back everything you paid for setup.",
      "Setup is $1,500. The first two clients pay $750. Month to month, up to 1,000 orders.",
      "In 15 minutes we’ll tell you honestly whether BetterDesk can handle it.",
      "Demo with made-up orders.",
    ]) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
    for (const h of ["They write it their way. You get it in yours.", "Now you’re the order desk.", "“And the purple stuff again.”", "What could it save you? Use your own numbers.", "Accurate on your orders, or your setup fee back.", "Your customers keep emailing. Your team stops typing.", "Simple pricing.", "Tell us about your messiest order."]) {
      await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
    }
    const compare = page.getByRole("table", { name: "Three ways to handle emailed orders" });
    await expect(compare.getByRole("row", { name: /When a line is unclear/ })).toContainText("It stops and asks your team");
    // Nothing offers to book a time while there is no booking page.
    await expect(page.getByRole("link", { name: "Talk to us" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Book a/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Try the demo" }).first()).toBeVisible();
  });

  test("pricing page shows the full offer, terms and questions", async ({ page }) => {
    await page.goto("/pricing");
    const cards = page.locator(".prices > li");
    await expect(cards).toHaveText([/Monthly service\s*\$400\s*a month, for up to 1,000 orders\./, /Setup for the first two clients\s*\$750.*Setup, all other clients\s*\$1,500/s]);
    // Every answer is in the page before anyone opens it, and opens with one press.
    for (const q of await page.locator(".faq summary").all()) await q.click();
    for (const t of [
      "Half of setup is paid upfront and half at go-live.", "The monthly fee starts the month after go-live.", "Month to month, with 30 days’ notice.",
      "Before work starts, both sides agree in writing on an accuracy target. If the trial misses it, you get back everything you paid for setup.",
      "Up to 1,000 orders a month are included. Above that, we agree on a new price.", "Custom reports or extra systems are quoted separately.",
      "Setup for your five most common order formats.", "An item list that connects your customers’ wording to your item codes.", "An approval screen where your team checks every order.",
      "Entry into your system by a method we agree on.", "Training for your team.", "Monitoring, fixes, new formats and item updates each month.", "A monthly report of time saved and corrections made.",
      "Is there a long contract?", "No. It is month to month with 30 days’ notice.", "What if we get few orders?", "Below about 10 a day, it probably isn’t worth it, and we’ll tell you.",
      "When do we pay?", "Half of setup to start, half when it goes live. Monthly fees begin the month after.", "What if it isn’t accurate enough?",
      "We agree on a target in writing before work starts. If the trial misses it, you get back everything you paid for setup.", "What costs extra?", "Custom reports, extra systems and more than 1,000 orders a month.",
    ]) await expect(page.getByText(t, { exact: true })).toBeVisible();
  });

  test("no page shows a price that is not on the price list", async ({ page }) => {
    // The offer, the two maples, and Dana's made-up receipt on the walk-through.
    const allowed = new Set(["$750", "$1,500", "$400", "$95.00", "$240.00", "$6.50", "$18.00", "$5.75", "$78.00", "$108.00", "$115.00", "$396.00"]);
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
    await expect(page.locator("h1")).toHaveText("Plant orders. No retyping.");
    await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
    await page.goto("/security");
    await expect(page.getByText("This website’s demo uses made-up data and does not accept real orders.")).toBeVisible();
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
      const approve = page.getByRole("button", { name: "Approve", exact: true });
      expect(await emailText(page)).toBe("Hi, can we get 12 lavender 1 gal, 6 boxwood 5 gal, 20 blue fescue 1 gal, and one of the big Japanese maples? Need it Thursday. Thanks, Dana, Example Landscaping");
      await expect(page.locator(".demo").getByText("Two sizes could match")).toBeVisible();
      await expect(total(page)).toHaveText("$301.00");
      await expect(page.getByText("The maple isn’t in it yet.")).toBeVisible();
      await expect(approve).toBeDisabled();
      await expect(page.getByText("Choose a size before you approve.")).toBeVisible();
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
      await page.getByRole("button", { name: "Packaging" }).click();
      expect(await emailText(page)).toBe("PO 1042. Please send 300 of the 12x12x12 boxes and 2 cases clear tape. Example Shipping Co.");
      await expect(page.getByText("Please confirm 12 bundles")).toBeVisible();
      await expect(page.getByText("300 ÷ 25 = 12 bundles")).toBeVisible();
      await expect(total(page)).toHaveText("$378.00");
      const approve = page.getByRole("button", { name: "Approve", exact: true });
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
      await expect(page.getByRole("button", { name: "Nursery" })).toHaveAttribute("aria-pressed", "true");
      await expect(total(page)).toHaveText("$301.00");
      await page.getByRole("button", { name: "Packaging" }).click();
      await expect(box).not.toBeChecked();
    });

    test("cleaning: quantity rules, removal and both totals", async ({ page }) => {
      await page.getByRole("button", { name: "Cleaning supplies" }).click();
      expect(await emailText(page)).toBe("Same PO as yesterday I think, 7731. 10 boxes large nitrile gloves and the purple stuff again. Example Property Services");
      await expect(page.locator(".demo").getByText("PO 7731 was already used yesterday. Is this a duplicate?")).toBeVisible();
      await expect(page.getByText("No clear match on your list")).toBeVisible();
      const approve = page.getByRole("button", { name: "Approve", exact: true });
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
      await page.getByRole("radio", { name: "Stop, it’s a duplicate." }).check();
      await expect(page.getByTestId("stopped")).toContainText("Stopped as a duplicate. Nothing was approved.");
      await expect(page.getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
      await expect(page.getByRole("radio", { name: "New order" })).toBeDisabled();
      await expect(page.getByTestId("approved")).toHaveCount(0);
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      expect(await events(page)).toEqual(["demo_started"]);
      await axe(page);
      await page.getByRole("button", { name: "Start again" }).click();
      await expect(page.getByRole("button", { name: "Nursery" })).toBeFocused();
      await expect(total(page)).toHaveText("$301.00");
      await page.getByRole("button", { name: "Cleaning supplies" }).click();
      await expect(page.getByRole("radio", { name: "New order" })).toBeEnabled();
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    });

    test("the demo sends nothing over the network", async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => { if (r.method() !== "GET" || r.url().includes("/api/")) sent.push(`${r.method()} ${r.url()}`); });
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await page.getByRole("button", { name: "Approve", exact: true }).click();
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
      await expect(page.getByTestId("calc-cover")).toHaveText("At these numbers, the $1,500 setup is covered in about 4 months.");
      await expect(after(page)).toHaveText("$450.50");
      await expect(page.getByText("This is an estimate using your numbers, not a promise.")).toBeVisible();
      expect(await events(page)).toEqual([]);

      const orders = page.getByLabel(/Orders a day/);
      const share = page.getByLabel(/Share of typing time saved/);
      await orders.fill("0");
      await expect(after(page)).toHaveText("−$400.00");
      await expect(page.getByText("At this volume, BetterDesk probably isn’t worth it yet.")).toBeVisible();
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
        // No number is shown for a number that is not there. Only the fixed monthly price stays.
        await expect(result.locator("dd").filter({ hasText: "No result yet" })).toHaveCount(4);
        await expect(page.getByTestId("calc-says")).toHaveText("Fix the marked numbers to see a result.");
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
    await page.locator("main").getByRole("link", { name: "Talk to us" }).first().click();
    await expect(page).toHaveURL(/\/contact#call$/);
    // Without a booking link the button leads to the phone number, and nothing there pretends to be a calendar.
    await expect(page.locator("#call")).toBeInViewport();
    await expect(page.locator("#call")).toContainText("15");
    expect(await events(page)).not.toContain("book_call_clicked");
  });
  test("industry page → how it works → calculator → inquiry", async ({ page }) => {
    await page.goto("/industries/wholesale-nurseries");
    await page.getByRole("link", { name: "How it works, step by step" }).click();
    await expect(page).toHaveURL(/\/how-it-works$/);
    await page.getByRole("link", { name: "Estimate what it could save" }).click();
    await expect(page).toHaveURL(/\/pricing#calculator$/);
    await expect(page.getByRole("heading", { name: /What could it save you/ })).toBeInViewport();
    await page.locator("main").getByRole("link", { name: "Talk to us" }).last().click();
    await expect(page).toHaveURL(/\/contact#call$/);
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

test.describe("phone menu", () => {
  test("phone: the menu opens, closes with Escape and leads to a page", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/pricing");
    const menu = page.getByRole("button", { name: "Menu" });
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav).toBeHidden();
    await menu.click();
    await expect(nav.getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
    await axe(page);
    // The page behind the menu can neither be scrolled nor reached with the keyboard.
    await expect(page.locator("#main")).toHaveAttribute("inert", "");
    for (let i = 0; i < 9; i++) { await page.keyboard.press("Tab"); expect(await page.evaluate(() => !document.activeElement?.closest("#main, footer"))).toBe(true); }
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

test.describe("which maple: words, check and pictures", () => {
  const phrase = (page: Page) => page.locator(".demo").getByRole("link", { name: /the big Japanese maples/ }).first();

  test("the marked words lead to their check by keyboard, and nothing is chosen on the way", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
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
    await expect(page).toHaveURL(/\/$/);
  });

  test("the green check appears only after a person approves", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    await expect(page.locator(".demo .ink-check")).toHaveCount(0);
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.locator(".demo .ink-check")).toBeVisible();
    await page.waitForTimeout(600);
    await expect(page.locator(".demo .ink-check")).toBeVisible();
  });

  test("each width downloads one opening picture, made for it", async ({ browser }) => {
    for (const [width, crop] of [[390, "phone-"], [767, "phone-"], [768, "lineup-"], [1440, "lineup-"]] as const) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const pics: string[] = [];
      page.on("request", (r) => { if (/\/photos\/(phone|lineup)-/.test(r.url())) pics.push(r.url().split("/").pop()!); });
      await page.goto("/", { waitUntil: "networkidle" });
      expect(pics, String(width)).toHaveLength(1);
      expect(pics[0]).toContain(crop);
      await page.close();
    }
  });

  test("the order works with every picture blocked", async ({ page }) => {
    await page.route("**/*", (r) => (r.request().resourceType() === "image" ? r.abort() : r.continue()));
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Try the demo" })).toBeVisible();
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.getByTestId("approved")).toBeVisible();
  });

  test("reduced motion keeps every result and drops the movement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Packaging" }).click();
    await expect(total(page)).toHaveText("$378.00");
    await page.getByRole("button", { name: "Start again" }).click();
    await page.getByRole("radio", { name: /MAP-24/ }).check();
    await page.getByRole("button", { name: "Approve", exact: true }).click();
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

  for (const [width, height] of [[1440, 900], [390, 844], [844, 600]]) {
    test(`follows the scroll in both directions at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const lines = [/LAV-01.*12 × \$6\.50 = \$78\.00/s, /BOX-05.*6 × \$18\.00 = \$108\.00/s, /FES-01.*20 × \$5\.75 = \$115\.00/s, /Which one is “big”\?/];
      for (const i of [0, 1, 2, 3, 1, 0]) {
        await go(page, (i + 0.5) / 4);
        await expect(run(page)).toHaveAttribute("data-step", String(i));
        const on = page.locator(".story-step[data-on]");
        await expect(on).toHaveCount(1);
        await expect(on).toHaveText(lines[i]);
        await expect(on).toHaveCSS("opacity", "1");
        await expect(on.locator(".story-line")).toBeInViewport({ ratio: 1 });
        // The picture has real room, and the email it explains is on the same screen.
        expect((await on.locator("img").boundingBox())!.height).toBeGreaterThan(120);
        await expect(page.locator(".story-mail .part[data-on]")).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test("is a plain list, with every line readable, when less movement is asked for or the window is very short", async ({ page }) => {
    const plain = async () => {
      expect(await run(page).evaluate((e) => getComputedStyle(e.querySelector(".story-pin")!).position)).toBe("static");
      expect(await page.locator(".story-step").evaluateAll((s) => s.map((x) => getComputedStyle(x).opacity))).toEqual(["1", "1", "1", "1"]);
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await plain();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 800, height: 400 });
    await page.goto("/");
    await plain();
  });
});

test("the codes under the opening always end up readable, scrolled to or not", async ({ page }) => {
  for (const [width, height, shown] of [[1440, 900, 7], [820, 1180, 7], [390, 844, 5], [390, 560, 5], [320, 640, 5]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(".codes").scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect(page.locator(".codes li:visible")).toHaveCount(shown);
    await expect.poll(() => page.locator(".codes li:visible :is(.code, .say)").evaluateAll((c) => c.every((x) => getComputedStyle(x).opacity === "1"))).toBe(true);
    // The words themselves, not their boxes: none leaves the window and none touches another.
    const words = await page.locator(".codes li:visible").evaluateAll((l) => l.map((x) => { const g = document.createRange(); g.selectNodeContents(x); const r = g.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, text: x.textContent }; }));
    for (const w of words) { expect(w.l, `${width}: ${w.text}`).toBeGreaterThanOrEqual(0); expect(w.r, `${width}: ${w.text}`).toBeLessThanOrEqual(width); }
    for (const [i, x] of words.entries()) for (const y of words.slice(i + 1)) expect(x.l < y.r && y.l < x.r && x.t < y.b && y.t < x.b, `${width}: ${x.text} stands clear of ${y.text}`).toBe(false);
  }
});

test("tabbing through the bar never moves the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/pricing");
  await page.evaluate(() => { scrollTo({ top: 1500, behavior: "instant" }); document.querySelector<HTMLElement>(".site-header a")!.focus({ preventScroll: true }); });
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => [scrollY, !!document.activeElement?.closest(".site-header")])).toEqual([1500, true]);
  }
});

for (const path of ["/", "/industries/wholesale-nurseries"]) test(`“Try the demo” takes the keyboard along on ${path}`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(path);
  await page.locator("main .btn-primary").first().focus();
  await page.keyboard.press("Enter");
  const demo = new URL(await page.locator("main .btn-primary").first().evaluate((a: HTMLAnchorElement) => a.href)).hash;
  await expect.poll(() => page.evaluate((h) => Math.round(Math.abs(document.querySelector(h)!.getBoundingClientRect().top)), demo)).toBeLessThanOrEqual(1);
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Nursery" })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test("the open phone menu can be read with stronger contrast on", async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, contrast: "more" });
  const page = await c.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: /menu/i }).click();
  await expect(page.locator(".bar-glass")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await c.close();
});

test("the story stands clear of its heading when it is a plain list", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  expect(await page.locator(".story-in").evaluate((s) => s.getBoundingClientRect().top - s.closest("section")!.querySelector("h2")!.getBoundingClientRect().bottom)).toBeGreaterThan(24);
});

test("very large numbers stay on one line in the calculator", async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const inputs = page.locator(".sheet-row input");
    for (const [i, v] of ["999", "100", "30", "500", "100"].entries()) await inputs.nth(i).fill(v);
    const out = page.getByTestId("calc-after");
    await expect(out).toHaveText("$24,974,600");
    expect(await out.evaluate((e: HTMLElement) => e.scrollWidth <= e.clientWidth && e.offsetHeight < parseFloat(getComputedStyle(e).fontSize) * 1.5)).toBe(true);
  }
});

test("the bar takes the tone of the section under it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const bar = page.locator(".site-header");
  await expect(bar).toHaveAttribute("data-tone", "dark");
  for (const [id, tone] of [["details", "light"], ["purple", "dark"], ["price", "grey"]]) {
    await page.evaluate((i) => scrollTo({ top: scrollY + document.getElementById(i)!.closest(".tile")!.getBoundingClientRect().top + 60, behavior: "instant" }), id);
    await expect(bar).toHaveAttribute("data-tone", tone);
  }
  await page.goto("/pricing");
  await expect(bar).toHaveAttribute("data-tone", "light");
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`a double tap on Approve approves once and keeps the order at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    const box = (await (async () => { const b = page.getByRole("button", { name: "Approve", exact: true }); await b.scrollIntoViewIfNeeded(); return b.boundingBox(); })())!;
    for (let i = 0; i < 3; i++) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(90); }
    await expect(page.getByTestId("approved")).toBeVisible();
    await expect(total(page)).toHaveText("$396.00");
    expect(await events(page)).toEqual(["demo_started", "demo_completed"]);
  });
}

test("the three sample names share one row on every common phone width", async ({ page }) => {
  await page.goto("/demo");
  for (let width = 360; width <= 430; width += 2) {
    await page.setViewportSize({ width, height: 800 });
    const tops = await page.locator(".sample").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size, String(width)).toBe(1);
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

  test("a jump, the End key’s destination and reduced motion show finished text at once", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.getElementById("details")!.scrollIntoView());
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
  test("four groups, a plain note about what is made up, and a way back to the top", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/pricing");
    const foot = page.getByRole("contentinfo");
    for (const g of ["Explore", "BetterDesk", "Details"]) await expect(foot.getByRole("list", { name: g })).toBeVisible();
    await expect(foot).toContainText("The product pictures are computer-made and do not show real stock.");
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
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Pricing" })).toBeVisible();
    for (const s of ["LAV-01", "MAP-15", "MAP-24", "$240.00", "$301.00"]) await expect(page.locator(".demo").getByText(s).first()).toBeVisible();
    await expect(page.locator(".demo noscript p")).toHaveText("Turn on JavaScript to choose a size and approve this order.");
    await expect(page.locator(".demo noscript p")).toBeVisible();
    await page.locator(".demo").getByRole("link", { name: /the big Japanese maples/ }).first().click();
    await expect(page.getByText("Which maple did Dana mean?")).toBeInViewport();
    // The story is a plain list, and the codes under the opening are simply there.
    expect(await page.locator(".story-step, .codes .code").evaluateAll((s) => s.every((x) => getComputedStyle(x).opacity === "1"))).toBe(true);
    await page.goto("/pricing");
    await expect(page.locator(".prices")).toContainText("$1,500");
    await page.getByText("When do we pay?").click();
    await expect(page.getByText("Half of setup to start, half when it goes live.").last()).toBeVisible();
  });
});

test("retyping a number in the calculator moves nothing", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pricing");
    const field = page.getByLabel(/Orders a day/);
    const places = () => page.locator("#calculator").evaluate((el) => [...el.querySelectorAll(".sheet-row, .sheet-out, .sheet-net")].map((x) => Math.round(x.getBoundingClientRect().top - el.getBoundingClientRect().top)));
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
  await page.goto("/demo");
  await page.locator(".ask").first().click();
  await page.waitForTimeout(150);
  await expect(page.locator(".check[data-lit]")).toHaveCount(1);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => {
    const w = window as unknown as { ghost: number };
    w.ghost = 0;
    const nav = document.querySelector(".main-nav")!;
    const look = () => { const c = getComputedStyle(nav); if (innerWidth < 832 && c.visibility === "visible" && Number(c.opacity) > 0) w.ghost++; requestAnimationFrame(look); };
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
  await expect(page.getByRole("heading", { level: 1, name: "Simple pricing." })).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: /Stop retyping/ })).toBeAttached();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 40);
});

test.describe("contact form", () => {
  // Every reply here is made up by the test. Nothing reaches a server, a database or an inbox.
  const answers = { Name: "Sam Sample", Company: "Example Supply", "Work email": "sam@example.com", "What do you sell?": "Sample goods" };
  const fill = async (page: import("@playwright/test").Page) => {
    for (const [label, value] of Object.entries(answers)) await page.getByLabel(label, { exact: true }).fill(value);
    await page.getByLabel("Emailed orders per day").selectOption({ index: 2 });
    await page.getByLabel("Current system").selectOption({ index: 1 });
    await page.getByLabel(/Anything else/).fill("A made-up note.");
  };

  test("missing answers are listed with links, and nothing already typed is lost", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator(".err")).toHaveCount(0);
    await page.getByLabel("Company", { exact: true }).fill("Example Supply");
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByText("Please fix these 5 fields:")).toBeVisible();
    await expect(page.locator(".err").filter({ hasText: /phone/i })).toHaveCount(0);
    await page.getByRole("alert").getByRole("link", { name: "Work email" }).click();
    await expect(page.getByLabel("Work email")).toBeFocused();
    await expect(page.getByLabel("Company", { exact: true })).toHaveValue("Example Supply");
    await expect(page.getByLabel("Emailed orders per day")).toHaveValue("");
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
    for (const [label, value] of Object.entries(answers)) await expect(page.getByLabel(label, { exact: true })).toHaveValue(value);
    await expect(page.getByLabel(/Anything else/)).toHaveValue("A made-up note.");
    await expect(page.getByLabel("Current system")).not.toHaveValue("");
    expect(page.url()).not.toContain("Sample");
    fail = false;
    await page.getByRole("button", { name: "Send inquiry" }).click();
    await expect(page.getByRole("status").filter({ hasText: /./ })).toBeFocused();
    expect(attempts).toHaveLength(2);
    expect(attempts[1]).toBe(attempts[0]);
  });
});
