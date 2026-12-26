import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { BillExample } from "@/components/workflows/BillExample";
import { Buttons, Tile } from "@/components/ui";
import { count } from "@/lib/demo/catalog";
import { meta } from "@/lib/meta";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";
import { BILL, SLIPS, SUPPLIER_PO } from "@/lib/workflows/fixtures";

const p = PRODUCTS.bills;
export const metadata = meta(p.title, p.description, "/products/bills");

const WAITS = ["The same bill has already come in", "The bill counts boxes and the slip counts bundles", "There’s no purchase order with that number", "The price isn’t the one you agreed on", "They billed for more than you ordered", "The item isn’t the one you ordered"];

export default function Page() {
  return (
    <>
      <Tile className="page-hero job-hero">
        <div className="frame job-open">
          <div>
            <h1 className="h1">The bill says twelve. <br />The receiving slip says ten.</h1>
            <p className="lead mt-5 max-w-[34rem]">{p.lead}</p>
            <div className="mt-7"><Buttons demoHref="#bills" demo="Check the bill" about={["bills"]} talk={SERVICES.bills.ask} /></div>
          </div>
          <div className="job-art">
            <div className="stock-art">
              <Picture crop="stock" sizes="(min-width: 60rem) 40rem, 92vw" alt="Ten strapped bundles of cardboard boxes in rows, with two empty places outlined at the end." first />
              <i /><i />
            </div>
            <p className="stock-says"><span><b className="num">10</b> on the slip</span> <span data-ask=""><b className="num">2</b> to check</span></p>
          </div>
        </div>
      </Tile>
      <Tile tone="sun" className="tile-short" aria-labelledby="try">
        <div className="frame">
          <h2 id="try" className="h2 head-copy">Would you post this bill?</h2>
          <div className="mt-6 md:mt-8"><BillExample /></div>
        </div>
      </Tile>
      <ProductBody id="bills" papers={
        <div className="bill-papers" aria-hidden="true">
          <p className="slip"><b>Your purchase order</b> <span>{count(SUPPLIER_PO.qty, "bundle")}</span></p>
          <p className="slip" data-ask=""><b>The slip your warehouse signed</b> <span>{count(SLIPS[0].qty, "bundle")}</span></p>
          <p className="slip"><b>The supplier’s bill</b> <span>{count(BILL.qty, "bundle")}</span></p>
        </div>
      } extra={
        <div className="waits">
          <h3 className="h3">What else makes a bill wait.</h3>
          <ul>{WAITS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      } />
    </>
  );
}
