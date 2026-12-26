import { describe, expect, it } from "vitest";
import { askingFor, asksFor, mailTo, noteFor, regarding, subjectFor, VOLUME_NOTE, type About } from "@/lib/topics";
import { SERVICE_ORDER } from "@/lib/services";
import { EVERY } from "../every";

const read = (q: string) => regarding(new URLSearchParams(q));
const about = (services: About["services"], volume = false): About => ({ services, volume });

describe("what the contact page is asked about", () => {
  it("takes the services in the address first", () => {
    expect(read("services=bills,quotes")).toEqual(about(["quotes", "bills"]));
    expect(read("services=bills&about=orders")).toEqual(about(["bills"]));
    expect(read("services=orders&services=bills")).toEqual(about(["orders", "bills"]));
  });
  it("still understands the links people have already been given", () => {
    for (const id of SERVICE_ORDER) expect(read(`about=${id}`)).toEqual(about([id]));
    expect(read("about=volume")).toEqual(about(["orders"], true));
    expect(read("services=nonsense&about=bills")).toEqual(about(["bills"]));
  });
  it("is about nothing in particular otherwise", () => {
    for (const q of ["", "about=", "about=Quotes", "about=toString", "about=__proto__", "services=", "services=%3Cb%3E", "next=https://x.example"]) expect(read(q), q).toEqual(about([]));
  });
  it("keeps the volume only while Orders is one of the jobs, and writes back an address that reads the same", () => {
    expect(read("services=orders,bills&about=volume")).toEqual(about(["orders", "bills"], true));
    expect(read("services=bills&about=volume")).toEqual(about(["bills"]));
    for (const services of EVERY) for (const volume of [false, true]) {
      const a = about(services, volume && services.includes("orders")), q = askingFor(a);
      expect(read(q.slice(1)), q).toEqual(a);
    }
    expect([askingFor(about([])), askingFor(about(["bills"])), askingFor(about(["orders"], true))]).toEqual(["", "?services=bills", "?about=volume"]);
  });
  it("replaces only its own words in the message", () => {
    expect(noteFor(true, "")).toBe(VOLUME_NOTE);
    expect(noteFor(false, VOLUME_NOTE)).toBe("");
    // A message somebody has already typed is kept, and still says it. Taking the volume back leaves their words alone.
    expect(noteFor(true, "Forty boxes, no size.")).toBe(`${VOLUME_NOTE} Forty boxes, no size.`);
    expect(noteFor(true, `${VOLUME_NOTE} Forty boxes, no size.`)).toBe(`${VOLUME_NOTE} Forty boxes, no size.`);
    expect(noteFor(false, `${VOLUME_NOTE} Forty boxes, no size.`)).toBe("Forty boxes, no size.");
    expect(noteFor(false, "Forty boxes, no size.")).toBe("Forty boxes, no size.");
  });
});

describe("the email it opens", () => {
  const open = (a: About) => { const u = new URL(mailTo("desk@example.com", a)); return { to: u.pathname, keys: [...u.searchParams.keys()], subject: u.searchParams.get("subject"), lines: (u.searchParams.get("body") ?? "").split("\r\n") }; };
  it("names the jobs, asks about each of them and holds nothing else", () => {
    for (const services of EVERY) {
      const m = open(about(services));
      expect(m.to).toBe("desk@example.com");
      expect(m.keys).toEqual(["subject", "body"]);
      expect(m.lines.filter((l) => /[:?]$/.test(l))).toEqual(asksFor(about(services)).map((a) => (a.endsWith("?") ? a : `${a}:`)));
      expect(m.lines.join()).not.toMatch(/\$|undefined|null|planned/);
      expect(asksFor(about(services)), services.join()).toHaveLength(2 + (services.length || 1) + (services.length > 1 ? 1 : 0));
    }
  });
  it("says it when somebody is past the published volume, whatever else they picked", () => {
    for (const services of EVERY) {
      const said = open(about(services, services.includes("orders"))).lines.includes(VOLUME_NOTE);
      expect(said, services.join()).toBe(services.includes("orders"));
    }
  });
  it("has a subject somebody would write", () => {
    expect(subjectFor(about([]))).toBe("The part we do by hand");
    expect(subjectFor(about(["bills"]))).toBe("Supplier bills");
    expect(subjectFor(about(["quotes", "bills"]))).toBe("Quotes and Bills");
    expect(subjectFor(about([...SERVICE_ORDER]))).toBe("All four jobs");
    expect(subjectFor(about(["orders"], true))).toBe("More than 1,000 orders a month");
  });
  it("asks for the count that matters to that job", () => {
    expect(asksFor(about(["bills"])).join()).toMatch(/supplier bills do you check in a month/);
    expect(asksFor(about(["bills"])).join()).not.toMatch(/orders arrive/);
    expect(asksFor(about([...SERVICE_ORDER]))[2]).toBe("Which job would you start with?");
  });
});
