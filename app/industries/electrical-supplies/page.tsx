import { WideShot } from "@/components/Picture";
import { ReelCheck } from "@/components/trades/ReelCheck";
import { Buttons, Closing, More, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "For electrical supply distributors",
  "Two 250 ft reels add up to 500 ft and can still be wrong. See how BetterDesk asks about continuous length before anyone quotes cable.",
  "/industries/electrical-supplies",
);

const POINTS = [
  { t: "Their part number, your item code", d: "A contractor may write a number from another catalog. The first time, a person says which of your items it is. After that it’s on your list." },
  { t: "“The same as before”", d: "If your system can give us past orders, BetterDesk can show the last one. It doesn’t decide that the new job needs the same thing." },
  { t: "Substitutions", d: "BetterDesk never offers a different cable, rating or brand as a match. If the item isn’t on your list, your counter staff get the question." },
  { t: "Cuts and full reels", d: "If you cut to length, we agree on what can be cut, what it’s sold by and who confirms the footage." },
];

export default function Page() {
  return (
    <>
      <Tile className="page-hero !pb-0 reel-hero">
        <div className="frame relative z-1">
          <h1 className="h1 head-copy">Two short reels can’t always replace a long one.</h1>
          <p className="lead mt-5 max-w-[36rem]">For electrical supply distributors whose customers write “the same cable” and mean something exact.</p>
          <div className="mt-7"><Buttons demoHref="#reels" demo="Quote the 500 ft" /></div>
        </div>
        <WideShot crop="reels" alt="Two small reels of dark cable and one large reel, on a pale floor in low sun." zoom={1.15} at={0.5} first className="mt-2" />
      </Tile>
      <Tile tone="sun" id="reels" aria-labelledby="reels-t" className="tile-short">
        <div className="frame">
          <h2 id="reels-t" className="h2 head-copy">The division works. The job might not.</h2>
          <div className="mt-6 md:mt-8"><ReelCheck /></div>
        </div>
      </Tile>
      <Tile aria-labelledby="ask" className="tile-short">
        <div className="frame">
          <h2 id="ask" className="h2 head-copy" data-reveal="rise">What gets asked, every time.</h2>
          <dl className="mt-7 border-b border-rule md:mt-10">{POINTS.map((p) => <div key={p.t} className="fact"><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
          <div className="mt-6 flex flex-wrap gap-x-8"><More href="/products/quotes">How a price request is handled</More><More href="/products/orders">What happens when they order</More></div>
        </div>
      </Tile>
      <Closing ask="What do your counter staff always ask?">Bring the question that saves you a return. It’s the kind of thing we’d write down during setup.</Closing>
    </>
  );
}
