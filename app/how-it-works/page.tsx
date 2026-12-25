import type { Metadata } from "next";
import Link from "next/link";
import { RoundPot, WoodBox } from "@/components/Containers";
import { InkCheck } from "@/components/InkCheck";
import { Closing, PageIntro } from "@/components/ui";
import { SAMPLES, whole } from "@/lib/demo/fixtures";
import { usd } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "How it works",
  description: "How BetterDesk turns an emailed order into a checked entry: what it reads, what it flags, what your team does and what setup involves.",
  alternates: { canonical: "/how-it-works" },
};

const d = SAMPLES.nursery;
const [before, after] = d.email.split(d.maple.phrase);
const chosen = d.maple.options[0];
const sum = d.lines.reduce((a, l) => a + l.qty * l.unitCents, 0) + d.maple.qty * chosen.unitCents;

const STEPS = [
  {
    t: "An order arrives.", s: "Your customer emails you as usual.",
    d: "Dana writes the same kind of email as always. Your customers keep sending orders to the address they already use.",
    show: (
      <div className="paper p-6 sm:p-7">
        <p className="font-semibold">{d.from}</p>
        <p className="mt-2 text-[1.1875rem] leading-[1.75]">{before}{d.maple.phrase}{after}</p>
      </div>
    ),
  },
  {
    t: "BetterDesk prepares it.", s: "Items, sizes and quantities are matched to your list.",
    d: "Each line is matched to an item code from your own list, using the wording your customers really use. When something doesn't match, BetterDesk marks the line and asks.",
    show: (
      <ul className="paper px-6 py-2 sm:px-7">
        {d.lines.map((l) => (
          <li key={l.code} className="line">
            <p className="line-said">“{l.phrase}”</p>
            <p className="line-item"><span className="num">{l.code}</span> {whole(l.name)}</p>
            <p className="line-math num">{l.qty} × {usd(l.unitCents)}</p>
            <p className="line-sum num">{usd(l.qty * l.unitCents)}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    t: "Your team checks it.", s: "Anything unclear is highlighted.",
    d: "Two maples on the list could be “big.” BetterDesk shows Dana's words, says what is unclear and waits. In this example, someone calls Dana and picks the 15 gallon.",
    show: (
      <div className="border-l-4 border-check-line bg-check p-6 sm:p-7">
        <p className="soft">“{d.maple.phrase}”</p>
        <p className="check-flag">{d.maple.flag}</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {d.maple.options.map((o, i) => (
            <li key={o.code} className="stack-big flex items-center justify-between gap-3 rounded-[6px] border border-edge bg-sheet p-4 leading-snug">
              <span><span className="num font-semibold">{o.code}</span><span className="block">{whole(o.name)}</span><span className="num font-semibold">{usd(o.unitCents)}</span></span>
              {i === 0 ? <RoundPot className="h-14 w-14 flex-none text-ink-2" /> : <WoodBox className="h-14 w-14 flex-none text-ink-2" />}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    t: "It goes into your system.", s: "No retyping.",
    d: "Once someone approves the order, it is entered by a method we agree on with you. We confirm what your system can accept before promising anything.",
    show: (
      <div className="paper p-6 sm:p-7">
        <div className="stack-big flex items-baseline justify-between gap-4 border-b border-rule pb-4"><p><span className="num font-semibold">{chosen.code}</span> {whole(chosen.name)}</p><p className="num font-semibold">{usd(chosen.unitCents)}</p></div>
        <div className="stack-big flex items-center justify-between gap-x-4 gap-y-2 pt-4"><p className="flex items-center gap-3 font-semibold leading-snug"><InkCheck className="still !h-9 !w-9" /> Approved by a person</p><p className="num text-[1.5rem] font-bold">{usd(sum)}</p></div>
      </div>
    ),
  },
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
      <PageIntro title="How it works"><p>One made-up order, from Dana&apos;s email to an approved entry.</p></PageIntro>
      <ol className="frame">
        {STEPS.map((s, i) => (
          <li key={s.t} className="walk">
            <div className="walk-copy">
              <p className="n" aria-hidden="true">{i + 1}</p>
              <h2 className="h3 mt-3">{s.t}</h2>
              <p className="lede">{s.s}</p>
              <p className="mt-3 max-w-[32rem]">{s.d}</p>
            </div>
            <div>{s.show}</div>
          </li>
        ))}
      </ol>
      <section className="section band mt-10">
        <div className="frame">
          <h2 className="h2">The details</h2>
          <dl className="mt-6">{FACTS.map((f) => <div key={f.t} className="fact"><dt>{f.t}</dt><dd>{f.d}</dd></div>)}</dl>
          <p className="mt-6 max-w-[42rem]">
            Past orders are collected only after we have an agreement, by a secure route we agree on with you. They are never sent through this website.
          </p>
          <p className="mt-5"><Link className="link" href="/pricing#calculator">Estimate what it could save</Link> or <Link className="link" href="/demo">try the demo</Link>.</p>
        </div>
      </section>
      <Closing />
    </>
  );
}
