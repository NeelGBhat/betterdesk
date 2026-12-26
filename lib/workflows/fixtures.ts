// One made-up packaging supplier. A customer asks for a price, orders, and is billed: Q-1042, then PO 1042, then INV-1042.
// SUP-882 is another matter: the same boxes, bought from a supplier to refill the shelf.
import { BOXES, no, type Unit } from "@/lib/demo/catalog";
import { SAMPLES } from "@/lib/demo/fixtures";
import { usd } from "@/lib/pricing";
import type { SupplierBill, SupplierPo, Receipt } from "./bill";
import type { Invoice, Ledger } from "./payment";
import { priceLines, type QuoteLine } from "./quote";

const { bundle, lines, from, po } = SAMPLES.packaging;
const CUSTOMER = from.replace(/\.$/, "");
const [tape] = lines;

// ---------- the quote ----------
export const QUOTE = {
  no: no("quote", "Q-1042"),
  from,
  at: "9:12 a.m.",
  now: "10:12 a.m.",
  email: "Can you price 300 boxes for Friday? The 12x12x12 ones. We’ll need two cases of clear tape too.",
  lines: [
    { sku: bundle.code, name: "12x12x12 boxes", qty: bundle.qty, unit: "bundle", sellPriceCents: bundle.unitCents },
    { sku: tape.code, name: "clear tape", qty: tape.qty, unit: "case", sellPriceCents: tape.unitCents },
  ] satisfies QuoteLine[],
  reply: `The 12x12x12 boxes come in bundles of ${bundle.perBundle}, so ${bundle.requested} is ${bundle.qty} bundles at ${usd(bundle.unitCents)}, or ${usd((bundle.qty ?? 0) * bundle.unitCents)}. Two cases of clear tape at ${usd(tape.unitCents)} is ${usd(tape.qty * tape.unitCents)}. That’s ${usd((bundle.qty ?? 0) * bundle.unitCents + tape.qty * tape.unitCents)} before delivery and tax. I’ll check whether we can have it ready for Friday.`,
  followUp: `Did our quote for the ${bundle.requested} boxes and two cases of tape reach you? If you’d like to go ahead, reply with your PO number.`,
  /** The order that answers it. */
  po,
} as const;

// ---------- the bill ----------
const same = { sku: BOXES.sku, unit: "bundle" as Unit, currency: "USD" as const };
export const SUPPLIER = "Example Carton Supply";
export const SUPPLIER_PO: SupplierPo = { no: no("supplierPo", "SUP-882"), ...same, qty: 12, purchaseCostCents: BOXES.purchaseCostCents };
export const SLIPS: readonly [Receipt, Receipt] = [
  { no: no("receipt", "R-882"), po: SUPPLIER_PO.no, sku: same.sku, unit: same.unit, qty: 10 },
  { no: no("receipt", "R-883"), po: SUPPLIER_PO.no, sku: same.sku, unit: same.unit, qty: 2 },
];
export const BILL: SupplierBill = { no: no("supplierBill", "B-882"), supplier: SUPPLIER, po: SUPPLIER_PO.no, ...same, qty: 12, unitCostCents: BOXES.purchaseCostCents };

// ---------- the invoice ----------
export const INVOICE: Invoice = {
  no: no("invoice", "INV-1042"), po, customer: CUSTOMER, currency: "USD",
  cents: priceLines(QUOTE.lines).cents ?? 0,
  dueDay: 0, // Days are counted from the day it was due. In this example it is now five days later.
};
export const CLAIM = { from, email: "We paid $300 on Tuesday." } as const;

export type LedgerCase = "part" | "full" | "loose" | "disputed" | "promised";
const ledger = (l: Partial<Ledger> & Pick<Ledger, "payments">): Ledger => ({ asOfDay: 5, today: 5, disputed: false, promisedDay: null, contactedDay: null, claim: true, ...l });
const pay = (n: string, cents: number, applied = true) =>
  ({ no: no("payment", n), customer: CUSTOMER, cents, currency: "USD", posted: true, invoice: applied ? INVOICE.no : null }) as const;
/** What the books could say. Only the first is the example. The others answer “what if”. */
export const LEDGERS: Record<LedgerCase, Ledger> = {
  part: ledger({ payments: [pay("PAY-300", 30_000)] }),
  full: ledger({ payments: [pay("PAY-378", INVOICE.cents)] }),
  loose: ledger({ payments: [pay("PAY-300", 30_000, false)] }),
  disputed: ledger({ payments: [pay("PAY-300", 30_000)], disputed: true }),
  promised: ledger({ payments: [pay("PAY-300", 30_000)], promisedDay: 8 }),
};
