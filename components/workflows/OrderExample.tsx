import { Paper, Row, Sheet, Tally } from "./Sheet";
import { bundlesFor, count } from "@/lib/demo/catalog";
import { SAMPLES } from "@/lib/demo/fixtures";
import { QUOTE } from "@/lib/workflows/fixtures";

const { bundle, email, from, po } = SAMPLES.packaging;
const quoted = QUOTE.lines[0].qty ?? 0;

/** The order itself is in the demo, with its approval. Here is only the question it turns on, from the same numbers. */
export function OrderExample({ contact }: { contact?: React.ReactNode }) {
  const whole = bundlesFor(bundle.requested, bundle.perBundle);
  return (
    <Sheet id="orders" foot={contact} guide="The customer accepted your quote and emailed an order. Check that the quantity still matches before anyone approves it.">
      <div className="order-body">
        <div className="order-ask">
          <h4 className="cell-name">{from}</h4>
          <p className="letter letter-large">“{email.replace(` ${from}`, "")}”</p>
          <div className="check">
            <h4 className="check-q">Does {quoted} bundles give them the {bundle.requested} they ordered?</h4>
            <p className="mb-4">You quoted bundles and they ordered boxes, so somebody has to compare the two.</p>
            <a className="btn btn-primary" href="/demo#sample-packaging">Check PO {po}</a>
          </div>
        </div>
        <div className="order-ready">
          <h4 className="cell-name"><Paper no={bundle.code} /> <span className="font-normal">12x12x12 boxes</span></h4>
          <dl className="paper paper-tally">
            <Row label="They asked for" note={<>Quote <Paper no={QUOTE.no} /></>} value={`${bundle.requested} boxes`} />
            <Row label="You quoted" note={`${bundle.perBundle} boxes in each`} mark={<Tally have={quoted} of={quoted} />} value={count(quoted, "bundle")} />
            <Row label="They ordered" note={<>PO <Paper no={po} /></>} value={`${bundle.requested} boxes`} />
            <Row total label={<span className="num">{quoted} × {bundle.perBundle}</span>} value={`${quoted * bundle.perBundle} boxes`} />
          </dl>
          <div className="verdict">
            <p><b>{whole === quoted ? "Yes, the PO matches your quote." : "The PO doesn’t match your quote."}</b> If the warehouse read {bundle.requested} as bundles, it would pull {(bundle.requested * bundle.perBundle).toLocaleString("en-US")} boxes.</p>
            <p className="mt-4"><a className="link" href="/demo#sample-cleaning">Or check an order that changed overnight</a></p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
