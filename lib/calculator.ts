import { PRICING, usd } from "./pricing";

export const CALC_FIELDS = [
  { key: "orders", label: "Orders a day", unit: "orders", def: "15" },
  { key: "minutes", label: "Minutes per order", unit: "minutes", def: "10" },
  { key: "days", label: "Working days a month", unit: "days", def: "21" },
  { key: "hourly", label: "Hourly cost, with payroll taxes", unit: "dollars an hour", def: "27" },
  { key: "share", label: "Share of entry time saved", unit: "percent", def: "60" },
] as const;

export type CalcKey = (typeof CALC_FIELDS)[number]["key"];
export type CalcInputs = Record<CalcKey, string>;

export const CALC_DEFAULTS: CalcInputs = { orders: "15", minutes: "10", days: "21", hourly: "27", share: "60" };

const LIMITS: Record<CalcKey, number> = { orders: 100_000, minutes: 1_440, days: 31, hourly: 10_000, share: 100 };

/** Strict parse: no blanks, no signs, no exponents, no stray characters. Returns an error message or a number. */
export function parseField(key: CalcKey, raw: string): { ok: true; value: number } | { ok: false; error: string } {
  const t = raw.trim();
  if (t === "") return { ok: false, error: "Enter a number." };
  if (!/^\d+(\.\d+)?$/.test(t)) {
    return { ok: false, error: /^-/.test(t) ? "Use zero or more." : "Use numbers only." };
  }
  const value = Number(t);
  if (!Number.isFinite(value)) return { ok: false, error: "That number is too large." };
  if (key === "share" && value > 100) return { ok: false, error: "Enter 0 to 100." };
  if (value > LIMITS[key]) return { ok: false, error: `Use ${LIMITS[key].toLocaleString("en-US")} or less.` };
  return { ok: true, value };
}

export type CalcResult = {
  /** Hours a month spent on entry now, the part of them that comes back, and the part that checking and corrections still take. */
  hours: number;
  timeBack: number;
  remaining: number;
  currentCost: number;
  saved: number;
  /** Null above the included volume: the fee there still has to be agreed, so there is nothing honest to subtract. */
  afterFee: number | null;
  /** The month of service in which the value left after the fee has covered setup, at the standard price and at the first two clients' price. Null when it never would. */
  monthsToCover: number | null;
  introMonthsToCover: number | null;
  /** Hours that have to come back each month before the monthly fee is covered. Null when an hour costs nothing. */
  hoursToCoverFee: number | null;
  hourly: number;
  ordersPerDay: number;
  ordersPerMonth: number;
  overIncludedVolume: boolean;
};

export type CalcOutcome =
  | { ok: true; result: CalcResult }
  | { ok: false; errors: Partial<Record<CalcKey, string>> };

export function calculate(inputs: CalcInputs): CalcOutcome {
  const errors: Partial<Record<CalcKey, string>> = {};
  const v = {} as Record<CalcKey, number>;
  for (const f of CALC_FIELDS) {
    const p = parseField(f.key, inputs[f.key]);
    if (p.ok) v[f.key] = p.value;
    else errors[f.key] = p.error;
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  const hours = (v.orders * v.minutes * v.days) / 60;
  const currentCost = hours * v.hourly;
  const timeBack = hours * (v.share / 100);
  const saved = Math.round(timeBack * v.hourly * 100) / 100; // Whole cents, so that the lines a visitor can read add up to the last one.
  const ordersPerMonth = v.orders * v.days;
  const overIncludedVolume = ordersPerMonth > PRICING.includedOrdersPerMonth;
  const fee = PRICING.monthlyCents / 100;
  const afterFee = overIncludedVolume ? null : (Math.round(saved * 100) - PRICING.monthlyCents) / 100;
  // Judged in whole cents, so a hair of rounding error above zero never counts as money left over.
  const leftCents = Math.round((afterFee ?? 0) * 100);
  const covers = (setupCents: number) => (leftCents > 0 ? Math.ceil(setupCents / leftCents) : null);
  if (![hours, currentCost, saved].every(Number.isFinite)) {
    return { ok: false, errors: { orders: "These numbers are too large to estimate." } };
  }
  return {
    ok: true,
    result: {
      hours, timeBack, remaining: hours - timeBack, currentCost, saved, afterFee,
      monthsToCover: covers(PRICING.setupCents), introMonthsToCover: covers(PRICING.introSetupCents),
      hoursToCoverFee: v.hourly > 0 ? fee / v.hourly : null, hourly: v.hourly,
      ordersPerDay: v.orders, ordersPerMonth, overIncludedVolume,
    },
  };
}

/** Dollars to a display string, rounding only here. */
export function money(dollars: number): string {
  const cents = Math.round(dollars * 100);
  const neg = cents < 0;
  const s = (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${neg ? "−" : ""}$${s}`;
}

export function hoursText(h: number): string {
  return h.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

/** Under this many a day the work is too little to hand over, whatever the sums say. */
export const FEW_ORDERS = 10;
/** An order that takes this many minutes is a long one, and a few of those can add up. */
const LONG_ORDER = 20;

/** What we would tell somebody with these numbers. An empty answer means there is nothing to warn them about. */
export function advice(r: CalcResult): string {
  if (r.overIncludedVolume || r.afterFee === null) return "";
  if (Math.round(r.afterFee * 100) < 0) return "On these numbers, BetterDesk isn’t worth the fee.";
  if (r.ordersPerDay < FEW_ORDERS && r.ordersPerMonth > 0 && (r.hours * 60) / r.ordersPerMonth >= LONG_ORDER) return "You have few orders, but each one takes a long time. Time a few before you count on this.";
  if (r.ordersPerDay < FEW_ORDERS) return `Below about ${FEW_ORDERS} orders a day, BetterDesk probably isn’t worth it. Talk to us before you pay for setup.`;
  return "";
}

/** When setup would be covered, counted in months of service. It is arithmetic on these numbers and not a date. */
export function setupText(r: CalcResult): string {
  const setup = usd(PRICING.setupCents, { whole: true }), intro = usd(PRICING.introSetupCents, { whole: true });
  if (r.monthsToCover === null || r.introMonthsToCover === null) return `At these numbers, the ${setup} setup fee would never be covered.`;
  if (r.monthsToCover > 36) return `At these numbers, the ${setup} setup fee takes more than three years to cover.`;
  return `At these numbers, the ${setup} setup fee is covered during month ${r.monthsToCover} of service. At the first two clients’ ${intro}, during month ${r.introMonthsToCover}.`;
}

/** The hours that pay for the monthly fee, at what an hour costs there. */
export function feeText(r: CalcResult): string {
  if (r.hoursToCoverFee === null) return "";
  const h = r.hoursToCoverFee < 1 ? "less than an hour" : hoursText(r.hoursToCoverFee) === "1" ? "about an hour" : r.hoursToCoverFee < 10 ? `about ${hoursText(r.hoursToCoverFee)} hours` : `about ${Math.round(r.hoursToCoverFee).toLocaleString("en-US")} hours`;
  return `At ${money(r.hourly).replace(/\.00$/, "")} an hour, you’d need to save ${h} a month to cover the monthly fee.`;
}
