import Link from "next/link";
import { Picture } from "@/components/Picture";
import { ScopeBuilder } from "@/components/ScopeBuilder";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRICING, QUOTED, usd } from "@/lib/pricing";
import { SERVICES, SERVICE_ORDER } from "@/lib/services";

export const metadata = meta(
  "Products",
  "Four jobs BetterDesk can set up for a wholesale distributor: quotes, order entry, supplier bills and payment follow-up. Choose one, several or all four.",
  "/products",
);

const ART = { quotes: "desk", orders: "pair", bills: "stock", collections: "binder" } as const;
const TELLS = {
  quotes: "Buyers call to ask whether you got their email.",
  orders: "Somebody types from one window into another every morning.",
  bills: "A bill is due and the receiving slip is missing.",
  collections: "You’ve chased a customer who had already paid.",
} as const;

export default function Page() {
  return (
    <>
      <PageIntro title="What takes the longest?" action={<More href="#choose">Choose your jobs</More>}>
        <p>BetterDesk can set up four office jobs for a wholesale distributor. Each one works by itself. Find the line that sounds like your week.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="guide">
        <div className="frame">
          <h2 id="guide" className="sr-only">The four jobs</h2>
          <ul className="guide">
            {SERVICE_ORDER.map((id) => {
              const w = SERVICES[id];
              return (
                <li key={id} className="guide-item">
                  <div className="guide-art"><Picture crop={ART[id]} sizes="(min-width: 60rem) 19rem, (min-width: 30rem) 14rem, 60vw" alt="" /></div>
                  <h3 className="h2"><Link className="guide-name" href={w.page}>{w.name}</Link></h3>
                  <p className="guide-tells">{TELLS[id]}</p>
                  <dl className="guide-facts">
                    <div><dt>Comes in</dt><dd>{w.comes}</dd></div>
                    <div><dt>We prepare</dt><dd>{w.prepares}</dd></div>
                    <div><dt>Your team decides</dt><dd>{w.decides}</dd></div>
                  </dl>
                  <p className="guide-price">{w.terms === "published" ? <><b>{usd(PRICING.monthlyCents, { whole: true })} a month</b> for up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month, after a {usd(PRICING.setupCents, { whole: true })} setup.</> : QUOTED}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </Tile>
      <Tile tone="sun" id="choose" aria-labelledby="choose-t" className="tile-short">
        <div className="frame">
          <h2 id="choose-t" className="h2 head-copy">Pick one, or a few.</h2>
          <div className="mt-6 md:mt-8"><ScopeBuilder /></div>
          <p className="mt-5"><More href="/complete-package">Or see how all four are set up together</More></p>
        </div>
      </Tile>
      <Closing ask="Which one would you hand over first?">You don’t have to be sure. Tell us what your team retypes, looks up or chases, and we’ll say which job it sounds like.</Closing>
    </>
  );
}
