import { describe, expect, it } from "vitest";
import { BOXES, no } from "@/lib/demo/catalog";
import { SAMPLES } from "@/lib/demo/fixtures";
import { fresh, total } from "@/lib/demo/state";
import { billReducer, freshBill, match, type BillAction, type BillState, type Receipt } from "@/lib/workflows/bill";
import { BILL, INVOICE, LEDGERS, QUOTE, SLIPS, SUPPLIER_PO, type LedgerCase } from "@/lib/workflows/fixtures";
import { applied, draft, freshPayment, paymentReducer, verdict, type Ledger, type PaymentAction } from "@/lib/workflows/payment";
import { canReview, followUp, freshQuote, needsOwner, priceLines, reduceQuote, type QuoteAction } from "@/lib/workflows/quote";
import { exampleText, sampleFrom, statusText, WORKFLOW_ORDER, workflowFrom, WORKFLOWS } from "@/lib/workflows/registry";

describe("what we say about each workflow", () => {
  it("offers a trial of order entry and calls the other three planned", () => {
    expect(WORKFLOW_ORDER.map((id) => [id, WORKFLOWS[id].status])).toEqual([["quotes", "planned"], ["orders", "trial"], ["bills", "planned"], ["collections", "planned"]]);
    expect(exampleText("planned")).toBe("Planned feature. This example uses made-up data.");
    expect(statusText("planned")).toBe("Planned");
  });
  it("uses the words of the samples themselves", () => {
    expect(SAMPLES.cleaning.email).toContain(WORKFLOWS.orders.says);
    expect(QUOTE.email.replace(" The 12x12x12 ones.", "")).toContain(WORKFLOWS.quotes.says);
    expect(INVOICE.customer).toBe("Example Shipping Co");
  });
  it("lets an address name only what exists", () => {
    expect(workflowFrom("#bills")).toBe("bills");
    expect(sampleFrom("#sample-packaging")).toBe("packaging");
    for (const bad of ["", "#", "#bill", "#BILLS", "bills", "#__proto__", "#constructor", "#sample-", "#sample-toString"]) { expect(workflowFrom(bad), bad).toBeNull(); expect(sampleFrom(bad), bad).toBeNull(); }
  });
});

describe("the papers of one packaging account", () => {
  it("quote, order and invoice come to the same $378.00", () => {
    expect(priceLines(QUOTE.lines)).toEqual({ cents: 37800, hold: null });
    expect(QUOTE.lines.map((l) => l.qty)).toEqual([12, 2]);
    expect(total(fresh("packaging")).cents).toBe(37800);
    expect(INVOICE.cents).toBe(37800);
    expect([QUOTE.no, QUOTE.po, INVOICE.no, INVOICE.po]).toEqual(["Q-1042", "1042", "INV-1042", "1042"]);
  });
  it("what we charge and what we pay are different numbers", () => {
    expect([BOXES.sellPriceCents, BOXES.purchaseCostCents]).toEqual([2250, 1600]);
    expect(BILL.unitCostCents).toBe(1600);
  });
});

describe("quotes", () => {
  const run = (...a: QuoteAction[]) => a.reduce(reduceQuote, freshQuote());
  it("still needs somebody when it is left for the desk", () => {
    expect(needsOwner(freshQuote())).toBe(true);
    const desk = run({ type: "owner", owner: "desk" });
    expect(needsOwner(desk)).toBe(true);
    expect(run({ type: "owner", owner: "desk" }, { type: "open" }, { type: "review" })).toEqual(desk);
    expect(needsOwner(run({ type: "owner", owner: "desk" }, { type: "owner", owner: "me" }))).toBe(false);
  });
  it("can be marked reviewed only after a person has it and has opened the draft", () => {
    expect(run({ type: "owner", owner: "me" }, { type: "review" }).reviewed).toBe(false);
    const open = run({ type: "owner", owner: "me" }, { type: "open" });
    expect(canReview(open)).toBe(true);
    const done = reduceQuote(open, { type: "review" });
    expect(done.reviewed).toBe(true);
    expect(reduceQuote(done, { type: "review" })).toBe(done);
    expect(reduceQuote(done, { type: "owner", owner: "desk" })).toEqual({ owner: "desk", open: false, reviewed: false });
    expect(reduceQuote(done, { type: "reset" })).toEqual(freshQuote());
  });
  it("has no total when a price or a count is missing or out of date", () => {
    const [box, tape] = QUOTE.lines;
    expect(priceLines([box, { ...tape, sellPriceCents: null }])).toEqual({ cents: null, hold: "price" });
    expect(priceLines([{ ...box, expired: true }, tape])).toEqual({ cents: null, hold: "price" });
    expect(priceLines([{ ...box, qty: null }, tape])).toEqual({ cents: null, hold: "quantity" });
    expect(priceLines([])).toEqual({ cents: null, hold: "quantity" });
  });
  it("needs a follow-up only when a person sent it and nobody answered", () => {
    expect(followUp({ sent: true, answer: "none" })).toEqual({ needed: true });
    for (const answer of ["order", "reply", "declined"] as const) expect(followUp({ sent: true, answer })).toEqual({ needed: false, why: answer });
    expect(followUp({ sent: false, answer: "none" })).toEqual({ needed: false, why: "not-sent" });
  });
});

