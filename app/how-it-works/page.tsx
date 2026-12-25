import type { Metadata } from "next";
import { InkCheck } from "@/components/InkCheck";
import { Picture } from "@/components/Picture";
import { Buttons, Closing, More, PageIntro, Tile, type Tone } from "@/components/ui";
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

const STEPS: { t: string; s: string; d: string; tone: Tone; show: React.ReactNode }[] = [
  {
    t: "An order arrives.", s: "Your customer emails you as usual.", tone: "grey",
    d: "Dana writes the same kind of email as always. Your customers keep sending orders to the address they already use.",
    show: (
      <div className="paper on-stand rounded-[1.75rem] p-7 sm:p-10">
        <p className="font-semibold">{d.from}</p>
        <p className="mt-3 text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-[1.4] tracking-[-0.017em]">{whole(before)}{d.maple.phrase}{after}</p>
      </div>
    ),
  },
  {
    t: "BetterDesk prepares it.", s: "Items, sizes and quantities are matched to your list.", tone: "light",
    d: "Each line is matched to an item code from your own list, using the wording your customers really use. When something doesn’t match, BetterDesk marks the line and asks.",
    show: (
      <ul className="card px-7 py-4 sm:px-10 sm:py-6">
        {d.lines.map((l) => (
          <li key={l.code} className="line">
            <p className="line-said">“{l.phrase}”</p>
            <p className="line-item"><span className="num" translate="no">{l.code}</span> {whole(l.name)}</p>
            <p className="line-math num">{l.qty} × {usd(l.unitCents)}</p>
            <p className="line-sum num">{usd(l.qty * l.unitCents)}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    t: "Your team checks it.", s: "Anything unclear is highlighted.", tone: "dark",
    d: "Two maples on the list could be “big.” BetterDesk shows Dana’s words, says what is unclear and waits. In this example, someone calls Dana and picks the 15 gallon.",
    show: (
      <figure className="mx-auto max-w-[44rem]">
        <Picture crop="maples" className="block aspect-[4/3] h-auto w-full object-cover object-[50%_62%]" sizes="(min-width: 48rem) 44rem, 92vw" alt="Two red Japanese maples: one in a black pot, a larger one in a wooden box." />
        <figcaption>
          <p className="check-flag text-center">{d.maple.flag}</p>
          <ul className="mt-4 grid gap-3 text-left sm:grid-cols-2">
            {d.maple.options.map((o) => (
              <li key={o.code} className="card px-5 py-4"><span className="num font-semibold" translate="no">{o.code}</span><span className="block">{whole(o.name)}</span><span className="num soft">{usd(o.unitCents)}</span></li>
            ))}
          </ul>
        </figcaption>
      </figure>
    ),
  },
  {
    t: "It goes into your system.", s: "No retyping.", tone: "grey",
    d: "Once someone approves the order, it is entered by a method we agree on with you. We confirm what your system can accept before promising anything.",
    show: (
      <div className="paper on-stand mx-auto max-w-[36rem] rounded-[1.75rem] p-7 sm:p-10">
        <div className="stack-big flex items-baseline justify-between gap-4 border-b border-rule pb-5"><p><span className="num font-semibold" translate="no">{chosen.code}</span> {whole(chosen.name)}</p><p className="num font-semibold">{usd(chosen.unitCents)}</p></div>
        <div className="stack-big flex items-center justify-between gap-x-4 gap-y-2 pt-5"><p className="flex items-center gap-3 font-semibold leading-snug"><InkCheck className="still !h-9 !w-9" /> <span>Approved by a person<span className="soft small block font-normal">Order total, {d.lines.length + 1} lines</span></span></p><p className="num text-[2rem] font-semibold tracking-[-0.025em]">{usd(sum)}</p></div>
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
      <PageIntro title={<>From email to entry. <span className="quiet">Checked by your team.</span></>} action={<div className="flex justify-center"><Buttons /></div>}>
        <p>One made-up order, followed from Dana’s email to an approved entry.</p>
      </PageIntro>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.t}>
            <Tile tone={s.tone}>
              <div className="frame narrow">
                <div className="center" data-reveal="rise">
                  <p className="soft num font-semibold" aria-hidden="true">{i + 1}</p>
                  <h2 className="h2 mt-2">{s.t}</h2>
                  <p className="lead mt-4">{s.s}</p>
                  <p className="soft mx-auto mt-3 max-w-[36rem]">{s.d}</p>
                </div>
                <div className="mt-10 md:mt-14">{s.show}</div>
              </div>
            </Tile>
          </li>
        ))}
      </ol>
      <Tile>
        <div className="frame">
          <h2 className="h2" data-reveal="rise">The details.</h2>
          <dl className="mt-8 border-b border-rule">{FACTS.map((f) => <div key={f.t} className="fact"><dt>{f.t}</dt><dd>{f.d}</dd></div>)}</dl>
          <p className="soft mt-8 max-w-[42rem]">
            Past orders are collected only after we have an agreement, by a secure route we agree on with you. They are never sent through this website.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-8"><More href="/pricing#calculator">Estimate what it could save</More><More href="/security">How we handle your data</More></p>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
