import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/how-it-works", "/demo", "/pricing", "/industries/wholesale-nurseries", "/security", "/about", "/contact", "/privacy", "/terms"];
const WIDTHS = [320, 360, 768, 1280, 1600];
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
      "Your customer orders 300 boxes. You sell them in bundles of 25. Your team checks that the order says 12 bundles.",
      "Yesterday’s order used PO 7731. Today’s email uses it again. Your team decides whether to stop it.",
      "BetterDesk marks the line and asks your team which item it is.",
      "During setup, we match the words your customers use to your item list.",
      "Setup is $1,500. The first two clients pay $750. Month to month, up to 1,000 orders.",
      "We agree on an accuracy target in writing before work starts, then test BetterDesk on your own past orders. If it misses the target, you get back everything you paid for setup.",
      "Which part takes longest to type? Describe it in a sentence or two. There’s no need to send the order.",
      "Demo with made-up orders.",
    ]) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
    for (const h of ["You’re the order desk.", "300 boxes. How many bundles?", "What if it came through twice?", "“And the purple stuff again.”", "You call it LAV-01. Dana writes “lavender 1 gal.”", "$400 a month", "What could it save you? Use your own numbers.", "Tell us about your messiest order."]) {
      await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
    }
    // Nothing offers to book a time while there is no booking page.
    await expect(page.getByRole("link", { name: "Talk to us" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Book a/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Try the demo" }).first()).toBeVisible();
  });

  test("pricing page shows the full offer, terms and questions", async ({ page }) => {
    await page.goto("/pricing");
    const compare = page.getByRole("table", { name: "Three ways to take orders" });
    await expect(compare.getByRole("row", { name: /When a line is unclear/ })).toContainText("It stops and asks your team");
    const cards = page.locator(".fees > li");
    await expect(cards).toHaveText([/Monthly service\s*\$400\s*a month, for up to 1,000 orders\./, /Setup\s*\$1,500.*The first two clients pay\s*\$750/s]);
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
    ]) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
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
    for (const t of ["Emails, PDFs and spreadsheets.", "Unknown items, unclear sizes, unusual quantities, possible duplicates.", "Check, correct, approve.", "20 past orders, your item list and a short training session.", "We put the accuracy target in writing. You share your item list and 20 past orders by a secure route.", "Approve orders by itself, take phone orders or replace your accounting system."]) await expect(page.getByText(t, { exact: true })).toBeVisible();
  });
});

