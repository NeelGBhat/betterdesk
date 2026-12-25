import { PRICING } from "./pricing";

export const CALC_FIELDS = [
  { key: "orders", label: "Orders a day", unit: "orders", def: "15" },
  { key: "minutes", label: "Minutes per order", unit: "minutes", def: "10" },
  { key: "days", label: "Working days a month", unit: "days", def: "21" },
  { key: "hourly", label: "Hourly cost", unit: "dollars an hour", def: "27" },
  { key: "share", label: "Share of typing time saved", unit: "percent", def: "60" },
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
  hours: number;
  currentCost: number;
  saved: number;
  afterFee: number;
  /** Whole months until the time value left after the fee has covered the full setup price. Null when it never would. */
  monthsToCover: number | null;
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
  const saved = currentCost * (v.share / 100);
  const afterFee = saved - PRICING.monthlyCents / 100;
  const ordersPerMonth = v.orders * v.days;
  // Judged in whole cents, so a hair of rounding error above zero never counts as money left over.
  const leftCents = Math.round(afterFee * 100);
  if (![hours, currentCost, saved, afterFee].every(Number.isFinite)) {
    return { ok: false, errors: { orders: "These numbers are too large to estimate." } };
  }
  return {
    ok: true,
    result: { hours, currentCost, saved, afterFee, monthsToCover: leftCents > 0 ? Math.ceil(PRICING.setupCents / leftCents) : null, ordersPerDay: v.orders, ordersPerMonth, overIncludedVolume: ordersPerMonth > PRICING.includedOrdersPerMonth },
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
