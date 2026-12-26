import { Picture } from "@/components/Picture";
import { ScopeBuilder } from "@/components/ScopeBuilder";
import { Faq } from "@/components/Faq";
import { Walk } from "@/components/Walk";
import { Cards, Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { QUOTE_NEEDS } from "@/lib/pricing";
import { SERVICES, SERVICE_ORDER } from "@/lib/services";

export const metadata = meta(
  "The complete package",
  "Quotes, orders, supplier bills and payment reminders, set up one at a time around one item list. See what they share, what stays separate and how we price it.",
  "/complete-package",
);

const SHARED = [
  { t: "Your item list", d: "Item codes and pack sizes are written down once, and every job uses the same ones." },
  { t: "What customers call things", d: "If someone writes “the 12 cubes,” BetterDesk looks up the same box whether it’s a quote or an order." },
  { t: "Who checks what", d: "Each job has a person who approves it, and someone who covers when they’re away." },
];
const APART = ["What customers pay you, and what you pay suppliers", "Who may see payments and open balances", "Each job’s approval. Approving a quote doesn’t enter an order"];
const ORDER = [
  { t: "Start with the job that takes the most time", d: "We agree on how accurate it has to be before we set it up." },
  { t: "Run a trial on your own past work", d: "Your team compares what BetterDesk prepared with what they did by hand." },
  { t: "Add the next one", d: "Your items and pack sizes are already written down, so we don’t have to go through them again." },
  { t: "Stop when you have what you need", d: "If two jobs are enough, stop at two. Nothing depends on having all four." },
];

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title="All four jobs, set up one at a time." action={<div className="btn-pair"><a className="btn btn-primary btn-large" href="#scope">Choose your jobs</a><More href="/workflows">Follow the four jobs, one after another</More></div>} art={
        <div className="job-art papers-art" aria-hidden="true">
          {SERVICE_ORDER.map((id) => <p key={id} className="slip"><b>{SERVICES[id].name}</b> <span>“{SERVICES[id].says}”</span></p>)}
          <span className="roll"><Picture crop="loop" sizes="15rem" alt="" first /></span>
        </div>
      }>
        <p>BetterDesk can help with quotes, orders, supplier bills and payment reminders. You start with one and add the next when you’re happy with it.</p>
      </PageIntro>

      <Tile tone="sun" aria-labelledby="share" className="tile-short">
        <div className="frame">
          <h2 id="share" className="h2 mid" data-reveal="rise">What the four jobs share.</h2>
          <Cards items={SHARED} />
        </div>
      </Tile>

      <Tile aria-labelledby="order">
        <div className="frame">
          <h2 id="order" className="h2 mid" data-reveal="rise">How we’d add them.</h2>
          <Walk>{ORDER.map((s) => <li key={s.t}><h3 className="walk-say">{s.t}</h3><p className="walk-tell">{s.d}</p></li>)}</Walk>
        </div>
      </Tile>

      <Tile tone="sun" id="scope" aria-labelledby="scope-t" className="tile-short">
        <div className="frame">
          <h2 id="scope-t" className="h2 mid">Take out any job you don’t need.</h2>
          <div className="mt-6 md:mt-8"><ScopeBuilder initial={SERVICE_ORDER} onPackage /></div>
          <div className="narrow mt-[clamp(2.5rem,5vw,4.5rem)]">
            <Faq items={[
              { q: "What stays separate?", a: <ul className="asked">{APART.map((t) => <li key={t}>{t}</li>)}</ul> },
              { q: "What will you ask before you quote it?", a: <ul className="asked">{QUOTE_NEEDS.map((n) => <li key={n}>{n}</li>)}</ul> },
            ]} />
          </div>
        </div>
      </Tile>
      <Closing full ask="Which job would you start with?" cta="Ask for a quote" about={SERVICE_ORDER}>If you can’t decide, pick the one your team complains about most. We’ll plan that first and quote the others with it.</Closing>
    </>
  );
}
