import Link from "next/link";
import { Faq } from "./Faq";
import { Closing, More, Tile } from "./ui";
import { BookButton } from "./BookButton";
import { PRICING, QUOTE_LINE, usd } from "@/lib/pricing";
import { PRODUCTS, WORK_LABELS, type Product } from "@/lib/products";
import { estimateFor, scopeFor } from "@/lib/selection";
import { SERVICES, type ServiceId } from "@/lib/services";

const whole = (c: number) => usd(c, { whole: true });

const LINES = Object.keys(WORK_LABELS) as (keyof typeof WORK_LABELS)[];

const Facts = ({ id, from = 0 }: { id: ServiceId; from?: number }) => (
  <dl className="facts">
    {LINES.slice(from).map((k) => <div key={k} className="fact"><dt>{WORK_LABELS[k]}</dt><dd>{PRODUCTS[id].work[k]}</dd></div>)}
  </dl>
);

/** What the job is, what we need, who shouldn't buy it, what it costs, and a way to talk about it. The opening and the example come before this, and each page has its own. */
export function ProductBody({ id, extra, steps, papers }: { id: ServiceId; /** The part only this job has. */ extra?: React.ReactNode; /** What comes in, what we prepare and what is left to decide, each as a piece of paper over its line. */ steps?: readonly [React.ReactNode, React.ReactNode, React.ReactNode]; /** The papers this job compares, beside its six lines. */ papers?: React.ReactNode }) {
  const p: Product = PRODUCTS[id], w = SERVICES[id];
  return (
    <>
      <Tile aria-labelledby="work" className="tile-short">
        <div className="frame">
          <h2 id="work" className="h2 head-copy" data-reveal="rise">{p.path}</h2>
          {steps && <dl className="job-steps">{steps.map((s, i) => <div key={LINES[i]}><div className="job-paper" aria-hidden="true">{s}</div><dt>{WORK_LABELS[LINES[i]]}</dt><dd>{p.work[LINES[i]]}</dd></div>)}</dl>}
          {papers ? <div className="job-beside">{papers}<Facts id={id} /></div> : <Facts id={id} from={steps?.length} />}
          {extra}
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="need" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="need" className="h2" data-reveal="rise">What we’d need from you.</h2>
            <ul className="grid-rows mt-6 border-y border-rule">{p.needs.map((n) => <li key={n} className="py-3.5">{n}</li>)}</ul>
            <p className="soft small mt-3">We don’t take any of these files before we have an agreement, and never through this website.</p>
          </div>
          <div>
            <h2 className="h3">When to skip it.</h2>
            <p className="mt-3">{p.skip}</p>
            <p className="mt-2"><More href="/compare">Check the tools you already have</More></p>
          </div>
        </div>
      </Tile>

      <Tile aria-labelledby="cost" className="tile-short">
        <div className="frame">
          {w.terms === "published" ? (
            <div className="fee">
              <h2 id="cost" className="fee-line"><span>Order entry is</span> <span><span className="big-num">{whole(PRICING.monthlyCents)}</span> a month.</span></h2>
              <div>
                <p className="lead">Setup is {whole(PRICING.setupCents)}, half upfront and half at go-live. The first two clients pay {whole(PRICING.introSetupCents)}.</p>
                <p className="mt-4">The monthly fee starts the month after go-live and covers up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders. It’s month to month, with 30 days’ notice. If the trial misses the accuracy target we agreed on in writing, you get back everything you paid for setup.</p>
                <p className="mt-2 flex flex-wrap gap-x-8"><More href="/pricing">See what’s included</More><More href="/savings">See if it pays at your volume</More></p>
              </div>
            </div>
          ) : (
            <div className="fee">
              <div>
                <h2 id="cost" className="h2">What it costs.</h2>
                <p className="lead mt-5 max-w-[34rem]">{QUOTE_LINE}</p>
                <div className="btn-pair mt-6"><BookButton large about={[id]}>{w.ask}</BookButton><More href={estimateFor([id])}>Estimate the time</More></div>
              </div>
              <div>
                <p>To quote it, we ask about:</p>
                <ul className="asked">{p.asks?.map((a) => <li key={a}>{a}</li>)}</ul>
                <p className="mt-2"><More href={scopeFor([id])}>Add another job</More></p>
              </div>
            </div>
          )}
          <div className="mt-[clamp(3rem,6vw,5.5rem)]">
            <h2 className="h3">Questions people ask first.</h2>
            <Faq items={p.faq} />
            <p className="mt-5">More about <Link className="link" href="/security">who checks the work and what happens to your data</Link>.</p>
          </div>
        </div>
      </Tile>

      <Closing full ask={p.close.ask} cta={w.ask} about={[id]}>{p.close.say}</Closing>
    </>
  );
}
