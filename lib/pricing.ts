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
  "Which systems you use, what they can take in, and who’s allowed to enter things.",
  "How many requests, bills or invoices you get in a normal month.",
  "Which ones are difficult, and what your team has to look up or ask about.",
  "Who approves the work, and what they need to see first.",
  "Where the finished work should go.",
  "Which job goes first, and who we should call when something changes.",
] as const;

export const PRICE_ROWS = [
  { item: "The first two clients pay", price: usd(PRICING.introSetupCents, { whole: true }) },
  { item: "Setup", price: usd(PRICING.setupCents, { whole: true }) },
  { item: "Monthly service", price: usd(PRICING.monthlyCents, { whole: true }) },
] as const;

/** What happens once, and what goes on every month. */
export const INCLUDED = {
  setup: [
    "Your five most common order formats.",
    "An item list that connects your customers’ wording to your item codes.",
    "A way to get approved orders into your system, agreed before you sign.",
    "A trial on your own past orders.",
    "Training for your team.",
  ],
  monthly: [
    `Up to ${PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders.`,
    "The screen where your team checks and approves each order.",
    "Monitoring and fixes.",
    "New order formats and item list updates.",
    "A report of time saved and corrections made.",
  ],
} as const;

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
  { t: "Talk for 15 minutes", d: "You tell us what you sell, what your team types or looks up by hand, and which system it goes into." },
  { t: "We check your system", d: "Approved work can be entered directly, imported from a file, or typed from one screen of approved lines. We find out which of those your system allows. If none of them would save you time, there’s no reason to sign." },
  { t: "You get the work and the price in writing", d: "It says which jobs we’d do, who approves them, how accurate they have to be, what it costs and what happens if we miss the target. You can show it to your partner or your accountant." },
  { t: "You sign the agreement", d: "Somebody who can sign for your company signs it, and then we start. For Orders, that’s when the first half of the setup fee is due." },
] as const;
export const AFTER = [
  { t: "You send some past paperwork", d: "We need your item list and a sample of old orders, bills or requests. For Orders that’s 20 past orders. We agree on a secure way to send them, and it’s never through this website." },
  { t: "We go through your items together", d: "If customers ask for boxes and you ship bundles, we write down how many go in each. Your staff also tell us what customers call things." },
  { t: "We run a trial on your past work", d: "We set it up with part of your sample and test it on the rest. If the Orders trial misses the target in your agreement, you get back everything you paid for setup." },
  { t: "We train the person who approves", d: "It’s one short session on your own paperwork. They learn what to look at and how to send something back." },
  { t: "Your team compares for a week", d: "They work the way they do now, and BetterDesk prepares the same work separately. You see every difference, then choose the day you switch." },
] as const;

export const FAQ = [
  { q: "Is BetterDesk software, or a person?", a: "Both. Software reads the paperwork and prepares the work. One person sets it up with you, keeps your item list up to date and fixes problems. Your own team approves everything." },
  { q: "Can we start with Bills only?", a: "Yes. You can start with any of the four, and stop there. We quote Bills after we’ve seen how many you check and where the receiving slips are kept." },
  { q: "Do we have to buy all four?", a: "No. Each job works without the others, so choose the ones you need. You can ask about another later." },
  { q: "Who do we deal with, and what if they’re away?", a: "One person sets BetterDesk up and looks after it. If they’re away, your orders still arrive in your own email and your records stay in your own system, so your team can always enter them the way it does now. Ask about cover before you sign." },
  { q: "Can we keep the software we already use?", a: "Yes. BetterDesk prepares work for the system you have. Approved work can go in directly, somebody can import a file, or somebody can type the approved lines from one screen. We find out which one fits before you sign." },
  { q: "What if our system can’t take the orders in?", a: "You’ll know before setup starts. Sometimes a person can import an approved file, or type the approved lines from one screen. If neither would save your team time, BetterDesk isn’t worth buying." },
  { q: "Do our customers have to change anything?", a: "No. They keep emailing the address they already use, in their own words." },
  { q: "What if it gets something wrong?", a: "Someone on your team checks the work before it goes any further, and can correct it. Lines that aren’t clear are marked so they’re easy to find." },
  { q: "How accurate is it?", a: "BetterDesk is new, so we don’t have a figure to give you. For Orders, we agree on a target in writing and run a trial on your own past orders. If the trial misses the target, you get back everything you paid for setup." },
  { q: "When do we pay for Orders?", a: "Half of the setup fee to start and half when it goes live. The monthly fee starts the month after. Other jobs have their own payment terms, agreed in writing." },
  { q: "Is there a long contract?", a: "Not for Orders. It’s month to month with 30 days’ notice. Terms for the other jobs are in the quote." },
  { q: "Will it ask us about every order?", a: "It asks when something in the order could mean two things. Once your team has told us what a customer means, we add that to your item list. While your team runs both, count how often it asks, so you know before you switch." },
  { q: "What if we don’t get many orders?", a: "Below about 10 emailed orders a day, or if yours only take a few minutes each, the fee probably isn’t worth it. That only applies to Orders, so ask us about bills, quotes or reminders separately." },
  { q: "What costs extra?", a: "With Orders: custom reports, extra systems and more than 1,000 orders a month. We quote those separately." },
] as const;
