import { Hero } from "@/components/Hero";
import { OrderDemo } from "@/components/OrderDemo";
import { WideShot } from "@/components/Picture";
import { Story } from "@/components/Story";
import { Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { usd } from "@/lib/pricing";

export const metadata = meta(
  "For wholesale nurseries",
  "BetterDesk matches emailed plant orders to your item codes and asks your team when a size is unclear.",
  "/industries/wholesale-nurseries",
);

const [small, large] = SAMPLES.nursery.maple.options;
const POINTS = [
  { t: "Common and botanical names", d: "Customers write “lavender” or “Lavandula.” Both can lead to the same item code on your list." },
  { t: "Container sizes", d: "“1 gal,” “#1” and “one gallon” can all mean the same pot. When a size is missing or two could fit, BetterDesk asks." },
  { t: "Substitutions", d: "If the 15-gallon maple is gone, the 24-inch box still needs a yes. BetterDesk never swaps one plant for another." },
  { t: "Item lists that change", d: "Your list changes week to week. Send us the changes and we update it. With Orders, that’s part of the monthly service." },
];

export default function Page() {
  return (
    <>
      <Hero />
      <Tile aria-labelledby="reads" className="story !overflow-visible">
        <h2 id="reads" className="sr-only">One email becomes one prepared order</h2>
        <Story />
      </Tile>
      <Tile tone="sun" id="try" className="tile-short" aria-labelledby="try-t">
        <div className="frame">
          <h2 id="try-t" className="h2 head-copy">“One of the big Japanese maples”</h2>
          <p className="lead mt-4 max-w-[44rem]">Two sizes on the sample list could be “big”: a 15 gallon at {usd(small.unitCents)} and a 24-inch box at {usd(large.unitCents)}. BetterDesk shows both and you pick.</p>
          <div className="mt-6 md:mt-8"><OrderDemo headingLevel={3} initial="nursery" told /></div>
        </div>
      </Tile>
      <Tile className="!pt-0" aria-labelledby="wrong">
        <WideShot crop="range" alt="Lavender, a round boxwood and a small red maple in black pots, next to a large red maple in a wooden box." zoom={1.06} at={0.52} />
        <div className="frame">
          <h2 id="wrong" className="h2 head-copy" data-reveal="rise">Where plant orders go wrong.</h2>
          <dl className="mt-8 border-b border-rule md:mt-12">{POINTS.map((p) => <div key={p.t} className="fact"><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
          <div className="mt-6 flex flex-wrap gap-x-8"><More href="/how-it-works">How it works, step by step</More><More href="/products/bills">Check a grower’s bill</More></div>
        </div>
      </Tile>
      <Closing ask="Which plant does everyone call something else?">Tell us the nickname and what’s on the tag. A list of those is most of what we’d build with you.</Closing>
    </>
  );
}
