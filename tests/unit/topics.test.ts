import { describe, expect, it } from "vitest";
import { contactAbout, mailTo, noteFor, NOT_YET, topicNamed, TOPICS, type Topic } from "@/lib/topics";

const ALL = ["orders", "quotes", "bills", "collections", "volume"] as const;

describe("what a link to the contact page may be about", () => {
  it("is one of five, and nothing else", () => {
    expect(Object.keys(TOPICS)).toEqual([...ALL]);
    for (const t of ALL) { expect(topicNamed(t)).toBe(t); expect(contactAbout(t)).toBe(`/contact?about=${t}#call`); }
    for (const t of [null, "", "Quotes", "toString", "__proto__", "constructor", "<b>quotes</b>", "quotes "]) expect(topicNamed(t)).toBeNull();
  });
  it("says what is only planned", () => {
    expect(ALL.filter((t) => TOPICS[t].planned)).toEqual(["quotes", "bills", "collections"]);
    expect(NOT_YET).toContain("isn’t for sale yet");
    // The words put into a visitor’s message are the visitor’s, never ours.
    for (const t of ALL) expect(TOPICS[t].line).toMatch(/^(I’d like to|We get) /);
    expect(JSON.stringify(TOPICS)).not.toContain("$");
  });
  it("changes only our own sentence in the message", () => {
    expect(noteFor("bills", "")).toBe(TOPICS.bills.line);
    expect(noteFor("bills", TOPICS.quotes.line)).toBe(TOPICS.bills.line);
    expect(noteFor(null, TOPICS.quotes.line)).toBe("");
    for (const t of [null, "bills"] as const) {
      expect(noteFor(t, "Forty boxes, no size.")).toBe("Forty boxes, no size.");
      expect(noteFor(t, `${TOPICS.quotes.line} We get ten a day.`)).toBe(`${TOPICS.quotes.line} We get ten a day.`);
    }
  });
});

describe("the email it opens", () => {
  const read = (t: Topic | null) => { const u = new URL(mailTo("desk@example.com", t)); return { to: u.pathname, subject: u.searchParams.get("subject"), body: u.searchParams.get("body") ?? "" }; };
  it("is addressed, has a plain subject and asks the four usual questions", () => {
    const m = read(null);
    expect(m.to).toBe("desk@example.com");
    expect(m.subject).toBe("Our order desk");
    expect(m.body.split("\r\n").filter((l) => l.endsWith(":"))).toEqual(["Your name and company, and what you sell:", "About how many orders arrive by email each day:", "The system you type them into:", "Which part takes longest to type:"]);
  });
  it("puts the topic in the subject and its own question first", () => {
    for (const t of ALL) {
      const m = read(t);
      expect(m.subject).toBe(TOPICS[t].subject);
      expect(m.body.split("\r\n").filter((l) => l.endsWith(":"))[0]).toBe(`${TOPICS[t].ask}:`);
      expect(m.body).not.toMatch(/\$|undefined|null/);
    }
  });
});
