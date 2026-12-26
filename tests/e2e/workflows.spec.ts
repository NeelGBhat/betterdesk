import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The four examples on /workflows. The figures here are written out by hand, so a change to the shared fixtures cannot quietly agree with itself.
/** The space in the number holds the two together on one line. */
const CHANGE = /^Change PO\s7731$/;
const IDS = ["quotes", "orders", "bills", "collections"] as const;
type Id = (typeof IDS)[number];
const sheet = (page: Page, id: Id) => page.locator(`section#${id}`);
const index = (page: Page) => page.getByRole("navigation", { name: "Examples" });
const tab = (page: Page, id: Id) => index(page).locator(`a[href="#${id}"]`);
const only = async (page: Page, id: Id) => { for (const x of IDS) await expect(sheet(page, x), x)[x === id ? "toBeVisible" : "toBeHidden"](); };
const axe = async (page: Page) => {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(250);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(" ;; ")}`)).toEqual([]);
};

test.describe("one example at a time", () => {
  test("the four examples follow one order, on two sides of the shelf, and each can be opened directly", async ({ page }) => {
    await page.goto("/workflows");
    await expect(page.locator("h1")).toHaveText("Follow one order from the price to the payment.");
    await expect(index(page).getByRole("list", { name: "What you sell" }).getByRole("link")).toHaveText([/The quote.*Q-1042/, /Their order.*PO 1042/, /The payment.*INV-1042/]);
    await expect(index(page).getByRole("list", { name: "What you buy" }).getByRole("link")).toHaveText([/The supplier’s bill.*B-882/]);
    await only(page, "quotes");
    for (const id of ["bills", "orders", "collections", "quotes"] as const) {
      await tab(page, id).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await only(page, id);
      await expect(index(page).locator('[aria-current="true"]')).toHaveAttribute("href", `#${id}`);
      await expect(sheet(page, id).locator(".order-label")).toHaveText(id === "orders" ? "Demo with made-up orders." : "Example with made-up data.");
      await expect(sheet(page, id)).toContainText("Nothing is saved or sent.");
    }
  });

  test("a direct link, a reload, an unknown name and Back all show the right one", async ({ page }) => {
    for (const id of IDS) {
      await page.goto(`/workflows#${id}`);
      await only(page, id);
      await expect(sheet(page, id).locator(".order-label")).toBeInViewport();
      await expect(index(page)).toBeInViewport();
      await page.reload();
      await only(page, id);
      await page.goto("about:blank");
    }
    await page.goto("/workflows#%22%3E%3Cimg");
    await only(page, "quotes");
    await page.goto("about:blank");
    await page.goto("/workflows#bills");
    await tab(page, "collections").click();
    await only(page, "collections");
    await page.goBack();
    await only(page, "bills");
    // From another page as well, whichever way it was reached.
    await page.getByRole("contentinfo").getByRole("link", { name: "Pricing" }).click();
    await expect(page.locator("h1")).toHaveText("What BetterDesk costs.");
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("Follow one order from the price to the payment.");
    await only(page, "bills");
  });

  test("every example passes axe in its first and its last state, and fits every width", async ({ page }) => {
    const finish: Record<Id, () => Promise<void>> = {
      quotes: async () => { const q = sheet(page, "quotes"); await q.getByText("I’ll answer it").click(); await q.getByRole("button", { name: "Read the draft reply" }).click(); await page.waitForTimeout(500); await q.getByRole("button", { name: "Mark reviewed" }).click(); await q.getByRole("button", { name: "Go to two days later" }).click(); await q.getByText("PO 1042 arrived").click(); },
      orders: async () => {},
      bills: async () => { const b = sheet(page, "bills"); await b.getByRole("button", { name: "Ask receiving to check" }).click(); await b.getByRole("button", { name: "Look for another slip" }).click(); await b.getByRole("button", { name: "Mark checked" }).click(); },
      collections: async () => { const c = sheet(page, "collections"); await c.getByRole("button", { name: "Check the payment" }).click(); await page.waitForTimeout(500); await c.getByRole("button", { name: "Read the draft reminder" }).click(); await page.waitForTimeout(500); await c.getByRole("button", { name: "Mark reviewed" }).click(); },
    };
    for (const id of IDS) {
      await page.goto("about:blank");
      await page.goto(`/workflows#${id}`);
      await axe(page);
      await finish[id]();
      await axe(page);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${id} at ${width}`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("nothing a visitor does here leaves the page or is kept", async ({ page }) => {
    await page.goto("/workflows", { waitUntil: "networkidle" });
    const sent: string[] = [];
    page.on("request", (r) => { if (r.method() !== "GET" || r.url().includes("/api/")) sent.push(`${r.method()} ${r.url()}`); });
    await sheet(page, "quotes").getByText("I’ll answer it").click();
    await tab(page, "collections").click();
    await sheet(page, "collections").getByRole("button", { name: "Check the payment" }).click();
    await sheet(page, "collections").getByRole("button", { name: "Read the draft reminder" }).click();
    await page.waitForTimeout(300);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length + document.cookie.length)).toBe(0);
    await expect(page.getByRole("button", { name: /^(Send|Pay|Post)/ })).toHaveCount(0);
  });
});

/** Takes the request, reads the draft and goes on to the day the follow-up is about. */
async function sendIt(q: ReturnType<typeof sheet>) {
  await q.getByText("I’ll answer it").click();
  await q.getByRole("button", { name: "Read the draft reply" }).click();
  await q.page().waitForTimeout(500);
  await q.getByRole("button", { name: "Mark reviewed" }).click();
  await q.getByRole("button", { name: "Go to two days later" }).click();
}

test("quotes: who has it, the draft, and a follow-up that stops when the order arrives", async ({ page }) => {
  await page.goto("/workflows#quotes");
  const q = sheet(page, "quotes"), state = q.getByTestId("quote-state"), after = q.getByTestId("follow-up");
  await expect(q).toContainText("“Can you price 300 boxes for Friday? The 12x12x12 ones. We’ll need two cases of clear tape too.”");
  await expect(state).toContainText("This quote still needs a reply.");
  await expect(q.getByText("Nobody", { exact: true })).toBeVisible();
  // Nobody can follow up on a quote that hasn't gone out.
  const skip = q.getByRole("button", { name: "Go to two days later" });
  await expect(skip).toHaveCount(0);
  await expect(q.getByRole("button", { name: "Read the draft reply" })).toHaveCount(0);
  // A shared inbox is not a person.
  await q.getByRole("radio", { name: "Leave it for the sales desk" }).check();
  await expect(state).toHaveText("This quote still needs a reply. Nobody there has picked it up yet.");
  await expect(q.getByText("$378.00")).toHaveCount(0);
  await q.getByRole("radio", { name: "I’ll answer it" }).check();
  await expect(q.locator(".paper-row")).toHaveText([/BX-121212.*12 bundles × \$22\.50\s*\$270\.00/, /TP-CLR36.*2 cases × \$54\.00\s*\$108\.00/, /Total\s*Before delivery and tax\s*\$378\.00/]);
  await q.getByRole("button", { name: "Read the draft reply" }).click();
  await expect(q).toContainText("so 300 is 12 bundles at $22.50, or $270.00. Two cases of clear tape at $54.00 is $108.00.");
  await expect(state).toHaveText("Your rep reads it before it goes out.");
  await page.waitForTimeout(500); // The second half of a double tap is not an answer.
  await q.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(state).toHaveText("Reviewed in this example. It hasn’t been sent.");
  // Leaving it to the desk again takes the review away with it.
  await expect(skip).toBeVisible();
  await q.getByRole("radio", { name: "Leave it for the sales desk" }).check();
  await expect(skip).toHaveCount(0);
  await q.getByRole("radio", { name: "I’ll answer it" }).check();
  await q.getByRole("button", { name: "Read the draft reply" }).click();
  await page.waitForTimeout(500); // The second half of a double tap is not an answer.
  await q.getByRole("button", { name: "Mark reviewed" }).click();

  // The follow-up is another day. It isn't on the desk until somebody goes there, and then it waits to hear what the customer did.
  await expect(after).toHaveCount(0);
  await skip.click();
  await expect(q).not.toContainText("Not sent.");
  await expect(state).toHaveText("A rep read it and sent it. BetterDesk doesn’t send quotes.");
  await expect(after).toHaveText("Choose what the customer has done, and you’ll see whether to follow up.");
  await expect(after).not.toContainText("Did our quote");
  await q.getByRole("radio", { name: "No reply yet" }).check();
  await expect(after).toHaveText("Yes. Here’s a draft. Somebody still has to send it.“Did our quote for the 300 boxes and two cases of tape reach you? If you’d like to go ahead, reply with your PO number.”");
  await q.getByRole("radio", { name: "They wrote back" }).check();
  await expect(after).toContainText("Answer what they wrote.");
  await q.getByRole("radio", { name: "They said no" }).check();
  await expect(after).toContainText("They’ve already said no");
  await q.getByRole("radio", { name: "PO 1042 arrived" }).check();
  await expect(after).toContainText("No follow-up. They’ve already ordered");
  await expect(after).not.toContainText("Did our quote");
  await expect(after.getByRole("link")).toHaveCount(1);
  await q.getByRole("button", { name: "Start again" }).click();
  await expect(state).toContainText("Choose who answers");
  await expect(after).toHaveCount(0);
  await expect(q.getByRole("radio", { name: "I’ll answer it" })).toBeFocused();
  await expect(q.getByRole("radio", { name: "I’ll answer it" })).not.toBeChecked();
  await sendIt(q);
  await q.getByRole("radio", { name: "PO 1042 arrived" }).check();
  await after.getByRole("link", { name: "Check the order" }).click();
  await expect(page).toHaveURL(/\/demo#sample-packaging$/);
  await expect(page.getByRole("button", { name: "Packaging" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("order-total")).toHaveText("$378.00");
  await expect(page.getByRole("button", { name: "Yes, 12 bundles" })).toHaveAttribute("aria-pressed", "false");
});

test("orders: the counts agree on paper, and the only way to approve is the real demo", async ({ page }) => {
  await page.goto("/workflows#orders");
  const o = sheet(page, "orders");
  await expect(o).toContainText("Does 12 bundles give them the 300 they ordered?");
  await expect(o.locator(".paper-row")).toHaveText([/300 boxes/, /12 bundles/, /300 boxes/, /12 × 25\s*300 boxes/]);
  await expect(o.getByRole("button")).toHaveCount(0);
  await expect(o.getByRole("link", { name: "Check PO 1042" })).toHaveAttribute("href", "/demo#sample-packaging");
  await o.getByRole("link", { name: "Or check an order that changed overnight" }).click();
  await expect(page.getByRole("button", { name: "Cleaning supplies" })).toHaveAttribute("aria-pressed", "true");
});

test("bills: two bundles short holds the bill, the second slip settles it, and taking it away holds it again", async ({ page }) => {
  await page.goto("/workflows#bills");
  const b = sheet(page, "bills"), state = b.getByTestId("bill-state"), rows = b.locator(".paper-row"), check = b.getByRole("button", { name: /^(Mark checked|Checked)$/ });
  await expect(rows).toHaveText([/Your order\s*SUP-882, \$16\.00 a bundle\s*12 bundles\s*\$192\.00/, /Receiving slips\s*R-882 has 10\s*10 bundles\s*\$160\.00/, /Their bill\s*B-882, \$16\.00 a bundle\s*12 bundles\s*\$192\.00/, /2 bundles to check\s*\$32\.00/]);
  await expect(state).toContainText("The bill is on hold. Two bundles aren’t on the receiving slip. There may be another slip.");
  await expect(check).toBeDisabled();
  await b.getByRole("button", { name: "Ask receiving to check" }).click();
  await expect(b.getByTestId("bill-note")).toBeFocused();
  await expect(b.getByTestId("bill-note")).toContainText("Not sent.");
  await expect(b.getByTestId("bill-note")).toContainText("SUP-882");
  await expect(check).toBeDisabled();
  await b.getByRole("button", { name: "Look for another slip" }).click();
  await expect(rows.nth(1)).toHaveText(/R-882 has 10, R-883 has 2\s*12 bundles\s*\$192\.00/);
  await expect(rows.nth(3)).toHaveText(/Nothing left to check\s*\$0\.00/);
  await expect(state).toContainText("10 + 2 = 12.");
  await expect(b.getByTestId("bill-note")).toHaveCount(0);
  await check.click();
  await expect(state).toContainText("Checked in this example. Nothing was posted and nothing was paid.");
  await page.waitForTimeout(500); // A second tap on one spot within half a second counts as a slip of the finger.
  await b.getByRole("button", { name: "Put the second slip away" }).click();
  await expect(state).toContainText("The bill is on hold.");
  await expect(check).toBeDisabled();
  await b.getByRole("button", { name: "Look for another slip" }).click();
  await expect(check).toHaveText("Mark checked");
  // What the supplier charges and what the customer pays never meet, and nobody calls the gap a saving.
  await expect(b).not.toContainText("$22.50");
  expect((await b.innerText()).toLowerCase()).not.toMatch(/sav(e|ed|ings?)\b(?! or sent)|overcharge|margin|profit/);
});

test("collections: the reminder waits for the payment, and every other ledger stops it", async ({ page }) => {
  await page.goto("/workflows#collections");
  const c = sheet(page, "collections"), state = c.getByTestId("payment-state"), ledger = c.getByTestId("ledger"), reminder = c.getByTestId("reminder");
  // An email that says they paid is not a payment.
  await expect(state).toHaveText("The reminder is on hold. There’s a payment to check first.");
  await expect(ledger).not.toContainText("$78.00");
  await expect(c.getByRole("button", { name: "Read the draft reminder" })).toHaveCount(0);
  await c.getByRole("button", { name: "Check the payment" }).click();
  await expect(ledger).toContainText(/INV-1042.*−\$300\.00.*\$78\.00/s);
  await c.getByRole("button", { name: "Read the draft reminder" }).click();
  await expect(reminder).toHaveText("“Thanks for the $300 payment. Our records show $78 still open on INV-1042. Does that match what you have?”");
  await c.getByRole("radio", { name: "The full $378 was posted" }).check();
  await expect(reminder).toHaveCount(0);
  await expect(state).toContainText("Paid in full. No reminder.");
  await expect(ledger).toContainText("$0.00");
  await c.getByRole("radio", { name: "$300 came in without an invoice number" }).check();
  await expect(state).toHaveText("The reminder is on hold. Somebody has to say which invoice the $300 is for.");
  await expect(ledger).toContainText("Can’t say yet");
  await expect(c.getByRole("button", { name: "Read the draft reminder" })).toHaveCount(0);
  // Back on the first ledger, the draft has to be opened again.
  await c.getByRole("radio", { name: "$300 was posted to this invoice" }).check();
  await expect(reminder).toHaveCount(0);
  await c.getByRole("button", { name: "Read the draft reminder" }).click();
  await c.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(state).toContainText("Reviewed in this example. It hasn’t been sent.");
  await c.getByRole("button", { name: "Start again" }).click();
  await expect(state).toContainText("There’s a payment to check first.");
  await expect(c.getByRole("button", { name: "Check the payment" })).toBeFocused();
});

test("a second tap in the same place never presses what has just appeared there", async ({ page }) => {
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [id, before, button, still] of [
      ["quotes", "I’ll answer it", "Read the draft reply", "Your rep reads it before it goes out."],
      ["collections", null, "Check the payment", "$78.00 is still open."],
      ["bills", null, "Look for another slip", "The slips and the bill agree."],
    ] as const) {
      for (const spot of [0.15, 0.5, 0.85]) {
        await page.goto("about:blank");
        await page.goto(`/workflows#${id}`);
        if (before) await sheet(page, id).getByText(before).click();
        const b = sheet(page, id).getByRole("button", { name: button });
        await b.scrollIntoViewIfNeeded();
        const at = (await b.boundingBox())!, x = at.x + at.width * spot, y = at.y + at.height / 2;
        await page.mouse.click(x, y);
        await page.waitForTimeout(120);
        await page.mouse.click(x, y);
        await expect(sheet(page, id), `${id} at ${width}, ${spot}`).toContainText(still);
      }
    }
  }
  // A moment later it answers.
  await page.goto("about:blank");
  await page.goto("/workflows#bills");
  await sheet(page, "bills").getByRole("button", { name: "Look for another slip" }).click();
  await page.waitForTimeout(500);
  await sheet(page, "bills").getByRole("button", { name: "Put the second slip away" }).click();
  await expect(sheet(page, "bills").getByTestId("bill-state")).toContainText("The bill is on hold.");
});

