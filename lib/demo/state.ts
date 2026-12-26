import { SAMPLES, type SampleId } from "./fixtures";

export type MapleChoice = "MAP-15" | "MAP-24";
/** What happens to an order that is already open. Stopping is final. Asking holds it. Neither one approves anything. */
export type RevisionChoice = "change" | "stop" | "ask";

export type DemoState = {
  sample: SampleId;
  maple: MapleChoice | null;
  bundlesConfirmed: boolean;
  /** The bundle count waits for the customer. It is never confirmed at the same time. */
  asked: boolean;
  revision: RevisionChoice | null;
  qtyInput: string;
  approved: boolean;
};

export type DemoAction =
  | { type: "select"; sample: SampleId }
  | { type: "maple"; choice: MapleChoice }
  | { type: "bundles"; confirmed: boolean }
  | { type: "ask-bundles" }
  | { type: "revision"; choice: RevisionChoice }
  | { type: "qty"; value: string }
  | { type: "approve" }
  | { type: "reset" };

export function fresh(sample: SampleId = "nursery"): DemoState {
  return { sample, maple: null, bundlesConfirmed: false, asked: false, revision: null, qtyInput: "", approved: false };
}

const MAX_QTY = 9_999;

/** A positive whole quantity, or null. Nothing is defaulted or coerced. */
export function parseQty(raw: string): number | null {
  const t = raw.trim();
  if (!/^\d{1,4}$/.test(t)) return null;
  const n = Number(t);
  return Number.isSafeInteger(n) && n >= 1 && n <= MAX_QTY ? n : null;
}

export function qtyError(raw: string): string | null {
  const t = raw.trim();
  if (t === "") return "Enter how many boxes.";
  if (parseQty(t) !== null) return null;
  if (/^-/.test(t) || /^0+$/.test(t)) return "Use a whole number, 1 or more.";
  if (/^\d+$/.test(t)) return `Use ${MAX_QTY.toLocaleString("en-US")} or fewer.`;
  return "Use a whole number, like 5.";
}

const { was, now, unitCents } = SAMPLES.cleaning.revision;

/** Why a new count is not the one in the email. Null when it is. */
export function revisionError(raw: string): string | null {
  const wrong = qtyError(raw);
  if (wrong) return wrong;
  const n = parseQty(raw);
  if (n === now) return null;
  if (n === now - was) return "That’s how many they added. Enter the new total.";
  if (n === now + was) return "That counts both emails. They changed the first order.";
  if (n === was) return "That’s yesterday’s count. Today’s email changes it.";
  return "That isn’t the count in the email. Read the first line again.";
}

/** The new count, once somebody has typed the one the customer asked for. */
export const revised = (s: DemoState) => (s.sample === "cleaning" && s.revision === "change" && revisionError(s.qtyInput) === null ? parseQty(s.qtyInput) : null);

export const isStopped = (s: DemoState) => s.sample === "cleaning" && s.revision === "stop";
export const isHeld = (s: DemoState) => (s.sample === "cleaning" && s.revision === "ask") || (s.sample === "packaging" && s.asked);
export const isLocked = (s: DemoState) => s.approved || isStopped(s);

/** What still needs a person before this order can be approved. */
export function remainingChecks(s: DemoState): string[] {
  switch (s.sample) {
    case "nursery":
      return s.maple === null ? ["Choose a size before you approve."] : [];
    case "packaging": {
      const { requested, perBundle, qty } = SAMPLES.packaging.bundle;
      if (qty === null) return [`${requested} boxes don’t fill whole bundles of ${perBundle}. Ask the customer.`];
      if (s.asked) return ["Nothing can be approved while this waits."];
      return s.bundlesConfirmed ? [] : [`Confirm the ${qty} bundles before you approve.`];
    }
    case "cleaning":
      if (s.revision === null) return ["Choose what happens to PO 7731 before you approve."];
      if (s.revision === "change") return revised(s) === null ? ["Enter the new total before you approve."] : [];
      return ["Nothing can be approved while this waits."];
  }
}

export const canApprove = (s: DemoState) => !isLocked(s) && remainingChecks(s).length === 0;

export type Total = { cents: number; partial: boolean };

/** Sum of resolved, billable lines only, in whole cents. An open order keeps yesterday's total until its new count is settled. */
export function total(s: DemoState): Total {
  if (s.sample === "nursery") {
    const d = SAMPLES.nursery;
    let cents = d.lines.reduce((a, l) => a + l.qty * l.unitCents, 0);
    const opt = d.maple.options.find((o) => o.code === s.maple);
    if (opt) cents += d.maple.qty * opt.unitCents;
    return { cents, partial: !opt };
  }
  if (s.sample === "packaging") {
    const { bundle, lines } = SAMPLES.packaging;
    return { cents: (bundle.qty ?? 0) * bundle.unitCents + lines.reduce((a, l) => a + l.qty * l.unitCents, 0), partial: bundle.qty === null };
  }
  const n = revised(s);
  return { cents: (n ?? was) * unitCents, partial: n === null };
}

export function reduce(s: DemoState, a: DemoAction): DemoState {
  // Switching samples and starting again always work, and both begin with nothing filled in. Start again stays on the same order.
  if (a.type === "select") return fresh(a.sample);
  if (a.type === "reset") return fresh(s.sample);
  // Approved and stopped orders are frozen.
  if (isLocked(s)) return s;
  switch (a.type) {
    case "maple":
      return s.sample === "nursery" ? { ...s, maple: a.choice } : s;
    case "bundles":
      return s.sample === "packaging" ? { ...s, bundlesConfirmed: a.confirmed, asked: false } : s;
    case "ask-bundles":
      return s.sample === "packaging" ? { ...s, bundlesConfirmed: false, asked: true } : s;
    case "revision":
      // A count belongs to the change it was typed for.
      return s.sample === "cleaning" ? { ...s, revision: a.choice, qtyInput: a.choice === s.revision ? s.qtyInput : "" } : s;
    case "qty":
      return s.sample === "cleaning" && s.revision === "change" ? { ...s, qtyInput: a.value.slice(0, 12) } : s;
    case "approve":
      return canApprove(s) ? { ...s, approved: true } : s;
  }
}
