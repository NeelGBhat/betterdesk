import { OrderDemo } from "@/components/OrderDemo";
import { BillExample } from "@/components/workflows/BillExample";
import { Desk, type Side } from "@/components/workflows/Desk";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Closing, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Demo",
  "Pick a price request, an order, a supplier’s bill or a payment. Check it and decide yourself. The data is made up and nothing is saved.",
  "/demo",
);

const SIDES: Side[] = [{ links: [
  { id: "quotes", name: "A price request", title: "It’s been waiting an hour" },
  { id: "orders", name: "An emailed order", title: "Three, with one question each" },
  { id: "bills", name: "A supplier’s bill", title: "Two bundles aren’t on the slip" },
  { id: "collections", name: "A payment", title: "They say they’ve paid" },
] }];

export default function Page() {
  return (
    <>
      <Tile tone="sun" className="!pt-[calc(var(--bar)+clamp(2rem,4.5vw,4rem))]">
        <div className="frame">
          <h1 className="h2">What would you like to check?</h1>
          <p className="lead mt-3">You make the decision. The customers and prices are made up.</p>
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
      <Closing ask="Which of these happened this week?">How was it sorted out, and how long did that take? If it was quick and rare, you don’t need us for it.</Closing>
    </>
  );
}
