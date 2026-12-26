import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The four examples on /workflows. The figures here are written out by hand, so a change to the shared fixtures cannot quietly agree with itself.
const IDS = ["quotes", "orders", "bills", "collections"] as const;
type Id = (typeof IDS)[number];
const sheet = (page: Page, id: Id) => page.locator(`section#${id}`);
const index = (page: Page) => page.getByRole("navigation", { name: "Examples" });
const only = async (page: Page, id: Id) => { for (const x of IDS) await expect(sheet(page, x), x)[x === id ? "toBeVisible" : "toBeHidden"](); };
const axe = async (page: Page) => {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(250);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(" ;; ")}`)).toEqual([]);
};

test.describe("one example at a time", () => {
  test("every label says what is planned, and every example can be opened directly", async ({ page }) => {
    await page.goto("/workflows");
    await expect(page.locator("h1")).toHaveText("What happens to the next email?");
    await expect(page.getByText("We’re starting with order entry. These examples show the other work we’d like to explore with distributors.")).toBeVisible();
    await expect(page.locator("main").getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "/demo");
    await expect(index(page).getByRole("link")).toHaveText([/^Quotes, Planned/, /^Orders, New service/, /^Bills, Planned/, /^Collections, Planned/]);
    await only(page, "quotes");
    for (const id of ["bills", "orders", "collections", "quotes"] as const) {
      await index(page).getByRole("link", { name: new RegExp(`^${id}`, "i") }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await only(page, id);
      await expect(index(page).locator('[aria-current="true"]')).toHaveAttribute("href", `#${id}`);
      await expect(sheet(page, id).locator(".order-label")).toHaveText(id === "orders" ? "New service. This example uses made-up data." : "Planned feature. This example uses made-up data.");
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
    await index(page).getByRole("link", { name: /^Collections/ }).click();
    await only(page, "collections");
    await page.goBack();
    await only(page, "bills");
    // From another page as well, whichever way it was reached.
    await page.getByRole("contentinfo").getByRole("link", { name: "Pricing" }).click();
    await expect(page.locator("h1")).toHaveText("What it costs.");
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("What happens to the next email?");
    await only(page, "bills");
  });

  test("every example passes axe in its first and its last state, and fits every width", async ({ page }) => {
    const finish: Record<Id, () => Promise<void>> = {
      quotes: async () => { const q = sheet(page, "quotes"); await q.getByText("I’ll take this").click(); await q.getByRole("button", { name: "Review draft" }).click(); await q.getByRole("button", { name: "Mark reviewed" }).click(); await q.getByText("PO 1042 arrived").click(); },
      orders: async () => {},
      bills: async () => { const b = sheet(page, "bills"); await b.getByRole("button", { name: "Ask receiving to check" }).click(); await b.getByRole("button", { name: "Show the second slip" }).click(); await b.getByRole("button", { name: "Mark checked" }).click(); },
      collections: async () => { const c = sheet(page, "collections"); await c.getByRole("button", { name: "Check the payment" }).click(); await c.getByRole("button", { name: "View reminder" }).click(); await c.getByRole("button", { name: "Leave for review" }).click(); },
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
    await sheet(page, "quotes").getByText("I’ll take this").click();
    await index(page).getByRole("link", { name: /^Collections/ }).click();
    await sheet(page, "collections").getByRole("button", { name: "Check the payment" }).click();
    await sheet(page, "collections").getByRole("button", { name: "View reminder" }).click();
    await page.waitForTimeout(300);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length + document.cookie.length)).toBe(0);
    await expect(page.getByRole("button", { name: /^(Send|Pay|Post)/ })).toHaveCount(0);
  });
});

