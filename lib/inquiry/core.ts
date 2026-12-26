import { createHash } from "node:crypto";
import { listed } from "@/lib/selection";
import { fieldErrors, requestSchema, type Inquiry } from "./schema";

export const MAX_BODY_BYTES = 8_000;
export const RATE = { perClient: { max: 5, windowSeconds: 600 }, global: { max: 60, windowSeconds: 3600 } } as const;

export type SaveResult = { status: "saved" | "exists"; notified: boolean } | { status: "conflict" };

export interface InquiryStore {
  /** True when this caller is still under the limit. Counts the hit. */
  rateHit(bucket: string, max: number, windowSeconds: number): Promise<boolean>;
  /** Saves once per attempt key. The same key with the same answers is a safe retry. */
  save(attempt: string, fingerprint: string, answers: Inquiry): Promise<SaveResult>;
  markNotified(attempt: string): Promise<void>;
}

export interface Mailer {
  /** Sends the internal notification. The attempt key makes a replay a no-op at the provider. */
  notify(attempt: string, answers: Inquiry): Promise<void>;
}

export type Deps = { store: InquiryStore; mailer: Mailer; allowedOrigins: string[]; log?: (code: string) => void };

export type InquiryRequest = {
  method: string;
  origin: string | null;
  contentType: string | null;
  contentLength: number | null;
  clientKey: string;
  rawBody: string;
};

export type InquiryResponse = { status: number; body: { ok: boolean; code: string; errors?: Record<string, string> } };

const res = (status: number, code: string, errors?: Record<string, string>): InquiryResponse => ({
  status,
  body: { ok: status === 200, code, ...(errors ? { errors } : {}) },
});

export function fingerprint(answers: Inquiry): string {
  return createHash("sha256").update(JSON.stringify(answers, Object.keys(answers).sort())).digest("hex");
}

/**
 * The whole inquiry path, with storage and mail injected so it can be tested without either.
 * Success is reported only when the inquiry is both saved and the notification accepted.
 */
export async function handleInquiry(req: InquiryRequest, deps: Deps): Promise<InquiryResponse> {
  const log = deps.log ?? (() => {});
  if (req.method !== "POST") return res(405, "method");
  if (!req.origin || !deps.allowedOrigins.includes(req.origin)) return res(403, "origin");
  if (!req.contentType || req.contentType.split(";")[0].trim().toLowerCase() !== "application/json") return res(415, "type");
  if ((req.contentLength ?? 0) > MAX_BODY_BYTES || Buffer.byteLength(req.rawBody, "utf8") > MAX_BODY_BYTES) return res(413, "size");

  let json: unknown;
  try {
    json = JSON.parse(req.rawBody);
  } catch {
    return res(400, "json");
  }
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    const answersIssue = parsed.error.issues.filter((i) => i.path[0] === "answers" && i.path.length > 1);
    if (answersIssue.length === parsed.error.issues.length && !answersIssue.some((i) => i.path[1] === "services")) {
      return res(422, "invalid", fieldErrors(answersIssue, 1) as Record<string, string>);
    }
    return res(400, "shape");
  }
  const { attempt, website, answers } = parsed.data;

  // Trap field: a person never sees it. Answer as if it worked, and keep nothing.
  if (website.trim() !== "") return res(200, "ok");

  try {
    const r = RATE;
    if (!(await deps.store.rateHit(`c:${req.clientKey}`, r.perClient.max, r.perClient.windowSeconds))) return res(429, "rate");
    if (!(await deps.store.rateHit("all", r.global.max, r.global.windowSeconds))) return res(429, "rate");
  } catch {
    log("rate_unavailable");
    return res(503, "unavailable");
  }

  let saved: SaveResult;
  try {
    saved = await deps.store.save(attempt, fingerprint(answers), answers);
  } catch {
    log("save_failed");
    return res(503, "unavailable");
  }
  if (saved.status === "conflict") return res(409, "conflict");
  if (saved.notified) return res(200, "ok");

  try {
    await deps.mailer.notify(attempt, answers);
  } catch {
    log("notify_failed");
    return res(502, "notify");
  }
  try {
    await deps.store.markNotified(attempt);
  } catch {
    log("mark_failed"); // The mail went out. A replay is harmless because the provider ignores a repeated key.
  }
  return res(200, "ok");
}

/** Plain text only. Every value is on a line of its own, so nothing a visitor types can add a header. */
export function notificationText(a: Inquiry): string {
  const row = (k: string, v: string) => `${k}: ${v.replace(/[\r\n]+/g, " ")}`;
  return [
    "New BetterDesk inquiry",
    "",
    row("Name", a.name),
    row("Company", a.company),
    row("Work email", a.email),
    row("Phone", a.phone || "(not given)"),
    row("Sells", a.sells),
    row("Asking about", listed(a.services) || "(not chosen)"),
    ...(a.volume ? [row("Emailed orders per day", a.volume)] : []),
    row("Current system", a.system),
    "",
    "Anything else:",
    a.notes || "(nothing)",
  ].join("\n");
}