describe("bills", () => {
  const [first, second] = SLIPS;
  it("holds twelve billed against ten received: 2 bundles, $32.00", () => {
    expect(match(BILL, SUPPLIER_PO, [first])).toEqual({ state: "hold", reasons: ["not-received"], billed: 12, received: 10, short: 2, shortCents: 3200 });
  });
  it("agrees when the second slip turns up, and counts no slip twice", () => {
    expect(match(BILL, SUPPLIER_PO, [first, second])).toEqual({ state: "agrees", reasons: [], billed: 12, received: 12, short: 0, shortCents: 0 });
    expect(match(BILL, SUPPLIER_PO, [first, first, { ...first }]).received).toBe(10);
  });
  it("holds whatever is missing, repeated or unlike", () => {
    const all = [first, second];
    expect(match(BILL, null, all).reasons).toEqual(["no-order"]);
    expect(match({ ...BILL, po: null }, SUPPLIER_PO, all).reasons).toEqual(["no-order"]);
    expect(match(BILL, SUPPLIER_PO, all, [BILL]).reasons).toEqual(["billed-twice"]);
    expect(match(BILL, SUPPLIER_PO, all, [{ no: BILL.no, supplier: "Another supplier" }]).state).toBe("agrees");
    expect(match({ ...BILL, unitCostCents: null }, SUPPLIER_PO, all).reasons).toEqual(["price-unknown"]);
    expect(match(BILL, { ...SUPPLIER_PO, purchaseCostCents: null }, [first])).toMatchObject({ short: 2, shortCents: null, state: "hold" });
    expect(match({ ...BILL, unitCostCents: 1700 }, SUPPLIER_PO, all).reasons).toEqual(["price-differs"]);
    expect(match({ ...BILL, unit: "box" }, SUPPLIER_PO, all)).toMatchObject({ reasons: ["unit"], received: null, short: null, shortCents: null });
    expect(match({ ...BILL, qty: 13 }, SUPPLIER_PO, all).reasons).toEqual(["not-received", "over-ordered"]);
    expect(match({ ...BILL, currency: "CAD" }, SUPPLIER_PO, all).reasons).toEqual(["currency"]);
    expect(match({ ...BILL, sku: "TP-CLR36" }, SUPPLIER_PO, all).reasons).toEqual(["item"]);
    expect(match(BILL, SUPPLIER_PO, []).received).toBe(0);
    const elsewhere: Receipt = { ...second, po: no("supplierPo", "SUP-900") };
    expect(match(BILL, SUPPLIER_PO, [first, elsewhere]).received).toBe(10);
  });
  it("cannot be checked while on hold, and new evidence takes the check back", () => {
    const reduce = billReducer((s: BillState) => match(BILL, SUPPLIER_PO, s.second ? SLIPS : [first]).state === "agrees");
    const run = (...a: BillAction[]) => a.reduce(reduce, freshBill());
    expect(run({ type: "check" }).checked).toBe(false);
    expect(run({ type: "ask" })).toEqual({ second: false, asking: true, checked: false });
    const ok = run({ type: "ask" }, { type: "second", shown: true });
    expect(ok).toEqual({ second: true, asking: false, checked: false });
    const done = run({ type: "second", shown: true }, { type: "check" });
    expect(done.checked).toBe(true);
    expect(reduce(done, { type: "ask" })).toEqual(done);
    expect(reduce(done, { type: "second", shown: false })).toEqual(freshBill());
  });
});

