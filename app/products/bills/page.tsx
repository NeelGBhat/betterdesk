import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { BillExample } from "@/components/workflows/BillExample";
import { Buttons, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";

const p = PRODUCTS.bills;
export const metadata = meta(p.title, p.description, "/products/bills");

const WAITS = ["The same bill has already come in", "The bill counts boxes and the slip counts bundles", "There’s no purchase order with that number", "The price isn’t the one you agreed on", "They billed for more than you ordered", "It’s for a different item than you ordered", "There’s freight, tax or a surcharge that wasn’t on your order"];

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title={p.h1} action={<Buttons demoHref="#bills" demo="Check the bill" about={["bills"]} talk={SERVICES.bills.ask} />} art={
        <div className="job-art">
          <div className="stock-art">
            <Picture crop="stock" sizes="(min-width: 60rem) 40rem, 92vw" alt="Ten strapped bundles of cardboard boxes in rows, with two empty places outlined at the end." first />
            <i /><i />
          </div>
          <p className="stock-says"><span><b className="num">10</b> on the receiving slip</span> <span data-ask=""><b className="num">2</b> billed but not on it</span></p>
        </div>
      }>
        <p>{p.lead}</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short" aria-labelledby="try">
        <div className="frame">
          <h2 id="try" className="h2 mid">Check a bill that doesn’t match.</h2>
          <div className="mt-6 md:mt-8"><BillExample /></div>
        </div>
      </Tile>
      <ProductBody id="bills" waits={{ q: "What else puts a bill on hold?", list: WAITS }} />
    </>
  );
}
