import Link from "next/link";
import { Picture } from "@/components/Picture";
import { BillExample } from "@/components/workflows/BillExample";
import { Desk, type Side } from "@/components/workflows/Desk";
import { OrderExample } from "@/components/workflows/OrderExample";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Paper } from "@/components/workflows/Sheet";
import { Closing, More, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { contactFor } from "@/lib/selection";
import type { ServiceId } from "@/lib/services";
import { BILL, INVOICE, QUOTE, SLIPS, SUPPLIER_PO } from "@/lib/workflows/fixtures";

export const metadata = meta(
  "Workflows",
  "One made-up order, followed from the first price to the payment, and the supplier’s bill for the same boxes. Check each one yourself.",
  "/workflows",
);

const Ask = ({ about, children }: { about: ServiceId; children: React.ReactNode }) => <Link className="link" href={contactFor([about])}>{children}</Link>;

/** Two sides that share an item and nothing else. Each paper keeps its own number. */
const SIDES: Side[] = [
  { name: "What you sell", links: [
    { id: "quotes", name: "The quote", title: <Paper no={QUOTE.no} /> },
    { id: "orders", name: "Their order", title: <>PO <Paper no={SAMPLES.packaging.po} /></> },
    { id: "collections", name: "The money", title: <>Invoice <Paper no={INVOICE.no} /></> },
  ] },
  { name: "What you buy", links: [
    { id: "bills", name: "The supplier’s bill", title: <Paper no={BILL.no} /> },
  ] },
];

export default function Page() {
  return (
    <>
      <Tile className="page-hero desk-hero">
        <div className="frame desk-open">
          <div>
            <h1 className="h1">Follow 300 boxes through the office.</h1>
            <p className="lead mt-6">A buyer asks for a price, orders, and pays part of the invoice. On the other side of the shelf, you buy more boxes and the supplier sends a bill.</p>
            <div className="btn-pair mt-7">
              <a href="#quotes" className="btn btn-primary btn-large">Start with the price</a>
              <a className="more" href="#bills"><span>Check the supplier side</span></a>
            </div>
          </div>
          <div className="desk-art"><Picture crop="stock_two" sizes="(min-width: 60rem) 38rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, seen from above." first /></div>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="examples" className="desk-tile">
        <div className="frame">
          <h2 id="examples" className="h2 desk-line">One item, two sets of papers.</h2>
          <p className="mt-3 max-w-[44rem]">An <b>invoice</b> here is what a customer owes you. A <b>bill</b> is what you owe a supplier. A customer’s order never places one with your supplier: someone on your team decides to buy.</p>
          <Desk sides={SIDES} first="quotes">
            <noscript><p className="hint mb-4">The four examples are below, one after another. Turn on JavaScript to press their buttons.</p></noscript>
            <QuoteExample contact={<>Do requests wait in your inbox? <Ask about="quotes">Tell us who answers them now</Ask>.</>} />
            <OrderExample contact={<>Still typing these in? <Ask about="orders">Talk about orders</Ask>.</>} />
            <PaymentExample contact={<>Ever chased somebody who had paid? <Ask about="collections">Tell us what went wrong</Ask>.</>} />
            <BillExample contact={<>Do bills and slips disagree where you work? <Ask about="bills">Tell us how you find out</Ask>.</>} />
          </Desk>
        </div>
      </Tile>

      <Tile aria-labelledby="papers" className="tile-short">
        <div className="frame">
          <h2 id="papers" className="h2 head-copy" data-reveal="rise">Every paper keeps its own number.</h2>
          <div className="trails">
            <div>
              <h3 className="h3">What you sell</h3>
              <ol className="trail">
                <li><b><Paper no={QUOTE.no} /></b> You offer {QUOTE.lines[0].qty} bundles and {QUOTE.lines[1].qty} cases of tape. An offer isn’t an order.</li>
                <li><b>PO <Paper no={SAMPLES.packaging.po} /></b> They order 300 boxes. A person checks the count and approves it.</li>
                <li><b><Paper no={INVOICE.no} /></b> You ship, and ask for the money.</li>
                <li><b>The payment</b> $300 arrives. $78 is still open, and that’s all a reminder should ask for.</li>
              </ol>
            </div>
            <div>
              <h3 className="h3">What you buy</h3>
              <ol className="trail">
                <li><b><Paper no={SUPPLIER_PO.no} /></b> You order {SUPPLIER_PO.qty} bundles from your supplier.</li>
                <li><b>{SLIPS.map((s, i) => <span key={s.no}>{i > 0 && " and "}<Paper no={s.no} /></span>)}</b> They arrive on two trucks, so there are two slips.</li>
                <li><b><Paper no={BILL.no} /></b> The supplier bills you for {BILL.qty}. Whether that’s right depends on which slips you’ve found.</li>
              </ol>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8"><More href="/products">Choose the jobs you want</More><More href="/complete-package">How all four are set up</More></div>
        </div>
      </Tile>
      <Closing ask="Which paper goes missing where you work?">It’s usually a reply, a receiving slip or a payment. That tells us which job to start with.</Closing>
    </>
  );
}
