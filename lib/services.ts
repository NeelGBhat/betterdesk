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
  /** What we do about it, for somebody choosing between the four. */
  checks: string;
  /** What it is called in the middle of a sentence. */
  plain: string;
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
    id: "quotes", name: "Quotes", terms: "quoted", what: "Price requests and follow-up", plain: "quotes",
    says: "Can you price 300 boxes for Friday?", checks: "Draft replies to customers who ask for a price.", when: "Before the order",
    comes: "A customer emails to ask for a price.", prepares: "A draft reply with your pack sizes and that customer’s prices.", decides: "Your rep checks the draft before it goes out.",
    ...at("quotes"), start: "/workflows#quotes", ask: "Talk about quotes",
  },
  orders: {
    id: "orders", name: "Orders", terms: "published", what: "Emailed order entry", plain: "order entry",
    says: "Make that 10 boxes for Friday.", checks: "Fill in orders that arrive by email, PDF or spreadsheet.", when: "When the order comes in",
    comes: "A customer emails an order.", prepares: "The order lines, with your item codes, pack sizes and prices.", decides: "The person who enters your orders now checks the lines and approves them.",
    ...at("orders"), start: "/demo#sample-cleaning", ask: "Talk about orders",
  },
  bills: {
    id: "bills", name: "Bills", terms: "quoted", what: "Supplier bill checks", plain: "supplier bills",
    says: "The bill says twelve. Did we get twelve?", checks: "Compare supplier bills with what you ordered and received.", when: "After a delivery",
    comes: "A supplier sends a bill for goods you’ve received.", prepares: "The bill, your purchase order and the receiving slips side by side, with the differences marked.", decides: "Whoever posts your bills looks into each difference first.",
    ...at("bills"), start: "/workflows#bills", ask: "Talk about supplier bills",
  },
  collections: {
    id: "collections", name: "Collections", terms: "quoted", what: "Reminders for overdue invoices", plain: "payment reminders",
    says: "We paid $300 on Tuesday.", checks: "Draft reminders for overdue invoices, with payments taken off first.", when: "After the invoice",
    comes: "A customer’s invoice goes past its due date.", prepares: "The balance after the payments in your books, and a draft reminder.", decides: "Whoever follows up on your overdue invoices reads it and decides whether to send it.",
    ...at("collections"), start: "/workflows#collections", ask: "Talk about payment reminders",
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
