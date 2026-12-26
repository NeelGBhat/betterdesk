import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { Buttons, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { usd } from "@/lib/pricing";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { INVOICE, LEDGERS } from "@/lib/workflows/fixtures";
import { applied } from "@/lib/workflows/payment";

const p = PRODUCTS.collections, paid = applied(INVOICE, LEDGERS.part);
export const metadata = meta(p.title, p.description, "/products/collections");

const WAITS = ["The customer says they’ve paid", "Money came in and nobody knows which invoice it’s for", "They’ve questioned the amount", "They’ve promised a date that hasn’t passed", "Somebody wrote to them in the last week", "The books haven’t been updated today", "The invoice isn’t due", "They’ve paid too much", "They have a credit that hasn’t been used"];

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title={p.h1} action={<Buttons demoHref="#collections" demo="Check the payment" about={["collections"]} talk={SERVICES.collections.ask} />} art={
        <div className="job-art clip-art">
          <span className="clip"><Picture crop="binder" sizes="13rem" alt="" first /></span>
          <dl className="slip invoice">
            <div><dt>Invoice <span translate="no">{INVOICE.no}</span></dt><dd className="num">{usd(INVOICE.cents)}</dd></div>
            <div><dt>Paid Tuesday</dt><dd className="num">−{usd(paid)}</dd></div>
            <div><dt>Still open</dt><dd className="num">{usd(INVOICE.cents - paid)}</dd></div>
          </dl>
        </div>
      }>
        <p>{p.lead}</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short" aria-labelledby="try">
        <div className="frame">
          <h2 id="try" className="h2 mid">A customer says they’ve already paid.</h2>
          <div className="mt-6 md:mt-8"><PaymentExample /></div>
        </div>
      </Tile>
      <ProductBody id="collections" waits={{ q: "When does a reminder wait?", list: WAITS }} />
    </>
  );
}
