import type { ServiceId } from "./services";

// What each product page says about the work itself. The example, the picture and the price are the page's own.
export type Product = {
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** From the customer's words to a finished record, and who does what. */
  work: { comes: string; prepares: string; decides: string; next: string; handoff: string; measure: string };
  /** Above the six lines that say who does what. */
  path: string;
  needs: readonly string[];
  /** What decides the price. Orders has one already. */
  asks?: readonly string[];
  skip: string;
  faq: readonly { q: string; a: string }[];
  close: { ask: string; say: string };
};

export const WORK_LABELS = {
  comes: "What comes in", prepares: "What we prepare", decides: "What your team decides", next: "What happens next", handoff: "Where it ends up", measure: "What to count in the comparison week",
} as const satisfies Record<keyof Product["work"], string>;

export const PRODUCTS = {
  quotes: {
    title: "Quotes",
    description: "BetterDesk gathers a price request, your pack sizes and your agreed prices into a draft reply. Your sales team checks it and sends it.",
    h1: "Who’s getting back to this customer?",
    lead: "A buyer asks for a price. BetterDesk can bring the request, pack sizes and agreed prices together in a draft your sales team checks.",
    work: {
      comes: "An email that asks for a price. It may leave out a size, a count or the date it’s needed.",
      prepares: "A draft with your pack sizes and that customer’s agreed prices, marked with who has it.",
      decides: "Who answers, at what price, and what you can promise. If a price is missing or has expired, the draft waits.",
      next: "A person sends the reply. If the customer doesn’t answer, we can draft a follow-up for your team to send. It’s dropped once the customer writes back, orders or says no.",
      handoff: "Before you sign, we agree where a reviewed quote goes: a draft in your email, a record in your system, or both.",
      measure: "Hands-on minutes for each request, and how many requests nobody answered. A quote isn’t a sale, so we don’t count it as one.",
    },
    path: "From the question to the reply.",
    needs: ["Your price list, with any customer prices and the dates they expire", "Pack sizes, and which packs you won’t split", "A sample of past requests and the replies you sent", "Who may answer, and who covers for them"],
    asks: ["how many price requests you get in a week", "how often a price is missing or out of date", "who may answer, and when they’re away", "where a finished quote should end up"],
    skip: "If your customers already have current prices and rarely write to ask for one, changing this may not be worth the effort.",
    faq: [
      { q: "Will it send a price by itself?", a: "No. Someone on your team reads each reply and sends it." },
      { q: "What if a price is out of date?", a: "The draft waits and names the price that’s missing. It doesn’t use an old one." },
      { q: "Can it promise a delivery date?", a: "No. In the example the draft says somebody will check whether Friday works. Your team knows the truck." },
    ],
    close: { ask: "How long did the last quote take?", say: "Tell us how price requests reach you and who answers them. We’ll count the steps with you." },
  },
  orders: {
    title: "Orders",
    description: "BetterDesk prepares the lines from an emailed order, PDF or spreadsheet. Your team checks items, quantities and changes before anything is entered.",
    h1: "Enter the order once, even when the customer writes twice.",
    lead: "BetterDesk prepares the lines from an email, PDF or spreadsheet. Your team checks the items, quantities and changes before anything goes into your system.",
    work: {
      comes: "An order in an email, a PDF or a spreadsheet, or a second email about an order you already have.",
      prepares: "Each line with your item code, your selling unit and the price from your list. Anything unclear is marked.",
      decides: "Which size they meant, how many to ship, and whether a second email changes the first order.",
      next: "Someone approves the order. Until then nothing is entered.",
      handoff: "We confirm what your system can accept before you sign: a direct entry, a file somebody imports, or approved lines to type from one screen.",
      measure: "Minutes for each order, with your team’s review and corrections included.",
    },
    path: "From the email to your system.",
    needs: ["Your item list, with codes and selling units", "20 past orders, sent by a secure route once we have an agreement", "The person who enters orders now, for a short training session", "Someone who can tell us how your system takes an order"],
    skip: "Below about 10 emailed orders a day, it probably isn’t worth paying for. If your customers would be happy to order online, look at a portal first.",
    faq: [
      { q: "What if the customer changes the order again?", a: "It’s another question for your team. BetterDesk shows the open order next to the new email and asks what to do." },
      { q: "What if it isn’t accurate enough?", a: "We agree on a target in writing before work starts. If the trial misses it, you get back everything you paid for setup." },
      { q: "What if we get more than 1,000 orders a month?", a: "We agree on a new price first. You won’t find out from a bill." },
    ],
    close: { ask: "How many emailed orders did somebody type yesterday?", say: "Count them before you call. That number tells us most of what we need to say whether the fee makes sense." },
  },
  bills: {
    title: "Bills",
    description: "Compare a supplier’s bill with your purchase order and the receiving slips before anyone posts it. A person decides what happens to every difference.",
    h1: "The bill says twelve. The receiving slip says ten.",
    lead: "Check what you ordered, what arrived and what the supplier billed before anyone posts the bill.",
    work: {
      comes: "A supplier’s bill, the purchase order it names, and the slips your warehouse signed.",
      prepares: "The three side by side, in the same unit, with each difference counted and priced.",
      decides: "Whether the bill is right, and who to ask when it isn’t clear.",
      next: "A bill with a difference stays on hold until another slip turns up or a person settles it. When the papers agree, someone marks it checked.",
      handoff: "Checked bills go to whoever posts them now. We agree on that step before you sign. BetterDesk doesn’t approve payments or pay suppliers.",
      measure: "Time spent comparing papers and chasing answers. Money on a held bill isn’t money saved: the goods may be on another slip.",
    },
    path: "From the loading dock to a checked bill.",
    needs: ["Purchase orders with the cost you agreed on", "Receiving slips, however your warehouse keeps them", "Supplier bills from a normal month", "The person who posts bills, and the person who receives"],
    asks: ["how many supplier bills you check in a month", "where the receiving slips are kept, and how many go missing", "how often a bill and a slip disagree", "who posts the bill once it’s checked"],
    skip: "If one person orders, receives and pays for a handful of deliveries a month, that person already does this check.",
    faq: [
      { q: "What if we don’t keep receiving slips?", a: "Then there’s nothing to compare the bill with, and we’ll tell you so. Start by writing down the count at the dock. That helps with or without us." },
      { q: "Does a difference mean the supplier made a mistake?", a: "No. A slip may be missing or the rest may be on the next truck. BetterDesk shows the count and your team finds out." },
      { q: "Can we start with Bills only?", a: "Yes. You don’t need Orders first." },
    ],
    close: { ask: "Where do your receiving slips end up?", say: "Tell us how a supplier’s bill gets checked today and where the slips are kept. That decides most of the work." },
  },
  collections: {
    title: "Collections",
    description: "Bring the invoice, the customer’s last message and the recorded payments together before anyone sends a reminder. A person reads every one.",
    h1: "Before you ask for $378, check the $300 payment.",
    lead: "BetterDesk can bring the invoice, the latest message and recorded payments together before someone sends a reminder.",
    work: {
      comes: "An invoice past its date, the payments in your books, and whatever the customer last wrote.",
      prepares: "The balance after recorded payments, and a draft reminder that says how it was worked out.",
      decides: "Whether to send it, change it or pick up the phone.",
      next: "A person sends the reminder. A payment, a reply or a dispute takes the old draft away.",
      handoff: "We agree which record holds the payments and who may see it. BetterDesk doesn’t collect money or charge a card.",
      measure: "Minutes spent checking balances and writing follow-ups. When a customer pays, we don’t count that as money we saved you.",
    },
    path: "From the due date to the reminder.",
    needs: ["A list of open invoices with their due dates", "Where payments are recorded, and how soon after they arrive", "When you like to remind people, and who you never remind", "Who reads a reminder before it goes out"],
    asks: ["how many overdue invoices you follow up in a week", "how soon a payment shows up in your books", "how often a customer disputes something", "who reads a reminder before it goes out"],
    skip: "If your accounting software already sends reminders and nobody complains about them, keep using it. This is for balances somebody has to look up.",
    faq: [
      { q: "Will it write to customers by itself?", a: "No. A reminder is a draft until someone on your team sends it." },
      { q: "What if the customer says they paid?", a: "That’s a reason to look. The reminder waits until somebody has checked the books." },
      { q: "Is this a collection agency?", a: "No. We don’t call your customers, collect debts or take payments." },
    ],
    close: { ask: "How do you check a balance before sending a reminder?", say: "Tell us where you look and how many you check in a week. We’ll see which steps can be prepared for you." },
  },
} as const satisfies Record<ServiceId, Product>;
