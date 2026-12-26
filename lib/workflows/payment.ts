import type { No } from "@/lib/demo/catalog";

// A reminder goes out only when the books say something is owed and nothing says to wait. A customer's message is a claim, not a payment.
export type Invoice = { no: No<"invoice">; po: No<"customerPo">; customer: string; currency: "USD"; cents: number; dueDay: number };
export type Payment = { no: No<"payment">; customer: string | null; cents: number; currency: string; posted: boolean; /** Null: nobody has said which invoice it is for. */ invoice: No<"invoice"> | null };
export type Ledger = {
  payments: readonly Payment[];
  /** The day the books were last brought up to date. */
  asOfDay: number;
  today: number;
  disputed: boolean;
  /** The day the customer said they would pay. */
  promisedDay: number | null;
  contactedDay: number | null;
  /** The customer says they have paid something. */
  claim: boolean;
};
export type Wait = "claim" | "loose-payment" | "disputed" | "stale" | "not-due" | "promised" | "contacted" | "overpaid";
export type Verdict = { state: "remind"; openCents: number } | { state: "none"; openCents: 0 } | { state: "hold"; why: Wait; openCents: number | null };

const DAYS_BETWEEN_REMINDERS = 7;

/** Money that is posted, in the right currency, from this customer and applied to this invoice. Each payment counts once. */
export const applied = (inv: Invoice, l: Ledger) =>
  [...new Map(l.payments.filter((p) => p.posted && p.invoice === inv.no && p.customer === inv.customer && p.currency === inv.currency).map((p) => [p.no, p])).values()].reduce((a, p) => a + p.cents, 0);

/** looked: a person has compared the customer's message with the books. Any reason to wait beats a balance. */
export function verdict(inv: Invoice, l: Ledger, looked: boolean): Verdict {
  if (l.claim && !looked) return { state: "hold", why: "claim", openCents: null };
  if (l.asOfDay < l.today) return { state: "hold", why: "stale", openCents: null };
  // Money nobody has matched might be for this invoice, whoever's name is on it.
  if (l.payments.some((p) => !p.posted || (p.invoice === null && (p.customer === null || p.customer === inv.customer)) || (p.invoice === inv.no && (p.customer !== inv.customer || p.currency !== inv.currency)))) return { state: "hold", why: "loose-payment", openCents: null };
  const open = inv.cents - applied(inv, l);
  if (l.disputed) return { state: "hold", why: "disputed", openCents: open };
  if (open === 0) return { state: "none", openCents: 0 };
  if (open < 0) return { state: "hold", why: "overpaid", openCents: open };
  if (l.today <= inv.dueDay) return { state: "hold", why: "not-due", openCents: open };
  if (l.promisedDay !== null && l.promisedDay >= l.today) return { state: "hold", why: "promised", openCents: open };
  if (l.contactedDay !== null && l.today - l.contactedDay < DAYS_BETWEEN_REMINDERS) return { state: "hold", why: "contacted", openCents: open };
  return { state: "remind", openCents: open };
}

/** The words of the reminder, only when there is one. */
export function draft(inv: Invoice, l: Ledger, v: Verdict): string | null {
  if (v.state !== "remind") return null;
  const paid = applied(inv, l), $ = (c: number) => `$${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
  return `${paid ? `Thanks for the ${$(paid)} payment. ` : ""}Our records show ${$(v.openCents)} still open on ${inv.no}. Does that match what you have?`;
}

export type PaymentState<Case extends string> = { books: Case; looked: boolean; open: boolean; left: boolean };
export type PaymentAction<Case extends string> = { type: "books"; books: Case } | { type: "look" } | { type: "open" } | { type: "leave" } | { type: "reset" };
export const freshPayment = <C extends string>(books: C): PaymentState<C> => ({ books, looked: false, open: false, left: false });

/** Other books take away the old reminder and the old decision. They can only be opened once the first ones have been checked. */
export const paymentReducer = <C extends string>(first: C, remind: (s: PaymentState<C>) => boolean) => (s: PaymentState<C>, a: PaymentAction<C>): PaymentState<C> => {
  switch (a.type) {
    case "reset": return freshPayment(first);
    case "books": return !s.looked || a.books === s.books ? s : { books: a.books, looked: true, open: false, left: false };
    case "look": return s.looked ? s : { ...s, looked: true };
    case "open": return remind(s) ? { ...s, open: true } : s;
    case "leave": return s.open && remind(s) ? { ...s, left: true } : s;
  }
};