describe("collections", () => {
  const part = LEDGERS.part;
  const books = (l: Partial<Ledger>): Ledger => ({ ...part, ...l });
  it("waits while a customer's word has not been checked", () => {
    expect(verdict(INVOICE, part, false)).toEqual({ state: "hold", why: "claim", openCents: null });
    expect(draft(INVOICE, part, verdict(INVOICE, part, false))).toBeNull();
  });
  it("finds $300.00 posted and $78.00 open, and says so", () => {
    const v = verdict(INVOICE, part, true);
    expect(applied(INVOICE, part)).toBe(30000);
    expect(v).toEqual({ state: "remind", openCents: 7800 });
    expect(draft(INVOICE, part, v)).toBe("Thanks for the $300 payment. Our records show $78 still open on INV-1042. Does that match what you have?");
  });
  it("writes nothing when it is all paid, or when the money cannot be matched", () => {
    expect(verdict(INVOICE, LEDGERS.full, true)).toEqual({ state: "none", openCents: 0 });
    expect(verdict(INVOICE, LEDGERS.loose, true)).toEqual({ state: "hold", why: "loose-payment", openCents: null });
    for (const k of ["full", "loose"] as const) expect(draft(INVOICE, LEDGERS[k], verdict(INVOICE, LEDGERS[k], true)), k).toBeNull();
  });
  it("lets any reason to wait beat a balance", () => {
    const why = (l: Partial<Ledger>, inv = INVOICE) => { const v = verdict(inv, books(l), true); return v.state === "hold" ? v.why : v.state; };
    expect(why({ disputed: true })).toBe("disputed");
    expect(why({ asOfDay: 4 })).toBe("stale");
    expect(why({ promisedDay: 8 })).toBe("promised");
    expect(why({ promisedDay: 5 })).toBe("promised");
    expect(why({ promisedDay: 3 })).toBe("remind");
    expect(why({ contactedDay: 4 })).toBe("contacted");
    expect(why({}, { ...INVOICE, dueDay: 5 })).toBe("not-due");
    expect(why({ payments: [], claim: false })).toBe("remind");
  });
  it("counts a payment once, and only when it is posted, in dollars, from this customer and on this invoice", () => {
    const [p] = part.payments;
    expect(applied(INVOICE, books({ payments: [p, p, { ...p }] }))).toBe(30000);
    for (const odd of [{ ...p, posted: false }, { ...p, currency: "CAD" }, { ...p, customer: "Somebody else" }, { ...p, customer: null }]) {
      expect(applied(INVOICE, books({ payments: [odd] }))).toBe(0);
      expect(verdict(INVOICE, books({ payments: [odd] }), true)).toMatchObject({ state: "hold", why: "loose-payment" });
    }
    const other = { ...p, customer: "Somebody else", invoice: null };
    expect(verdict(INVOICE, books({ payments: [p, other] }), true)).toEqual({ state: "remind", openCents: 7800 });
    expect(verdict(INVOICE, books({ payments: [{ ...p, cents: 40000 }] }), true)).toMatchObject({ state: "hold", why: "overpaid", openCents: -2200 });
  });
  it("opens a reminder only when one is due, and other books take it away at once", () => {
    const reduce = paymentReducer<LedgerCase>("part", (s) => verdict(INVOICE, LEDGERS[s.books], s.looked).state === "remind");
    const run = (...a: PaymentAction<LedgerCase>[]) => a.reduce(reduce, freshPayment<LedgerCase>("part"));
    expect(run({ type: "open" }, { type: "leave" }, { type: "books", books: "full" })).toEqual(freshPayment("part"));
    const left = run({ type: "look" }, { type: "open" }, { type: "leave" });
    expect(left).toEqual({ books: "part", looked: true, open: true, left: true });
    for (const k of ["full", "loose"] as const) {
      const s = reduce(left, { type: "books", books: k });
      expect(s, k).toEqual({ books: k, looked: true, open: false, left: false });
      expect(reduce(s, { type: "open" }), k).toEqual(s);
    }
    expect(reduce(left, { type: "reset" })).toEqual(freshPayment("part"));
  });
});
