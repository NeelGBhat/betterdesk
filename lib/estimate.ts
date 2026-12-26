import { parseField, type CalcInputs, calculate } from "./calculator";
import type { ServiceId } from "./services";

// What the four jobs take now and what they would take, from numbers the visitor puts in. Nothing is guessed for them, and a fee counts only when they type one.
export const ESTIMATE_NOTE = "This is an estimate using your numbers, not a promise.";
/** Said for as long as nobody has changed them. */
export const STARTING_NOTE = "These are our starting numbers, not yours.";
export const TIME_NOTE = "Saved time is worth money if it means less overtime, a hire you can put off, or other useful work getting done.";

export const JOB_FIELDS = [
  { key: "count", label: "a month", limit: 100_000, whole: true },
  { key: "now", label: "Minutes each, now", limit: 1_440, whole: false },
  { key: "after", label: "Minutes each, with checking", limit: 1_440, whole: false },
  { key: "hourly", label: "Hourly cost, with payroll taxes", limit: 10_000, whole: false },
] as const;
export type JobKey = (typeof JOB_FIELDS)[number]["key"];
export type JobInputs = Record<JobKey, string>;
export const EMPTY_ROW: JobInputs = { count: "", now: "", after: "", hourly: "" };

/** Strict: nothing is rounded, clamped or read into what was typed. The answer says what to change. */
export function parseNumber(raw: string, limit: number, whole = false): { ok: true; value: number } | { ok: false; error: string } {
  const t = raw.trim();
  if (t === "") return { ok: false, error: "Enter a number." };
  if (/^\d[\d,]*,\d*(\.\d+)?$/.test(t)) return { ok: false, error: "Leave out the comma." };
  if (!/^\d+(\.\d+)?$/.test(t)) return { ok: false, error: /^[-−]/.test(t) ? "Use zero or more." : "Use numbers only." };
  const value = Number(t);
  if (!Number.isFinite(value) || value > limit) return { ok: false, error: `Use ${limit.toLocaleString("en-US")} or less.` };
  if (whole && !Number.isInteger(value)) return { ok: false, error: "Use a whole number." };
  return { ok: true, value };
}

export type Job =
  | { id: ServiceId; state: "ok"; minutes: number; valueCents: number }
  | { id: ServiceId; state: "blank" }
  | { id: ServiceId; state: "bad"; errors: Partial<Record<JobKey, string>> };
export type Fee = { state: "empty" } | { state: "bad"; error: string } | { state: "ok"; cents: number };
export type Estimate = { jobs: Job[]; /** Every chosen job has its four numbers. */ complete: boolean; waiting: ServiceId[]; minutes: number; valueCents: number; fee: Fee; /** Null until every job is filled in and a fee has been typed. */ netCents: number | null };

const zero = (n: number) => (n === 0 ? 0 : n); // Never −0.

function job(id: ServiceId, row: JobInputs): Job {
  const errors: Partial<Record<JobKey, string>> = {}, v = {} as Record<JobKey, number>;
  for (const f of JOB_FIELDS) {
    const p = parseNumber(row[f.key], f.limit, f.whole);
    if (p.ok) v[f.key] = p.value;
    else errors[f.key] = p.error;
  }
  if (JOB_FIELDS.every((f) => row[f.key].trim() === "")) return { id, state: "blank" };
  if (Object.keys(errors).length) return { id, state: "bad", errors };
  const minutes = v.count * (v.now - v.after);
  return { id, state: "ok", minutes: zero(minutes), valueCents: zero(Math.round((minutes / 60) * v.hourly * 100)) };
}

export function estimate(ids: readonly ServiceId[], rows: Record<ServiceId, JobInputs>, fee: string): Estimate {
  const jobs = ids.map((id) => job(id, rows[id])), done = jobs.filter((j) => j.state === "ok");
  const waiting = jobs.filter((j) => j.state !== "ok").map((j) => j.id), complete = ids.length > 0 && waiting.length === 0;
  const minutes = zero(done.reduce((a, j) => a + j.minutes, 0)), valueCents = zero(done.reduce((a, j) => a + j.valueCents, 0));
  const p = parseNumber(fee, 1_000_000);
  const f: Fee = fee.trim() === "" ? { state: "empty" } : p.ok ? { state: "ok", cents: Math.round(p.value * 100) } : { state: "bad", error: p.error };
  return { jobs, complete, waiting, minutes, valueCents, fee: f, netCents: complete && f.state === "ok" ? zero(valueCents - f.cents) : null };
}

const tidy = (n: number) => String(Number(n.toFixed(6)));
/** The same orders, in the words this estimate uses, to the nearest whole order. Null while the short calculator has a number to mend. */
export function fromOrders(i: CalcInputs): JobInputs | null {
  if (!calculate(i).ok) return null;
  const n = (k: keyof CalcInputs) => { const p = parseField(k, i[k]); return p.ok ? p.value : NaN; };
  return { count: String(Math.round(n("orders") * n("days"))), now: tidy(n("minutes")), after: tidy(n("minutes") * (1 - n("share") / 100)), hourly: tidy(n("hourly")) };
}

/** “31 hours 30 minutes”. A person can check that against a clock, and 31.5 hours is the same thing. */
export function timeText(minutes: number): string {
  const m = Math.round(Math.abs(minutes)), h = Math.floor(m / 60), rest = m % 60;
  const one = (n: number, w: string) => `${n.toLocaleString("en-US")} ${w}${n === 1 ? "" : "s"}`;
  const said = [h ? one(h, "hour") : "", rest || !h ? one(rest, "minute") : ""].filter(Boolean).join(" ");
  return Math.round(minutes) < 0 ? `−${said}` : said;
}
