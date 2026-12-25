import { describe, expect, it } from "vitest";
import { canApprove, fresh, isStopped, parseQty, qtyError, reduce, remainingChecks, total, type DemoAction, type DemoState } from "@/lib/demo/state";

const run = (s: DemoState, ...a: DemoAction[]) => a.reduce(reduce, s);

describe("nursery order", () => {
  it("starts unresolved at $301.00 with nothing preselected", () => {
    const s = fresh();
    expect(s.sample).toBe("nursery");
    expect(s.maple).toBeNull();
    expect(total(s)).toEqual({ cents: 30100, partial: true });
    expect(canApprove(s)).toBe(false);
    expect(reduce(s, { type: "approve" }).approved).toBe(false);
  });
  it("totals $396.00 with the 15 gal and $541.00 with the 24-inch box", () => {
    expect(total(run(fresh(), { type: "maple", choice: "MAP-15" }))).toEqual({ cents: 39600, partial: false });
    expect(total(run(fresh(), { type: "maple", choice: "MAP-24" }))).toEqual({ cents: 54100, partial: false });
  });
  it("does not double count when the choice changes", () => {
    const s = run(fresh(), { type: "maple", choice: "MAP-15" }, { type: "maple", choice: "MAP-24" }, { type: "maple", choice: "MAP-15" });
    expect(total(s).cents).toBe(39600);
  });
  it("freezes after approval and resets fully", () => {
    const a = run(fresh(), { type: "maple", choice: "MAP-15" }, { type: "approve" });
    expect(a.approved).toBe(true);
    expect(run(a, { type: "maple", choice: "MAP-24" })).toEqual(a);
    expect(run(a, { type: "reset" })).toEqual(fresh("nursery"));
  });
});

describe("packaging order", () => {
  const start = fresh("packaging");
  it("is $378.00 before and after confirming, and never 300 bundles", () => {
    expect(total(start).cents).toBe(37800);
    const c = run(start, { type: "bundles", confirmed: true });
    expect(total(c).cents).toBe(37800);
    expect(total(c).cents).not.toBe(300 * 2250 + 10800);
  });
  it("needs explicit confirmation, which can be undone before approval", () => {
    expect(canApprove(start)).toBe(false);
    const c = run(start, { type: "bundles", confirmed: true });
    expect(canApprove(c)).toBe(true);
    expect(canApprove(run(c, { type: "bundles", confirmed: false }))).toBe(false);
    const a = run(c, { type: "approve" });
    expect(run(a, { type: "bundles", confirmed: false }).bundlesConfirmed).toBe(true);
  });
  it("start again goes back to the untouched nursery order", () => {
    expect(run(start, { type: "bundles", confirmed: true }, { type: "reset" })).toEqual(fresh("nursery"));
  });
});

describe("cleaning order", () => {
  const start = fresh("cleaning");
  const withQty = (q: string) => run(start, { type: "duplicate", choice: "new" }, { type: "purple", choice: "degreaser" }, { type: "qty", value: q });

  it("new order plus removal is $92.50", () => {
    const s = run(start, { type: "duplicate", choice: "new" }, { type: "purple", choice: "remove" });
    expect(total(s)).toEqual({ cents: 9250, partial: false });
    expect(canApprove(s)).toBe(true);
  });
  it("new order plus 2 units is $120.50, in either order", () => {
    expect(total(withQty("2"))).toEqual({ cents: 12050, partial: false });
    const other = run(start, { type: "purple", choice: "degreaser" }, { type: "qty", value: "2" }, { type: "duplicate", choice: "new" });
    expect(total(other).cents).toBe(12050);
    expect(canApprove(other)).toBe(true);
  });
  it("has no default quantity and rejects empty, zero, negative, fractional and unsafe values", () => {
    expect(run(start, { type: "purple", choice: "degreaser" }).qtyInput).toBe("");
    for (const bad of ["", " ", "0", "00", "-1", "1.5", "2e3", "abc", "１２", "99999", "9007199254740993", "1 2"]) {
      expect(parseQty(bad), bad).toBeNull();
      expect(qtyError(bad), bad).toBeTruthy();
      expect(canApprove(withQty(bad)), bad).toBe(false);
    }
    expect(parseQty(" 3 ")).toBe(3);
    expect(parseQty("9999")).toBe(9999);
  });
  it("blocks approval with an unresolved duplicate or an unresolved item", () => {
    const itemOnly = run(start, { type: "purple", choice: "degreaser" }, { type: "qty", value: "2" });
    expect(canApprove(itemOnly)).toBe(false);
    expect(remainingChecks(itemOnly)).toHaveLength(1);
    const dupOnly = run(start, { type: "duplicate", choice: "new" });
    expect(canApprove(dupOnly)).toBe(false);
    expect(run(dupOnly, { type: "approve" }).approved).toBe(false);
  });
  it("clears a stale quantity on removal and when switching back", () => {
    const s = run(withQty("5"), { type: "purple", choice: "remove" });
    expect(s.qtyInput).toBe("");
    expect(total(s).cents).toBe(9250);
    expect(run(s, { type: "purple", choice: "degreaser" }).qtyInput).toBe("");
  });
  it("stopping is terminal, before or after the line is resolved", () => {
    for (const before of [start, withQty("2"), run(start, { type: "purple", choice: "remove" })]) {
      const s = run(before, { type: "duplicate", choice: "stop" });
      expect(isStopped(s)).toBe(true);
      expect(canApprove(s)).toBe(false);
      const after = run(s, { type: "duplicate", choice: "new" }, { type: "purple", choice: "remove" }, { type: "approve" });
      expect(after).toEqual(s);
      expect(after.approved).toBe(false);
    }
    expect(run(run(start, { type: "duplicate", choice: "stop" }), { type: "reset" })).toEqual(fresh("nursery"));
  });
});

describe("switching samples", () => {
  it("always starts the chosen sample fresh and ignores actions for other samples", () => {
    const s = run(fresh(), { type: "maple", choice: "MAP-24" }, { type: "select", sample: "cleaning" });
    expect(s).toEqual(fresh("cleaning"));
    expect(run(s, { type: "maple", choice: "MAP-15" }, { type: "bundles", confirmed: true })).toEqual(s);
    expect(run(s, { type: "select", sample: "nursery" })).toEqual(fresh("nursery"));
  });
});
