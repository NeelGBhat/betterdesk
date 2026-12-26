// Made-up sample orders. The single source for the demo on every page. The packaging account carries on in lib/workflows/fixtures.ts.
import { BOXES, TAPE, bundlesFor, no, type Unit } from "./catalog";

export type SampleId = "nursery" | "packaging" | "cleaning";

export type FixedLine = { phrase: string; code: string; name: string; qty: number; /** What one of them is. Plants are counted one by one. */ unit?: Unit; unitCents: number };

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
    /** When they need it, in their words and as a day. */
    wanted: { phrase: "Need it Thursday", day: "Thursday" },
    maple: {
      phrase: "the big Japanese maples",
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
    po: no("customerPo", "1042"),
    email: "PO 1042. Please send 300 of the 12x12x12 boxes and 2 cases clear tape. Example Shipping Co.",
    bundle: {
      phrase: "300 of the 12x12x12 boxes",
      code: BOXES.sku,
      name: `sold in bundles of ${BOXES.perBundle}`,
      /** The draft somebody could send if they are not sure. */
      question: "You asked for 300 boxes. We ship them in bundles of 25, so that’s 12 bundles. Is that right?",
      requested: 300,
      perBundle: BOXES.perBundle,
      qty: bundlesFor(300, BOXES.perBundle),
      unit: BOXES.unit,
      unitCents: BOXES.sellPriceCents,
    },
    lines: [{ phrase: "2 cases clear tape", code: TAPE.sku, name: TAPE.name, qty: 2, unit: TAPE.unit, unitCents: TAPE.sellPriceCents }] as FixedLine[],
    wanted: null,
  },
  cleaning: {
    id: "cleaning",
    tab: "Cleaning supplies",
    from: "Example Property Services",
    po: no("customerPo", "7731"),
    email:
      "PO 7731. Make that 10 boxes for Friday. We had 8 on yesterday’s order. Same large nitrile gloves. Thanks, Example Property Services",
    lines: [] as FixedLine[],
    wanted: { phrase: "for Friday", day: "Friday" },
    /** What they wrote the day before. */
    first: "PO 7731. Can we get 8 boxes of the large nitrile gloves? Thanks, Example Property Services",
    /** One open, unshipped order, and the email that changes it. There is only ever one order here. */
    revision: {
      reference: "PO 7731",
      ask: "Make that 10 boxes for Friday.",
      change: "10 boxes",
      before: "8 on yesterday’s order",
      item: "Same large nitrile gloves",
      /** The draft somebody could send if they are not sure. */
      question: "We have 8 boxes on PO 7731. Should it be 10 in total, or 10 more?",
      unit: "box" as Unit,
      code: "GLV-N-L",
      name: "Nitrile Gloves, Large",
      unitCents: 925,
      /** Boxes on yesterday's order. */
      was: 8,
      /** Boxes the customer wants on it now. */
      now: 10,
    },
  },
} as const;

export const SAMPLE_ORDER: SampleId[] = ["packaging", "cleaning", "nursery"];
export const DEMO_LABEL_TEXT = "Demo with made-up orders.";
export const APPROVED_TEXT = "Approved. In a real setup, this would now go into your system.";
/** One changed order, and what the change adds to it. That is an adjustment to the order and never a saving. */
export const CHANGED = { lead: "10 boxes on one order, for Friday.", rest: "PO 7731 was changed and no second order was made. The two extra boxes add $18.50." } as const;

/** The same words with each size kept on one line, so "15 gal" never breaks in the middle. */
export const whole = (name: string) => name.replace(/\d+(-inch box| gal)\b/g, (size) => size.replaceAll(" ", "\u00a0").replace("-", "\u2011"));
