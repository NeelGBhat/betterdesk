import type { SampleId } from "@/lib/demo/fixtures";

// The four jobs a distributor can ask us to set up, what we say about each, and where its example lives.
export type ServiceId = "quotes" | "orders" | "bills" | "collections";
export type Service = {
  id: ServiceId;
  name: string;
  /** published: the price is on this site. quoted: we agree on scope and price first. */
  terms: "published" | "quoted";
  /** The job in three words. */
  what: string;
  /** Words somebody sent, or said across the warehouse. */
  says: string;
  /** What a person checks because of it. */
  does: string;
  /** The same check for somebody who hasn’t read the example. */
  checks: string;
  /** What its example is about, in the index of the desk. */
  title: string;
  /** Where in the life of an order this falls. */
  when: string;
  /** What reaches the desk, what we get ready, and what stays a person’s decision. */
  comes: string;
  prepares: string;
  decides: string;
  page: `/products/${ServiceId}`;
  /** Its own place on the desk. */
  href: `/workflows#${ServiceId}`;
  /** Where its words lead on a page that lists all four. */
  start: `/workflows#${ServiceId}` | `/demo#sample-${SampleId}`;
  /** The button that starts a conversation about it. */
  ask: string;
};

const at = <I extends ServiceId>(id: I) => ({ page: `/products/${id}`, href: `/workflows#${id}` }) as const;

export const SERVICES = {
  quotes: {
    id: "quotes", name: "Quotes", terms: "quoted", what: "Price requests and follow-up",
    says: "Can you price 300 boxes for Friday?", does: "Prepare a reply and see who’s handling it.", checks: "Prepare a reply and see who’s handling it.", title: "Who’s getting back to them?", when: "Before the order",
    comes: "An email asking for a price.", prepares: "A draft with your pack sizes and agreed prices.", decides: "Who answers, at what price, and what you can promise.",
    ...at("quotes"), start: "/workflows#quotes", ask: "Talk about quotes",
  },
  orders: {
    id: "orders", name: "Orders", terms: "published", what: "Emailed order entry",
    says: "Make that 10 boxes for Friday.", does: "Check a change against yesterday’s order.", checks: "Check the lines before they’re entered.", title: "300 boxes, in bundles of 25", when: "When the order comes in",
    comes: "An order in an email, PDF or spreadsheet.", prepares: "The lines, with your item codes and selling units.", decides: "Every order and every change, before it’s entered.",
    ...at("orders"), start: "/demo#sample-cleaning", ask: "Talk about orders",
  },
  bills: {
    id: "bills", name: "Bills", terms: "quoted", what: "Supplier bill checks",
    says: "We received ten. Why were we billed for twelve?", does: "Find the two bundles to check.", checks: "Compare the bill with your order and the receiving slips.", title: "Two bundles aren’t on the slip", when: "After a delivery",
    comes: "A supplier’s bill, your purchase order and the receiving slips.", prepares: "The bill, your order and the receiving slips side by side, with every difference marked.", decides: "Whether the bill is right. Nothing gets paid from here.",
    ...at("bills"), start: "/workflows#bills", ask: "Talk about supplier bills",
  },
  collections: {
    id: "collections", name: "Collections", terms: "quoted", what: "Customer payment follow-up",
    says: "We paid $300 on Tuesday.", does: "Check the payment before asking again.", checks: "Check the payment before asking again.", title: "A payment to check first", when: "After the invoice",
    comes: "An open invoice and what the customer last said.", prepares: "The balance after recorded payments, and a draft reminder.", decides: "Whether to send it. Disputed and unmatched money waits.",
    ...at("collections"), start: "/workflows#collections", ask: "Talk about payment follow-up",
  },
} as const satisfies { [K in ServiceId]: Service & { id: K } };

export const SERVICE_ORDER = ["quotes", "orders", "bills", "collections"] as const satisfies readonly ServiceId[];

/** Said on the example itself, beside the task. */
export const exampleLabel = (id: ServiceId) => (id === "orders" ? "Demo with made-up orders." : "Example with made-up data.");
export const UNTOUCHED = "Nothing is saved or sent.";

/** An address can only ever name one of the four. */
export const serviceFrom = (hash: string): ServiceId | null => SERVICE_ORDER.find((id) => `#${id}` === hash) ?? null;

/** The order in the demo that a link names, or none. */
export const sampleFrom = (hash: string): SampleId | null => {
  switch (hash) {
    case "#sample-nursery": return "nursery";
    case "#sample-packaging": return "packaging";
    case "#sample-cleaning": return "cleaning";
    default: return null;
  }
};
