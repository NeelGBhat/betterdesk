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
  { item: "Setup for the first two clients", price: usd(PRICING.introSetupCents, { whole: true }) },
  { item: "Setup after that", price: usd(PRICING.setupCents, { whole: true }) },
  { item: "Monthly service", price: usd(PRICING.monthlyCents, { whole: true }) },
] as const;

export const INCLUDED = [
  "Setup for their five most common order formats.",
  "An item list that connects customer wording to item codes.",
  "An approval screen where staff check every order.",
  "Entry into their system by an agreed method.",
  "Staff training.",
  "Monitoring, fixes, new formats and item updates each month.",
  "A monthly report of time saved and corrections made.",
] as const;

export const TERMS = [
  "Half of setup is paid upfront and half at go-live.",
  "The monthly fee starts the month after go-live.",
  "Month to month, with 30 days' notice.",
  "Before work starts, both sides agree in writing on an accuracy target. If the trial misses it, the setup fee is refunded in full.",
  "Included volume is up to 1,000 orders a month. Above that, agree a new price.",
  "Custom reports or extra systems are quoted separately.",
] as const;

export const FAQ = [
  { q: "Is there a long contract?", a: "No. It is month to month with 30 days' notice." },
  { q: "What if we get few orders?", a: "Below about 10 a day, it probably isn't worth it, and we'll tell you." },
  { q: "When do we pay?", a: "Half of setup to start, half when it goes live. Monthly fees begin the month after." },
  { q: "What if it isn't accurate enough?", a: "We agree on a target in writing first. If the trial misses it, you get the setup fee back." },
  { q: "What costs extra?", a: "Custom reports, extra systems and more than 1,000 orders a month." },
] as const;
