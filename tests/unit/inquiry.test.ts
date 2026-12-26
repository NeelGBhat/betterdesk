import { beforeEach, describe, expect, it } from "vitest";
import { handleInquiry, MAX_BODY_BYTES, notificationText, RATE, type InquiryRequest } from "@/lib/inquiry/core";
import { CaptureMailer, MemoryStore } from "@/lib/inquiry/memory";
import { inquirySchema } from "@/lib/inquiry/schema";

const ORIGIN = "https://site.example";
const answers = { services: ["orders"], name: "Test Person", company: "Example Supply", email: "test@example.com", phone: "", sells: "Packaging", volume: "15 to 39", system: "QuickBooks Online", notes: "" };
const KEY = "11111111-1111-4111-8111-111111111111";
const KEY2 = "22222222-2222-4222-8222-222222222222";

let store: MemoryStore;
let mailer: CaptureMailer;
const deps = () => ({ store, mailer, allowedOrigins: [ORIGIN] });
const req = (body: unknown, over: Partial<InquiryRequest> = {}): InquiryRequest => {
  const rawBody = typeof body === "string" ? body : JSON.stringify(body);
  return { method: "POST", origin: ORIGIN, contentType: "application/json", contentLength: rawBody.length, clientKey: "client-a", rawBody, ...over };
};
const body = (over: Record<string, unknown> = {}, a: Record<string, unknown> = answers) => ({ attempt: KEY, website: "", answers: a, ...over });

beforeEach(() => {
  store = new MemoryStore();
  mailer = new CaptureMailer();
});

