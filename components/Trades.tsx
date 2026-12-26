import Link from "next/link";
import { Picture, type CropName } from "./Picture";
import { SAMPLES } from "@/lib/demo/fixtures";
import { routeNamed, type RoutePath } from "@/lib/routes";

const { cleaning, packaging } = SAMPLES;
const TRADES: { path: RoutePath; crop: CropName; says: string; asks: string }[] = [
  { path: "/industries/packaging", crop: "cartons", says: "Can we get 310 of the small ones?", asks: `Those boxes come in bundles of ${packaging.bundle.perBundle}, and 310 doesn’t divide evenly. Someone has to ask whether they want 300 or 325.` },
  { path: "/industries/cleaning-supplies", crop: "shelf", says: cleaning.revision.ask, asks: `They ordered ${cleaning.revision.was} boxes yesterday. The new email changes that order, so it shouldn’t go in as a second one.` },
  { path: "/industries/electrical-supplies", crop: "reels", says: "Can you quote 500 ft of 4471, same as last time?", asks: "You have two short reels that add up to 500 feet. The customer may need it in one piece." },
  { path: "/industries/wholesale-nurseries", crop: "both", says: "One of the big Japanese maples.", asks: "You sell a 15 gallon and a 24-inch box, at very different prices. Someone has to find out which one they saw." },
];

/** Four trades, each with an email it gets and the question behind it. */
export function Trades({ first = false, row = false }: { first?: boolean; /** All four beside each other where there is room. */ row?: boolean }) {
  return (
    <ul className={row ? "trades trades-row" : "trades"}>
      {TRADES.map((t, i) => (
        <li key={t.path} className="trade">
          <div className="trade-art"><Picture crop={t.crop} sizes={row ? "(min-width: 60rem) 20rem, (min-width: 48rem) 44vw, 92vw" : "(min-width: 60rem) 38rem, 92vw"} alt="" first={first && i === 0} /></div>
          <h3 className="trade-name"><Link href={t.path}>{routeNamed(t.path).name}</Link></h3>
          <p className="mail-says">“{t.says}”</p>
          <p className="trade-asks">{t.asks}</p>
        </li>
      ))}
    </ul>
  );
}
