import { describe, expect, it } from "vitest";
import { CALC_DEFAULTS, calculate, hoursText, money, parseField } from "@/lib/calculator";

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
    expect(money(r.afterFee)).toBe("$450.50");
    expect(r.monthsToCover).toBe(4); // 1,500 / 450.50 = 3.3, so the fourth month finishes it.
    expect(r.overIncludedVolume).toBe(false);
  });
  it("shows honest negatives at zero orders and zero percent", () => {
    for (const r of [ok({ orders: "0" }), ok({ share: "0" })]) {
      expect(money(r.saved)).toBe("$0.00");
      expect(money(r.afterFee)).toBe("−$400.00");
      expect(r.monthsToCover).toBeNull();
    }
  });
  it("handles 100 percent, decimals and exact break-even", () => {
    expect(money(ok({ share: "100" }).afterFee)).toBe("$1,017.50");
    expect(money(ok({ orders: "7.5", minutes: "12.5" }).saved)).toBe(money(((7.5 * 12.5 * 21) / 60) * 27 * 0.6));
    // 400 / (10 × 21 ÷ 60 × 27 × 0.6) orders a day saves exactly the fee: use round inputs that do.
    const even = ok({ orders: "20", minutes: "10", days: "20", hourly: "10", share: "60" });
    expect(money(even.saved)).toBe("$400.00");
    expect(money(even.afterFee)).toBe("$0.00");
    expect(even.monthsToCover).toBeNull();
  });
  it("flags more than 1,000 orders a month, but not exactly 1,000", () => {
    expect(ok({ orders: "50", days: "20" }).overIncludedVolume).toBe(false);
    expect(ok({ orders: "50", days: "21" }).overIncludedVolume).toBe(true);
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
});