describe("inquiry handler", () => {
  it("saves and notifies once on success", async () => {
    const r = await handleInquiry(req(body()), deps());
    expect(r.status).toBe(200);
    expect(store.rows.size).toBe(1);
    expect(store.rows.get(KEY)?.notified).toBe(true);
    expect(mailer.sent).toHaveLength(1);
  });

  it("accepts blank optional fields and rejects missing required ones with field messages", async () => {
    expect(inquirySchema.safeParse(answers).success).toBe(true);
    const r = await handleInquiry(req(body({}, { ...answers, name: " ", email: "nope", volume: "", system: "Excel" })), deps());
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.errors ?? {}).sort()).toEqual(["email", "name", "system", "volume"]);
    expect(store.rows.size).toBe(0);
    expect(mailer.sent).toHaveLength(0);
  });

  it("rejects unexpected fields, attachments-shaped input, bad types and oversize bodies", async () => {
    expect((await handleInquiry(req(body({}, { ...answers, file: "x" })), deps())).status).toBe(400);
    expect((await handleInquiry(req(body({ to: "someone@else.example" })), deps())).status).toBe(400);
    expect((await handleInquiry(req(body({ attempt: "not-a-uuid" })), deps())).status).toBe(400);
    expect((await handleInquiry(req("{not json"), deps())).status).toBe(400);
    expect((await handleInquiry(req(body(), { contentType: "multipart/form-data" }), deps())).status).toBe(415);
    expect((await handleInquiry(req(body(), { contentType: null }), deps())).status).toBe(415);
    expect((await handleInquiry(req(body({}, { ...answers, notes: "x".repeat(MAX_BODY_BYTES) })), deps())).status).toBe(413);
    expect((await handleInquiry(req(body({}, { ...answers, notes: "y".repeat(2001) })), deps())).status).toBe(422);
    expect((await handleInquiry(req(body(), { method: "GET" }), deps())).status).toBe(405);
    expect(store.rows.size).toBe(0);
  });

  it("keeps the chosen jobs, and asks for an order count only with Orders", async () => {
    const bills = { ...answers, services: ["bills"], volume: "" };
    expect((await handleInquiry(req(body({}, bills)), deps())).status).toBe(200);
    expect(store.rows.get(KEY)?.answers).toMatchObject({ services: ["bills"], volume: "" });
    const text = notificationText(inquirySchema.parse(bills));
    expect(text).toContain("Asking about: Bills");
    expect(text).not.toContain("orders per day");
    expect(notificationText(inquirySchema.parse({ ...answers, services: ["quotes", "orders", "bills", "collections"] }))).toContain("Asking about: Quotes, Orders, Bills and Collections\nEmailed orders per day: 15 to 39");
    expect(notificationText(inquirySchema.parse({ ...bills, services: [] }))).toContain("Asking about: (not chosen)");
    const without = await handleInquiry(req(body({ attempt: KEY2 }, { ...answers, volume: "" })), deps());
    expect([without.status, Object.keys(without.body.errors ?? {})]).toEqual([422, ["volume"]]);
    expect((await handleInquiry(req(body({ attempt: KEY2 }, { ...bills, volume: "40 or more" })), deps())).status).toBe(422);
    for (const answers of [null, "x", 7, [], undefined]) expect((await handleInquiry(req(JSON.stringify({ attempt: KEY2, website: "", answers })), deps())).status, String(answers)).toBe(400);
    for (const services of [["bills", "bills"], ["orders", "quotes"], ["everything"], "orders", null]) expect((await handleInquiry(req(body({ attempt: KEY2 }, { ...answers, services })), deps())).status, String(services)).toBe(400);
    expect(store.rows.size).toBe(1);
  });

  it("checks the origin", async () => {
    expect((await handleInquiry(req(body(), { origin: "https://evil.example" }), deps())).status).toBe(403);
    expect((await handleInquiry(req(body(), { origin: null }), deps())).status).toBe(403);
    expect(store.rows.size).toBe(0);
  });

  it("answers the trap field politely and keeps nothing", async () => {
    const r = await handleInquiry(req(body({ website: "http://spam.example" })), deps());
    expect(r.status).toBe(200);
    expect(store.rows.size).toBe(0);
    expect(mailer.sent).toHaveLength(0);
  });

  it("is safe for a double click, parallel identical requests and a lost response", async () => {
    const [a, b] = await Promise.all([handleInquiry(req(body()), deps()), handleInquiry(req(body()), deps())]);
    expect([a.status, b.status]).toEqual([200, 200]);
    const again = await handleInquiry(req(body()), deps());
    expect(again.status).toBe(200);
    expect(store.rows.size).toBe(1);
    expect(mailer.sent).toHaveLength(1);
  });

  it("refuses the same key with different answers and never echoes stored data", async () => {
    await handleInquiry(req(body()), deps());
    const r = await handleInquiry(req(body({}, { ...answers, name: "Someone Else" })), deps());
    expect(r.status).toBe(409);
    expect(JSON.stringify(r.body)).not.toContain("Test Person");
    expect(store.rows.get(KEY)?.answers.name).toBe("Test Person");
  });

  it("reports failure when mail fails after saving, then notifies on retry without a second inquiry", async () => {
    mailer.fail = true;
    const first = await handleInquiry(req(body()), deps());
    expect(first.status).toBe(502);
    expect(store.rows.size).toBe(1);
    expect(store.rows.get(KEY)?.notified).toBe(false);
    mailer.fail = false;
    const second = await handleInquiry(req(body()), deps());
    expect(second.status).toBe(200);
    expect(store.rows.size).toBe(1);
    expect(mailer.sent).toHaveLength(1);
    expect(store.rows.get(KEY)?.notified).toBe(true);
  });

  it("treats edited answers after a failure as a new attempt with a new key", async () => {
    mailer.fail = true;
    await handleInquiry(req(body()), deps());
    mailer.fail = false;
    const r = await handleInquiry(req(body({ attempt: KEY2 }, { ...answers, notes: "Call after 2pm" })), deps());
    expect(r.status).toBe(200);
    expect(store.rows.size).toBe(2);
    expect(mailer.sent).toHaveLength(1);
  });

  it("fails closed when storage or the limiter is down", async () => {
    store.failSave = true;
    expect((await handleInquiry(req(body()), deps())).status).toBe(503);
    store.failSave = false;
    store.failRate = true;
    expect((await handleInquiry(req(body()), deps())).status).toBe(503);
    expect(mailer.sent).toHaveLength(0);
  });

  it("throttles one sender without blocking another, and resets after the window", async () => {
    let t = 1_000_000;
    store.now = () => t;
    const send = (i: number, clientKey = "client-a") =>
      handleInquiry(req(body({ attempt: `${String(i).padStart(8, "0")}-1111-4111-8111-111111111111` }), { clientKey }), deps());
    for (let i = 0; i < RATE.perClient.max; i++) expect((await send(i)).status).toBe(200);
    expect((await send(90)).status).toBe(429);
    expect((await send(91, "client-b")).status).toBe(200);
    t += RATE.perClient.windowSeconds * 1000 + 1;
    expect((await send(92)).status).toBe(200);
  });

  it("writes a plain-text notification that cannot gain extra lines from one field", () => {
    const text = notificationText({ ...inquirySchema.parse(answers), notes: "Line one\nLine two" });
    expect(text).toContain("Work email: test@example.com");
    expect(inquirySchema.safeParse({ ...answers, name: "A\r\nBcc: x@y.example" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...answers, email: "a@b.example\nBcc: x@y.example" }).success).toBe(false);
  });
});
