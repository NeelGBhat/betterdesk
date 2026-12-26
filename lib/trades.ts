import { BOXES } from "./demo/catalog";

// Two questions where the arithmetic is right and the answer can still be wrong. Both wait for the customer. Every figure is made up.

/** The whole packs on either side of a count that doesn't divide. Nothing is rounded: somebody asks which one they want. */
export function around(pieces: number, perPack: number): { below: { packs: number; pieces: number }; above: { packs: number; pieces: number }; left: number } | null {
  if (![pieces, perPack].every((n) => Number.isSafeInteger(n) && n > 0) || pieces < perPack || pieces % perPack === 0) return null;
  const n = Math.floor(pieces / perPack);
  return { below: { packs: n, pieces: n * perPack }, above: { packs: n + 1, pieces: (n + 1) * perPack }, left: pieces % perPack };
}

export const PACK = { from: "Example Shipping Co.", email: "Can we get 310 of the 12x12x12 boxes this time?", asked: 310, per: BOXES.perBundle, sku: BOXES.sku } as const;
export type PackAnswer = "below" | "above" | "none";

export const REEL = {
  from: "Example Electric Contractors", email: "Can you quote 500 ft of 4471, same as last time?", feet: 500,
  /** What this customer calls it, and the code on the sample list. */
  theirs: "their part 4471", sku: "CBL-SAMPLE",
  reels: [250, 500],
} as const;
export type RunAnswer = "yes" | "no" | "unknown";

/** Which reels could fill the request. One continuous run needs one reel that is long enough. Until somebody has asked, the answer is nothing at all. */
export function reelsFor(feet: number, reels: readonly number[], oneRun: RunAnswer): { count: number; length: number }[] {
  if (oneRun === "unknown") return [];
  return reels.filter((r) => (oneRun === "yes" ? r >= feet : feet % r === 0)).map((r) => ({ count: oneRun === "yes" ? 1 : feet / r, length: r }));
}

/** The same ten, in three units. The pack sizes are the sample list's. */
export const GLOVES = { perBox: 100, boxesPerCase: 10 } as const;
export const TEN = [
  { unit: "gloves", gloves: 10, note: "Less than one box" },
  { unit: "boxes", gloves: 10 * GLOVES.perBox, note: `${GLOVES.perBox} gloves in each` },
  { unit: "cases", gloves: 10 * GLOVES.boxesPerCase * GLOVES.perBox, note: `${GLOVES.boxesPerCase} boxes in each` },
] as const;
