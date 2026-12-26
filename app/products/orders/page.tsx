import { OrderDemo } from "@/components/OrderDemo";
import { Picture } from "@/components/Picture";
import { ProductBody } from "@/components/ProductBody";
import { Buttons, PageIntro, Tile } from "@/components/ui";
import { SAMPLES } from "@/lib/demo/fixtures";
import { meta } from "@/lib/meta";
import { PRODUCTS } from "@/lib/products";
import { SERVICES } from "@/lib/services";

const p = PRODUCTS.orders, { revision, po } = SAMPLES.cleaning;
export const metadata = meta(p.title, p.description, "/products/orders");

export default function Page() {
  return (
    <>
      <PageIntro className="job-hero" title={p.h1} action={<Buttons demoHref="#try" demo="Check an order" about={["orders"]} talk={SERVICES.orders.ask} />} art={
        <div className="job-art pair-art">
          <Picture crop="pair" sizes="(min-width: 60rem) 40rem, 92vw" alt="Two taped cartons side by side, seen from above." first />
          <div className="slip slip-was"><p className="soft">Yesterday, PO {po}</p><p><s>{revision.was} boxes</s></p></div>
          <div className="slip slip-now"><p className="soft">Today, PO {po}</p><p>{revision.now} boxes</p></div>
        </div>
      }>
        <p>{p.lead}</p>
      </PageIntro>
      <Tile tone="sun" id="try" className="tile-short" aria-labelledby="try-t">
        <div className="frame">
          <h2 id="try-t" className="h2 mid">Three orders with something to check.</h2>
          <p className="lead mid mt-4">One is a changed quantity, one is a pack size, and one is a plant that comes in two sizes.</p>
          <div className="mt-6 md:mt-8"><OrderDemo headingLevel={3} initial="cleaning" /></div>
        </div>
      </Tile>
      <ProductBody id="orders" />
    </>
  );
}
