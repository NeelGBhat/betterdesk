import Link from "next/link";
import { Picture } from "@/components/Picture";
import { BillExample } from "@/components/workflows/BillExample";
import { Desk, type Side } from "@/components/workflows/Desk";
import { OrderExample } from "@/components/workflows/OrderExample";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Paper } from "@/components/workflows/Sheet";
import { Faq } from "@/components/Faq";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { contactFor } from "@/lib/selection";
import type { ServiceId } from "@/lib/services";
import { BILL, INVOICE, QUOTE, SLIPS, SUPPLIER_PO } from "@/lib/workflows/fixtures";

export const metadata = meta(
  "Workflows",
  "Follow one made-up order from the first price to the payment, then check the supplier’s bill for the same boxes.",
  "/workflows",
);

const Ask = ({ about, children }: { about: ServiceId; children: React.ReactNode }) => <Link className="link" href={contactFor([about])}>{children}</Link>;

/** Two sides that share an item and nothing else. Each paper keeps its own number. */
const SIDES: Side[] = [
  { name: "What you sell", links: [
    { id: "quotes", name: "The quote", title: <Paper no={QUOTE.no} /> },
    { id: "orders", name: "Their order", title: <>PO <Paper no={SAMPLES.packaging.po} /></> },
    { id: "collections", name: "The payment", title: <Paper no={INVOICE.no} /> },
  ] },
  { name: "What you buy", links: [
    { id: "bills", name: "The supplier’s bill", title: <Paper no={BILL.no} /> },
  ] },
];

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title="Follow one order from the price to the payment." action={<div className="btn-pair"><a href="#quotes" className="btn btn-primary btn-large">Start with the quote</a><a className="more" href="#bills"><span>Go to the supplier’s bill</span></a></div>} art={<div className="grow"><Picture crop="stock_two" sizes="(min-width: 60rem) 46rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, seen from above." first /></div>}>
        <p>A customer asks for a price on 300 boxes, orders them and pays part of the invoice. Then your supplier’s bill for the same boxes arrives.</p>
      </PageIntro>

      <Tile tone="sun" aria-labelledby="examples" className="desk-tile">
        <div className="frame">
          <h2 id="examples" className="h2 mid">The four steps, one at a time.</h2>
          <p className="mid mt-4 mb-8">An <b>invoice</b> is what a customer owes you, and a <b>bill</b> is what you owe a supplier. BetterDesk never turns a customer’s order into an order with your supplier. Someone on your team decides what to buy.</p>
          <Desk sides={SIDES} first="quotes">
            <noscript><p className="hint mb-4">The four examples are below, one after another. Turn on JavaScript to press their buttons.</p></noscript>
            <QuoteExample contact={<Ask about="quotes">Talk to us about quotes</Ask>} />
            <OrderExample contact={<Ask about="orders">Talk to us about orders</Ask>} />
            <PaymentExample contact={<Ask about="collections">Talk to us about payment reminders</Ask>} />
            <BillExample contact={<Ask about="bills">Talk to us about supplier bills</Ask>} />
          </Desk>
        </div>
      </Tile>

      <Tile aria-labelledby="papers" className="tile-short">
        <div className="frame narrow">
          <h2 id="papers" className="h2 mid" data-reveal="rise">The paperwork behind this order.</h2>
          <Faq items={[{ q: "Every document, in order", a: (
          <div className="trails">
            <div>
              <h3 className="h3">What you sell</h3>
              <ol className="trail">
                <li><b><Paper no={QUOTE.no} /></b> You offer {QUOTE.lines[0].qty} bundles and {QUOTE.lines[1].qty} cases of tape. They haven’t ordered anything yet.</li>
                <li><b>PO <Paper no={SAMPLES.packaging.po} /></b> They order 300 boxes. A person checks the count and approves it.</li>
                <li><b><Paper no={INVOICE.no} /></b> You ship the order and send the invoice.</li>
                <li><b>The payment</b> They pay $300. A reminder should only ask for the $78 that’s left.</li>
              </ol>
            </div>
            <div>
              <h3 className="h3">What you buy</h3>
              <ol className="trail">
                <li><b><Paper no={SUPPLIER_PO.no} /></b> You restock. {SUPPLIER_PO.qty} bundles of these boxes are one line of the order.</li>
                <li><b>{SLIPS.map((s, i) => <span key={s.no}>{i > 0 && " and "}<Paper no={s.no} /></span>)}</b> They arrive on two trucks, so there are two slips.</li>
                <li><b><Paper no={BILL.no} /></b> The supplier bills you for {BILL.qty}. You need both slips to see that it’s right.</li>
              </ol>
            </div>
          </div>
          ) }]} />
          <p className="mid mt-6 flex flex-wrap justify-center gap-x-8"><More href="/products">Choose the jobs you want</More><More href="/complete-package">How all four are set up</More></p>
        </div>
      </Tile>
      <Closing ask="Walk us through one of your own orders.">It might be an email nobody answered, a lost receiving slip or a payment nobody matched. That’s the job to start with.</Closing>
    </>
  );
}
