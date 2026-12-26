import { Savings } from "@/components/Savings";
import { Cards, Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRICING, usd } from "@/lib/pricing";

export const metadata = meta(
  "Savings",
  "Estimate the time BetterDesk could save on quotes, orders, supplier bills or payment reminders, using your own numbers. You can print the result.",
  "/savings",
);

const RULES = [
  { t: "Count the checking", d: "Someone still reads every order, bill and reminder. Count those minutes, and any corrections, as time you’ll still spend." },
  { t: "Count each minute once", d: "If you look up a price while quoting, don’t count it again under orders." },
  { t: "Use what an hour really costs", d: "Add payroll taxes and benefits to the wage. Hourly pay by itself is too low." },
  { t: "Only count time", d: "A bill on hold or a customer who finally pays isn’t money you saved. Leave both out." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="Estimate the time you’d save.">
        <p>Enter your own numbers. If the monthly fee would cost more than you’d save, the estimate says so.</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short"><div className="frame"><Savings /></div></Tile>
      <Tile aria-labelledby="fair" className="tile-short">
        <div className="frame">
          <h2 id="fair" className="h2 mid" data-reveal="rise">What to count, and what to leave out.</h2>
          <Cards items={RULES} />
          <p className="mid mt-8">Orders is {usd(PRICING.monthlyCents, { whole: true })} a month after setup. We haven’t published a price for the other jobs, so their estimates don’t take off a fee. What you type here stays in your browser.</p>
          <p className="mt-2 flex flex-wrap justify-center gap-x-8"><More href="/pricing">What the fee includes</More><More href="/compare">When you don’t need it</More></p>
        </div>
      </Tile>
      <Closing ask="Go through your numbers with us.">We’ll check them line by line and tell you if anything looks too optimistic.</Closing>
    </>
  );
}
