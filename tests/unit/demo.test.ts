import { describe, expect, it } from "vitest";
import { bundlesFor, no } from "@/lib/demo/catalog";
import { SAMPLES } from "@/lib/demo/fixtures";
import { canApprove, fresh, isHeld, isStopped, parseQty, qtyError, reduce, remainingChecks, revised, revisionError, total, type DemoAction, type DemoState } from "@/lib/demo/state";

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
  });
  it("needs explicit confirmation, which can be undone before approval", () => {
    expect(canApprove(start)).toBe(false);
    const c = run(start, { type: "bundles", confirmed: true });
    expect(canApprove(c)).toBe(true);
    expect(canApprove(run(c, { type: "bundles", confirmed: false }))).toBe(false);
    const a = run(c, { type: "approve" });
    expect(run(a, { type: "bundles", confirmed: false }).bundlesConfirmed).toBe(true);
  });
  it("waits when somebody asks about the quantity, and confirming afterwards takes the question back", () => {
    const asked = run(start, { type: "ask-bundles" });
    expect([canApprove(asked), isHeld(asked), asked.bundlesConfirmed]).toEqual([false, true, false]);
    expect(run(asked, { type: "approve" })).toBe(asked);
    const undone = run(start, { type: "bundles", confirmed: true }, { type: "ask-bundles" });
    expect([canApprove(undone), undone.bundlesConfirmed]).toEqual([false, false]);
    const sure = run(asked, { type: "bundles", confirmed: true });
    expect([canApprove(sure), isHeld(sure)]).toEqual([true, false]);
    const done = run(sure, { type: "approve" });
    expect(run(done, { type: "ask-bundles" })).toBe(done);
    expect(run(fresh("cleaning"), { type: "ask-bundles" })).toEqual(fresh("cleaning"));
  });
  it("start again gives back the same order, untouched", () => {
    expect(run(start, { type: "bundles", confirmed: true }, { type: "reset" })).toEqual(fresh("packaging"));
  });
});

describe("bundles", () => {
  it("counts whole bundles and never rounds or guesses", () => {
    expect(bundlesFor(300, 25)).toBe(12);
    for (const [pieces, per] of [[310, 25], [10, 25], [0, 25], [-25, 25], [300, null], [300, 0], [300, 2.5], [1.5, 1], [Number.NaN, 25]] as const) expect(bundlesFor(pieces, per), `${pieces}/${per}`).toBeNull();
  });
  it("keeps every kind of paper's number to its own shape", () => {
    expect(no("customerPo", "1042")).toBe("1042");
    expect(() => no("customerPo", "SUP-882")).toThrow();
    expect(() => no("invoice", "1042")).toThrow();
    expect(() => no("supplierBill", "INV-1042")).toThrow();
  });
});

describe("a change to PO 7731", () => {
  const start = fresh("cleaning");
  const change: DemoAction = { type: "revision", choice: "change" };
  const typed = (q: string) => run(start, change, { type: "qty", value: q });

  it("quotes the email exactly, once each", () => {
    const { email, revision: r } = SAMPLES.cleaning;
    expect(email).toBe("PO 7731. Make that 10 boxes for Friday. We had 8 on yesterday’s order. Same large nitrile gloves. Thanks, Example Property Services");
    for (const words of [r.reference, r.ask, r.change, r.before, r.item]) expect(email.split(words), words).toHaveLength(2);
  });
  it("opens on yesterday's order, $74.00, with nothing chosen or filled in", () => {
    expect(start).toMatchObject({ revision: null, qtyInput: "", approved: false });
    expect(total(start)).toEqual({ cents: 7400, partial: true });
    expect(canApprove(start)).toBe(false);
  });
  it("becomes ten boxes, $92.50, only when a person types 10, and never a second order", () => {
    const s = typed("10");
    expect(revised(s)).toBe(10);
    expect(total(s)).toEqual({ cents: 9250, partial: false });
    expect(total(s).cents - total(start).cents).toBe(1850);
    expect(s.approved).toBe(false);
    expect(canApprove(s)).toBe(true);
    expect(revised(typed(" 10 "))).toBe(10);
  });
  it("explains the two likely slips, and points any other count back to the email", () => {
    expect(revisionError("2")).toBe("That’s how many they added. Enter the new total.");
    expect(revisionError("18")).toBe("That counts both emails. They changed the first order.");
    for (const n of ["8", "9", "11", "100"]) expect(revisionError(n), n).toMatch(/email/);
    for (const n of ["2", "18", "8", "9", "11"]) { expect(canApprove(typed(n)), n).toBe(false); expect(total(typed(n)).cents, n).toBe(7400); }
    expect(revisionError("10")).toBeNull();
  });
  it("rejects empty, zero, negative, fractional and unsafe counts", () => {
    for (const bad of ["", " ", "0", "00", "-1", "-10", "1.5", "10.0", "1e1", "abc", "１０", "99999", "9007199254740993", "1 0"]) {
      expect(parseQty(bad), bad).toBeNull();
      expect(qtyError(bad), bad).toBeTruthy();
      expect(run(typed(bad), { type: "approve" }).approved, bad).toBe(false);
    }
    expect(parseQty(" 3 ")).toBe(3);
    expect(parseQty("9999")).toBe(9999);
  });
  it("approves once, and is then closed to every later action", () => {
    const a = run(typed("10"), { type: "approve" });
    expect(a.approved).toBe(true);
    expect(run(a, { type: "approve" }, { type: "qty", value: "18" }, { type: "revision", choice: "stop" })).toEqual(a);
  });
  it("cannot be approved straight away, by a dispatched action or otherwise", () => {
    expect(run(start, { type: "approve" })).toEqual(start);
    expect(run(start, { type: "qty", value: "10" })).toEqual(start);
    expect(run(start, change, { type: "approve" }).approved).toBe(false);
  });
  it("stopping is final until somebody starts again", () => {
    for (const before of [start, typed("10"), run(start, { type: "revision", choice: "ask" })]) {
      const s = run(before, { type: "revision", choice: "stop" });
      expect(isStopped(s)).toBe(true);
      expect(run(s, change, { type: "qty", value: "10" }, { type: "approve" })).toEqual(s);
    }
    expect(run(start, { type: "revision", choice: "stop" }, { type: "reset" })).toEqual(start);
  });
  it("asking the customer holds it, and can be taken back", () => {
    const s = run(typed("10"), { type: "revision", choice: "ask" });
    expect(isHeld(s)).toBe(true);
    expect(s.qtyInput).toBe("");
    expect(remainingChecks(s)).toHaveLength(1);
    expect(run(s, { type: "approve" }).approved).toBe(false);
    expect(canApprove(run(s, change, { type: "qty", value: "10" }))).toBe(true);
  });
  it("carries no count into another order, or back into this one", () => {
    expect(run(typed("10"), { type: "select", sample: "nursery" }, { type: "select", sample: "cleaning" })).toEqual(start);
    expect(run(typed("10"), { type: "reset" })).toEqual(start);
    expect(run(typed("10"), { type: "revision", choice: "ask" }, change).qtyInput).toBe("");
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
