import type { Metadata } from "next";
import Link from "next/link";
import { Calculator } from "@/components/Calculator";
import { Opening } from "@/components/Opening";
import { Picture } from "@/components/Picture";
import { Buttons, ClosingWithSlip } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const d = SAMPLES.nursery;

const STEPS = [
  { t: "An order arrives.", s: "Your customer emails you as usual.", src: <>An email from {d.from}.</> },
  { t: "BetterDesk prepares it.", s: "Items, sizes and quantities are matched to your list.", src: <>“{d.lines[0].phrase}” becomes <span className="num">{d.lines[0].code}</span> {d.lines[0].name}.</> },
  { t: "Your team checks it.", s: "Anything unclear is highlighted.", src: <><span className="runs-on">“{d.maple.phrase}”</span><span className="runs-on"> could be two sizes.</span></> },
  { t: "It goes into your system.", s: "No retyping.", src: <>After someone on your team approves it.</> },
];

const WORDS = [
  { say: "“lavender 1 gal”", code: "LAV-01" },
  { say: "“Lavandula, one gallon”", code: "LAV-01" },
  { say: "“boxwood 5 gal”", code: "BOX-05" },
  { say: "“the 12x12x12 boxes”", code: "BX-121212" },
  { say: "“the purple stuff”", code: null },
];

export default function Home() {
  return (
    <>
      <Opening
        heading={
          <>
            <p className="font-medium text-ink-2">A new service for small wholesalers. Explore a sample order.</p>
            <h1 className="h1 mt-3">Stop retyping <br />emailed orders.</h1>
          </>
        }
        words={
          <>
            <p className="lede min-[56rem]:mt-5">
              BetterDesk reads each order, matches it to your item codes and gets it ready for your system. Your team approves every one.
            </p>
            <div className="mt-5 min-[56rem]:mt-6"><Buttons demoHref="#demo" /></div>
            <p className="soft mt-3.5 text-balance">Set up for you. Your customers keep ordering the way they do now.</p>
          </>
        }
      />

      <section className="pb-[clamp(4.25rem,9vw,8rem)]">
        <div className="frame split">
          <h2 className="h2 self-start" data-reveal="mask">Sound familiar?</h2>
          <ul className="plain-list md:-mt-4">
            <li data-reveal="row">Orders arrive as PDFs, spreadsheets and quick emails.</li>
            <li data-reveal="row">Someone types every line into your system.</li>
            <li data-reveal="row">“The big ones, same as last time” takes a phone call to work out.</li>
          </ul>
        </div>
      </section>

      <section className="scene" aria-labelledby="how">
        <div className="scene-photo"><Picture crop="rows" phone="rows-phone" sizes="100vw" alt="Rows of young plants in matching containers under open greenhouse frames." /></div>
        <div className="frame">
          <div className="scene-sheet paper on-photo">
            <h2 id="how" className="h2 mb-5" data-reveal="mask">How it works</h2>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li key={s.t} data-reveal="step">
                  <span className="n" aria-hidden="true">{i + 1}</span>
                  <p><strong className="font-semibold">{s.t}</strong> {s.s}</p>
                  <p className="src">{s.src}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section pair night">
        <div className="pair-photo"><Picture crop="house" sizes="(min-width: 56rem) 46vw, 100vw" alt="Blocks of healthy young plants on the floor of a long greenhouse, some in flower." /></div>
        <div className="pair-copy">
          <h2 className="h2">You stay in control</h2>
          <p className="lede mt-5 max-w-[31rem]">
            BetterDesk does not guess when something is unclear. It asks. Nothing is entered until someone on your team approves it.
          </p>
          <p className="mt-4"><Link className="link inline-flex min-h-11 items-center" href="/how-it-works">Follow one order from email to approval</Link></p>
        </div>
      </section>

      <section className="section band"><div className="frame"><Calculator /></div></section>

      <section className="section">
        <div className="frame split items-start">
          <div>
            <h2 className="h2">Set up with you, not handed to you</h2>
            <p className="lede mt-5">
              We learn your items, your customers&apos; wording and your most common order formats. When something changes, we update it.
            </p>
          </div>
          <table className="words-table w-full border-collapse text-left">
            <caption className="soft caption-bottom pt-4 text-left">A made-up item list.</caption>
            <thead><tr className="border-b-[1.5px] border-ink"><th scope="col" className="pb-2.5 font-semibold">What customers write</th><th scope="col" className="pb-2.5 text-right font-semibold">Your item code</th></tr></thead>
            <tbody>
              {WORDS.map((w) => (
                <tr key={w.say} className="border-b border-rule">
                  <td className="py-3.5 pr-4 text-[1.1875rem]">{w.code ? w.say : <span className="ask">{w.say}</span>}</td>
                  <td className="num py-3.5 text-right text-[1.1875rem] font-semibold">{w.code ?? <span className="font-sans text-check-ink">Ask a person</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section band">
        <div className="frame split">
          <h2 className="h2">Simple pricing</h2>
          <div>
            <p className="statement">$1,500 setup, then $400 a month. The first two clients pay $750 for setup.</p>
            <p className="mt-4"><Link className="link inline-flex min-h-11 items-center" href="/pricing">See what is included and the terms</Link></p>
          </div>
        </div>
      </section>

      <ClosingWithSlip />
    </>
  );
}
