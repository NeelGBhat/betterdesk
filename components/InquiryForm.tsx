"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import {
  EMPTY_INQUIRY, FAILURE_MESSAGE, FIELD_ORDER, HELPER_TEXT, ORDER_VOLUMES, SUCCESS_MESSAGE, SYSTEMS,
  fieldErrors, inquirySchema, type InquiryField,
} from "@/lib/inquiry/schema";
import { CONTACT_EMAIL } from "@/lib/site";
import { askingFor, asksFor, noteFor, regarding, VOLUME_NOTE, type About } from "@/lib/topics";
import { Address } from "./Address";
import { JobPicker } from "./JobPicker";

const LABELS: Record<InquiryField, string> = {
  name: "Name", company: "Company", email: "Work email", phone: "Phone", sells: "What do you sell?",
  volume: "Emailed orders per day", system: "Current system", notes: "Anything else?",
};
const OPTIONAL: InquiryField[] = ["phone", "notes"];
const AUTO: Partial<Record<InquiryField, string>> = { name: "name", company: "organization", email: "email", phone: "tel" };

type Status = "idle" | "sending" | "sent" | "failed";

export function InquiryForm() {
  const [values, setValues] = useState(EMPTY_INQUIRY);
  const [errors, setErrors] = useState<Partial<Record<InquiryField, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [rateLimited, setRateLimited] = useState(false);
  const trap = useRef<HTMLInputElement | null>(null);
  const attempt = useRef<{ key: string; body: string } | null>(null);
  const summary = useRef<HTMLDivElement | null>(null);
  const result = useRef<HTMLDivElement | null>(null);
  const sentOnce = useRef(false);
  // What to read next takes the focus once it is on the page, however long that takes.
  const [tell, setTell] = useState<{ what: "summary" | "result" } | null>(null);
  useEffect(() => { if (tell) (tell.what === "summary" ? summary : result).current?.focus(); }, [tell]);

  // Anything typed before the scripts were ready is on the page but not in here yet. Take it over, or the next letter would wipe it.
  const form = useRef<HTMLFormElement | null>(null);
  useEffect(() => {
    const typed = [...new FormData(form.current ?? undefined)].filter(([k, v]) => k in EMPTY_INQUIRY && v !== "");
    if (typed.length) setValues((p) => { const now = { ...p, ...Object.fromEntries(typed) }; return { ...now, notes: noteFor(p.notes.includes(VOLUME_NOTE), now.notes) }; });
  }, []);

  // A link from another page says which jobs it was about. They stay in the address, so a reload keeps them. A large order volume is said in the message, where the reader can see it and take it out.
  const [about, setAbout] = useState<About>({ services: [], volume: false });
  const read = (a: About) => {
    if (a.volume !== about.volume) setValues((p) => ({ ...p, notes: noteFor(a.volume, p.notes) }));
    setAbout(a);
  };
  const orders = about.services.includes("orders");
  const pick = (services: About["services"]) => {
    const next = { services, volume: about.volume && services.includes("orders") };
    read(next);
    setErrors((p) => ({ ...p, volume: undefined }));
    history.replaceState(null, "", `${location.pathname}${askingFor(next)}${location.hash}`);
  };

  const set = (k: InquiryField, v: string) => {
    setValues((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    // Only a question somebody can see is answered.
    const parsed = inquirySchema.safeParse({ ...values, services: about.services, volume: orders ? values.volume : "" });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      setStatus("idle");
      setTell({ what: "summary" });
      return;
    }
    setErrors({});
    setRateLimited(false);
    // One key per set of answers. Retrying the same answers reuses it, so a lost reply can't create a second inquiry.
    const body = JSON.stringify(parsed.data);
    if (!attempt.current || attempt.current.body !== body) attempt.current = { key: crypto.randomUUID(), body };
    setStatus("sending");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15_000);
    try {
      const r = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ attempt: attempt.current.key, website: trap.current?.value ?? "", answers: parsed.data }),
        signal: ctrl.signal,
      });
      const data = (await r.json().catch(() => null)) as { ok?: boolean; code?: string; errors?: Partial<Record<InquiryField, string>> } | null;
      if (r.ok && data?.ok) {
        setStatus("sent");
        if (!sentOnce.current) {
          sentOnce.current = true;
          track("inquiry_sent");
        }
      } else if (r.status === 422 && data?.errors) {
        setErrors(data.errors);
        setStatus("idle");
        setTell({ what: "summary" });
        return;
      } else {
        setRateLimited(r.status === 429);
        setStatus("failed");
      }
    } catch {
      setStatus("failed");
    } finally {
      clearTimeout(timer);
    }
    setTell({ what: "result" });
  }

  if (status === "sent") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="light card lift p-8 outline-none sm:p-10">
        <p className="h3">{SUCCESS_MESSAGE}</p>
      </div>
    );
  }

  const errorList = FIELD_ORDER.filter((k) => errors[k]);
  const describe = (k: InquiryField, extra?: string) => [errors[k] ? `f-${k}-e` : null, extra].filter(Boolean).join(" ") || undefined;
  const common = (k: InquiryField) => ({
    id: `f-${k}`, name: k, value: values[k], "aria-invalid": errors[k] ? (true as const) : undefined,
    required: !OPTIONAL.includes(k), autoComplete: AUTO[k] ?? "off",
  });
  const label = (k: InquiryField) => (
    <label htmlFor={`f-${k}`} className="field-label">
      {LABELS[k]} {OPTIONAL.includes(k) && <span className="soft font-normal">(optional)</span>}
    </label>
  );
  const err = (k: InquiryField) => errors[k] && <p id={`f-${k}-e`} className="err">{errors[k]}</p>;

  return (
    <form ref={form} noValidate onSubmit={submit} className="light card lift p-7 sm:p-10" aria-describedby="f-helper">
      <Address on={(q) => read(regarding(q))} />
      <div ref={summary} tabIndex={-1} className="outline-none">
        {errorList.length > 0 && (
          <div role="alert" className="mb-5 rounded-2xl border border-bad p-4">
            <p className="font-semibold">Please fix {errorList.length === 1 ? "this field" : `these ${errorList.length} fields`}:</p>
            <ul className="ml-5 list-disc">
              {errorList.map((k) => (
                <li key={k}><a className="link" href={`#f-${k}`}>{LABELS[k]}</a>: {errors[k]}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div ref={result} tabIndex={-1} className="outline-none">
        {status === "failed" && (
          <div role="alert" className="mb-5 rounded-2xl border border-bad p-4" data-testid="inquiry-failed">
            <p className="font-semibold">{FAILURE_MESSAGE}</p>
            {rateLimited && <p className="mt-1">Too many tries in a short time. Wait a few minutes first.</p>}
            {CONTACT_EMAIL && <p className="mt-1"><a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>}
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><JobPicker plain ids={about.services} onChange={pick} legend="Which jobs is it about?" /></div>
        <div>{label("name")}<input className="input" type="text" maxLength={100} {...common("name")} aria-describedby={describe("name")} onChange={(e) => set("name", e.target.value)} />{err("name")}</div>
        <div>{label("company")}<input className="input" type="text" maxLength={120} {...common("company")} aria-describedby={describe("company")} onChange={(e) => set("company", e.target.value)} />{err("company")}</div>
        <div>{label("email")}<input className="input" type="email" inputMode="email" maxLength={254} {...common("email")} aria-describedby={describe("email")} onChange={(e) => set("email", e.target.value)} />{err("email")}</div>
        <div>{label("phone")}<input className="input" type="tel" maxLength={40} {...common("phone")} aria-describedby={describe("phone")} onChange={(e) => set("phone", e.target.value)} />{err("phone")}</div>
        <div className="sm:col-span-2">{label("sells")}<input className="input" type="text" maxLength={200} {...common("sells")} aria-describedby={describe("sells")} onChange={(e) => set("sells", e.target.value)} />{err("sells")}</div>
        <div>
          {label("system")}
          <select className="input" {...common("system")} aria-describedby={describe("system")} onChange={(e) => set("system", e.target.value)}>
            <option value="">Choose one</option>
            {SYSTEMS.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          {err("system")}
        </div>
        {orders && <div>
          {label("volume")}
          <select className="input" {...common("volume")} aria-describedby={describe("volume")} onChange={(e) => set("volume", e.target.value)}>
            <option value="">Choose one</option>
            {ORDER_VOLUMES.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          {err("volume")}
        </div>}
        <div className="sm:col-span-2">
          {label("notes")}
          <p className="hint !mt-0 mb-2" id="f-notes-h">{!(orders && about.services.length === 1) && <><span data-testid="prompt">{asksFor(about)[2]}</span> </>}<span id="f-helper">{HELPER_TEXT}</span></p>
          <textarea className="input min-h-24" maxLength={2000} rows={3} {...common("notes")} aria-describedby={describe("notes", "f-notes-h")} onChange={(e) => set("notes", e.target.value)} />
          {err("notes")}
        </div>
      </div>

      {/* Trap for automated senders. Hidden from people, the tab order, screen readers and autofill. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="f-website">Leave this empty</label>
        <input ref={trap} id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <button type="submit" className="btn btn-primary btn-large mt-6" disabled={status === "sending"} data-sending={status === "sending" ? "" : undefined}>
        {status === "sending" ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
