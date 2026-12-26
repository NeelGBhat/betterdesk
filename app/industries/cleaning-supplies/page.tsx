import { Picture, TenBoxes } from "@/components/Picture";
import { Buttons, Cards, Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { TEN } from "@/lib/trades";

const { revision, first, email, from } = SAMPLES.cleaning;
export const metadata = meta(
  "For cleaning supply distributors",
  "When a customer changes yesterday’s order, BetterDesk shows your team the open order next to the new email, so it isn’t entered twice.",
  "/industries/cleaning-supplies",
);

const POINTS = [
  { t: "The weekly reorder", d: "When a customer writes “same as last week,” somebody has to find last week’s order. If your system can give us past orders, BetterDesk puts it next to the email and your team says whether it’s still right." },
  { t: "Sizes and colors", d: "Large nitrile gloves might come in three thicknesses and two colors. If the email doesn’t say which, BetterDesk marks the line." },
  { t: "One customer, several buildings", d: "A property manager may order for six buildings from one email address. BetterDesk checks the delivery address along with the items." },
];

export default function Page() {
  return (
    <>
      <Tile tone="dark" className="stage job-stage">
        <div className="frame change">
          <div className="change-words">
            <h1 className="h1">Keep a changed order from being entered twice.</h1>
            <p className="lead">BetterDesk shows your team the order that’s already open, so ten boxes of gloves don’t go out as eighteen.</p>
            <div className="mt-7"><Buttons demoHref="/demo#sample-cleaning" demo="Check PO 7731" /></div>
          </div>
          <div className="change-do">
            <dl className="versus">
              <div><dt>Yesterday’s order</dt><dd><b className="num">{revision.was}</b> boxes</dd></div>
              <div><dt>Today’s email</dt><dd><b className="num">{revision.now}</b> boxes</dd></div>
            </dl>
            <p className="soft">If someone enters the email as a new order, {revision.was + revision.now} boxes could ship.</p>
          </div>
        </div>
        <TenBoxes className="change-art" first />
      </Tile>
      <Tile tone="sun" aria-labelledby="two" className="tile-short">
        <div className="frame">
          <h2 id="two" className="h2 mid" data-reveal="rise">Two emails about the same order.</h2>
          <div className="emails">
            <figure className="slip"><figcaption className="soft">{from}, yesterday</figcaption><blockquote>{first}</blockquote></figure>
            <figure className="slip"><figcaption className="soft">{from}, today</figcaption><blockquote>{email}</blockquote></figure>
          </div>
          <p className="lead mid mt-8">The PO number matches and the first order hasn’t shipped, so this is probably a change. BetterDesk points that out, and a person enters the new total.</p>
          <p className="mid mt-2"><More href="/demo#sample-cleaning">Check this order in the demo</More></p>
        </div>
      </Tile>
      <Tile aria-labelledby="ten" className="tile-short">
        <div className="frame">
          <div className="scene scene-wide">
            <div>
              <h2 id="ten" className="h2" data-reveal="rise">“Ten” can mean three things.</h2>
              <p className="lead">If a customer asks for “10 of the large nitrile,” they could mean any of these. If the email doesn’t say which, BetterDesk marks the line.</p>
            </div>
            <Picture crop="shelf" sizes="(min-width: 60rem) 44rem, 92vw" alt="Boxes of nitrile gloves, one with a glove hanging out, and a roll of tape." />
          </div>
          <dl className="units">
            {TEN.map((t) => <div key={t.unit}><dt><b className="num">10</b> {t.unit}</dt><dd><span className="num">{t.gloves.toLocaleString("en-US")}</span> gloves<small>{t.note}</small></dd></div>)}
          </dl>
          <p className="soft small mt-3">Example with made-up pack sizes.</p>
          <div className="mt-[clamp(2.5rem,5vw,4.5rem)]"><Cards items={POINTS} /></div>
        </div>
      </Tile>
      <Closing ask="When did a customer last change an order?">How did you find out, and had the first one already shipped? We’ll go through what would have caught it.</Closing>
    </>
  );
}
