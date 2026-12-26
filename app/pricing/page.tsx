import { EstimateLink } from "@/components/EstimateLink";
import { BookButton } from "@/components/BookButton";
import { Faq } from "@/components/Faq";
import { HoursBack } from "@/components/HoursBack";
import { ScopeBuilder } from "@/components/ScopeBuilder";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { FAQ, INCLUDED, ORDERS_TERMS, PRICE_ROWS, PRICING, QUOTE_NEEDS } from "@/lib/pricing";
import { meta } from "@/lib/meta";

const [intro, setup, monthly] = PRICE_ROWS;

export const metadata = meta(
  "Pricing",
  `Order entry is ${monthly.price} a month after a ${setup.price} setup. Quotes, supplier bills and payment reminders are quoted after we check your volume and system.`,
  "/pricing",
);

const Check = () => <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10.5 4 4 8-9" /></svg>;

export default function Page() {
  return (
    <>
      <PageIntro className="price-hero" title="What BetterDesk costs." action={<div className="btn-pair"><BookButton large about={["orders"]}>Talk about orders</BookButton><More href="#scope">Get a price for the other jobs</More></div>}>
        <p className="price-first"><span>Order entry</span> <b className="num">{monthly.price}</b> <span>a month</span></p>
        <p>For up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month. Month to month, with 30 days’ notice.</p>
      </PageIntro>

      <Tile className="!pt-0" aria-labelledby="orders">
        <div className="frame">
          <h2 id="orders" className="sr-only">Orders on its own</h2>
          <ul className="fees">
            <li>
              <h3>{setup.item}</h3>
              <p className="big-num">{setup.price}</p>
              <p>once. Half upfront, half when it goes live.</p>
            </li>
            <li data-first="">
              <h3>{intro.item}</h3>
              <p className="big-num">{intro.price}</p>
              <p>for setup, once.</p>
            </li>
          </ul>
          <div className="ticks-two">
            {([["Setup covers", INCLUDED.setup], [`${monthly.price} a month covers`, INCLUDED.monthly]] as const).map(([name, items]) => (
              <div key={name}><h3 className="h3">{name}</h3><ul className="ticks">{items.map((t) => <li key={t}><Check />{t}</li>)}</ul></div>
            ))}
          </div>
        </div>
      </Tile>

      <Tile tone="dark" aria-labelledby="back">
        <div className="frame mid">
          <h2 id="back" className="h2" data-reveal="rise">If the Orders trial misses its target, you get your setup fee back.</h2>
          <p className="lead mt-6">We agree on an accuracy target in writing, then run a trial on your own past orders. The agreement says how many orders are in the trial and what counts as a mistake.</p>
          <p className="soft small mt-4">This promise is for Orders. For the other jobs, your quote says what the trial has to show and what happens if it doesn’t.</p>
        </div>
      </Tile>

      <Tile tone="sun" id="scope" aria-labelledby="scope-t" className="tile-short">
        <div className="frame">
          <h2 id="scope-t" className="h2 mid">Get a price for the other jobs.</h2>
          <p className="lead mid mt-4">Choose what you need. We’ll quote it after we’ve looked at your volume and your system.</p>
          <div className="mt-8 md:mt-10"><ScopeBuilder /></div>
        </div>
      </Tile>

      <Tile><div className="frame"><HoursBack title="Is order entry worth it for you?" foot={<EstimateLink>Estimate the other jobs, or print this</EstimateLink>} /></div></Tile>

      <Tile tone="sun" id="faq" aria-labelledby="faq-t" className="tile-short">
        <div className="frame narrow">
          <h2 id="faq-t" className="h2 mid">Questions about pricing.</h2>
          <Faq items={[
            { q: "The terms for Orders, in full", a: <ul className="asked">{ORDERS_TERMS.map((t) => <li key={t}>{t}</li>)}</ul> },
            { q: "How do you price the other jobs?", a: <><p>Checking forty bills with tidy receiving slips takes much less work than checking forty when half the slips are missing. So before we agree on the work and the price, we ask:</p><ul className="asked">{QUOTE_NEEDS.map((n) => <li key={n}>{n}</li>)}</ul><p className="mt-2"><More href="/complete-package">How all four work together</More></p></> },
            ...FAQ,
          ]} />
        </div>
      </Tile>
      <Closing who ask="Not sure it would pay for itself?">Tell us how many orders, bills or price requests you handle in a busy week and a slow one. We’ll work out which job would save you the most time, and whether that’s worth the price.</Closing>
    </>
  );
}
