// What a link to the contact page may say it is about. A fixed list: the address can name one of these and nothing else.
// line: what the visitor might say about it, in their own voice. planned: we say on the page that it is not for sale.
export const TOPICS = {
  orders: { subject: "Our order desk", line: "I’d like to ask about a trial of order entry.", planned: false, ask: "How orders reach you today" },
  quotes: { subject: "Quotes that wait for a reply", line: "I’d like to talk about quotes that wait for a reply.", planned: true, ask: "Who answers price requests today" },
  bills: { subject: "Supplier bills that don’t match", line: "I’d like to talk about supplier bills that don’t match what arrived.", planned: true, ask: "How you compare bills with receiving slips today" },
  collections: { subject: "Payment reminders", line: "I’d like to talk about checking payments before a reminder goes out.", planned: true, ask: "How you check a payment before you send a reminder" },
  volume: { subject: "More than 1,000 orders a month", line: "We get more than 1,000 orders a month.", planned: false, ask: "How many orders reach you in a month" },
} as const;
export type Topic = keyof typeof TOPICS;

export const topicNamed = (about: string | null): Topic | null => (about !== null && Object.hasOwn(TOPICS, about) ? (about as Topic) : null);

/** What belongs in the message for this topic. Only our own sentence is ever replaced or taken away, never something a person wrote. */
export const noteFor = (topic: Topic | null, note: string): string =>
  note.trim() === "" || Object.values(TOPICS).some((t) => t.line === note) ? (topic ? TOPICS[topic].line : "") : note;
export const NOT_YET = "This is planned, so it isn’t for sale yet. We’d still like to hear about it.";
export const contactAbout = (t: Topic) => `/contact?about=${t}#call`;

/** The questions an email starts with. */
export const ASKS = ["Your name and company, and what you sell", "About how many orders arrive by email each day", "The system you type them into", "Which part takes longest to type"] as const;

/** A ready subject and body for the visitor's own email. Nothing in it comes from anything they typed. */
export function mailTo(email: string, topic: Topic | null): string {
  const t = topic ? TOPICS[topic] : null;
  const body = ["Hi,", "", ...(t ? [`${t.ask}:`, "", ""] : []), ...ASKS.flatMap((a) => [`${a}:`, "", ""])].join("\r\n");
  return `mailto:${email}?subject=${encodeURIComponent(t?.subject ?? "Our order desk")}&body=${encodeURIComponent(body)}`;
}
