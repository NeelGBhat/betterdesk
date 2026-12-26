import { describe, expect, it } from "vitest";
import { advice, CALC_DEFAULTS, calculate, feeText, hoursText, money, parseField, setupText } from "@/lib/calculator";

/** The value after the fee, where there is one. */
const left = (r: { afterFee: number | null }) => { const v = r.afterFee; if (v === null) throw new Error("no fee to subtract"); return money(v); };

const ok = (over: Partial<typeof CALC_DEFAULTS> = {}) => {
  const out = calculate({ ...CALC_DEFAULTS, ...over });
  if (!out.ok) throw new Error(JSON.stringify(out.errors));
  return out.result;
};

describe("calculator", () => {
  it("matches the check values at the defaults", () => {
    const r = ok();
    expect(hoursText(r.hours)).toBe("52.5");
    expect(money(r.currentCost)).toBe("$1,417.50");
    expect(money(r.saved)).toBe("$850.50");
    expect(left(r)).toBe("$450.50");
    expect(r.ordersPerMonth).toBe(315);
    expect(hoursText(r.timeBack)).toBe("31.5");
    expect(hoursText(r.remaining)).toBe("21");
    expect(r.monthsToCover).toBe(4); // 1,500 / 450.50 = 3.33, so the fourth month finishes it.
    expect(r.introMonthsToCover).toBe(2); // 750 / 450.50 = 1.66.
    expect(setupText(r)).toBe("At these numbers, the $1,500 setup fee is covered during month 4 of service. At the first two clients’ $750, during month 2.");
    expect(feeText(r)).toBe("At $27 an hour, you’d need to save about 15 hours a month to cover the monthly fee.");
    expect(advice(r)).toBe("");
    expect(r.overIncludedVolume).toBe(false);
  });
  it("shows honest negatives at zero orders and zero percent", () => {
    for (const r of [ok({ orders: "0" }), ok({ share: "0" })]) {
      expect(money(r.saved)).toBe("$0.00");
      expect(left(r)).toBe("−$400.00");
      expect(r.monthsToCover).toBeNull();
    }
  });
  it("handles 100 percent, decimals and exact break-even", () => {
    expect(left(ok({ share: "100" }))).toBe("$1,017.50");
    expect(money(ok({ orders: "7.5", minutes: "12.5" }).saved)).toBe(money(((7.5 * 12.5 * 21) / 60) * 27 * 0.6));
    // 400 / (10 × 21 ÷ 60 × 27 × 0.6) orders a day saves exactly the fee: use round inputs that do.
    const even = ok({ orders: "20", minutes: "10", days: "20", hourly: "10", share: "60" });
    expect(money(even.saved)).toBe("$400.00");
    expect(left(even)).toBe("$0.00");
    expect(even.monthsToCover).toBeNull();
  });
  it("matches the busier and the lighter example", () => {
    const busy = ok({ orders: "25" }), light = ok({ minutes: "3" });
    expect([money(busy.saved), left(busy)]).toEqual(["$1,417.50", "$1,017.50"]);
    expect([money(light.saved), left(light)]).toEqual(["$255.15", "−$144.85"]);
    expect(advice(light)).toBe("On these numbers, BetterDesk isn’t worth the fee.");
    expect(setupText(light)).toBe("At these numbers, the $1,500 setup fee would never be covered.");
  });
  it("keeps the time but gives no fee, value or month above 1,000 orders", () => {
    const edge = ok({ orders: "50", days: "20" }), over = ok({ orders: "77", days: "13" });
    expect([edge.ordersPerMonth, edge.overIncludedVolume, edge.afterFee === null]).toEqual([1000, false, false]);
    expect([over.ordersPerMonth, over.overIncludedVolume, over.afterFee, over.monthsToCover, over.introMonthsToCover]).toEqual([1001, true, null, null, null]);
    expect(over.timeBack).toBeGreaterThan(0);
    expect(advice(over)).toBe("");
  });
  it("says so when there are few orders, even where the sum comes out ahead", () => {
    const few = ok({ orders: "9", minutes: "60" });
    expect(few.afterFee).toBeGreaterThan(0);
    expect(advice(few)).toMatch(/^You have few orders, but each one takes a long time\./);
    const short = ok({ orders: "9" });
    expect(short.afterFee).toBeGreaterThan(0);
    expect(advice(short)).toMatch(/^Below about 10 orders a day/);
    expect(advice(ok({ orders: "10", minutes: "60" }))).toBe("");
  });
  it("never divides by a free hour and never shows a negative zero", () => {
    const free = ok({ hourly: "0" });
    expect(free.hoursToCoverFee).toBeNull();
    expect(feeText(free)).toBe("");
    expect(left(free)).toBe("−$400.00");
    expect(money(-0.001)).toBe("$0.00");
    expect(money(-0)).toBe("$0.00");
    expect(hoursText(ok({ share: "0" }).timeBack)).toBe("0");
    expect(feeText(ok({ hourly: "1000" }))).toBe("At $1,000 an hour, you’d need to save less than an hour a month to cover the monthly fee.");
    expect(feeText(ok({ hourly: "50.25" }))).toBe("At $50.25 an hour, you’d need to save about 8 hours a month to cover the monthly fee.");
  });
  it("rejects blank, whitespace, negative, non-number and non-finite input without coercing", () => {
    for (const bad of ["", "   ", "-5", "abc", "1e3", "Infinity", "NaN", "1,000", "$27", "12abc", ".5", "5.", "+3", "1 2"]) {
      const out = calculate({ ...CALC_DEFAULTS, orders: bad });
      expect(out.ok, bad).toBe(false);
      if (!out.ok) expect(out.errors.orders, bad).toBeTruthy();
    }
  });
  it("limits the share to 0 through 100 inclusive, without clamping", () => {
    expect(parseField("share", "0").ok).toBe(true);
    expect(parseField("share", "100").ok).toBe(true);
    expect(parseField("share", "100.01").ok).toBe(false);
    expect(parseField("share", "150").ok).toBe(false);
    expect(parseField("share", "-1").ok).toBe(false);
  });
  it("reports every bad field and recovers when corrected", () => {
    const out = calculate({ ...CALC_DEFAULTS, orders: "", share: "200" });
    expect(out.ok).toBe(false);
    if (!out.ok) expect(Object.keys(out.errors).sort()).toEqual(["orders", "share"]);
    expect(calculate(CALC_DEFAULTS).ok).toBe(true);
  });
  it("adds up to the cent, line by line", () => {
    // 11 orders, 4 minutes, 21 days, $32.50 and 65% come to $325.325. Rounded apart, the last two lines used to be a cent off.
    const o = calculate({ orders: "11", minutes: "4", days: "21", hourly: "32.5", share: "65" });
    if (!o.ok) throw new Error("no result");
    expect(money(o.result.saved)).toBe("$325.33");
    expect(money(o.result.afterFee ?? NaN)).toBe("−$74.67");
  });
  it("speaks of one hour as an hour", () => {
    const at = (hourly: string) => { const o = calculate({ ...CALC_DEFAULTS, hourly }); if (!o.ok) throw new Error("no result"); return feeText(o.result); };
    expect(at("400")).toBe("At $400 an hour, you’d need to save about an hour a month to cover the monthly fee.");
    expect(at("395")).toContain("save about an hour a month");
    expect(at("500")).toContain("save less than an hour a month");
  });
});
