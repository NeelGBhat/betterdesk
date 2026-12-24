import type { Metadata } from "next";
import Link from "next/link";
import { Closing, PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "How it works",
  description: "How BetterDesk turns an emailed order into a checked entry: what it reads, what it flags, what your team does and what setup involves.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  { t: "An order arrives.", s: "Your customer emails you as usual.", d: "Nothing changes for your customers. They keep sending orders to the address they already use, in whatever form they like." },
  { t: "BetterDesk prepares it.", s: "Items, sizes and quantities are matched to your list.", d: "Each line is matched to an item code from your own item list, using the wording your customers really use. BetterDesk never makes up a code, a price, a unit or a quantity." },
  { t: "Your team checks it.", s: "Anything unclear is highlighted.", d: "Your team sees the customer's words next to each prepared line. Unclear lines come with a plain reason and the choices available." },
  { t: "It goes into your system.", s: "No retyping.", d: "Once someone approves the order, it is entered by a method we agree on with you during setup. We confirm what your system can accept before promising anything." },
];

const FACTS = [
  { t: "What BetterDesk reads", d: "Emails, PDFs and spreadsheets." },
  { t: "What it flags", d: "Unknown items, unclear sizes, unusual quantities, possible duplicates." },
  { t: "What your team does", d: "Check, correct, approve." },
  { t: "What setup involves", d: "20 past orders, your item list and a short training session." },
  { t: "What it does not do", d: "Approve orders by itself, take phone orders or replace your accounting system." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="How it works">
        <p>Four steps, and a person approves at the end of every one.</p>
      </PageIntro>
      <div className="frame pb-10">
        <ol className="grid gap-0">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rule-t grid gap-2 py-7 md:grid-cols-[4rem_1fr_1.4fr] md:gap-8">
              <span className="num soft text-lg">{i + 1}</span>
              <h2 className="h3">
                {s.t} <span className="soft block font-normal">{s.s}</span>
              </h2>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
      <section className="section rule-t">
        <div className="frame">
          <h2 className="h2">The details</h2>
          <dl className="mt-6 grid gap-0">
            {FACTS.map((f) => (
              <div key={f.t} className="rule-t grid gap-1 py-5 md:grid-cols-[1fr_1.4fr] md:gap-8">
                <dt className="font-semibold">{f.t}</dt>
                <dd>{f.d}</dd>
              </div>
            ))}
          </dl>
          <p className="prose-w mt-6">
            Past orders are collected only after we have an agreement, by a secure route we agree on with you. They are never sent through this website.
          </p>
          <p className="mt-6">
            <Link className="link" href="/pricing#calculator">Estimate what it could save</Link> or <Link className="link" href="/demo">try the demo</Link>.
          </p>
        </div>
      </section>
      <Closing />
    </>
  );
}
