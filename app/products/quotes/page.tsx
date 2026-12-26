import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Buttons, More, Tile } from "@/components/ui";
import { count } from "@/lib/demo/catalog";
import { meta } from "@/lib/meta";
import { usd } from "@/lib/pricing";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { QUOTE } from "@/lib/workflows/fixtures";

const p = PRODUCTS.quotes;
export const metadata = meta(p.title, p.description, "/products/quotes");

export default function Page() {
  return (
    <>
      <Tile className="page-hero job-hero">
        <div className="frame job-open">
          <div>
            <h1 className="h1">{p.h1}</h1>
            <p className="lead mt-5 max-w-[34rem]">{p.lead}</p>
            <div className="mt-7"><Buttons demoHref="#quotes" demo="Answer the request" about={["quotes"]} talk={SERVICES.quotes.ask} /></div>
          </div>
          <div className="job-art quote-art">
            <Picture crop="desk" sizes="(min-width: 60rem) 40rem, 92vw" alt="A taped cardboard box, a roll of packing tape and a folded packing list, in low morning sun." first />
            <div className="slip clock">
              <p><b className="num">{QUOTE.at}</b> “Can you price 300 boxes for Friday?”</p>
              <p data-ask=""><b className="num">{QUOTE.now}</b> No reply yet</p>
            </div>
          </div>
        </div>
      </Tile>
      <Tile tone="sun" className="tile-short" aria-labelledby="try">
        <div className="frame">
          <h2 id="try" className="h2 head-copy">It’s been an hour.</h2>
          <div className="mt-6 md:mt-8"><QuoteExample /></div>
          <p className="mt-5"><More href="/products/orders">The next step is the order</More></p>
        </div>
      </Tile>
      <ProductBody id="quotes" steps={[
        <><p className="soft">{QUOTE.from.replace(/\.$/, "")}, {QUOTE.at}</p><p>“Can you price 300 boxes for Friday?”</p></>,
        <><p className="soft">Draft. Not sent.</p>{QUOTE.lines.map((l) => <p key={l.sku} className="job-line"><span>{count(l.qty ?? 0, l.unit)}</span> <span className="num">{usd((l.qty ?? 0) * l.sellPriceCents)}</span></p>)}</>,
        <><p className="soft">Still open</p><p data-ask="">Can we have them ready Friday?</p></>,
      ]} />
    </>
  );
}
