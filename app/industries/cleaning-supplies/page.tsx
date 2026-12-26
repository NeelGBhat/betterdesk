import { Picture, TenBoxes } from "@/components/Picture";
import { Buttons, Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { TEN } from "@/lib/trades";

const { revision, first, email, from } = SAMPLES.cleaning;
export const metadata = meta(
  "For cleaning supply distributors",
  "Customers reorder gloves and liners every week and change their minds overnight. See how BetterDesk keeps one order as one order.",
  "/industries/cleaning-supplies",
);

const POINTS = [
  { t: "The weekly reorder", d: "“Same as last week” only works if somebody finds last week’s order. If your system can give us past orders, BetterDesk puts last week’s next to the email. Your team says whether it’s still right." },
  { t: "Sizes and colors", d: "Large nitrile gloves might come in three thicknesses and two colors. If the email doesn’t say which, the line waits." },
  { t: "One company, many sites", d: "A property manager may write from one address about six buildings. The delivery address gets checked along with the items." },
];

export default function Page() {
  return (
    <>
      <Tile tone="dark" className="stage job-stage">
        <div className="frame change">
          <div className="change-words">
            <h1 className="h1">Ten boxes, not eighteen.</h1>
            <p className="lead">For cleaning supply distributors whose customers change an order the day after they send it.</p>
            <div className="mt-7"><Buttons demoHref="/demo#sample-cleaning" demo="Check PO 7731" /></div>
          </div>
          <div className="change-do">
            <dl className="versus">
              <div><dt>Yesterday’s order</dt><dd><b className="num">{revision.was}</b> boxes</dd></div>
              <div><dt>Today’s email</dt><dd><b className="num">{revision.now}</b> boxes</dd></div>
            </dl>
            <p className="soft">Entered as a second order, it could send {revision.was + revision.now}.</p>
          </div>
        </div>
        <TenBoxes className="change-art" first />
      </Tile>
      <Tile tone="sun" aria-labelledby="two" className="tile-short">
        <div className="frame">
          <h2 id="two" className="h2 head-copy" data-reveal="rise">Two emails. One order.</h2>
          <div className="emails">
            <figure className="slip"><figcaption className="soft">{from}, yesterday</figcaption><blockquote>{first}</blockquote></figure>
            <figure className="slip"><figcaption className="soft">{from}, today</figcaption><blockquote>{email}</blockquote></figure>
          </div>
          <p className="lead mt-6 max-w-[42rem]">The number matches and the first order hasn’t shipped, so it could be a change. BetterDesk says so and stops. A person decides, and types the new total.</p>
          <p className="mt-2"><More href="/demo#sample-cleaning">Make the decision yourself</More></p>
        </div>
      </Tile>
      <Tile aria-labelledby="ten" className="tile-short">
        <div className="frame">
          <div className="scene scene-wide">
            <div>
              <h2 id="ten" className="h2" data-reveal="rise">Ten of what?</h2>
              <p className="lead">On our sample list, “10 of the large nitrile” could be any of these. The unit gets checked with the number.</p>
            </div>
            <Picture crop="shelf" sizes="(min-width: 60rem) 44rem, 92vw" alt="Boxes of nitrile gloves, one with a glove hanging out, and a roll of tape." />
          </div>
          <dl className="units">
            {TEN.map((t) => <div key={t.unit}><dt><b className="num">10</b> {t.unit}</dt><dd><span className="num">{t.gloves.toLocaleString("en-US")}</span> gloves<small>{t.note}</small></dd></div>)}
          </dl>
          <p className="soft small mt-3">Example with made-up pack sizes.</p>
          <dl className="mt-[clamp(2.5rem,5vw,4.5rem)] border-b border-rule">{POINTS.map((p) => <div key={p.t} className="fact"><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
        </div>
      </Tile>
      <Closing ask="Who changed their order this week?">How did you find out, and had the first one already left? We’ll go through what a check would have needed to see.</Closing>
    </>
  );
}
