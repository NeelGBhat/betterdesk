import { SAMPLES } from "./fixtures";
import { canApprove, isHeld, isStopped, type DemoState } from "./state";
import { usd } from "@/lib/pricing";

const { nursery: { maple }, packaging: { bundle, po }, cleaning: { revision, po: open } } = SAMPLES;

/** Where the order is: the email is read, a person checks, a person approves. */
export const STEPS = ["Email read", "Your check", "Approval"] as const;
export const stepOf = (s: DemoState) => (s.approved ? 3 : canApprove(s) ? 2 : 1);

/** What just happened and what is wanted now, in a sentence or two. It is always on the sheet, above the order. */
export function guide(s: DemoState): string {
  if (s.sample === "packaging") {
    if (s.approved) return "The order is approved. The codes, quantities and prices were already filled in, so all you had to check was the box count.";
    if (isHeld(s)) return `PO ${po} waits until the customer answers. You can still confirm the count yourself.`;
    return canApprove(s) ? "Both lines are done. Look over the order and approve it." : "BetterDesk read the email and filled in the order. The tape matched your item list. Somebody should check the box count.";
  }
  if (s.sample === "cleaning") {
    if (s.approved) return `There’s still only one order. PO ${open} now has ${revision.now} boxes on it.`;
    if (isStopped(s)) return `You stopped this email as a duplicate, so PO ${open} didn’t change.`;
    if (isHeld(s)) return `PO ${open} stays the way it was until the customer answers.`;
    if (s.revision === "change") return canApprove(s) ? "The change is ready. Look it over and approve it." : `You’re changing PO ${open}. Put the new total on the order.`;
    return `This email is about an order you already have. BetterDesk found yesterday’s PO ${open} and needs to know what to do with it.`;
  }
  if (s.approved) return "The order is approved. The other three plants were already filled in, so all you had to choose was the maple.";
  return canApprove(s) ? "All four lines are done. Look over the order and approve it." : "Three of the four plants matched your item list. The maple could be two different sizes, so somebody has to choose.";
}

/** Why the question is worth asking. */
export const WHY = {
  nursery: `The ${maple.options[0].name.split(", ")[1]} is ${usd(maple.options[0].unitCents)} and the ${maple.options[1].name.split(", ")[1]} is ${usd(maple.options[1].unitCents)}, so a wrong guess is expensive.`,
  packaging: `This customer hasn’t ordered by the box before, so somebody should confirm it once. Typed in as ${bundle.requested}, the order would be for ${bundle.requested} bundles, which is ${usd(bundle.requested * bundle.unitCents, { whole: true })}.`,
  cleaning: `Yesterday’s order was for ${revision.was} boxes and it hasn’t shipped. Typed in as a new order, this email would send them both.`,
} as const;

/** What approving does. Said before the button is pressed. */
export const IF_APPROVED = "When you approve, the order goes into your system. Depending on what you use, it goes in directly, from a file you import, or somebody types it from this screen. This demo doesn’t save or send anything.";
