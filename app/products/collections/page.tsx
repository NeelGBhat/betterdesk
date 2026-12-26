import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { Buttons, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { usd } from "@/lib/pricing";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { INVOICE, LEDGERS } from "@/lib/workflows/fixtures";
import { applied } from "@/lib/workflows/payment";

const p = PRODUCTS.collections, paid = applied(INVOICE, LEDGERS.part);
export const metadata = meta(p.title, p.description, "/products/collections");

const WAITS = ["The customer says they’ve paid", "Money came in and nobody knows what for", "They’ve questioned the amount", "They’ve promised a date that hasn’t passed", "Somebody wrote to them in the last week", "The books haven’t been updated today", "The invoice isn’t due", "They’ve paid too much"];

export default function Page() {
  return (
    <>
      <Tile className="page-hero job-hero">
        <div className="frame job-open">
          <div>
            <h1 className="h1">{p.h1}</h1>
            <p className="lead mt-5 max-w-[34rem]">{p.lead}</p>
            <div className="mt-7"><Buttons demoHref="#collections" demo="Check the payment" about={["collections"]} talk={SERVICES.collections.ask} /></div>
          </div>
          <div className="job-art clip-art">
            <span className="clip"><Picture crop="binder" sizes="13rem" alt="" first /></span>
            <dl className="slip invoice">
              <div><dt>Invoice <span translate="no">{INVOICE.no}</span></dt><dd className="num">{usd(INVOICE.cents)}</dd></div>
              <div><dt>Paid Tuesday</dt><dd className="num">−{usd(paid)}</dd></div>
              <div><dt>Still open</dt><dd className="num">{usd(INVOICE.cents - paid)}</dd></div>
            </dl>
          </div>
        </div>
      </Tile>
      <Tile tone="sun" className="tile-short" aria-labelledby="try">
        <div className="frame">
          <h2 id="try" className="h2 head-copy">They say they’ve paid. Have they?</h2>
          <div className="mt-6 md:mt-8"><PaymentExample /></div>
        </div>
      </Tile>
      <ProductBody id="collections" extra={
        <div className="waits">
          <h3 className="h3">When a reminder should wait.</h3>
          <ul>{WAITS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      } />
    </>
  );
}
