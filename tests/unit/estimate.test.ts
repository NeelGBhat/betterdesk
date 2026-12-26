import { describe, expect, it } from "vitest";
import { calculate, CALC_DEFAULTS } from "@/lib/calculator";
import { EMPTY_ROW, estimate, fromOrders, timeText, type JobInputs } from "@/lib/estimate";
import type { ServiceId } from "@/lib/services";

const row = (count: string, now: string, after: string, hourly: string): JobInputs => ({ count, now, after, hourly });
/** Test numbers only. None of them may appear on a public page. */
const FOUR: Record<ServiceId, JobInputs> = { quotes: row("100", "12", "5", "30"), orders: row("315", "10", "4", "27"), bills: row("120", "8", "3", "30"), collections: row("40", "9", "3", "30") };
const all: ServiceId[] = ["quotes", "orders", "bills", "collections"];

describe("an estimate of more than one job", () => {
  it("adds up line by line and then together", () => {
    const e = estimate(all, FOUR, "");
    expect(e.jobs.map((j) => j.state === "ok" && j.valueCents)).toEqual([35000, 85050, 30000, 12000]);
    expect(e).toMatchObject({ complete: true, minutes: 3430, valueCents: 162050, fee: { state: "empty" }, netCents: null });
    expect(timeText(3430)).toBe("57 hours 10 minutes");
  });
  it("subtracts a fee only when somebody typed one", () => {
    expect(estimate(all, FOUR, "1000").netCents).toBe(62050);
    expect(estimate(all, FOUR, "0").netCents).toBe(162050);
    expect(estimate(all, FOUR, "").netCents).toBeNull();
    expect(estimate(all, FOUR, "abc")).toMatchObject({ netCents: null, fee: { state: "bad" } });
    expect(estimate(["orders"], FOUR, "").netCents).toBeNull();
  });
  it("counts only finished jobs, and says which are not", () => {
    const e = estimate(all, { ...FOUR, bills: EMPTY_ROW, collections: row("40", "9", "", "30") }, "1000");
    expect(e).toMatchObject({ complete: false, minutes: 2590, valueCents: 120050, netCents: null, waiting: ["bills", "collections"] });
    expect(estimate([], FOUR, "")).toMatchObject({ complete: false, valueCents: 0, waiting: [] });
    expect(estimate(["bills"], { ...FOUR, bills: EMPTY_ROW }, "")).toMatchObject({ complete: false, waiting: ["bills"] });
  });
  it("shows a loss when the new way takes longer", () => {
    expect(estimate(["bills"], { ...FOUR, bills: row("60", "5", "8", "30") }, "")).toMatchObject({ minutes: -180, valueCents: -9000 });
    expect(timeText(-180)).toBe("−3 hours");
    expect(Object.is(estimate(["bills"], { ...FOUR, bills: row("60", "5", "5", "30") }, "").valueCents, 0)).toBe(true);
  });
  it("tells people how to mend a number, and changes nothing they typed", () => {
    const bad = (v: string, k: keyof JobInputs = "count") => { const j = estimate(["bills"], { ...FOUR, bills: { ...FOUR.bills, [k]: v } }, "").jobs[0]; return j.state === "bad" ? j.errors[k] : null; };
    expect(bad("1,000")).toBe("Leave out the comma.");
    expect(bad("1.5")).toBe("Use a whole number.");
    expect(bad("1.5", "now")).toBeNull();
    expect(bad("-4")).toBe("Use zero or more.");
    expect(bad("1e3")).toBe("Use numbers only.");
    expect(bad("9999999")).toBe("Use 100,000 or less.");
    expect(bad("x", "hourly")).toBe("Use numbers only.");
    expect(bad("0")).toBeNull();
  });
  it("agrees with the calculator for the same orders", () => {
    for (const change of [{}, { orders: "25" }, { minutes: "3" }, { orders: "11", minutes: "4", hourly: "32.5", share: "65" }, { share: "0" }, { share: "100" }]) {
      const inputs = { ...CALC_DEFAULTS, ...change }, o = calculate(inputs), r = fromOrders(inputs);
      if (!o.ok || !r) throw new Error("no result");
      const e = estimate(["orders"], { ...FOUR, orders: r }, "");
      expect(e.valueCents / 100, JSON.stringify(change)).toBeCloseTo(o.result.saved, 1);
      expect(e.minutes / 60).toBeCloseTo(o.result.timeBack, 5);
    }
    expect(fromOrders({ ...CALC_DEFAULTS, orders: "" })).toBeNull();
    expect(fromOrders(CALC_DEFAULTS)).toEqual(row("315", "10", "4", "27"));
  });
  it("speaks of time the way people do", () => {
    expect([0, 1, 59, 60, 61, 120, 1890].map(timeText)).toEqual(["0 minutes", "1 minute", "59 minutes", "1 hour", "1 hour 1 minute", "2 hours", "31 hours 30 minutes"]);
  });

  it("carries over half an order as whole ones, because that is all the longer estimate takes", () => {
    const row = fromOrders({ orders: "15.5", minutes: "10", days: "21", hourly: "27", share: "60" });
    expect(row?.count).toBe("326");
    expect(estimate(["orders"], { quotes: EMPTY_ROW, orders: row!, bills: EMPTY_ROW, collections: EMPTY_ROW }, "").jobs[0].state).toBe("ok");
  });
});
