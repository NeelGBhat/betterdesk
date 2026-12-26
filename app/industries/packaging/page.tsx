import { Picture } from "@/components/Picture";
import { PackCheck } from "@/components/trades/PackCheck";
import { Buttons, Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";

const { bundle } = SAMPLES.packaging;
export const metadata = meta(
  "For packaging distributors",
  "Customers ask for boxes and you ship bundles. See how BetterDesk handles 300 boxes, and what it asks when a customer wants 310.",
  "/industries/packaging",
);

const POINTS = [
  { t: "A box, a bundle, a pallet", d: "One customer writes “300,” another writes “12 bundles” and a third writes “half a pallet.” We agree with you on what each of those means before anything is entered." },
  { t: "Sizes without a code", d: "“The 12 cubes” and “12x12x12” can be the same carton, in one strength or two. If two items fit, the line is marked and a person picks." },
  { t: "Tape by the case", d: "Two rolls and two cases look alike in an email. If your list sells tape by the case of 36, the unit gets checked with the count." },
  { t: "Prices by customer", d: "A quote uses the price you agreed on with that customer. If that price has expired, the draft waits for somebody to set a new one." },
];

export default function Page() {
  return (
    <>
      <Tile className="page-hero job-hero">
        <div className="frame job-open">
          <div>
            <h1 className="h1">They ask for boxes. You ship bundles.</h1>
            <p className="lead mt-5 max-w-[34rem]">For packaging distributors whose customers count in one unit and whose warehouse picks in another.</p>
            <div className="mt-7"><Buttons demoHref="#odd" demo="Try 310 boxes" /></div>
          </div>
          <div className="job-art sum-art">
            <Picture crop="cartons" sizes="(min-width: 60rem) 40rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, stacked in three piles, and one box folded up beside them." first />
            <p className="sum-line sum-pair"><span>{bundle.requested} boxes</span> <span>{bundle.qty} bundles</span></p>
          </div>
        </div>
      </Tile>
      <Tile tone="sun" id="odd" aria-labelledby="odd-t" className="tile-short">
        <div className="frame">
          <h2 id="odd-t" className="h2 head-copy">Three hundred is easy. Then somebody wants 310.</h2>
          <div className="mt-6 md:mt-8"><PackCheck /></div>
        </div>
      </Tile>
      <Tile aria-labelledby="mix" className="tile-short">
        <div className="frame">
          <h2 id="mix" className="h2 head-copy" data-reveal="rise">What gets mixed up.</h2>
          <dl className="mt-7 border-b border-rule md:mt-10">{POINTS.map((p) => <div key={p.t} className="fact"><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
          <div className="mt-6 flex flex-wrap gap-x-8"><More href="/demo#sample-packaging">Check a whole packaging order</More><More href="/products/quotes">Start from the price request</More><More href="/products/bills">Check your carton supplier’s bill</More></div>
        </div>
      </Tile>
      <Closing ask="Which pack size do people get wrong?">Bring one item. We’ll ask how it’s sold, how it’s stored and what your customers call it.</Closing>
    </>
  );
}
