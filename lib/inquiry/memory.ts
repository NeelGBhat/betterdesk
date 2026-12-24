import type { Inquiry } from "./schema";
import type { InquiryStore, Mailer, SaveResult } from "./core";

/** In-memory stand-ins for tests and the local test server. Never used for real inquiries. */
export class MemoryStore implements InquiryStore {
  rows = new Map<string, { fingerprint: string; answers: Inquiry; notified: boolean }>();
  hits = new Map<string, { start: number; count: number }>();
  failSave = false;
  failRate = false;
  now = () => Date.now();

  async rateHit(bucket: string, max: number, windowSeconds: number): Promise<boolean> {
    if (this.failRate) throw new Error("down");
    const t = this.now();
    const h = this.hits.get(bucket);
    if (!h || t - h.start >= windowSeconds * 1000) {
      this.hits.set(bucket, { start: t, count: 1 });
      return true;
    }
    h.count += 1;
    return h.count <= max;
  }

  async save(attempt: string, fingerprint: string, answers: Inquiry): Promise<SaveResult> {
    if (this.failSave) throw new Error("down");
    const row = this.rows.get(attempt);
    if (row) return row.fingerprint === fingerprint ? { status: "exists", notified: row.notified } : { status: "conflict" };
    this.rows.set(attempt, { fingerprint, answers, notified: false });
    return { status: "saved", notified: false };
  }

  async markNotified(attempt: string): Promise<void> {
    const row = this.rows.get(attempt);
    if (row) row.notified = true;
  }
}

export class CaptureMailer implements Mailer {
  sent: { attempt: string; answers: Inquiry }[] = [];
  keys = new Set<string>();
  fail = false;

  async notify(attempt: string, answers: Inquiry): Promise<void> {
    if (this.fail) throw new Error("mail down");
    if (this.keys.has(attempt)) return; // same behaviour as a provider idempotency key
    this.keys.add(attempt);
    this.sent.push({ attempt, answers });
  }
}
