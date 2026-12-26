import { WideShot } from "@/components/Picture";
import { ReelCheck } from "@/components/trades/ReelCheck";
import { Buttons, Cards, Closing, More, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "For electrical supply distributors",
  "Two 250 ft reels add up to 500 ft, but they won’t do if the cable has to be one piece. BetterDesk asks before anyone sends a quote.",
  "/industries/electrical-supplies",
);

const POINTS = [
  { t: "Their part number, your item code", d: "A contractor may write a part number from another catalog. The first time, someone on your team says which of your items it is. After that BetterDesk knows it." },
  { t: "“The same as before”", d: "If your system can give us past orders, BetterDesk shows the last one. Your team decides whether the new job needs the same cable." },
  { t: "Substitutions", d: "BetterDesk never offers a different cable, rating or brand as a match. If the item isn’t on your list, your counter staff decide what to offer." },
  { t: "Cuts and full reels", d: "If you cut to length, we write down what can be cut, how it’s sold and who confirms the footage." },
];

export default function Page() {
  return (
    <>
      <Tile className="page-hero !pb-0 reel-hero">
        <div className="frame relative z-1">
          <h1 className="h1 mid">Two short reels can’t always replace a long one.</h1>
          <p className="lead mid mt-5">When a contractor asks for 500 feet, BetterDesk asks whether it has to be one piece before anyone sends a quote.</p>
          <div className="page-do"><Buttons demoHref="#reels" demo="Quote the 500 ft" /></div>
        </div>
        <WideShot crop="reels" alt="Two small reels of dark cable and one large reel, on a pale floor in low sun." zoom={1.15} at={0.5} first className="mt-2" />
      </Tile>
      <Tile tone="sun" id="reels" aria-labelledby="reels-t" className="tile-short">
        <div className="frame">
          <h2 id="reels-t" className="h2 mid">Quote 500 feet of cable.</h2>
          <div className="mt-6 md:mt-8"><ReelCheck /></div>
        </div>
      </Tile>
      <Tile aria-labelledby="ask" className="tile-short">
        <div className="frame">
          <h2 id="ask" className="h2 mid" data-reveal="rise">Other questions that come up.</h2>
          <Cards items={POINTS} />
          <div className="mt-8 flex flex-wrap justify-center gap-x-8"><More href="/products/quotes">How a price request is handled</More><More href="/products/orders">What happens when they order</More></div>
        </div>
      </Tile>
      <Closing ask="Talk to us about your quotes and orders.">If there’s a question your counter staff always ask because it saves a return, that’s one of the first things we’d write down during setup.</Closing>
    </>
  );
}
