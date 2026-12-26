import type { ServiceId } from "./services";

// What each product page says about the work itself. The example, the picture and the price are the page's own.
export type Product = {
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** After the approval. What comes in, what gets prepared and who decides are in the four large lines, from the list of services. */
  work: { next: string; handoff: string; measure: string };
  /** Above the four large lines. */
  path: string;
  needs: readonly string[];
  /** What decides the price. Orders has one already. */
  asks?: readonly string[];
  skip: string;
  faq: readonly { q: string; a: string }[];
  close: { ask: string; say: string };
};

export const WORK_LABELS = {
  comes: "What comes in", prepares: "What BetterDesk prepares", decides: "What your team decides", next: "What happens next", handoff: "Where it ends up", measure: "How we’d measure it",
} as const;

export const PRODUCTS = {
  quotes: {
    title: "Quotes",
    description: "BetterDesk turns an emailed price request into a draft reply with your pack sizes and that customer’s prices. Your sales team checks it and sends it.",
    h1: "Answer price requests without looking everything up.",
    lead: "When a customer emails for a price, BetterDesk drafts the reply with your pack sizes and the prices you’ve agreed with them. Your sales team checks it and sends it.",
    work: {
      next: "Your rep sends the reply. If the customer doesn’t answer, we can draft a follow-up for you to send. We drop it once they write back, place an order or say no.",
      handoff: "We agree on this before you sign. It can be a draft in your email, a record in your system, or both.",
      measure: "How many minutes each request takes, and how many went unanswered. We don’t count a quote as a sale.",
    },
    path: "What happens to a price request.",
    needs: ["Your price list, with any customer prices and the dates they expire", "Pack sizes, and which packs you won’t split", "Some past requests and the replies you sent", "Who may answer, and who covers when they’re away"],
    asks: ["how many price requests you get in a week", "how often a price is missing or out of date", "who may answer, and who covers for them", "where a finished quote should end up"],
    skip: "If your customers already have current price lists and rarely email to ask, you probably don’t need this one.",
    faq: [
      { q: "Will it send a price by itself?", a: "No. Your rep reads every reply and sends it." },
      { q: "What if a price is out of date?", a: "The draft waits and says which price is missing. It won’t use the old one." },
      { q: "Can it promise a delivery date?", a: "No. In the example, the draft says somebody will check whether Friday works. Your team knows what’s on the truck." },
    ],
    close: { ask: "Talk to us about your price requests.", say: "We’ll ask how they reach you, who writes back and how long that usually takes. Then we can say which of those steps BetterDesk could prepare." },
  },
  orders: {
    title: "Orders",
    description: "BetterDesk reads an emailed order, PDF or spreadsheet and fills in the lines with your item codes, pack sizes and prices. Your team checks them before anything is entered.",
    h1: "Check emailed orders instead of typing them in.",
    lead: "BetterDesk reads the email, PDF or spreadsheet and fills in the order with your item codes and prices. If the email changes an order you already have, it tells you. Your team checks everything and approves it.",
    work: {
      next: "Once the order is approved, it goes into your system. Nothing is entered before that.",
      handoff: "In the system you use now. Before you sign, we check how: a direct entry, a file somebody imports, or approved lines to type from one screen.",
      measure: "Minutes per order, including the time your team spends checking and correcting.",
    },
    path: "What happens to an emailed order.",
    needs: ["Your item list, with codes and pack sizes", "20 past orders, sent by a secure route once we have an agreement", "The person who enters orders now, for a short training session", "Someone who can tell us how your system takes in an order"],
    skip: "If you get fewer than about 10 emailed orders a day, the fee probably isn’t worth it. If your customers would be happy to order online, look at a portal first.",
    faq: [
      { q: "What if the customer changes the order again?", a: "BetterDesk shows the open order next to the new email, and your team decides what to change." },
      { q: "What if the first order has already been picked or shipped?", a: "Then it isn’t a simple change. Somebody has to stop the pick or send the rest separately. BetterDesk can only warn you if your system shows where the order is, so that’s one of the things we check before you sign." },
      { q: "Does it check stock?", a: "No. It fills in the order. Your system and your team still decide what ships, what waits and what to tell the customer." },
      { q: "What if the price on their PO isn’t ours?", a: "The line is marked, and someone on your team decides which price stands." },
      { q: "What about texts, photos and phone calls?", a: "Orders covers emails, PDFs and spreadsheets. If a lot of yours come some other way, ask us about it before you count on this." },
      { q: "How accurate is it?", a: "BetterDesk is new, so we don’t have a figure to give you. We agree on a target in writing and run a trial on your own past orders. If the trial misses the target, you get back everything you paid for setup." },
      { q: "What if we get more than 1,000 orders a month?", a: "We agree on a new price first. You won’t find out from an invoice." },
    ],
    close: { ask: "Talk to us about your orders.", say: "If you know roughly how many came in by email yesterday and how long one takes to type, that’s most of what we need to work out whether the fee makes sense." },
  },
  bills: {
    title: "Bills",
    description: "BetterDesk compares a supplier’s bill with your purchase order and the receiving slips and marks what doesn’t match. Your team finds out why before the bill is posted.",
    h1: "Check supplier bills before anyone pays them.",
    lead: "BetterDesk puts each bill next to your purchase order and the receiving slips, and marks what doesn’t match. Your team finds out why before the bill is posted.",
    work: {
      next: "A bill that doesn’t match stays on hold until another slip turns up or your team knows what happened. When the papers agree, a person marks it checked.",
      handoff: "Checked bills go to whoever posts them now. We agree on that step before you sign. BetterDesk doesn’t approve payments or pay suppliers.",
      measure: "How long your team spends comparing papers and chasing answers. We don’t count money on a held bill as money saved, because the goods may be on another slip.",
    },
    path: "What happens to a supplier’s bill.",
    needs: ["Purchase orders with the cost you agreed on", "Receiving slips, or the packing slips your dock signs", "Supplier bills from a normal month", "The person who posts bills, and the person who receives"],
    asks: ["how many supplier bills you check in a month", "where the receiving slips are kept, and how many go missing", "how often a bill and a slip disagree", "who posts the bill once it’s checked"],
    skip: "If the same person orders, receives and pays for a handful of deliveries a month, they’re already doing this check.",
    faq: [
      { q: "What if we don’t keep receiving slips?", a: "Then there’s nothing to compare the bill with. Start by having someone write down the count at the dock. That helps whether you use BetterDesk or not." },
      { q: "Does a difference mean the supplier made a mistake?", a: "No. A slip may be missing, or the rest may be on the next truck. BetterDesk shows the difference and your team finds out which it is. If the goods never came, your team asks the supplier for a credit or a corrected bill." },
      { q: "Can we start with Bills only?", a: "Yes. You don’t need Orders first." },
    ],
    close: { ask: "Talk to us about your supplier bills.", say: "We’ll ask who compares them with the order and where the receiving slips end up, because most of the setup depends on those two answers." },
  },
  collections: {
    title: "Collections",
    description: "BetterDesk takes the payments in your books off an overdue invoice and drafts a reminder for the rest. Your team reads it before it goes out.",
    h1: "Know what a customer still owes before you remind them.",
    lead: "BetterDesk checks what the customer says against the payments in your books, works out what’s still open and drafts a reminder. Your team reads it before it goes out.",
    work: {
      next: "If it’s right, that same person sends it. If a payment, a reply or a dispute comes in first, the old draft is thrown away.",
      handoff: "We agree on which record holds the payments and who may see it. BetterDesk doesn’t collect money or charge a card.",
      measure: "Minutes spent checking balances and writing reminders. When a customer pays, we don’t count that as money we saved you.",
    },
    path: "What happens to an overdue invoice.",
    needs: ["A list of open invoices with their due dates", "Where payments are recorded, and how soon after they arrive", "When you like to remind people, and who you never remind", "Who reads a reminder before it goes out"],
    asks: ["how many overdue invoices you follow up in a week", "how soon a payment shows up in your books", "how often a customer disputes something", "who reads a reminder before it goes out"],
    skip: "If your accounting software already sends reminders and nobody complains about them, keep using it. This is for balances somebody has to look up first.",
    faq: [
      { q: "Will it write to customers by itself?", a: "No. A reminder is a draft until someone on your team sends it." },
      { q: "What if the customer says they paid?", a: "The reminder waits until somebody has checked the books." },
      { q: "Is this a collection agency?", a: "No. We don’t call your customers, collect debts or take payments." },
    ],
    close: { ask: "Talk to us about your overdue invoices.", say: "We’ll ask where you look up the balance, how many reminders go out in a week and what tends to go wrong." },
  },
} as const satisfies Record<ServiceId, Product>;
