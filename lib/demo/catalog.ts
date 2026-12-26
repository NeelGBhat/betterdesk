// The made-up packaging supplier's item list, and the numbers its papers carry. Every packaging example reads from here.

/** Papers that look alike are not the same thing. Each kind of number has its own type, and its own shape. */
const SHAPE = {
  quote: /^Q-\d{4}$/, // what we offered
  customerPo: /^\d{4}$/, // what a customer ordered from us
  invoice: /^INV-\d{4}$/, // what a customer owes us
  supplierPo: /^SUP-\d{3}$/, // what we ordered from a supplier
  receipt: /^R-\d{3}$/, // what the supplier's truck left with us
  supplierBill: /^B-\d{3}$/, // what we owe a supplier
  payment: /^PAY-\d{3}$/, // money in our books
} as const;
export type Paper = keyof typeof SHAPE;
export type No<K extends Paper> = string & { readonly paper: K };

export function no<K extends Paper>(paper: K, value: string): No<K> {
  if (!SHAPE[paper].test(value)) throw new Error(`${value} is not a ${paper} number`);
  return value as No<K>;
}

export type Unit = "bundle" | "case" | "box";
export type Item = {
  sku: string;
  name: string;
  unit: Unit;
  /** What our customers pay us for one unit. */
  sellPriceCents: number;
  /** What we pay our supplier for one unit. Null when we have not agreed a price. */
  purchaseCostCents: number | null;
};

export const BOXES = { sku: "BX-121212", name: "12x12x12 boxes", unit: "bundle", perBundle: 25, sellPriceCents: 2250, purchaseCostCents: 1600 } as const satisfies Item & { perBundle: number };
export const TAPE = { sku: "TP-CLR36", name: "Clear Tape, case of 36", unit: "case", sellPriceCents: 5400, purchaseCostCents: null } as const satisfies Item;

/** How many bundles hold this many pieces. Null when the count per bundle is missing or the pieces do not fill whole bundles: a person decides, nothing is rounded. */
export function bundlesFor(pieces: number, perBundle: number | null): number | null {
  if (!Number.isSafeInteger(pieces) || pieces < 1 || perBundle === null || !Number.isSafeInteger(perBundle) || perBundle < 1) return null;
  return pieces % perBundle === 0 ? pieces / perBundle : null;
}

const MANY: Record<Unit, string> = { bundle: "bundles", case: "cases", box: "boxes" };
export const count = (n: number, unit: Unit) => `${n.toLocaleString("en-US")} ${n === 1 ? unit : MANY[unit]}`;
