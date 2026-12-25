import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Codes } from "@/components/Codes";
import { InkCheck } from "@/components/InkCheck";
import { OrderDemo } from "@/components/OrderDemo";
import { Picture, WideShot } from "@/components/Picture";
import { Story } from "@/components/Story";
import { Buttons, Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { COMPARE, PRICING, START, usd } from "@/lib/pricing";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const { bundle } = SAMPLES.packaging;
const { duplicate } = SAMPLES.cleaning;
const whole = (c: number) => usd(c, { whole: true });

export default function Home() {
  return (
    <>
      <Tile tone="dark" className="hero">
        <div className="frame center">
          <p className="lead soft">A new service for small wholesalers.</p>
          <h1 className="display mt-3">Stop retyping <br />emailed orders.</h1>
          <p className="lead mx-auto mt-6 max-w-[41rem]">
            BetterDesk reads each order, matches it to your item codes and gets it ready for your system. Your team approves every one.
          </p>
          <div className="mt-7"><Buttons demoHref="#demo" /></div>
        </div>
        <div className="lineup">
          <Picture crop="lineup" phone="phone" sizes="(min-width: 100rem) 100rem, 100vw" alt="Everyday wholesale goods on a black floor: a red Japanese maple in a wooden box, with a cardboard box, potted plants and a jug of something purple around it." first />
          <Codes />
        </div>
      </Tile>

      <Tile tone="dark" aria-labelledby="reads" className="!overflow-visible !pb-[clamp(3rem,6vw,6rem)]">
        <div className="frame center" data-reveal="rise">
          <h2 id="reads" className="h2 head-copy">They write it their way. <span className="quiet">You get it in yours.</span></h2>
        </div>
        <Story />
      </Tile>

      <Tile tone="grey" id="demo" className="scroll-mt-[-4rem]">
        <div className="frame">
          <div className="center" data-reveal="rise">
            <h2 className="h2 head-copy">Now you’re the order desk.</h2>
            <p className="lead mx-auto mt-5 max-w-[38rem]">Dana’s order is ready, except for one line. Pick the maple, then approve it.</p>
          </div>
          <div className="mt-10 md:mt-14"><OrderDemo headingLevel={3} /></div>
        </div>
      </Tile>

      <Tile aria-labelledby="details">
        <div className="frame">
          <h2 id="details" className="h2 head-copy" data-reveal="rise">It learns how your customers talk. <span className="quiet">And how you pack.</span></h2>
          <div className="bento mt-10 md:mt-14" data-reveal="group">
            <div className="card cell cell-wide">
              <h3 className="h3">Different names. One item code.</h3>
              <p className="soft mt-2 max-w-[30rem]">Common names, botanical names and shorthand can all lead to the same item on your list.</p>
              <div className="cell-art grid items-center gap-5 sm:grid-cols-[auto_1fr]">
                <div className="grid gap-2">
                  <p className="bubble">“lavender 1 gal”</p>
                  <p className="bubble">“Lavandula, one gallon”</p>
                  <p className="bubble">“#1 English lav”</p>
                </div>
                <p className="num whitespace-nowrap text-[clamp(2.5rem,1.5rem+3.4vw,4.75rem)] font-semibold leading-none tracking-[-0.035em] sm:text-right" translate="no">LAV-01</p>
              </div>
            </div>
            <div className="card cell">
              <h3 className="h3">It does the pack math.</h3>
              <p className="soft num mt-2">{bundle.requested} boxes ÷ {bundle.perBundle} in a bundle = {bundle.qty}&nbsp;bundles. You confirm it.</p>
              <div className="cell-art -mx-4 -mb-6"><Picture crop="cartons" sizes="(min-width: 64rem) 23rem, (min-width: 48rem) 45vw, 90vw" alt="A cardboard box and two rolls of clear tape." /></div>
            </div>
            <div className="card cell">
              <h3 className="h3">It catches the double order.</h3>
              <p className="soft mt-2">Same PO number as yesterday? It asks before anything goes in twice.</p>
              <p className="cell-art"><span className="block rounded-[1.125rem] bg-check px-5 py-4 font-semibold text-check-ink">{duplicate.flag}</span></p>
            </div>
            <div className="card cell">
              <h3 className="h3">Emails, PDFs, spreadsheets.</h3>
              <p className="soft mt-2">However the order arrives, your team sees it laid out the same way.</p>
              <div className="cell-art files" aria-hidden="true">
                {["Email", "PDF", "Sheet"].map((f) => <div key={f} className="file"><i /><i /><i />{f}</div>)}
              </div>
            </div>
            <div className="card cell">
              <h3 className="h3">Nothing goes in without a yes.</h3>
              <p className="soft mt-2">A person on your team approves every order. Always.</p>
              <p className="cell-art flex items-center gap-4 text-[1.375rem] font-semibold tracking-[-0.017em]"><InkCheck className="still" />Approved by a&nbsp;person</p>
            </div>
          </div>
        </div>
      </Tile>

      <Tile tone="dark" className="!pb-0" aria-labelledby="purple">
        <div className="frame center" data-reveal="rise">
          <h2 id="purple" className="display">“And the purple <br className="max-sm:hidden" />stuff again.”</h2>
          <p className="lead mx-auto mt-6 max-w-[36rem]">
            BetterDesk does not guess when something is unclear. It asks. Nothing is entered until someone on your team approves it.
          </p>
        </div>
        <WideShot crop="purple" alt="A purple spray bottle, a purple jug and a box of purple gloves. Any of them could be the purple stuff." zoom={1.36} at={0.555} lights />
      </Tile>

      <Tile><div className="frame"><Calculator /></div></Tile>

      <Tile tone="grey" aria-labelledby="promise">
        <div className="frame">
          <div data-reveal="rise">
            <h2 id="promise" className="h2 head-copy">Accurate on your orders, <span className="quiet">or your setup fee back.</span></h2>
            <p className="lead mt-5 max-w-[40rem]">We agree on the target in writing before work starts, then test BetterDesk on your own past orders.</p>
          </div>
          <ol className="steps mt-12 md:mt-16" data-reveal="group">
            {START.map((s, i) => (
              <li key={s.t}>
                <p className="n num" aria-hidden="true">{i + 1}</p>
                <h3 className="h3 mt-6">{s.t}</h3>
                <p className="soft mt-2">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Tile>

      <Tile aria-labelledby="compare">
        <div className="frame">
          <h2 id="compare" className="h2 head-copy" data-reveal="rise">Your customers keep emailing. <span className="quiet">Your team stops typing.</span></h2>
          <table className="compare mt-10 md:mt-14">
            <caption className="sr-only">Three ways to handle emailed orders</caption>
            <thead><tr><td />{COMPARE.ways.map((w) => <th key={w} scope="col">{w}</th>)}</tr></thead>
            <tbody>
              {COMPARE.rows.map((r) => (
                <tr key={r.t}><th scope="row">{r.t}</th>{r.v.map((v, i) => <td key={COMPARE.ways[i]} data-by={COMPARE.ways[i]}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tile>

      <Tile tone="grey" aria-labelledby="price">
        <div className="frame center" data-reveal="rise">
          <h2 id="price" className="h2">Simple pricing.</h2>
          <p className="big-num mt-8">{whole(PRICING.monthlyCents)}<span className="text-[0.34em] tracking-[-0.02em]"> a month</span></p>
          <p className="lead mx-auto mt-6 max-w-[36rem]">Setup is {whole(PRICING.setupCents)}. The first two clients pay {whole(PRICING.introSetupCents)}. Month to month, up to 1,000 orders.</p>
          <div className="mt-6"><More href="/pricing">See what is included</More></div>
        </div>
      </Tile>

      <Closing />
    </>
  );
}
