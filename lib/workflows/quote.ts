import type { Unit } from "@/lib/demo/catalog";

// A request for a price. Somebody has to own it, a person sends the answer, and a follow-up is only for a customer who has not answered.
export type QuoteLine = { sku: string; name: string; qty: number | null; unit: Unit; /** Null: no agreed price. */ sellPriceCents: number | null; /** The price is out of date. */ expired?: boolean };

export type Priced = { cents: number; hold: null } | { cents: null; hold: "price" | "quantity" };
/** The goods, before shipping and tax. One missing price or count, and there is no total. */
export function priceLines(lines: readonly QuoteLine[]): Priced {
  let cents = 0;
  for (const l of lines) {
    if (l.qty === null || !Number.isSafeInteger(l.qty) || l.qty < 1) return { cents: null, hold: "quantity" };
    if (l.sellPriceCents === null || l.expired) return { cents: null, hold: "price" };
    cents += l.qty * l.sellPriceCents;
  }
  return lines.length ? { cents, hold: null } : { cents: null, hold: "quantity" };
}

// ---------- the reply ----------
export type Owner = "me" | "desk";
export type QuoteState = { owner: Owner | null; open: boolean; reviewed: boolean };
export type QuoteAction = { type: "owner"; owner: Owner } | { type: "open" } | { type: "review" } | { type: "reset" };
export const freshQuote = (): QuoteState => ({ owner: null, open: false, reviewed: false });

/** Leaving it for the desk is not an answer. Only a person who has taken it can work on the draft. */
export const needsOwner = (s: QuoteState) => s.owner !== "me";
export const canReview = (s: QuoteState) => !needsOwner(s) && s.open && !s.reviewed;

export function reduceQuote(s: QuoteState, a: QuoteAction): QuoteState {
  switch (a.type) {
    case "reset": return freshQuote();
    case "owner": return a.owner === s.owner ? s : { owner: a.owner, open: false, reviewed: false };
    case "open": return needsOwner(s) ? s : { ...s, open: true };
    case "review": return canReview(s) ? { ...s, reviewed: true } : s;
  }
}

// ---------- later: is a follow-up still needed? ----------
export type Thread = { /** A person really sent the quote. A reviewed draft has not been sent. */ sent: boolean; answer: "none" | "order" | "reply" | "declined" };
export type FollowUp = { needed: true } | { needed: false; why: "not-sent" | "order" | "reply" | "declined" };
export function followUp(t: Thread): FollowUp {
  if (!t.sent) return { needed: false, why: "not-sent" };
  return t.answer === "none" ? { needed: true } : { needed: false, why: t.answer };
}
