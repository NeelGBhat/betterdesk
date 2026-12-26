import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Hero } from "@/components/Hero";
import { OrderDemo } from "@/components/OrderDemo";
import { Picture, WideShot } from "@/components/Picture";
import { SampleLink } from "@/components/SampleLink";
import { Story } from "@/components/Story";
import { Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { PRICING, usd } from "@/lib/pricing";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const { bundle } = SAMPLES.packaging;
const { email: again, duplicate } = SAMPLES.cleaning;
const [againBefore, againAfter] = again.split(". ")[0].split(duplicate.phrase);
const whole = (c: number) => usd(c, { whole: true });

export default function Home() {
  return (
    <>
      <Hero />

      <Tile aria-labelledby="reads" className="story !overflow-visible">
        <h2 id="reads" className="sr-only">One email becomes one prepared order</h2>
        <Story />
      </Tile>

      <Tile tone="sun" id="demo" aria-labelledby="desk">
        <div className="frame">
          <h2 id="desk" className="h2 head-copy" data-reveal="rise">You’re the order desk.</h2>
          <div className="mt-6 md:mt-9"><OrderDemo headingLevel={3} told /></div>
        </div>
      </Tile>

      <Tile>
        <div className="frame">
          <div className="scene scene-wide">
            <div data-reveal="rise">
              <h2 className="h2">{bundle.requested} boxes. How many bundles?</h2>
              <p className="lead">Your customer orders {bundle.requested} boxes. You sell them in bundles of {bundle.perBundle}. Your team checks that the order says {bundle.qty} bundles.</p>
              <SampleLink sample="packaging">Check that order</SampleLink>
            </div>
            <div className="sum-art">
              <Picture crop="cartons" sizes="(min-width: 60rem) 40rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, stacked in three piles, and one box folded up beside them." />
              <p className="sum-line"><span>{bundle.requested} ÷ {bundle.perBundle} =</span> <span>{bundle.qty} bundles</span></p>
            </div>
          </div>
          <div className="scene scene-flip">
            <div data-reveal="rise">
              <h2 className="h2">What if it came through twice?</h2>
              <p className="lead">Yesterday’s order used PO {duplicate.phrase}. Today’s email uses it again. Your team decides whether to stop it.</p>
              <SampleLink sample="cleaning">Check PO 7731</SampleLink>
            </div>
            <div className="slips">
              <div className="slip"><p className="soft">Yesterday’s order</p><p>PO <mark className="num">{duplicate.phrase}</mark></p></div>
              <div className="slip"><p className="soft">Today’s email</p><p>“{againBefore}<mark className="num">{duplicate.phrase}</mark>{againAfter}.”</p></div>
            </div>
          </div>
        </div>
      </Tile>

      <Tile tone="dark" className="stage stage-side" aria-labelledby="purple">
        <div className="frame">
          <div className="stage-in">
            <h2 id="purple" className="h2">“And the purple stuff again.”</h2>
            <p className="lead mt-5">BetterDesk marks the line and asks your team which item it is.</p>
          </div>
        </div>
        <WideShot crop="purple" alt="A purple spray bottle, a purple jug and a box of purple gloves. Any of them could be the purple stuff." zoom={1.8} at={0.69} lights />
      </Tile>

      <Tile aria-labelledby="words">
        <div className="frame pair">
          <h2 id="words" className="h2 pair-line" data-reveal="rise">You call it <span className="whitespace-nowrap" translate="no">LAV-01.</span> Dana writes “lavender 1&nbsp;gal.”</h2>
          <div>
            <p className="lead">During setup, we match the words your customers use to your item list.</p>
            <p className="mt-3"><More href="/how-it-works#setup">How setup works</More></p>
          </div>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="price">
        <div className="frame">
          <div className="fee">
            <h2 id="price" className="big-num fee-num">{whole(PRICING.monthlyCents)} <small>a month</small></h2>
            <div>
              <p className="lead">Setup is {whole(PRICING.setupCents)}. The first two clients pay {whole(PRICING.introSetupCents)}. Month to month, up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders.</p>
              <p className="mt-4">We agree on an accuracy target in writing before work starts, then test BetterDesk on your own past orders. If it misses the target, you get back everything you paid for setup.</p>
              <p className="mt-2"><More href="/pricing">See what’s included</More></p>
            </div>
          </div>
          <div className="mt-[clamp(4rem,8vw,7rem)]"><Calculator /></div>
        </div>
      </Tile>

      <Closing />
    </>
  );
}