test("what is marked and what the sheet says agree after Back, and when somebody was quicker than the scripts", async ({ page }) => {
  const q = sheet(page, "quotes"), agree = async () => {
    const me = await q.getByRole("radio", { name: "I’ll answer it" }).isChecked();
    await expect(q.getByText("$378.00")).toHaveCount(me ? 1 : 0);
  };
  await page.goto("/workflows#quotes");
  await sendIt(q);
  await q.getByText("PO 1042 arrived").click();
  await q.getByRole("link", { name: "Check the order" }).click();
  await expect(page).toHaveURL(/demo/);
  await page.goBack();
  await page.waitForTimeout(500);
  await agree();
  // Every script is held back until the answer has been given.
  let go = () => {};
  const held = new Promise<void>((r) => { go = r; });
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("about:blank");
  await page.goto("/workflows#quotes", { waitUntil: "commit" });
  await q.getByText("I’ll answer it").click();
  go();
  await expect(q.getByText("$378.00")).toBeVisible();
  await agree();
});

test("a link to the top of the page leaves the open example open, and a link to the page itself starts over", async ({ page }) => {
  await page.goto("/workflows#bills");
  await only(page, "bills");
  await page.getByRole("contentinfo").getByRole("link", { name: "Back to top" }).click();
  await page.waitForTimeout(200);
  await only(page, "bills");
  await page.getByRole("link", { name: "Skip to content" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  await only(page, "bills");
  await page.getByRole("contentinfo").getByRole("link", { name: "Workflows" }).click();
  await expect(page).toHaveURL(/\/workflows$/);
  await only(page, "quotes");
});

test("the four sheets on the home page say what the examples work out, and each leads to its own page", async ({ page }) => {
  await page.goto("/");
  for (const [n, sum, link, url] of [
    [0, "12 bundles", "How order entry works", "/products/orders"], [1, "$270.00", "How quotes work", "/products/quotes"], [2, "2 bundles", "How bill checks work", "/products/bills"], [3, "$78.00", "How payment reminders work", "/products/collections"],
  ] as const) {
    const sheet = page.locator(".sheet").nth(n);
    await expect(sheet.locator(".sheet-num b")).toHaveText(sum);
    await expect(sheet.getByRole("link", { name: link })).toHaveAttribute("href", url);
  }
  // The same papers, one after the other, with the supplier's bill apart: what you sell and what you buy never meet.
  const stops = page.locator(".passes > li");
  await expect(stops).toHaveText([/Quote\s*Q-1042\s*\$378\.00/, /Order\s*PO 1042\s*12 bundles/, /Payment reminder\s*INV-1042\s*\$78\.00/, /Supplier’s bill\s*B-882\s*10 of 12/]);
  await expect(page.locator(".passes > li[data-apart]")).toHaveCount(1);
  await expect(page.locator("main")).toContainText("Made-up customers and amounts.");
});

test("a link into the demo lands on the open decision, clear of the bar, on a phone", async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await c.newPage();
  const clear = async () => {
    const [bar, label, first] = await Promise.all([page.locator(".site-header").boundingBox(), page.locator(".demo .order-label").boundingBox(), page.locator(".demo .pick").first().boundingBox()]);
    expect(label!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
    expect(first!.y).toBeLessThan(844 - 44);
  };
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: "Try the demo" }).first().tap();
  // The home page has one order. Its heading is clear of the bar.
  await expect(page.locator("#demo h2")).toBeInViewport();
  await page.waitForTimeout(700);
  expect((await page.locator("#demo h2").boundingBox())!.y).toBeGreaterThanOrEqual((await page.locator(".site-header").boundingBox())!.height - 1);
  await page.goto("/demo#sample-cleaning");
  await expect(page.getByRole("radio", { name: CHANGE })).toBeInViewport();
  await page.waitForTimeout(500);
  await clear();
  await page.getByText(CHANGE).tap();
  await page.getByRole("textbox", { name: /How many boxes/ }).tap();
  await page.keyboard.type("10");
  await page.getByRole("button", { name: "Approve change" }).tap();
  await expect(page.getByTestId("approved")).toContainText("PO 7731 was changed and no second order was made.");
  await c.close();
});

