"use client";

import { useState } from "react";
import { Address } from "./Address";
import { JobPicker } from "./JobPicker";
import { HELPER_TEXT } from "@/lib/inquiry/schema";
import { listed } from "@/lib/selection";
import { askingFor, asksFor, mailTo, regarding, type About } from "@/lib/topics";

/**
 * Stands in for the form until there is somewhere safe to store what people send. It opens the visitor's own email, with a question for each
 * job they picked. Without scripts it is the same email with the general questions, and the address to copy.
 */
export function WriteInstead({ email }: { email: string }) {
  const [about, setAbout] = useState<About>({ services: [], volume: false });
  const { services } = about;
  function pick(next: About["services"]) {
    const a = { services: next, volume: about.volume && next.includes("orders") };
    setAbout(a);
    history.replaceState(null, "", `${location.pathname}${askingFor(a)}${location.hash}`);
  }
  return (
    <div className="light card lift p-7 sm:p-10">
      <Address on={(q) => setAbout(regarding(q))} />
      <h2 className="h2">Or write.</h2>
      <div className="needs-js mt-5"><JobPicker plain ids={services} onChange={pick} legend="Which jobs is it about?" /></div>
      <p className="mt-6" data-testid="about">{services.length ? <>You’re asking about <b>{services.length === 4 ? "all four jobs" : listed(services)}</b>{about.volume && ", at more than 1,000 orders a month"}. It helps to know:</> : "Tell us which part someone does by hand. It helps to know:"}</p>
      <ul className="grid-rows mt-3 border-y border-rule" data-testid="asks">{asksFor(about).map((a) => <li key={a} className="py-3">{a}</li>)}</ul>
      <p className="mt-6"><a className="btn btn-primary btn-large" href={mailTo(email, about)}>Start an email</a></p>
      <p className="mt-4">It opens your own email with these questions filled in. No email app here? Copy the address: <a className="link select-all" href={`mailto:${email}`}>{email}</a>.</p>
      <p className="hint mt-3">{HELPER_TEXT}</p>
    </div>
  );
}
