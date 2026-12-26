import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Buttons, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { QUOTE } from "@/lib/workflows/fixtures";

const p = PRODUCTS.quotes;
export const metadata = meta(p.title, p.description, "/products/quotes");

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title={p.h1} action={<Buttons demoHref="#quotes" demo="Answer the request" about={["quotes"]} talk={SERVICES.quotes.ask} />} art={
        <div className="job-art quote-art">
          <Picture crop="desk" sizes="(min-width: 60rem) 40rem, 92vw" alt="A taped cardboard box, a roll of packing tape and a folded packing list, in low morning sun." first />
          <div className="slip clock">
            <p><b className="num">{QUOTE.at}</b> “Can you price 300 boxes for Friday?”</p>
            <p data-ask=""><b className="num">{QUOTE.now}</b> No reply yet</p>
          </div>
        </div>
      }>
        <p>{p.lead}</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short" aria-labelledby="try">
        <div className="frame">
          <h2 id="try" className="h2 mid">Answer a price request.</h2>
          <div className="mt-6 md:mt-8"><QuoteExample /></div>
          <p className="mid mt-6"><More href="/products/orders">See what happens when they order</More></p>
        </div>
      </Tile>
      <ProductBody id="quotes" />
    </>
  );
}