test("the changed order by keyboard alone", async ({ page }) => {
  await page.goto("/demo#sample-cleaning");
  await expect(page.getByRole("button", { name: "Cleaning supplies" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("radio", { name: CHANGE }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  // Tab leaves the group of choices for the count that belongs to them.
  await expect(page.getByRole("textbox", { name: /How many boxes/ })).toBeFocused();
  await page.keyboard.type("10");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Approve change" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("approved")).toBeVisible();
});

test("Back from another page returns to home after a link inside it was used", async ({ page }) => {
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/#demo$/);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Pricing" }).click();
  await expect(page.locator("h1")).toHaveText("What BetterDesk costs.");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Spend less time entering orders and checking supplier bills.");
});

test("a subject in the address is one from the list, or it is ignored, and what somebody wrote is never touched", async ({ page, request }) => {
  test.skip(!(await (await request.get("/contact")).text()).includes("<form"), "This build has the form off.");
  const ticked = () => page.locator("form").getByRole("checkbox", { checked: true }).evaluateAll((l) => l.map((e) => (e as HTMLInputElement).value)), notes = page.getByLabel(/^Anything else\?/);
  // Links people already have still work.
  await page.goto("/contact?about=quotes#call");
  await expect.poll(ticked).toEqual(["quotes"]);
  await expect(notes).toHaveValue("");
  await page.goto("/contact?about=volume#call");
  await expect.poll(ticked).toEqual(["orders"]);
  await expect(notes).toHaveValue("We get more than 1,000 orders a month.");
  // The plain contact link drops the subject again. A person's own words stay.
  const contact = page.getByRole("contentinfo").getByRole("link", { name: "Contact", exact: true });
  await contact.click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(notes).toHaveValue("");
  await page.goto("/contact?services=bills#call");
  await expect.poll(ticked).toEqual(["bills"]);
  await notes.fill("Forty boxes, no size.");
  await contact.click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.waitForTimeout(200);
  await expect(notes).toHaveValue("Forty boxes, no size.");
  for (const bad of ["/contact?about=<b>x</b>", "/contact?about=toString", "/contact?about=", "/contact?services=everything,<script>", "/contact?services=" + "x".repeat(5000), "/contact"]) {
    await page.goto(bad);
    expect(await ticked(), bad.slice(0, 60)).toEqual([]);
    await expect(notes).toHaveValue("");
  }
});

test("printed, all four examples are on the paper", async ({ page }) => {
  await page.goto("/workflows");
  await page.emulateMedia({ media: "print" });
  for (const id of IDS) await expect(sheet(page, id)).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all four can be read, and a link inside the page still leads to its example", async ({ page }) => {
    await page.goto("/workflows");
    for (const id of IDS) {
      await expect(sheet(page, id)).toBeVisible();
      await expect(sheet(page, id).locator(".order-label")).toHaveText(id === "orders" ? "Demo with made-up orders." : "Example with made-up data.");
    }
    await tab(page, "bills").click();
    await expect(sheet(page, "bills")).toBeInViewport();
    await page.goto("/");
    await page.locator("main").getByRole("link", { name: "Try the demo" }).click();
    await expect(page.locator("#demo")).toBeInViewport();
    await expect(page.locator(".demo").getByText("They want 300 boxes. Is 12 bundles right?")).toBeVisible();
  });
});

test("a link into a page never leaves a line of words cut in half under the header", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [430, 844], [390, 844], [360, 740], [320, 640]]) for (const to of ["/workflows#orders", "/contact#call"]) {
    await page.setViewportSize({ width, height });
    await page.goto("about:blank");
    await page.goto(to);
    await expect(page.locator(to.slice(to.indexOf("#")))).toBeInViewport();
    await page.waitForTimeout(150);
    const cut = await page.evaluate(() => {
      const edge = document.querySelector(".site-header")!.getBoundingClientRect().bottom, out: string[] = [];
      const words = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
      while (words.nextNode()) {
        const line = document.createRange(); line.selectNodeContents(words.currentNode);
        for (const r of line.getClientRects()) if (r.width > 1 && r.top < edge - 2 && r.bottom > edge + 2) out.push(words.currentNode.textContent!.trim());
      }
      return out;
    });
    expect(cut, `${to} at ${width}px`).toEqual([]);
    // Nor a sheet under somebody else's name: the link that is marked as open is on the screen with it, and going to another moves nothing.
    if (to !== "/workflows#orders") continue;
    await expect(page.locator(".desk-link[aria-current=true]")).toHaveText(/Their order/);
    await expect(page.locator(".desk-link[aria-current=true]")).toBeInViewport({ ratio: 1 });
    const y = await page.evaluate(() => scrollY);
    await page.locator(".desk-link", { hasText: "The supplier’s bill" }).click();
    await expect(page.locator("#bills")).toBeInViewport();
    expect(Math.abs(await page.evaluate(() => scrollY) - y), `${width}px`).toBeLessThanOrEqual(1);
  }
});
