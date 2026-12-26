import Link from "next/link";
import { Picture, type CropName } from "@/components/Picture";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { routeNamed, type RoutePath } from "@/lib/routes";

export const metadata = meta(
  "Industries",
  "What BetterDesk has to ask depends on what you sell: pack sizes, changed quantities, reel lengths or plant names. Four examples, and a way in for everyone else.",
  "/industries",
);

const TRADES: { path: RoutePath; crop: CropName; alt: string; says: string; asks: string }[] = [
  { path: "/industries/packaging", crop: "cartons", alt: "Twelve strapped bundles of flat cardboard boxes, stacked in three piles, and one box folded up beside them.", says: "Can we get 310 of the small ones?", asks: "You sell bundles of 25. Somebody has to ask." },
  { path: "/industries/cleaning-supplies", crop: "shelf", alt: "Boxes of nitrile gloves, one with a glove hanging out, and a roll of tape.", says: "Make that 10 boxes for Friday.", asks: "Yesterday they ordered eight. Is it ten, or eighteen?" },
  { path: "/industries/electrical-supplies", crop: "reels", alt: "Two small reels of dark cable and one large reel, on a pale floor in low sun.", says: "Can you quote 500 ft of the same cable?", asks: "Two short reels add up to 500. They might still be wrong." },
  { path: "/industries/wholesale-nurseries", crop: "both", alt: "Two red Japanese maples: a smaller one in a black pot, a larger one in a wooden box.", says: "One of the big Japanese maples.", asks: "There are two that could be big." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="Every trade orders its own way.">
        <p>Two 250 ft reels add up to 500 ft, and can still be the wrong answer. These are the questions we plan around.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="trades">
        <div className="frame">
          <h2 id="trades" className="sr-only">Four trades</h2>
          <ul className="trades">
            {TRADES.map((t, i) => (
              <li key={t.path} className="trade">
                <Link href={t.path}>
                  <span className="trade-art"><Picture crop={t.crop} sizes="(min-width: 60rem) 38rem, 92vw" alt={t.alt} first={i === 0} /></span>
                  <h3 className="trade-name">{routeNamed(t.path).name}</h3>
                  <span className="mail-says">“{t.says}”</span>
                  <span className="trade-asks">{t.asks}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Tile>
      <Tile tone="sun" className="tile-short" aria-labelledby="else">
        <div className="frame halves">
          <h2 id="else" className="h2" data-reveal="rise">Sell something else?</h2>
          <div>
            <p className="lead">Restaurant supply, fasteners, tile, bakery ingredients: if customers email you and somebody has to work out what they mean, it’s the same kind of job.</p>
            <p className="mt-4">Bring one real question your team had to ask a customer this week. That’s a better start than an industry name.</p>
            <p className="mt-2"><More href="/contact#call">Tell us what you sell</More></p>
          </div>
        </div>
      </Tile>
      <Closing ask="What do you have to explain to every new hire?">It’s usually a pack size, a nickname for an item or a customer who means something else. That’s where we’d begin.</Closing>
    </>
  );
}
