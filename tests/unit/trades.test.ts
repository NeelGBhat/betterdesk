import { describe, expect, it } from "vitest";
import { around, PACK, REEL, reelsFor, TEN } from "@/lib/trades";

describe("a count that doesn't fill whole bundles", () => {
  it("gives the two choices and never picks one", () => {
    expect(around(PACK.asked, PACK.per)).toEqual({ below: { packs: 12, pieces: 300 }, above: { packs: 13, pieces: 325 }, left: 10 });
  });
  it("has nothing to ask when the count divides, and nothing to say about bad numbers", () => {
    for (const [a, b] of [[300, 25], [10, 25], [0, 25], [-310, 25], [310.5, 25], [310, 0], [NaN, 25]]) expect(around(a, b), `${a}/${b}`).toBeNull();
  });
});

describe("500 ft of cable", () => {
  const fit = (a: Parameters<typeof reelsFor>[2]) => reelsFor(REEL.feet, REEL.reels, a);
  it("offers one long reel for one continuous run", () => expect(fit("yes")).toEqual([{ count: 1, length: 500 }]));
  it("offers either when it can be in two pieces", () => expect(fit("no")).toEqual([{ count: 2, length: 250 }, { count: 1, length: 500 }]));
  it("offers nothing until somebody has asked", () => expect(fit("unknown")).toEqual([]));
  it("never joins two reels to make one run", () => expect(reelsFor(500, [250], "yes")).toEqual([]));
});

it("ten is three different orders", () => expect(TEN.map((t) => t.gloves)).toEqual([10, 1000, 10000]));
