import { OrderDemo } from "@/components/OrderDemo";
import { BillExample } from "@/components/workflows/BillExample";
import { Desk, type Side } from "@/components/workflows/Desk";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Closing, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Demo",
  "Check a price request, an emailed order, a supplier’s bill or a payment yourself. The data is made up and nothing is saved.",
  "/demo",
);

const SIDES: Side[] = [{ links: [
  { id: "quotes", name: "A price request", title: "A customer is waiting for a price" },
  { id: "orders", name: "An emailed order", title: "Three orders, each with one question" },
  { id: "bills", name: "A supplier’s bill", title: "Two bundles aren’t on the receiving slip" },
  { id: "collections", name: "A payment", title: "A customer says they’ve paid" },
] }];

export default function Page() {
  return (
    <>
      <Tile tone="sun" className="!pt-[calc(var(--bar)+clamp(2rem,4.5vw,4rem))]">
        <div className="frame">
          <h1 className="h1 mid">Try BetterDesk yourself.</h1>
          <p className="lead mid mt-4 mb-8">Choose one of the four jobs. BetterDesk has prepared the work, and you check it. The customers and prices are made up.</p>
          <Desk sides={SIDES} first="orders">
            <noscript><p className="hint mb-4">The four examples are below, one after another. Turn on JavaScript to press their buttons.</p></noscript>
            <h2 className="sr-only">Four examples</h2>
            <QuoteExample />
            <OrderDemo id="orders" initial="packaging" headingLevel={3} showLinks full />
            <BillExample />
            <PaymentExample />
          </Desk>
        </div>
      </Tile>
      <Closing ask="Next, try it on your own paperwork.">Before anyone relies on BetterDesk, we run a trial on work you’ve already done. Talk to us first, and we’ll work out whether that’s worth doing.</Closing>
    </>
  );
}
