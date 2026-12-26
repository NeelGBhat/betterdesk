import { InkCheck } from "@/components/InkCheck";
import { Picture } from "@/components/Picture";
import { Buttons, Closing, More, PageIntro, Tile } from "@/components/ui";
import { SAMPLES, whole } from "@/lib/demo/fixtures";
import { START, usd } from "@/lib/pricing";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "How it works",
  "Follow one emailed order from the customer’s words to an approved entry, then see how setup works.",
  "/how-it-works",
);

const d = SAMPLES.nursery;
const [before, after] = d.email.split(d.maple.phrase);
const chosen = d.maple.options[0];
const sum = d.lines.reduce((a, l) => a + l.qty * l.unitCents, 0) + d.maple.qty * chosen.unitCents;

const STEPS: { t: string; d: string; show: React.ReactNode }[] = [
  {
    t: "An order arrives.",
    d: "Dana writes the same kind of email as always, to the address your customers already use.",
    show: (
      <div className="slip !w-full">
        <p className="soft">{d.from}</p>
        <p>{whole(before)}{d.maple.phrase}{after}</p>
      </div>
    ),
  },
  {
    t: "BetterDesk prepares it.",
    d: "BetterDesk matches each line to an item code on your list, using your customers’ own words. When a line is unclear, it marks the line and asks your team.",
    show: (
      <ul className="slip !w-full !py-3">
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
    t: "Your team checks it.",
    d: "Two maples on the list could be “big.” BetterDesk shows both and waits. In this example, someone on your team calls Dana and picks the 15 gallon.",
    show: (
      <figure>
        <Picture crop="both" className="block h-auto w-full" sizes="(min-width: 60rem) 40rem, 92vw" alt="Two red Japanese maples: a smaller one in a black pot, a larger one in a wooden box." />
        <figcaption>
          <p className="font-semibold text-ask">{d.maple.flag}</p>
          <ul className="mt-2">
            {d.maple.options.map((o) => (
              <li key={o.code} className="story-line tight"><p><b className="num" translate="no">{o.code}</b> {whole(o.name)}</p><p className="num"><b>{usd(o.unitCents)}</b></p></li>
            ))}
          </ul>
        </figcaption>
      </figure>
    ),
  },
  {
    t: "It goes into your system.",
    d: "Once someone approves the order, it is entered by a method we agree on with you. Before you sign anything, we confirm what your system can accept and whether the order becomes a sales order, an invoice or a file to import.",
    show: (
      <div className="slip !w-full">
        <div className="stack-big flex items-baseline justify-between gap-4 border-b border-rule pb-4"><span><span className="num font-semibold" translate="no">{chosen.code}</span> {whole(chosen.name)}</span><span className="num font-semibold">{usd(chosen.unitCents)}</span></div>
        <div className="stack-big flex items-baseline justify-between gap-4 border-b border-rule py-4"><span>The other {d.lines.length} lines</span><span className="num font-semibold">{usd(sum - chosen.unitCents)}</span></div>
        <div className="stack-big flex items-center justify-between gap-x-4 gap-y-2 pt-4"><span className="flex items-center gap-3 font-semibold leading-snug"><InkCheck className="still !h-9 !w-9" /> <span>Approved by a person<span className="soft small block font-normal">Order total, {d.lines.length + 1} lines</span></span></span><span className="num text-[2rem] font-semibold tracking-[-0.025em]">{usd(sum)}</span></div>
      </div>
    ),
  },
];

const FACTS = [
  { t: "What BetterDesk reads", d: "Emails, PDFs and spreadsheets." },
  { t: "What it flags", d: "Unknown items, unclear sizes, unusual quantities, changed orders, possible duplicates." },
  { t: "What your team does", d: "Check, correct, approve." },
  { t: "What setup involves", d: "20 past orders, your item list and a short training session." },
  { t: "What it does not do", d: "Approve orders by itself, take phone orders or replace your accounting system." },
];

export default function Page() {
  return (
    <>
      <PageIntro title={<>From email to entry. <span className="quiet">Checked by your team.</span></>} action={<Buttons />}>
        <p>Follow one made-up order, step by step.</p>
      </PageIntro>
      <Tile className="!pt-0">
        <ol className="frame">
          {STEPS.map((s) => (
            <li key={s.t} className="scene walk">
              <div data-reveal="rise">
                <h2 className="h2">{s.t}</h2>
                <p className="lead">{s.d}</p>
              </div>
              <div>{s.show}</div>
            </li>
          ))}
        </ol>
      </Tile>
      <Tile tone="sun" aria-labelledby="setup">
        <div className="frame">
          <h2 id="setup" className="h2 head-copy" data-reveal="rise">What happens before you go live.</h2>
          <ol className="steps mt-10 md:mt-14">
            {START.map((s) => <li key={s.t}><h3 className="h3">{s.t}</h3><p className="soft mt-2">{s.d}</p></li>)}
          </ol>
        </div>
      </Tile>
      <Tile>
        <div className="frame">
          <h2 className="h2" data-reveal="rise">What it does, and what it doesn’t.</h2>
          <dl className="mt-8 border-b border-rule">{FACTS.map((f) => <div key={f.t} className="fact"><dt>{f.t}</dt><dd>{f.d}</dd></div>)}</dl>
          <p className="soft mt-8 max-w-[42rem]">
            Past orders are collected only after we have an agreement, by a secure route we agree on with you. They are never sent through this website.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-8"><More href="/pricing">What it costs</More><More href="/workflows">What happens to other emails</More><More href="/security">How we handle your data</More></p>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
