import type { No, Unit } from "@/lib/demo/catalog";

// Three papers have to agree before anybody pays: what we ordered, what the truck left, and what the supplier billed.
type Money = "USD";
export type SupplierPo = { no: No<"supplierPo">; sku: string; unit: Unit; qty: number; /** Null: no agreed cost. */ purchaseCostCents: number | null; currency: Money };
export type Receipt = { no: No<"receipt">; po: No<"supplierPo">; sku: string; unit: Unit; qty: number };
export type SupplierBill = { no: No<"supplierBill">; supplier: string; po: No<"supplierPo"> | null; sku: string; unit: Unit; qty: number; unitCostCents: number | null; currency: string };

export type HoldReason = "no-order" | "billed-twice" | "currency" | "unit" | "item" | "price-unknown" | "price-differs" | "not-received" | "over-ordered";
export type Match = {
  state: "agrees" | "hold";
  reasons: HoldReason[];
  billed: number;
  /** Null when the units differ: ten boxes and ten bundles cannot be compared. */
  received: number | null;
  /** Billed, with no slip for it yet. Not an overcharge: a slip may be missing. */
  short: number | null;
  shortCents: number | null;
};

/** Compares one supplier bill with the order and the slips. Every slip counts once. Anything missing or unlike means a person looks at it. */
export function match(bill: SupplierBill, po: SupplierPo | null, slips: readonly Receipt[], seen: readonly Pick<SupplierBill, "no" | "supplier">[] = []): Match {
  const reasons: HoldReason[] = [];
  if (seen.some((b) => b.no === bill.no && b.supplier === bill.supplier)) reasons.push("billed-twice");
  if (!po || bill.po !== po.no) return { state: "hold", reasons: [...reasons, "no-order"], billed: bill.qty, received: null, short: null, shortCents: null };
  if (bill.currency !== po.currency) reasons.push("currency");
  if (bill.sku !== po.sku) reasons.push("item");
  if (bill.unitCostCents === null || po.purchaseCostCents === null) reasons.push("price-unknown");
  else if (bill.unitCostCents !== po.purchaseCostCents) reasons.push("price-differs");
  const mine = [...new Map(slips.filter((r) => r.po === po.no && r.sku === po.sku).map((r) => [r.no, r])).values()];
  const alike = bill.unit === po.unit && mine.every((r) => r.unit === po.unit);
  if (!alike) reasons.push("unit");
  const received = alike ? mine.reduce((a, r) => a + r.qty, 0) : null;
  const short = received === null ? null : Math.max(0, bill.qty - received);
  if (short) reasons.push("not-received");
  if (alike && bill.qty > po.qty) reasons.push("over-ordered");
  return { state: reasons.length ? "hold" : "agrees", reasons, billed: bill.qty, received, short, shortCents: short === null || po.purchaseCostCents === null ? null : short * po.purchaseCostCents };
}

/** missing: receiving has answered, and the rest never came. The supplier has to put it right, so the bill stays on hold. */
export type BillState = { second: boolean; asking: boolean; missing: boolean; checked: boolean };
export type BillAction = { type: "second"; shown: boolean } | { type: "ask" } | { type: "missing" } | { type: "check" } | { type: "reset" };
export const freshBill = (): BillState => ({ second: false, asking: false, missing: false, checked: false });

/** agrees: what match() says about the slips now on the desk. New evidence, either way, takes back an earlier decision and an earlier question. */
export const billReducer = (agrees: (s: BillState) => boolean) => (s: BillState, a: BillAction): BillState => {
  switch (a.type) {
    case "reset": return freshBill();
    case "second": return a.shown === s.second ? s : { second: a.shown, asking: false, missing: false, checked: false };
    case "ask": return agrees(s) ? s : { ...s, asking: true };
    case "missing": return agrees(s) || !s.asking ? s : { ...s, missing: true };
    case "check": return agrees(s) ? { ...s, checked: true } : s;
  }
};
