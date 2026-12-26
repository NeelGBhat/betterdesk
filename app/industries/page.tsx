import { Trades } from "@/components/Trades";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Industries",
  "How BetterDesk handles pack sizes, changed orders, cable lengths and plant names, with examples from four kinds of wholesale distributor.",
  "/industries",
);

export default function Page() {
  return (
    <>
      <PageIntro title="How it works in your trade.">
        <p>What BetterDesk has to ask depends on what you sell. Choose the example that’s closest to yours.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="trades">
        <div className="frame">
          <h2 id="trades" className="sr-only">Four trades</h2>
          <Trades first />
        </div>
      </Tile>
      <Tile tone="sun" className="tile-short" aria-labelledby="else">
        <div className="frame mid">
          <h2 id="else" className="h2" data-reveal="rise">Sell something else?</h2>
          <p className="lead mt-5">If customers email you and somebody has to work out what they mean, BetterDesk can probably help. Tell us about one order your team had to ask about.</p>
          <p className="mt-3"><More href="/contact#call">Tell us what you sell</More></p>
        </div>
      </Tile>
      <Closing ask="Tell us what you explain to every new hire.">Maybe it’s a pack size, a nickname for an item, or a customer who always means something else. That’s where we’d start.</Closing>
    </>
  );
}
