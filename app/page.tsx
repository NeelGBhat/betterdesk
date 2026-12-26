import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Hero } from "@/components/Hero";
import { OrderDemo } from "@/components/OrderDemo";
import { Picture, TenBoxes } from "@/components/Picture";
import { SampleLink } from "@/components/SampleLink";
import { Story } from "@/components/Story";
import { Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { PRICING, usd } from "@/lib/pricing";
import { statusText, WORKFLOW_ORDER, WORKFLOWS } from "@/lib/workflows/registry";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const { bundle } = SAMPLES.packaging;
const { revision } = SAMPLES.cleaning;
const whole = (c: number) => usd(c, { whole: true });

export default function Home() {
  return (
    <>
      <Hero />

      <Tile aria-labelledby="reads" className="story !overflow-visible">
        <h2 id="reads" className="sr-only">One email becomes one prepared order</h2>
        <Story />
      </Tile>

      <Tile tone="sun" id="demo" aria-labelledby="desk" className="tile-short">
        <div className="frame">
          <h2 id="desk" className="h2 head-copy" data-reveal="rise">You’re the order desk.</h2>
          <div className="mt-6 md:mt-9"><OrderDemo headingLevel={3} told /></div>
        </div>
      </Tile>

      <Tile className="tile-short">
        <div className="frame scene scene-wide">
          <div data-reveal="rise">
            <h2 className="h2">{bundle.requested} boxes. How many bundles?</h2>
            <p className="lead">Your customer buys {bundle.requested} boxes. You sell them in bundles of {bundle.perBundle}.</p>
            <div className="scene-do">
              <SampleLink sample="packaging">Check the order</SampleLink>
              <a className="more" href={WORKFLOWS.quotes.href}><span>See the quote that came first</span> <small className="ml-2 font-normal">{statusText(WORKFLOWS.quotes.status)}</small></a>
            </div>
          </div>
          <div className="sum-art">
            <Picture crop="cartons" sizes="(min-width: 60rem) 40rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, stacked in three piles, and one box folded up beside them." />
            <p className="sum-line"><span>{bundle.requested} ÷ {bundle.perBundle} =</span> <span>{bundle.qty} bundles</span></p>
          </div>
        </div>
      </Tile>

      <Tile tone="dark" className="stage" aria-labelledby="change">
        <div className="frame change">
          <div className="change-words">
            <h2 id="change" className="h2">“{revision.ask}”</h2>
            <p className="lead">Yesterday’s order was for eight. Today’s email uses the same PO number. Is the customer changing the order or placing another one?</p>
          </div>
          <div className="change-do">
            <dl className="versus">
              <div><dt>Yesterday’s order</dt><dd><b className="num">{revision.was}</b> boxes</dd></div>
              <div><dt>Today’s email</dt><dd><b className="num">{revision.now}</b> boxes</dd></div>
            </dl>
            <p className="soft">Entered as a second order, it could send {revision.was + revision.now}.</p>
            <SampleLink sample="cleaning">Check PO 7731</SampleLink>
          </div>
        </div>
        <TenBoxes className="change-art" />
      </Tile>

      <Tile aria-labelledby="others" className="tile-short">
        <div className="frame">
          <div className="pair">
            <h2 id="others" className="h2" data-reveal="rise">The order is only one of the emails.</h2>
            <p className="lead">You can ask about order entry today. The other three are what we’re considering next.</p>
          </div>
          <ul className="mails">
            {WORKFLOW_ORDER.map((id) => {
              const w = WORKFLOWS[id];
              return (
                <li key={id}>
                  <a href={w.start} className="mail">
                    <span className="mail-name">{w.name}<span className="sr-only">,</span> <span className="soft">{statusText(w.status)}</span></span>
                    <span className="mail-says">“{w.says}”</span>
                    <span className="mail-does">{w.does}<svg viewBox="0 0 6 11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4.5L1 10" /></svg></span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="words" className="tile-short">
        <div className="frame">
          <div className="pair">
            <h2 id="words" className="h2 pair-line" data-reveal="rise">You call it <span className="whitespace-nowrap" translate="no">LAV-01.</span> Dana writes “lavender 1&nbsp;gal.”</h2>
            <div>
              <p className="lead">We go through your item list with you. If a customer buys boxes and you ship bundles, we agree on the count before we test an order.</p>
              <p className="soft mt-3">Your team still decides on sizes, substitutions and changed orders.</p>
              <p className="mt-2"><More href="/how-it-works#setup">How setup works</More></p>
            </div>
          </div>

          <div className="fee mt-[clamp(3.25rem,6.5vw,6rem)]">
            <h2 id="price" className="fee-line"><span>Order entry is</span> <span><span className="big-num">{whole(PRICING.monthlyCents)}</span> a month.</span></h2>
            <div>
              <p className="lead">Setup is {whole(PRICING.setupCents)}. The first two clients pay {whole(PRICING.introSetupCents)}. Month to month, up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders.</p>
              <p className="mt-4">We agree on an accuracy target in writing before work starts, then test BetterDesk on your own past orders. If it misses the target, you get back everything you paid for setup.</p>
              <p className="mt-2"><More href="/pricing">See what’s included</More></p>
            </div>
          </div>
          <div className="mt-[clamp(3.25rem,6.5vw,6rem)]"><Calculator /></div>
        </div>
      </Tile>

      <Closing />
    </>
  );
}
