import Link from "next/link";
import { Picture } from "@/components/Picture";
import { ScopeBuilder } from "@/components/ScopeBuilder";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRICING, QUOTED, usd } from "@/lib/pricing";
import { SERVICES, SERVICE_ORDER } from "@/lib/services";

export const metadata = meta(
  "Products",
  "BetterDesk can help a wholesale distributor with quotes, order entry, supplier bills and payment reminders. Choose one, several or all four.",
  "/products",
);

const ART = { quotes: "desk", orders: "pair", bills: "stock", collections: "binder" } as const;
const TELLS = {
  quotes: "Customers call to ask whether you got their email.",
  orders: "Every morning, somebody types orders from one window into another.",
  bills: "A bill is due and nobody can find the receiving slip.",
  collections: "You’ve sent a reminder to a customer who had already paid.",
} as const;

export default function Page() {
  return (
    <>
      <PageIntro title="Four office jobs BetterDesk can help with." action={<div className="btn-pair"><a className="btn btn-primary btn-large" href="#choose">Choose your jobs</a><More href="/complete-package">How all four work together</More></div>}>
        <p>Each one works on its own, so you can start with whichever takes your team the longest.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="guide">
        <div className="frame">
          <h2 id="guide" className="sr-only">The four jobs</h2>
          <ul className="bento">
            {SERVICE_ORDER.map((id) => {
              const w = SERVICES[id];
              return (
                <li key={id} data-job={id}>
                  <div className="bento-words">
                    <h3 className="h2"><Link className="bento-name" href={w.page}>{w.name}</Link></h3>
                    <p className="bento-does">{w.checks}</p>
                    <p className="bento-tells">{TELLS[id]}</p>
                    <p className="soft small mt-2">{w.terms === "published" ? `${usd(PRICING.monthlyCents, { whole: true })} a month, after a ${usd(PRICING.setupCents, { whole: true })} setup` : QUOTED}</p>
                  </div>
                  <div className="bento-art"><Picture crop={ART[id]} sizes="(min-width: 60rem) 34rem, 88vw" alt="" /></div>
                </li>
              );
            })}
          </ul>
        </div>
      </Tile>
      <Tile tone="sun" id="choose" aria-labelledby="choose-t" className="tile-short">
        <div className="frame">
          <h2 id="choose-t" className="h2 mid">Choose the jobs you want help with.</h2>
          <div className="mt-6 md:mt-8"><ScopeBuilder /></div>
        </div>
      </Tile>
      <Closing ask="Not sure which to choose?">Tell us what your team types, looks up or follows up on by hand, and we’ll suggest where to start.</Closing>
    </>
  );
}
