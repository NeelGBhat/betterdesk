import { Savings } from "@/components/Savings";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRICING, usd } from "@/lib/pricing";

export const metadata = meta(
  "Savings",
  "Put in your own numbers for quotes, orders, supplier bills or payment follow-up. See the time back and what it costs you now, then print it.",
  "/savings",
);

const RULES = [
  { t: "Count checking as work", d: "Someone still reads every order, bill and reminder. Count those minutes, and the corrections, as time you still spend." },
  { t: "Count each minute once", d: "If looking up a price happens while quoting, it isn’t also order entry. The same ten minutes can’t be saved twice." },
  { t: "Use what an hour really costs", d: "Add payroll taxes and benefits to the wage. The person’s hourly pay by itself is too low." },
  { t: "Leave other money out", d: "A corrected order, a held bill or a balance that finally gets paid isn’t money saved. Count only the time." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="What does the retyping cost you?">
        <p>Put in your own numbers. If Orders would cost you more than it saves, the estimate shows that too.</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short"><div className="frame"><Savings /></div></Tile>
      <Tile aria-labelledby="fair" className="tile-short">
        <div className="frame">
          <h2 id="fair" className="h2 head-copy" data-reveal="rise">How to keep it honest.</h2>
          <dl className="mt-7 border-b border-rule md:mt-10">{RULES.map((r) => <div key={r.t} className="fact"><dt>{r.t}</dt><dd>{r.d}</dd></div>)}</dl>
          <p className="mt-6 max-w-[42rem]">Orders is {usd(PRICING.monthlyCents, { whole: true })} a month after setup. The other jobs don’t have a list price, so there’s no fee to take off until we’ve quoted one. What you type here stays in your browser.</p>
          <p className="mt-2 flex flex-wrap gap-x-8"><More href="/pricing">What the fee includes</More><More href="/compare">Check the cheaper ways first</More></p>
        </div>
      </Tile>
      <Closing ask="Does the number look right to you?">Bring it to the call and we’ll go through it line by line. The minutes are usually the part people guess wrong.</Closing>
    </>
  );
}
