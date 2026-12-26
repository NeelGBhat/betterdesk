import { Picture } from "@/components/Picture";
import { PackCheck } from "@/components/trades/PackCheck";
import { Buttons, Cards, Closing, More, PageIntro, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";

const { bundle } = SAMPLES.packaging;
export const metadata = meta(
  "For packaging distributors",
  "Customers ask for boxes and you sell bundles. See how BetterDesk works out 300 boxes, and what it asks when a customer wants 310.",
  "/industries/packaging",
);

const POINTS = [
  { t: "A box, a bundle, a pallet", d: "One customer writes “300,” another writes “12 bundles” and a third writes “half a pallet.” We write down with you what each of those means before anything is entered." },
  { t: "Sizes without a code", d: "“The 12 cubes” and “12x12x12” can be the same carton, or two cartons in different strengths. If two items fit, the line is marked and your team chooses." },
  { t: "Tape by the case", d: "“Two tape” could be two rolls or two cases. If the email doesn’t say which, BetterDesk marks the line." },
  { t: "Prices by customer", d: "A quote uses the price you agreed on with that customer. If that price has expired, the draft waits for somebody to set a new one." },
];

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title="Turn “300 boxes” into the right number of bundles." action={<Buttons demoHref="#odd" demo="Try 310 boxes" />} art={
        <div className="job-art sum-art">
          <Picture crop="cartons" sizes="(min-width: 60rem) 52rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, stacked in three piles, and one box folded up beside them." first />
          <p className="sum-line sum-pair"><span>{bundle.requested} boxes</span> <span>{bundle.qty} bundles</span></p>
        </div>
      }>
        <p>Your customers count boxes and your warehouse picks bundles. BetterDesk does the math and asks when it doesn’t come out even.</p>
      </PageIntro>
      <Tile tone="sun" id="odd" aria-labelledby="odd-t" className="tile-short">
        <div className="frame">
          <h2 id="odd-t" className="h2 mid">Now try 310 boxes.</h2>
          <div className="mt-6 md:mt-8"><PackCheck /></div>
        </div>
      </Tile>
      <Tile aria-labelledby="mix" className="tile-short">
        <div className="frame">
          <h2 id="mix" className="h2 mid" data-reveal="rise">What else gets mixed up.</h2>
          <Cards items={POINTS} />
          <div className="mt-8 flex flex-wrap justify-center gap-x-8"><More href="/demo#sample-packaging">Check a whole packaging order</More><More href="/products/quotes">Start from the price request</More><More href="/products/bills">Check your carton supplier’s bill</More></div>
        </div>
      </Tile>
      <Closing ask="Bring us one item people get wrong.">We’ll ask how it’s packed, how it’s sold and what your customers call it.</Closing>
    </>
  );
}
