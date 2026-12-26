import type { SampleId } from "@/lib/demo/fixtures";

// The four kinds of email, what we can say about each in public, and where its example lives. Nothing a visitor does on the page can change a status.
export type WorkflowId = "quotes" | "orders" | "bills" | "collections";
export type PublicStatus = "trial" | "planned";
export type Workflow = {
  id: WorkflowId;
  name: string;
  status: PublicStatus;
  /** Words somebody sent, or said across the warehouse. */
  says: string;
  /** What a person checks because of it. */
  does: string;
  /** What its example is about, in the index of the desk. */
  title: string;
  /** Where in the life of an order this falls. */
  when: string;
  /** Its own place on the desk. */
  href: `/workflows#${WorkflowId}`;
  /** Where the words above lead. The change to an order opens in the real demo. */
  start: `/workflows#${WorkflowId}` | `/demo#sample-${SampleId}`;
};

const at = <I extends WorkflowId>(id: I) => `/workflows#${id}` as const;

export const WORKFLOWS = {
  quotes: { id: "quotes", name: "Quotes", status: "planned", says: "Can you price 300 boxes for Friday?", does: "See who still needs a reply.", when: "Before the order", title: "A price nobody sent", href: at("quotes"), start: at("quotes") },
  orders: { id: "orders", name: "Orders", status: "trial", says: "Make that 10 boxes for Friday.", does: "Check the change before it ships.", when: "When the order comes in", title: "300 boxes, in bundles of 25", href: at("orders"), start: "/demo#sample-cleaning" },
  bills: { id: "bills", name: "Bills", status: "planned", says: "We received ten. Why were we billed for twelve?", does: "Compare the receiving slip.", when: "After a delivery", title: "Two bundles aren’t on the slip", href: at("bills"), start: at("bills") },
  collections: { id: "collections", name: "Collections", status: "planned", says: "We paid $300 on Tuesday.", does: "Check what’s still open.", when: "After the invoice", title: "A payment to check first", href: at("collections"), start: at("collections") },
} as const satisfies { [K in WorkflowId]: Workflow & { id: K } };

export const WORKFLOW_ORDER = ["quotes", "orders", "bills", "collections"] as const satisfies readonly WorkflowId[];

/** Said beside the name, wherever the name can be pressed. */
export function statusText(s: PublicStatus): string {
  switch (s) {
    case "trial": return "New service";
    case "planned": return "Planned";
  }
}
/** Said on the example itself. */
export function exampleText(s: PublicStatus): string {
  switch (s) {
    case "trial": return "New service. This example uses made-up data.";
    case "planned": return "Planned feature. This example uses made-up data.";
  }
}
export const UNTOUCHED = "Nothing is saved or sent.";

/** An address can only ever name one of the four. */
export const workflowFrom = (hash: string): WorkflowId | null => WORKFLOW_ORDER.find((id) => `#${id}` === hash) ?? null;

/** The order in the demo that a link names, or none. */
export const sampleFrom = (hash: string): SampleId | null => {
  switch (hash) {
    case "#sample-nursery": return "nursery";
    case "#sample-packaging": return "packaging";
    case "#sample-cleaning": return "cleaning";
    default: return null;
  }
};
