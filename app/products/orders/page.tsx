import { OrderDemo } from "@/components/OrderDemo";
import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { Buttons, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";

const p = PRODUCTS.orders, { revision, po } = SAMPLES.cleaning;
export const metadata = meta(p.title, p.description, "/products/orders");

export default function Page() {
  return (
    <>
      <Tile className="page-hero job-hero">
        <div className="frame job-open">
          <div>
            <h1 className="h1">{p.h1}</h1>
            <p className="lead mt-5 max-w-[34rem]">{p.lead}</p>
            <div className="mt-7"><Buttons demoHref="#try" demo="Check an order" about={["orders"]} talk={SERVICES.orders.ask} /></div>
          </div>
          <div className="job-art pair-art">
            <Picture crop="pair" sizes="(min-width: 60rem) 40rem, 92vw" alt="Two taped cartons side by side, seen from above." first />
            <div className="slip slip-was"><p className="soft">Yesterday, PO {po}</p><p><s>{revision.was} boxes</s></p></div>
            <div className="slip slip-now"><p className="soft">Today, PO {po}</p><p>{revision.now} boxes</p></div>
          </div>
        </div>
      </Tile>
      <Tile tone="sun" id="try" className="tile-short" aria-labelledby="try-t">
        <div className="frame">
          <h2 id="try-t" className="h2 head-copy">Three orders, each with one thing to check.</h2>
          <p className="lead mt-4 max-w-[40rem]">A changed quantity, a pack size and a plant with two sizes. Approving one never approves another.</p>
          <div className="mt-6 md:mt-8"><OrderDemo headingLevel={3} initial="cleaning" /></div>
        </div>
      </Tile>
      <ProductBody id="orders" />
    </>
  );
}
