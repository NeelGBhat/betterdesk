// The one pricing definition. Every page reads from here.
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

export const TERMS = [
  "Half of setup is paid upfront and half at go-live.",
  "The monthly fee starts the month after go-live.",
  "Month to month, with 30 days’ notice.",
  "Before work starts, both sides agree in writing on an accuracy target. If the trial misses it, you get back everything you paid for setup.",
  "Up to 1,000 orders a month are included. Above that, we agree on a new price.",
  "Custom reports or extra systems are quoted separately.",
] as const;

/** The steps to a working setup. No dates: how long it takes depends on the system it goes into. */
export const START = [
  { t: "Talk for 15 minutes", d: "Tell us what you sell, how orders arrive and which system you type them into." },
  { t: "Agree on a target", d: "We put the accuracy target in writing. Then you share your item list and 20 past orders by a secure route." },
  { t: "Go through your item list", d: "We do this with you. If a customer buys boxes and you ship bundles, we agree on the count before we test an order." },
  { t: "Test it on orders it hasn’t seen", d: "We set it up with some of your past orders and try it on the rest. If it misses the target, you get back everything you paid for setup." },
  { t: "Compare for a week", d: "Your team types orders as usual while BetterDesk prepares the same ones. You see every difference." },
  { t: "Go live when you’re ready", d: "Your team gets a short training session. From then on they check and approve instead of typing." },
] as const;

/** BetterDesk next to the two usual ways. Every line has to be true of any client and any portal. */
export const COMPARE = {
  ways: ["Typing them in", "A customer portal", "BetterDesk"],
  rows: [
    { t: "How customers order", v: ["By email, as usual", "They sign in to a website", "By email, as usual"] },
    { t: "Who types it up", v: ["Your team", "Your customer", "BetterDesk"] },
    { t: "When a line is unclear", v: ["Someone calls, or guesses", "The customer works it out", "It stops and asks your team"] },
    { t: "What your team does", v: ["Types every line", "Helps customers use it", "Checks and approves"] },
  ],
} as const;

export const FAQ = [
  { q: "Do our customers have to change anything?", a: "No. They keep emailing orders to the address they already use, in their own words." },
  { q: "What if it gets a line wrong?", a: "Your team checks every order and can correct any line. Nothing is entered until they approve it. Unclear lines are marked." },
  { q: "What if it isn’t accurate enough?", a: "We agree on a target in writing before work starts. If the trial misses it, you get back everything you paid for setup." },
  { q: "Does it replace our accounting system?", a: "No. It prepares orders for the system you already use. We confirm what your system can accept before promising anything." },
  { q: "Is there a long contract?", a: "No. It is month to month with 30 days’ notice." },
  { q: "When do we pay?", a: "Half of setup to start, half when it goes live. Monthly fees begin the month after." },
  { q: "What if we get few orders?", a: "Below about 10 a day, it probably isn’t worth it, and we’ll tell you." },
  { q: "What costs extra?", a: "Custom reports, extra systems and more than 1,000 orders a month." },
  { q: "What else are you planning?", a: "The $400 covers order entry. Quotes, supplier bills and payment follow-up are examples of what we’re considering next." },
] as const;
