import Link from "next/link";
import { Picture } from "@/components/Picture";
import { ScopeBuilder } from "@/components/ScopeBuilder";
import { Closing, More, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { QUOTE_NEEDS } from "@/lib/pricing";
import { SERVICES, SERVICE_ORDER } from "@/lib/services";

export const metadata = meta(
  "The complete package",
  "Quotes, orders, supplier bills and payment follow-up, set up one at a time around one item list. See what is shared, what stays separate and how it is quoted.",
  "/complete-package",
);

const SHARED = ["Your item list, with codes and pack sizes", "The words your customers use for each item", "Who checks what, and who covers for them"];
const APART = ["What customers pay you, and what you pay suppliers", "Who may see payments and open balances", "The approval for each job. Saying yes to a quote never enters an order"];
const ORDER = [
  { t: "Start with one", d: "We pick the job that costs you the most time and agree on what it has to get right." },
  { t: "Prove it", d: "We test it on your own past work. Your team compares it with what they did by hand." },
  { t: "Add the next", d: "The item list and pack sizes are already agreed, so the second job starts from there." },
  { t: "Stop when it’s enough", d: "If two jobs do what you need, stop at two. Nothing depends on having all four." },
];

export default function Page() {
  return (
    <>
      <Tile className="page-hero job-hero">
        <div className="frame job-open">
          <div>
            <h1 className="h1">One setup conversation for the whole desk.</h1>
            <p className="lead mt-5 max-w-[34rem]">BetterDesk can set up quotes, orders, supplier bills and payment follow-up. You can start with one job. You don’t have to switch on everything at once.</p>
            <div className="btn-pair mt-7"><a className="btn btn-primary btn-large" href="#scope">Choose your jobs</a><More href="/workflows">See how they fit</More></div>
          </div>
          <div className="job-art papers-art" aria-hidden="true">
            {SERVICE_ORDER.map((id) => <p key={id} className="slip"><b>{SERVICES[id].name}</b> <span>“{SERVICES[id].says}”</span></p>)}
            <span className="roll"><Picture crop="loop" sizes="15rem" alt="" first /></span>
          </div>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="story" className="tile-short">
        <div className="frame">
          <h2 id="story" className="h2 head-copy" data-reveal="rise">Two sides of the same shelf.</h2>
          <div className="sides">
            <div>
              <h3 className="h3">What you sell</h3>
              <p className="mt-3">A customer asks for a price on 300 boxes. You send a <Link className="link" href="/products/quotes">quote</Link>. They <Link className="link" href="/products/orders">order</Link>, you ship and invoice them, and part of the money arrives. Before anyone asks for the rest, somebody checks <Link className="link" href="/products/collections">what’s been paid</Link>.</p>
            </div>
            <div>
              <h3 className="h3">What you buy</h3>
              <p className="mt-3">The shelf runs low, so you order more boxes from your supplier. Their <Link className="link" href="/products/bills">bill</Link> has to match what your warehouse received. It’s the same box on a different set of papers, and your customer’s order doesn’t set it off.</p>
            </div>
          </div>
          <p className="mt-6"><More href="/workflows">Follow the 300 boxes, paper by paper</More></p>
        </div>
      </Tile>

      <Tile aria-labelledby="share" className="tile-short">
        <div className="frame">
          <div className="halves">
            <div>
              <h2 id="share" className="h2" data-reveal="rise">Agreed once, used by every job.</h2>
              <ul className="grid-rows mt-6 border-y border-rule">{SHARED.map((t) => <li key={t} className="py-3.5">{t}</li>)}</ul>
            </div>
            <div>
              <h2 className="h2" data-reveal="rise">Kept apart on purpose.</h2>
              <ul className="grid-rows mt-6 border-y border-rule">{APART.map((t) => <li key={t} className="py-3.5">{t}</li>)}</ul>
            </div>
          </div>
          <h2 className="h2 mt-[clamp(3rem,6vw,5.5rem)]">One job at a time.</h2>
          <ol className="steps steps-four mt-7">{ORDER.map((s) => <li key={s.t}><h3 className="h3">{s.t}</h3><p className="soft mt-2">{s.d}</p></li>)}</ol>
        </div>
      </Tile>

      <Tile tone="sun" id="scope" aria-labelledby="scope-t" className="tile-short">
        <div className="frame">
          <h2 id="scope-t" className="h2 head-copy">Start with all four. Take out what you don’t need.</h2>
          <div className="mt-6 md:mt-8"><ScopeBuilder initial={SERVICE_ORDER} onPackage /></div>
          <div className="halves mt-[clamp(2.5rem,5vw,4.5rem)]">
            <h3 className="h3">What we’ll ask before we quote it.</h3>
            <dl className="border-b border-rule">{QUOTE_NEEDS.map((n) => <div key={n.t} className="border-t border-rule py-3.5"><dt className="font-semibold">{n.t}</dt><dd className="soft">{n.d}</dd></div>)}</dl>
          </div>
        </div>
      </Tile>
      <Closing full ask="Which job would you start with?" cta="Ask for a quote" about={SERVICE_ORDER}>Tell us which one your team complains about. We’ll plan that first and quote the rest around it.</Closing>
    </>
  );
}