test("quotes: who has it, the draft, and a follow-up that stops when the order arrives", async ({ page }) => {
  await page.goto("/workflows#quotes");
  const q = sheet(page, "quotes"), state = q.getByTestId("quote-state"), after = q.getByTestId("follow-up");
  await expect(q).toContainText("“Can you price 300 boxes for Friday? The 12x12x12 ones. We’ll need two cases of clear tape too.”");
  await expect(state).toContainText("This quote still needs a reply.");
  await expect(q.getByText("Nobody", { exact: true })).toBeVisible();
  await expect(q.getByRole("button", { name: "Review draft" })).toHaveCount(0);
  // A shared inbox is not a person.
  await q.getByRole("radio", { name: "Leave for the sales desk" }).check();
  await expect(state).toHaveText("This quote still needs a reply. Nobody at the desk has picked it up, so it could sit.");
  await expect(q.getByText("$378.00")).toHaveCount(0);
  await q.getByRole("radio", { name: "I’ll take this" }).check();
  await expect(q.locator(".paper-row")).toHaveText([/BX-121212.*12 bundles × \$22\.50\s*\$270\.00/, /TP-CLR36.*2 cases × \$54\.00\s*\$108\.00/, /Total\s*Before any shipping and tax\s*\$378\.00/]);
  await q.getByRole("button", { name: "Review draft" }).click();
  await expect(q).toContainText("“The boxes are $270 and the tape is $108. I’ll check whether we can have them ready Friday.”");
  await expect(state).toHaveText("Someone on your team reads it before it goes out.");
  await q.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(state).toHaveText("Reviewed in this example. It hasn’t been sent.");
  // Leaving it to the desk again takes the review away with it.
  await q.getByRole("radio", { name: "Leave for the sales desk" }).check();
  await q.getByRole("radio", { name: "I’ll take this" }).check();
  await expect(q.getByRole("button", { name: "Review draft" })).toBeVisible();

  await expect(after).toHaveText("Yes. Here’s a draft. Somebody still has to send it.“Do you still need the boxes for Friday?”");
  await q.getByRole("radio", { name: "PO 1042 arrived" }).check();
  await expect(after).toContainText("No. They already ordered.");
  await expect(after).not.toContainText("Do you still need");
  await expect(after.getByRole("link")).toHaveCount(1);
  await q.getByRole("button", { name: "Start again" }).click();
  await expect(state).toContainText("Say who answers");
  await expect(q.getByRole("radio", { name: "No reply yet" })).toBeChecked();
  await expect(q.getByRole("radio", { name: "I’ll take this" })).toBeFocused();
  await expect(q.getByRole("radio", { name: "I’ll take this" })).not.toBeChecked();
  await q.getByRole("radio", { name: "PO 1042 arrived" }).check();
  await after.getByRole("link", { name: "Check PO 1042" }).click();
  await expect(page).toHaveURL(/\/demo#sample-packaging$/);
  await expect(page.getByRole("button", { name: "Packaging" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("order-total")).toHaveText("$378.00");
  await expect(page.getByRole("checkbox", { name: "Yes, 12 bundles is right" })).not.toBeChecked();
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
  await expect(rows).toHaveText([/Your order\s*SUP-882, \$16\.00 a bundle\s*12 bundles\s*\$192\.00/, /Receiving slips\s*R-882 has 10\s*10 bundles\s*\$160\.00/, /Their bill\s*B-882\s*12 bundles\s*\$192\.00/, /2 bundles to check\s*\$32\.00/]);
  await expect(state).toContainText("The bill is on hold. Two bundles aren’t on the receiving slip. That isn’t proof of a mistake.");
  await expect(check).toBeDisabled();
  await b.getByRole("button", { name: "Ask receiving to check" }).click();
  await expect(b.getByTestId("bill-note")).toBeFocused();
  await expect(b.getByTestId("bill-note")).toContainText("Not sent.");
  await expect(b.getByTestId("bill-note")).toContainText("SUP-882");
  await expect(check).toBeDisabled();
  await b.getByRole("button", { name: "Show the second slip" }).click();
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
  await b.getByRole("button", { name: "Show the second slip" }).click();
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
  await expect(c.getByRole("button", { name: "View reminder" })).toHaveCount(0);
  await c.getByRole("button", { name: "Check the payment" }).click();
  await expect(ledger).toContainText(/INV-1042.*−\$300\.00.*\$78\.00/s);
  await c.getByRole("button", { name: "View reminder" }).click();
  await expect(reminder).toHaveText("“Thanks for the $300 payment. Our records show $78 still open on INV-1042. Does that match what you have?”");
  await c.getByRole("radio", { name: "The full $378 is on it" }).check();
  await expect(reminder).toHaveCount(0);
  await expect(state).toContainText("Paid in full. No reminder.");
  await expect(ledger).toContainText("$0.00");
  await c.getByRole("radio", { name: "$300 came in, for no invoice" }).check();
  await expect(state).toHaveText("The reminder is on hold. Somebody has to say which invoice the $300 is for.");
  await expect(ledger).toContainText("Can’t say yet");
  await expect(c.getByRole("button", { name: "View reminder" })).toHaveCount(0);
  // Back on the first ledger, the draft has to be opened again.
  await c.getByRole("radio", { name: "$300 is on this invoice" }).check();
  await expect(reminder).toHaveCount(0);
  await c.getByRole("button", { name: "View reminder" }).click();
  await c.getByRole("button", { name: "Leave for review" }).click();
  await expect(state).toContainText("Waiting for a person to read it. Nothing was sent.");
  await c.getByRole("button", { name: "Start again" }).click();
  await expect(state).toContainText("There’s a payment to check first.");
  await expect(c.getByRole("button", { name: "Check the payment" })).toBeFocused();
});

test("a second tap in the same place never presses what has just appeared there", async ({ page }) => {
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [id, before, button, still] of [
      ["quotes", "I’ll take this", "Review draft", "Someone on your team reads it before it goes out."],
      ["collections", null, "Check the payment", "$78.00 is still open."],
      ["bills", null, "Show the second slip", "The slips and the bill agree."],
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
  await sheet(page, "bills").getByRole("button", { name: "Show the second slip" }).click();
  await page.waitForTimeout(500);
  await sheet(page, "bills").getByRole("button", { name: "Put the second slip away" }).click();
  await expect(sheet(page, "bills").getByTestId("bill-state")).toContainText("The bill is on hold.");
});

test("what is marked and what the sheet says agree after Back, and when somebody was quicker than the scripts", async ({ page }) => {
  const q = sheet(page, "quotes"), agree = async () => {
    const [me, order] = await q.evaluate((e) => [...e.querySelectorAll<HTMLInputElement>("input")].filter((_, i) => i === 0 || i === 3).map((i) => i.checked));
    await expect(q.getByText("$378.00")).toHaveCount(me ? 1 : 0);
    await expect(q.getByTestId("follow-up")).toContainText(order ? "No. They already ordered." : "Yes. Here’s a draft");
  };
  await page.goto("/workflows#quotes");
  await q.getByText("I’ll take this").click();
  await q.getByText("PO 1042 arrived").click();
  await q.getByRole("link", { name: "Check PO 1042" }).click();
  await expect(page).toHaveURL(/demo/);
  await page.goBack();
  await page.waitForTimeout(400);
  await agree();
  // Every script is held back until both answers have been given.
  let go = () => {};
  const held = new Promise<void>((r) => { go = r; });
  await page.route("**/*.js", async (r) => { await held; await r.continue(); });
  await page.goto("about:blank");
  await page.goto("/workflows#quotes", { waitUntil: "commit" });
  await q.getByText("I’ll take this").click();
  await q.getByText("PO 1042 arrived").click();
  go();
  await expect(q.getByText("$378.00")).toBeVisible();
  await agree();
});

test("a link to the top of the page leaves the open example open, and the menu’s own link starts over", async ({ page }) => {
  await page.goto("/workflows#bills");
  await only(page, "bills");
  await page.getByRole("contentinfo").getByRole("link", { name: "Back to top" }).click();
  await page.waitForTimeout(200);
  await only(page, "bills");
  await page.getByRole("link", { name: "Skip to content" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  await only(page, "bills");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Workflows" }).click();
  await expect(page).toHaveURL(/\/workflows$/);
  await only(page, "quotes");
});

test("home names all four, and every line leads to its example", async ({ page }) => {
  for (const [says, url] of [["Can you price 300 boxes for Friday?", /\/workflows#quotes$/], ["Make that 10 boxes for Friday.", /\/demo#sample-cleaning$/], ["We received ten. Why were we billed for twelve?", /\/workflows#bills$/], ["We paid $300 on Tuesday.", /\/workflows#collections$/]] as const) {
    await page.goto("/");
    const line = page.locator(".mails").getByRole("link", { name: says });
    await expect(line).toContainText(/New service|Planned/);
    await line.click();
    await expect(page).toHaveURL(url);
  }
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
  await expect(page.locator(".demo").getByText("Which maple did Dana mean?")).toBeInViewport();
  await page.waitForTimeout(700);
  await clear();
  await page.goto("/demo#sample-cleaning");
  await expect(page.getByRole("radio", { name: "Review a change to PO 7731" })).toBeInViewport();
  await page.waitForTimeout(500);
  await clear();
  await page.getByText("Review a change to PO 7731").tap();
  await page.getByRole("textbox", { name: /How many boxes/ }).tap();
  await page.keyboard.type("10");
  await page.getByRole("button", { name: "Approve change" }).tap();
  await expect(page.getByTestId("approved")).toContainText("No second order was created.");
  await c.close();
});

test("the changed order by keyboard alone", async ({ page }) => {
  await page.goto("/demo#sample-cleaning");
  await expect(page.getByRole("button", { name: "Cleaning supplies" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("radio", { name: "Review a change to PO 7731" }).focus();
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
  await page.getByRole("link", { name: "Check the order" }).click();
  await expect(page).toHaveURL(/\/#sample-packaging$/);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Pricing" }).click();
  await expect(page.locator("h1")).toHaveText("What it costs.");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("Stop retyping emailed orders.");
});

test("a subject in the address is one from the list, or it is ignored", async ({ page }) => {
  await page.goto("/contact?about=quotes#call");
  await expect(page.getByLabel(/Your messiest order/)).toHaveValue("I’d like to talk about quotes that wait for a reply.");
  // The plain contact link drops the subject again, unless a person has written something.
  const contact = page.getByRole("contentinfo").getByRole("link", { name: "Contact", exact: true });
  await contact.click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByLabel(/Your messiest order/)).toHaveValue("");
  await page.goto("/contact?about=bills#call");
  await expect(page.getByLabel(/Your messiest order/)).toHaveValue(/supplier bills that don’t match/);
  await page.getByLabel(/Your messiest order/).fill("Forty boxes, no size.");
  await contact.click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.waitForTimeout(200);
  await expect(page.getByLabel(/Your messiest order/)).toHaveValue("Forty boxes, no size.");
  for (const bad of ["/contact?about=<b>x</b>", "/contact?about=toString", "/contact?about=", "/contact"]) {
    await page.goto(bad);
    await expect(page.getByLabel(/Your messiest order/)).toHaveValue("");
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
      await expect(sheet(page, id).locator(".order-label")).toHaveText(id === "orders" ? /New service/ : /Planned feature/);
    }
    await index(page).getByRole("link", { name: /^Bills/ }).click();
    await expect(sheet(page, "bills")).toBeInViewport();
    await page.goto("/");
    await page.getByRole("link", { name: "Try the demo" }).first().click();
    await expect(page.getByText("Which maple did Dana mean?")).toBeInViewport();
  });
});
