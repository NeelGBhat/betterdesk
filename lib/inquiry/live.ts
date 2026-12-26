import "server-only";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { notificationText, type Deps, type InquiryStore, type Mailer, type SaveResult } from "./core";
import { CaptureMailer, MemoryStore } from "./memory";
import type { Inquiry } from "./schema";

const NAMES = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "INQUIRY_NOTIFY_TO", "INQUIRY_NOTIFY_FROM", "INQUIRY_HASH_SECRET"] as const;

function supabaseStore(url: string, key: string): InquiryStore {
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return {
    async rateHit(bucket, max, windowSeconds) {
      const { data, error } = await db.rpc("inquiry_rate_hit", { p_bucket: bucket, p_max: max, p_window_seconds: windowSeconds });
      if (error) throw new Error("rate");
      return data === true;
    },
    async save(attempt, fingerprint, a: Inquiry): Promise<SaveResult> {
      const { data, error } = await db.rpc("inquiry_save", {
        p_attempt: attempt, p_fingerprint: fingerprint, p_name: a.name, p_company: a.company, p_email: a.email,
        p_phone: a.phone, p_sells: a.sells, p_volume: a.volume, p_system: a.system, p_notes: a.notes, p_services: a.services,
      });
      if (error || !data || typeof data !== "object") throw new Error("save");
      const r = data as { status: string; notified?: boolean };
      if (r.status === "conflict") return { status: "conflict" };
      if (r.status !== "saved" && r.status !== "exists") throw new Error("save");
      return { status: r.status, notified: r.notified === true };
    },
    async markNotified(attempt) {
      const { error } = await db.rpc("inquiry_mark_notified", { p_attempt: attempt });
      if (error) throw new Error("mark");
    },
  };
}

function resendMailer(apiKey: string, to: string, from: string): Mailer {
  const resend = new Resend(apiKey);
  return {
    async notify(attempt, answers) {
      const { error } = await resend.emails.send(
        // The recipient and sender are fixed by configuration. Only the reply-to comes from the form, after validation.
        { from, to: [to], replyTo: answers.email, subject: "New BetterDesk inquiry", text: notificationText(answers) },
        { idempotencyKey: `inquiry-${attempt}` },
      );
      if (error) throw new Error("mail");
    },
  };
}

type Globals = { __bdTest?: { store: MemoryStore; mailer: CaptureMailer } };

/** Returns null when the backend is not configured, so the route fails closed. */
export function liveDeps(allowedOrigins: string[]): (Deps & { hashSecret: string }) | null {
  // Local test server only: explicit flag, and never on a Vercel deployment.
  if (process.env.INQUIRY_TEST_MODE === "1" && !process.env.VERCEL) {
    const g = globalThis as Globals;
    g.__bdTest ??= { store: new MemoryStore(), mailer: new CaptureMailer() };
    return { ...g.__bdTest, allowedOrigins, hashSecret: "local-test-only" };
  }
  const env = Object.fromEntries(NAMES.map((n) => [n, process.env[n]?.trim() ?? ""])) as Record<(typeof NAMES)[number], string>;
  if (NAMES.some((n) => !env[n])) return null;
  return {
    store: supabaseStore(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY),
    mailer: resendMailer(env.RESEND_API_KEY, env.INQUIRY_NOTIFY_TO, env.INQUIRY_NOTIFY_FROM),
    allowedOrigins,
    hashSecret: env.INQUIRY_HASH_SECRET,
    log: (code) => console.error(`[inquiry] ${code}`),
  };
}
