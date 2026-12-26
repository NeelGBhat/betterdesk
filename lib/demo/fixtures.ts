// Made-up sample orders. The single source for the demo on every page.
export type SampleId = "nursery" | "packaging" | "cleaning";

export type FixedLine = { phrase: string; code: string; name: string; qty: number; unitCents: number };

export const SAMPLES = {
  nursery: {
    id: "nursery",
    tab: "Nursery",
    from: "Dana, Example Landscaping",
    email:
      "Hi, can we get 12 lavender 1 gal, 6 boxwood 5 gal, 20 blue fescue 1 gal, and one of the big Japanese maples? Need it Thursday. Thanks, Dana, Example Landscaping",
    lines: [
      { phrase: "lavender 1 gal", code: "LAV-01", name: "English Lavender, 1 gal", qty: 12, unitCents: 650 },
      { phrase: "boxwood 5 gal", code: "BOX-05", name: "Green Boxwood, 5 gal", qty: 6, unitCents: 1800 },
      { phrase: "blue fescue 1 gal", code: "FES-01", name: "Blue Fescue, 1 gal", qty: 20, unitCents: 575 },
    ] as FixedLine[],
    maple: {
      phrase: "the big Japanese maples",
      flag: "Two sizes could match",
      qty: 1,
      options: [
        { code: "MAP-15", name: "Japanese Maple, 15 gal", unitCents: 9500 },
        { code: "MAP-24", name: "Japanese Maple, 24-inch box", unitCents: 24000 },
      ],
    },
  },
  packaging: {
    id: "packaging",
    tab: "Packaging",
    from: "Example Shipping Co.",
    email: "PO 1042. Please send 300 of the 12x12x12 boxes and 2 cases clear tape. Example Shipping Co.",
    bundle: {
      phrase: "300 of the 12x12x12 boxes",
      code: "BX-121212",
      name: "sold in bundles of 25",
      flag: "Not right? Leave it unchecked and ask the customer",
      requested: 300,
      perBundle: 25,
      qty: 12,
      unitCents: 2250,
    },
    lines: [{ phrase: "2 cases clear tape", code: "TP-CLR36", name: "Clear Tape, case of 36", qty: 2, unitCents: 5400 }] as FixedLine[],
  },
  cleaning: {
    id: "cleaning",
    tab: "Cleaning supplies",
    from: "Example Property Services",
    email:
      "Same PO as yesterday I think, 7731. 10 boxes large nitrile gloves and the purple stuff again. Example Property Services",
    lines: [
      { phrase: "10 boxes large nitrile gloves", code: "GLV-N-L", name: "Nitrile Gloves, Large", qty: 10, unitCents: 925 },
    ] as FixedLine[],
    purple: {
      phrase: "the purple stuff",
      flag: "No clear match on your list",
      option: { code: "CLN-DEG-1", name: "Purple Degreaser, 1 gal", unitCents: 1400 },
    },
    duplicate: {
      phrase: "7731",
      flag: "PO 7731 was already used yesterday. Is this a duplicate?",
      newOrder: "New order",
      stop: "Stop, it’s a duplicate.",
    },
  },
} as const;

export const SAMPLE_ORDER: SampleId[] = ["nursery", "packaging", "cleaning"];
export const DEMO_LABEL_TEXT = "Demo with made-up orders.";
export const APPROVED_TEXT = "Approved. In a real setup, this would now go into your system.";

/** The same words with each size kept on one line, so "15 gal" never breaks in the middle. */
export const whole = (name: string) => name.replace(/\d+(-inch box| gal)\b/g, (size) => size.replaceAll(" ", "\u00a0").replace("-", "\u2011"));
