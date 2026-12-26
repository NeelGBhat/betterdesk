import type { ServiceId } from "./services";

// The one pricing definition. Every page reads from here. Only order entry has a published price.
export const PRICING = {
  setupCents: 150_000,
  introSetupCents: 75_000,
  introClients: 2,
  monthlyCents: 40_000,
  includedOrdersPerMonth: 1_000,
} as const;

export function usd(cents: number, opts: { whole?: boolean } = {}): string {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const s = (abs / 100).toLocaleString("en-US", {
    minimumFractionDigits: opts.whole ? 0 : 2,
    maximumFractionDigits: opts.whole ? 0 : 2,
  });
  return `${neg ? "−" : ""}$${s}`;
}

/** Said wherever we have not agreed a price. An unknown price is never shown as zero, and never worked out from the one we do publish. */
export const QUOTE_LINE = "We’ll quote this after we check your volume and system.";
export const QUOTED = "Quoted after we check your volume and system.";

/** What a selection costs. Orders by itself, up to the included volume, has a price. Everything else is quoted. */
export type Price = { kind: "none" } | { kind: "published" } | { kind: "quote"; withOrders: boolean };
export function priceFor(ids: readonly ServiceId[], ordersPerMonth = 0): Price {
  if (ids.length === 0) return { kind: "none" };
  const alone = ids.length === 1 && ids[0] === "orders";
  if (alone && ordersPerMonth <= PRICING.includedOrdersPerMonth) return { kind: "published" };
  return { kind: "quote", withOrders: ids.includes("orders") };
}

/** What we have to know before we can name a price for anything but Orders. */
export const QUOTE_NEEDS = [
  { t: "The systems you use now", d: "What they can take in, and who may enter it." },
  { t: "How many", d: "Requests, bills or invoices in a normal month." },
  { t: "The awkward ones", d: "What your team stops to look up or ask about." },
  { t: "Who approves", d: "The person who checks, and what they need to see." },
  { t: "Where it ends up", d: "The record that should exist when the work is done." },
  { t: "Starting and support", d: "Which job goes first, and what happens when something changes." },
] as const;

export const PRICE_ROWS = [
  { item: "The first two clients pay", price: usd(PRICING.introSetupCents, { whole: true }) },
  { item: "Setup", price: usd(PRICING.setupCents, { whole: true }) },
  { item: "Monthly service", price: usd(PRICING.monthlyCents, { whole: true }) },
] as const;

export const INCLUDED = [
  "Setup for your five most common order formats.",
  "An item list that connects your customers’ wording to your item codes.",
  "An approval screen where your team checks every order.",
  "Entry into your system by a method we agree on.",
  "Training for your team.",
  "Monitoring, fixes, new formats and item updates each month.",
  "A monthly report of time saved and corrections made.",
] as const;

/** These belong to Orders. Other work gets its own terms, in writing. */
export const ORDERS_TERMS = [
  "Half of setup is paid upfront and half at go-live.",
  "The monthly fee starts the month after go-live.",
  "Month to month, with 30 days’ notice.",
  "Before work starts, both sides agree in writing on an accuracy target. If the trial misses it, you get back everything you paid for setup.",
  "Up to 1,000 orders a month are included. Above that, we agree on a new price.",
  "Custom reports or extra systems are quoted separately.",
] as const;

/** The way to a working setup, for any of the four jobs. No dates: how long it takes depends on the system it goes into. */
export const BEFORE = [
  { t: "Talk for 15 minutes", d: "Tell us what you sell, what your team retypes or looks up, and which system it ends up in." },
  { t: "Check your system", d: "We check how approved work can get into your system: a direct entry, a file somebody imports, or approved lines to type from one screen. If there’s no good way, we say so and stop." },
  { t: "Put the work and the price in writing", d: "Which jobs, who approves, what it has to get right, what it costs and what happens if it misses. You can take it to your partner or your accountant." },
  { t: "Sign it", d: "Somebody who can sign for your company does. Work starts after that." },
] as const;
export const AFTER = [
  { t: "Share some past paperwork", d: "Your item list and a sample of old orders, bills or requests, by a secure route we agree on. For Orders that’s 20 past orders. Never through this website." },
  { t: "Go through your items together", d: "If a customer buys boxes and you ship bundles, we agree on the count now. This is also where your staff tell us the nicknames." },
  { t: "Test it on work it hasn’t seen", d: "We set it up with part of the sample and try it on the rest. If the Orders trial misses the target, you get back everything you paid for setup." },
  { t: "Train the person who approves", d: "One short session, on your own paperwork. They learn what to look at and how to send something back." },
  { t: "Compare for a week", d: "Your team works as usual while BetterDesk prepares the same work beside them. You see every difference, then choose the day you switch." },
] as const;

export const FAQ = [
  { q: "Can we start with Bills only?", a: "Yes. Any one of the four can be the first, and the only one. We quote it after we’ve seen how many bills you check and where the receiving slips are kept." },
  { q: "Do we have to buy all four?", a: "No. Choose one, two or three. You can ask about another job later." },
  { q: "Can I keep the software we already use?", a: "Yes. We prepare work for the system you have. Before you sign, we check what that system can accept." },
  { q: "What happens if your system can’t accept the entry?", a: "We say so before setup starts. Sometimes a person can import an approved file, or enter the approved lines from one screen. If neither saves your team time, we’ll tell you not to buy it." },
  { q: "Do our customers have to change anything?", a: "No. They keep emailing the address they already use, in their own words." },
  { q: "What if it gets something wrong?", a: "Someone on your team checks the work before it goes any further and can correct it. Lines that aren’t clear are marked." },
  { q: "What if Orders isn’t accurate enough?", a: "We agree on a target in writing before work starts. If the trial misses it, you get back everything you paid for setup." },
  { q: "When do we pay for Orders?", a: "Half of setup to start, half when it goes live. Monthly fees begin the month after. Other jobs have their own payment terms, agreed in writing." },
  { q: "Is there a long contract?", a: "Not for Orders. It’s month to month with 30 days’ notice. Terms for the other jobs are in the quote." },
  { q: "What if we get few orders?", a: "Below about 10 a day, paying for Orders probably isn’t worth it, and we’ll tell you. That number says nothing about bills, quotes or reminders." },
  { q: "What costs extra?", a: "With Orders: custom reports, extra systems and more than 1,000 orders a month. We quote those separately." },
] as const;