for (const where of ["/", "/demo"]) {
  test.describe(`order demo on ${where}`, () => {
    test.beforeEach(async ({ page }) => { await page.goto(where); });

    test("nursery: both sizes, changing the choice, approval and start again", async ({ page }) => {
      const approve = page.getByRole("button", { name: "Approve", exact: true });
      expect(await emailText(page)).toBe("Hi, can we get 12 lavender 1 gal, 6 boxwood 5 gal, 20 blue fescue 1 gal, and one of the big Japanese maples? Need it Thursday. Thanks, Dana, Example Landscaping");
      // One question, one reason, one subtotal. Nothing says it twice.
      await expect(page.locator(".demo").getByText("Which maple did Dana mean?")).toHaveCount(1);
      await expect(total(page)).toHaveText("$301.00");
      await expect(page.locator(".demo").getByText("Subtotal before the maple")).toBeVisible();
      await expect(page.getByTestId("answer-line")).not.toContainText("$");
      await expect(approve).toBeDisabled();
      await expect(page.getByText("Choose a size to approve.")).toBeVisible();
      expect(await events(page)).toEqual([]);
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);

      await page.getByRole("radio", { name: /MAP-24/ }).check();
      await expect(total(page)).toHaveText("$541.00");
      await page.getByRole("radio", { name: /MAP-15/ }).check();
      await expect(total(page)).toHaveText("$396.00");
      await expect(page.getByTestId("answer-line")).toContainText(/MAP-15.*Japanese Maple.*\$95\.00/s);
      await expect(page.getByText("Demo with made-up orders.")).toBeVisible();
      // The lines nobody had to ask about are one press away, with their prices.
      const matched = page.locator(".demo details.matched");
      if (where === "/") { await expect(matched).not.toHaveAttribute("open"); await matched.locator("summary").click(); }
      await expect(matched.locator("li")).toHaveText([/LAV-01.*12 × price \$6\.50.*\$78\.00/s, /BOX-05.*\$108\.00/s, /FES-01.*\$115\.00/s]);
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
      await expect(page.locator(".demo").getByText("Not right? Leave it unchecked and ask the customer.")).toBeVisible();
      await expect(page.locator(".demo").getByText("300 ÷ 25 = 12 bundles")).toBeVisible();
      await expect(total(page)).toHaveText("$378.00");
      const approve = page.getByRole("button", { name: "Approve", exact: true });
      await expect(approve).toBeDisabled();
      const box = page.getByRole("checkbox", { name: "Yes, 12 bundles is right" });
      // Before anyone has said yes, the sum says what it assumes.
      await expect(page.locator(".demo").getByText("Total with 12 bundles", { exact: true })).toBeVisible();
      await box.check();
      await expect(approve).toBeEnabled();
      await expect(page.locator(".demo").getByText("Total with 12 bundles", { exact: true })).toHaveCount(0);
      await box.uncheck();
      await expect(approve).toBeDisabled();
      await expect(page.locator(".demo").getByText("Total with 12 bundles", { exact: true })).toBeVisible();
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
      await expect(page.locator(".demo").getByText("What is “the purple stuff”?")).toBeVisible();
      await expect(page.locator(".demo").getByText("Subtotal before the purple stuff")).toBeVisible();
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
      await expect(page.getByTestId("answer-line").getByText("Removed. Ask the customer later.")).toBeVisible();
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
      await expect(page.getByText("At these numbers, BetterDesk probably isn’t worth it.")).toBeVisible();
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
    for (const [width, crop] of [[390, "hero_phone"], [1023, "hero_phone"], [1024, "hero"], [1440, "hero"]] as const) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const pics: string[] = [];
      page.on("request", (r) => { const m = /\/photos\/(hero[a-z_]*)-/.exec(r.url()); if (m) pics.push(m[1]); });
      await page.goto("/", { waitUntil: "networkidle" });
      // The picture, and the few leaves that can leave it.
      expect(pics.sort(), String(width)).toEqual([crop, `${crop}_loose`]);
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

  for (const [width, height] of [[1440, 900], [1024, 768], [1920, 1080]]) {
    test(`follows the scroll in both directions at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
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
    await page.goto("/");
    await plain();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const [width, height] of [[1280, 500], [820, 1180], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await plain();
    }
  });
});

test("the one match in the opening stands clear, inside the window, at every width", async ({ page }) => {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 768], [820, 1180], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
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
    await page.goto("/", { waitUntil: "networkidle" });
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
    await page.goto("/", { waitUntil: "networkidle" });
    await to(page, 300);
    const frames = await page.evaluate(() => new Promise<number>((done) => {
      let n = 0; const p = CanvasRenderingContext2D.prototype, was = p.clearRect;
      p.clearRect = function (...a) { n++; return was.apply(this, a); };
      setTimeout(() => { p.clearRect = was; done(n); }, 500);
    }));
    expect(frames).toBe(0);
  });

  test("stay on the tree for the keyboard, for less movement and when a file does not come", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(500);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await to(page, 300);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route(/hero_loose/, (r) => r.abort());
    await page.goto("/");
    await page.waitForTimeout(600);
    await to(page, 300);
    await expect(stage(page)).not.toHaveAttribute("data-leaves");
  });

  test("fit the window at once after a resize, and are there again after Back", async ({ page }) => {
    const fits = () => page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".leaves")!; return Math.abs(c.width - c.getBoundingClientRect().width * Math.min(devicePixelRatio, 2)); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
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
    await page.goto("/", { waitUntil: "networkidle" });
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

test("the two links to the other samples open them, and never throw away an answer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("link", { name: "Check that order" }).click();
  await expect(page.getByRole("button", { name: "Packaging" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".demo")).toBeInViewport();
  await page.getByRole("checkbox", { name: "Yes, 12 bundles is right" }).check();
  await page.getByRole("link", { name: "Check that order" }).click();
  await expect(page.getByRole("checkbox", { name: "Yes, 12 bundles is right" })).toBeChecked();
  await page.getByRole("link", { name: "Check PO 7731" }).click();
  await expect(page.getByRole("button", { name: "Cleaning supplies" })).toHaveAttribute("aria-pressed", "true");
});

test("a change of mind while the container travels sends it home, and leaves one picture and one price", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/demo");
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
  for (const path of ["/", "/how-it-works", "/demo", "/pricing", "/industries/wholesale-nurseries", "/security", "/about", "/contact", "/privacy", "/terms"]) {
    const html = await (await request.get(path)).text();
    const read = (re: RegExp) => html.match(re)?.[1] ?? "";
    const title = read(/<title>([^<]+)</), about = read(/<meta name="description" content="([^"]+)"/);
    expect(title, path).toBeTruthy();
    expect(about.length, path).toBeGreaterThan(20);
    expect(read(/<meta property="og:image" content="([^"]+)"/), path).toContain("opengraph-image");
    expect(read(/<meta property="og:image:alt" content="([^"]+)"/), path).toContain("Stop retyping emailed orders");
    seen.add(title).add(about);
  }
  expect(seen.size).toBe(20);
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
  await expect(page.locator(".bar-glass")).toHaveCSS("background-color", "rgb(255, 249, 238)");
  await c.close();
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
  await expect(bar).toHaveAttribute("data-tone", "light");
  for (const [id, tone] of [["desk", "sun"], ["purple", "dark"], ["words", "light"], ["price", "sun"]]) {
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

test("no page breaks its own security rules", async ({ page }) => {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { broken: seen });
    document.addEventListener("securitypolicyviolation", (e) => seen.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  for (const path of ["/", "/demo", "/pricing", "/contact", "/about"]) {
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

test("words never lie on the things in a picture", async ({ page }) => {
  await page.goto("/");
  for (const width of [1024, 1100, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const [end, bottle] = await page.evaluate(() => {
      const words = document.createRange(), pic = document.querySelector(".stage-side img")!.getBoundingClientRect();
      words.selectNodeContents(document.querySelector(".stage-side .stage-in")!);
      return [Math.max(...[...words.getClientRects()].map((r) => r.right)), pic.left + pic.width * 0.47];
    });
    expect(end, `${width}`).toBeLessThan(bottle - 12);
  }
});

test("a phone on its side shows the headline, the way in and the tree together", async ({ page }) => {
  for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const area = async (what: string) => (await page.locator(what).first().boundingBox())!, button = await area(".poster-do .btn"), art = await area(".poster-art img"), lead = await area(".poster-lead");
    expect(button.y + button.height, `${width}`).toBeLessThanOrEqual(height);
    expect(art.y, `${width}`).toBeLessThan(height * 0.4);
    expect(lead.x + lead.width, `${width}`).toBeLessThanOrEqual(art.x + 1);
  }
});

test("Dana’s email breaks into the same six lines at every wide width", async ({ page }) => {
  await page.goto("/");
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
    await page.evaluate(() => document.getElementById("words")!.scrollIntoView());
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
  test("four groups, a plain note about what is made up, and a way back to the top", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/pricing");
    const foot = page.getByRole("contentinfo");
    for (const g of ["Explore", "BetterDesk", "Legal"]) await expect(foot.getByRole("list", { name: g })).toBeVisible();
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
    for (const s of ["MAP-15", "MAP-24", "$240.00", "$301.00"]) await expect(page.locator(".demo").getByText(s).first()).toBeVisible();
    await expect(page.locator(".demo noscript p")).toHaveText("Turn on JavaScript to choose a size and approve this order.");
    await expect(page.locator(".demo noscript p")).toBeVisible();
    await page.locator(".demo").getByRole("link", { name: /the big Japanese maples/ }).first().click();
    await expect(page.getByText("Which maple did Dana mean?")).toBeInViewport();
    // The story is a plain list, and what is folded opens without a script.
    await page.locator(".demo details.matched summary").click();
    await expect(page.locator(".demo").getByText("LAV-01").first()).toBeVisible();
    expect(await page.locator(".story-step :is(.story-shot, .story-line)").evaluateAll((s) => s.every((x) => getComputedStyle(x).opacity === "1"))).toBe(true);
    await page.goto("/pricing");
    await expect(page.locator(".fees")).toContainText("$1,500");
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
    const look = () => { const c = getComputedStyle(nav); if (innerWidth < 896 && c.visibility === "visible" && Number(c.opacity) > 0) w.ghost++; requestAnimationFrame(look); };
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
  await expect(page.getByRole("heading", { level: 1, name: "What it costs." })).toBeInViewport();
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
    await page.getByLabel(/Your messiest order/).fill("A made-up note.");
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
    await page.getByLabel("Company").fill("Example Nursery");
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Sam");
  });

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
    await expect(page.getByLabel(/Your messiest order/)).toHaveValue("A made-up note.");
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
    const open = await slowly(page, "/demo");
    await page.getByRole("radio", { name: /MAP-24/ }).check();
    await expect(total(page)).toHaveText("$301.00");
    open();
    await expect(total(page)).toHaveText("$541.00");
    await expect(page.getByTestId("answer-line")).toContainText("MAP-24");
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.getByTestId("approved")).toBeVisible();
  });

  test("a number typed early is part of the sum", async ({ page }) => {
    const open = await slowly(page, "/pricing");
    await page.getByLabel(/^Orders a day/).fill("30");
    await expect(page.getByTestId("calc-after")).toHaveText("$450.50");
    open();
    // 30 × 10 × 21 ÷ 60 × $27 × 60% − $400
    await expect(page.getByTestId("calc-after")).toHaveText("$1,301.00");
    await expect(page.getByLabel(/^Orders a day/)).toHaveValue("30");
  });

  test("the story can be read while the scripts are missing", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await slowly(page, "/");
    await page.locator(".story-run").scrollIntoViewIfNeeded();
    const boxes = await page.locator(".story-step").evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom]; }));
    expect(boxes).toHaveLength(3);
    expect(boxes[1][0]).toBeGreaterThanOrEqual(boxes[0][1]);
    expect(boxes[2][0]).toBeGreaterThanOrEqual(boxes[1][1]);
  });
});

test.describe("what a screen reader hears in the demo", () => {
  test("each answer is spoken once, and the result takes the focus", async ({ page }) => {
    await page.goto("/demo");
    const said = page.locator(".demo [role=status]");
    await expect(said).toHaveText("");
    await page.getByRole("radio", { name: /MAP-15/ }).check();
    await expect(said).toHaveText(/15 gal.* chosen at \$95\.00\. Total \$396\.00\./);
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.locator(":focus")).toContainText("Approved. In a real setup, this would now go into your system.");
    await page.getByRole("button", { name: "Start again" }).click();
    await expect(said).toHaveText("Started again with the nursery order.");
    await page.getByRole("button", { name: "Cleaning supplies" }).click();
    await expect(said).toHaveText("Cleaning supplies sample order.");
    await page.getByRole("radio", { name: "Stop, it’s a duplicate." }).check();
    await expect(page.locator(":focus")).toContainText("Stopped as a duplicate. Nothing was approved.");
  });

  test("the arrow keys never stop an order by accident", async ({ page }) => {
    await page.goto("/demo");
    await page.getByRole("button", { name: "Cleaning supplies" }).click();
    const fresh = page.getByRole("radio", { name: "New order" }), stop = page.getByRole("radio", { name: "Stop, it’s a duplicate." });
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
  await page.goto("/pricing");
  const said = page.locator("#calculator [role=status]");
  await expect(said).toHaveText("");
  await page.getByLabel(/^Orders a day/).fill("30");
  await expect(said).toHaveText("After the fee: $1,301.00 a month.");
});

test("on paper every fold is open and no label lies on the picture", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  const art = await page.locator(".poster-art picture img").first().boundingBox(), tag = await page.locator(".match").boundingBox();
  expect(tag!.y).toBeGreaterThanOrEqual(art!.y + art!.height - 1);
  await page.goto("/pricing");
  const folded = await page.locator("details").evaluateAll((l) => l.filter((d) => d.getBoundingClientRect().height < d.querySelector("summary")!.getBoundingClientRect().height + 8).length);
  expect(folded).toBe(0);
});

test("with forced colours every button and choice has an edge", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/demo");
  const bare = await page.locator(".btn, .pick").evaluateAll((l) => l.filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).borderTopWidth) < 1).map((e) => e.textContent));
  expect(bare).toEqual([]);
});
