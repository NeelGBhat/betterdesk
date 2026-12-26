import Link from "next/link";
import { Faq } from "./Faq";
import { Closing, More, Tile } from "./ui";
import { BookButton } from "./BookButton";
import { Walk } from "./Walk";
import { PRICING, QUOTE_LINE, usd } from "@/lib/pricing";
import { PRODUCTS, WORK_LABELS, type Product } from "@/lib/products";
import { scopeFor } from "@/lib/selection";
import { SERVICES, type ServiceId } from "@/lib/services";

const whole = (c: number) => usd(c, { whole: true });
const first = (s: string) => s.slice(0, s.indexOf(".") + 1);
const list = (items: readonly string[]) => <ul className="asked">{items.map((t) => <li key={t}>{t}</li>)}</ul>;

const LINES = ["next", "handoff", "measure"] as const;

/** The job in four large lines, what it costs and who shouldn't buy it. Everything somebody may want to know after that is one press away. The opening and the example come before this, and each page has its own. */
export function ProductBody({ id, waits }: { id: ServiceId; /** The part only this job has. */ waits?: { q: string; list: readonly string[] } }) {
  const p: Product = PRODUCTS[id], w = SERVICES[id];
  return (
    <>
      <Tile aria-labelledby="work">
        <div className="frame">
          <h2 id="work" className="h2 mid" data-reveal="rise">{p.path}</h2>
          <Walk>
            {([["comes", w.comes], ["prepares", w.prepares], ["decides", w.decides], ["next", first(p.work.next)]] as const).map(([k, says]) => <li key={k}><h3 className="walk-name">{WORK_LABELS[k]}</h3><p className="walk-say">{says}</p></li>)}
          </Walk>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="cost" className="price-tile">
        <div className="frame">
          {w.terms === "published" ? (
            <div className="mid">
              <h2 id="cost" className="price-head"><span>Order entry costs</span> <b className="num">{whole(PRICING.monthlyCents)}</b> <span>a month</span></h2>
              <p className="lead">For up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month. Setup is {whole(PRICING.setupCents)}, half upfront and half at go-live. The first two clients pay {whole(PRICING.introSetupCents)}.</p>
              <div className="btn-pair"><BookButton large about={[id]}>{w.ask}</BookButton><More href="/pricing">See what’s included</More></div>
            </div>
          ) : (
            <div className="mid">
              <h2 id="cost" className="h2">What {w.plain} would cost.</h2>
              <p className="lead">{QUOTE_LINE} We’d ask you:</p>
              {p.asks && <ul className="cost-asks">{p.asks.map((t) => <li key={t}>{t}</li>)}</ul>}
              <div className="btn-pair"><BookButton large about={[id]}>{w.ask}</BookButton><More href={scopeFor([id])}>Add another job</More></div>
            </div>
          )}
          <div className="skip-it"><h3 className="h3">When you don’t need it.</h3><p>{p.skip}</p><p><More href="/compare">When other tools are enough</More></p></div>
        </div>
      </Tile>

      <Tile aria-labelledby="more" className="tile-short">
        <div className="frame narrow">
          <h2 id="more" className="h2 mid">Questions about {w.plain}.</h2>
          <Faq items={[
            { q: "What happens next, and how we’d measure it", a: <dl>{LINES.map((k) => <div key={k}><dt>{WORK_LABELS[k]}</dt><dd>{p.work[k]}</dd></div>)}</dl> },
            { q: "What we’d need from you", a: <>{list(p.needs)}<p className="mt-3">We don’t take any of this before we have an agreement, and never through this website.</p></> },
            ...(waits ? [{ q: waits.q, a: list(waits.list) }] : []),
            ...(p.asks ? []
              : [{ q: "When do we pay?", a: "Half of the setup fee upfront and half at go-live. The monthly fee starts the month after. It’s month to month, with 30 days’ notice. If the trial misses the accuracy target we agreed on in writing, you get back everything you paid for setup." }]),
            ...p.faq,
          ]} />
          <p className="mid mt-8">You can also read <Link className="link" href="/security">who checks the work and what happens to your data</Link>.</p>
        </div>
      </Tile>

      <Closing full ask={p.close.ask} cta={w.ask} about={[id]}>{p.close.say}</Closing>
    </>
  );
}
