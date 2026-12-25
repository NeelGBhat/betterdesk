import { SAMPLES, type SampleId } from "./fixtures";

export type MapleChoice = "MAP-15" | "MAP-24";
export type PurpleChoice = "degreaser" | "remove";
export type DuplicateChoice = "new" | "stop";

export type DemoState = {
  sample: SampleId;
  maple: MapleChoice | null;
  bundlesConfirmed: boolean;
  purple: PurpleChoice | null;
  qtyInput: string;
  duplicate: DuplicateChoice | null;
  approved: boolean;
};

export type DemoAction =
  | { type: "select"; sample: SampleId }
  | { type: "maple"; choice: MapleChoice }
  | { type: "bundles"; confirmed: boolean }
  | { type: "purple"; choice: PurpleChoice }
  | { type: "qty"; value: string }
  | { type: "duplicate"; choice: DuplicateChoice }
  | { type: "approve" }
  | { type: "reset" };

export function fresh(sample: SampleId = "nursery"): DemoState {
  return { sample, maple: null, bundlesConfirmed: false, purple: null, qtyInput: "", duplicate: null, approved: false };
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
  if (t === "") return "Enter how many to order.";
  if (parseQty(t) !== null) return null;
  if (/^-/.test(t) || /^0+$/.test(t)) return "Use a whole number, 1 or more.";
  if (/^\d+$/.test(t)) return `Use ${MAX_QTY.toLocaleString("en-US")} or fewer.`;
  return "Use a whole number, like 2.";
}

export const isStopped = (s: DemoState) => s.sample === "cleaning" && s.duplicate === "stop";
export const isLocked = (s: DemoState) => s.approved || isStopped(s);

/** What still needs a person before this order can be approved. */
export function remainingChecks(s: DemoState): string[] {
  const out: string[] = [];
  if (s.sample === "nursery" && s.maple === null) out.push("Choose a size before you approve.");
  if (s.sample === "packaging" && !s.bundlesConfirmed) out.push("Confirm the 12 bundles before you approve.");
  if (s.sample === "cleaning") {
    if (s.duplicate === null) out.push("Say whether PO 7731 is a duplicate.");
    if (s.purple === null) out.push("Decide what “the purple stuff” is.");
    else if (s.purple === "degreaser" && parseQty(s.qtyInput) === null) out.push("Enter how many gallons of degreaser.");
  }
  return out;
}

export const canApprove = (s: DemoState) => !isLocked(s) && remainingChecks(s).length === 0;

export type Total = { cents: number; partial: boolean };

/** Sum of resolved, billable lines only, in whole cents. */
export function total(s: DemoState): Total {
  if (s.sample === "nursery") {
    const d = SAMPLES.nursery;
    let cents = d.lines.reduce((a, l) => a + l.qty * l.unitCents, 0);
    const opt = d.maple.options.find((o) => o.code === s.maple);
    if (opt) cents += d.maple.qty * opt.unitCents;
    return { cents, partial: !opt };
  }
  if (s.sample === "packaging") {
    const d = SAMPLES.packaging;
    const cents = d.bundle.qty * d.bundle.unitCents + d.lines.reduce((a, l) => a + l.qty * l.unitCents, 0);
    return { cents, partial: false };
  }
  const d = SAMPLES.cleaning;
  let cents = d.lines.reduce((a, l) => a + l.qty * l.unitCents, 0);
  const qty = parseQty(s.qtyInput);
  if (s.purple === "degreaser" && qty !== null) cents += qty * d.purple.option.unitCents;
  const partial = s.purple === null || (s.purple === "degreaser" && qty === null);
  return { cents, partial };
}

export function reduce(s: DemoState, a: DemoAction): DemoState {
  // Switching samples and starting again always work. Start again goes back to the first sample, untouched.
  if (a.type === "select") return fresh(a.sample);
  if (a.type === "reset") return fresh("nursery");
  // Approved and stopped orders are frozen.
  if (isLocked(s)) return s;
  switch (a.type) {
    case "maple":
      return s.sample === "nursery" ? { ...s, maple: a.choice } : s;
    case "bundles":
      return s.sample === "packaging" ? { ...s, bundlesConfirmed: a.confirmed } : s;
    case "purple":
      if (s.sample !== "cleaning") return s;
      return { ...s, purple: a.choice, qtyInput: a.choice === "remove" ? "" : s.qtyInput };
    case "qty":
      return s.sample === "cleaning" && s.purple === "degreaser" ? { ...s, qtyInput: a.value.slice(0, 12) } : s;
    case "duplicate":
      return s.sample === "cleaning" ? { ...s, duplicate: a.choice } : s;
    case "approve":
      return canApprove(s) ? { ...s, approved: true } : s;
  }
}
