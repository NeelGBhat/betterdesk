import { OrderDemo } from "@/components/OrderDemo";
import { WideShot } from "@/components/Picture";
import { Buttons, Closing, More, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "For wholesale nurseries",
  "BetterDesk matches emailed plant orders to your item codes and asks your team when a size is unclear.",
  "/industries/wholesale-nurseries",
);

const POINTS = [
  { t: "Common and botanical names", d: "Customers write “lavender” or “Lavandula.” Both can lead to the same item code on your list." },
  { t: "Container sizes", d: "“1 gal,” “#1” and “one gallon” can all mean the same pot. When a size is missing or two sizes could fit, BetterDesk asks." },
  { t: "Substitutions", d: "If the 15-gallon maple is gone, the 24-inch box still needs a yes. BetterDesk never swaps one plant for another." },
  { t: "Item lists that change", d: "Your list changes week to week. Send us the changes and we update it. That is part of the monthly service." },
];

export default function Page() {
  return (
    <>
      <Tile className="page-hero !pb-0">
        <div className="frame relative z-1">
          <h1 className="h1">Plant orders in. <span className="quiet">No retyping.</span></h1>
          <p className="lead mt-5 max-w-[40rem]">For wholesale nurseries whose customers order by email.</p>
          <div className="mt-7"><Buttons demoHref="#try" /></div>
        </div>
        <WideShot crop="range" alt="Lavender, a round boxwood and a small red maple in black pots, next to a large red maple in a wooden box." zoom={1.06} at={0.52} first className="mt-2 lg:-mt-[min(13vw,15rem)]" />
      </Tile>
      <Tile>
        <div className="frame">
          <h2 className="h2 head-copy" data-reveal="rise">Where plant orders go wrong.</h2>
          <dl className="mt-8 border-b border-rule md:mt-12">{POINTS.map((p) => <div key={p.t} className="fact"><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
        </div>
      </Tile>
      <Tile tone="sun" id="try">
        <div className="frame">
          <div data-reveal="rise">
            <h2 className="h2 head-copy">“One of the big Japanese maples”</h2>
            <p className="lead mt-5 max-w-[44rem]">
              Two sizes on the sample list could be “big”: a 15 gallon at $95.00 and a 24-inch box at $240.00. BetterDesk shows both and you pick.
            </p>
          </div>
          <div className="mt-8 md:mt-12"><OrderDemo headingLevel={3} /></div>
          <p className="mt-6 flex flex-wrap gap-x-8"><More href="/how-it-works">How it works, step by step</More><More href="/workflows">What happens to other emails</More></p>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
