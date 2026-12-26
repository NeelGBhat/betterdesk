"use client";

import { useReducer, useRef, useState } from "react";
import { Paper, Row, Sheet, Tally } from "./Sheet";
import { useSettled } from "./useSettled";
import { bring } from "@/lib/bring";
import { count } from "@/lib/demo/catalog";
import { usd } from "@/lib/pricing";
import { billReducer, freshBill, match, type BillState } from "@/lib/workflows/bill";
import { BILL, SLIPS, SUPPLIER, SUPPLIER_PO } from "@/lib/workflows/fixtures";
import { WORKFLOWS } from "@/lib/workflows/registry";

const [first, second] = SLIPS;
const compare = (s: BillState) => match(BILL, SUPPLIER_PO, s.second ? SLIPS : [first]);
const reduce = billReducer((s) => compare(s).state === "agrees");
/** At the start of a sentence, a small count is a word. */
const WORDS = ["No", "One", "Two", "Three"];
const cost = SUPPLIER_PO.purchaseCostCents ?? 0;

export function BillExample({ contact }: { contact: React.ReactNode }) {
  const [s, send] = useReducer(reduce, undefined, freshBill);
  const [said, setSaid] = useState("");
  const m = compare(s), short = m.short ?? 0, agrees = m.state === "agrees";
  const { turn, settled } = useSettled();
  const start = useRef<HTMLButtonElement | null>(null), note = useRef<HTMLDivElement | null>(null);

  return (
    <Sheet id="bills" foot={contact} onReset={() => { send({ type: "reset" }); setSaid("Started this example again."); bring(start.current); }}>
      <div className="order-body">
        <div className="order-ask">
          <h4 className="cell-name">Your receiving desk <span className="soft font-normal">asks</span></h4>
          <p className="letter letter-large">“{WORKFLOWS.bills.says}”</p>
          <p className="soft mt-3">This time you’re the customer. {SUPPLIER} sold you these boxes.</p>
          <div className="check">
            <h4 className="check-q">{agrees ? "Does it all match now?" : "Where are the other two?"}</h4>
            <p className="mb-4">{agrees ? "A second slip was in the pile. The two slips together match the bill." : `A slip may be missing, or ${short} bundles never came. Nobody knows yet.`}</p>
            <div className="order-do !mt-0">
              <button ref={start} type="button" className="btn btn-quiet" onClick={() => { if (!settled()) return; turn(); send({ type: "second", shown: !s.second }); setSaid(s.second ? "The second slip is away again. 2 bundles to check." : `Slip ${second.no}, 2 bundles. The slips and the bill agree.`); }}>{s.second ? "Put the second slip away" : "Show the second slip"}</button>
              {!agrees && <button type="button" className="btn btn-quiet" onClick={() => { send({ type: "ask" }); requestAnimationFrame(() => bring(note.current)); }}>Ask receiving to check</button>}
            </div>
            {s.asking && (
              <div ref={note} tabIndex={-1} className="outline-none mt-5" data-testid="bill-note">
                <p className="soft small">Draft question for receiving. Not sent.</p>
                <p className="draft">“Can you check <Paper no={SUPPLIER_PO.no} />? The bill says {m.billed} bundles and slip <Paper no={first.no} /> says {first.qty}. Did {short} more come in?”</p>
              </div>
            )}
          </div>
        </div>

        <div className="order-ready">
          <h4 className="cell-name"><Paper no={SUPPLIER_PO.sku} /> <span className="font-normal">12x12x12 boxes, in bundles</span></h4>
          <dl className="paper paper-tally" data-testid="bill-papers">
            <Row label="Your order" note={<><Paper no={SUPPLIER_PO.no} />, {usd(cost)} a bundle</>} mark={<Tally have={SUPPLIER_PO.qty} of={12} />} value={<>{count(SUPPLIER_PO.qty, "bundle")}<br /><span className="soft">{usd(SUPPLIER_PO.qty * cost)}</span></>} />
            <Row label="Receiving slips" note={<><Paper no={first.no} /> has {first.qty}{s.second && <>, <Paper no={second.no} /> has {second.qty}</>}</>} mark={<Tally have={m.received ?? 0} of={12} />} value={<>{count(m.received ?? 0, "bundle")}<br /><span className="soft">{usd((m.received ?? 0) * cost)}</span></>} />
            <Row label="Their bill" note={<Paper no={BILL.no} />} mark={<Tally have={BILL.qty} of={12} />} value={<>{count(BILL.qty, "bundle")}<br /><span className="soft">{usd(BILL.qty * (BILL.unitCostCents ?? 0))}</span></>} />
            <Row total ask={!agrees} label={agrees ? "Nothing left to check" : `${count(short, "bundle")} to check`} value={usd(m.shortCents ?? 0)} />
          </dl>
          <div className="verdict" data-testid="bill-state">
            {s.checked ? <p><b>Checked in this example.</b> Nothing was posted and nothing was paid.</p>
              : agrees ? <p><b>{first.qty} + {second.qty} = {m.received}. The slips and the bill agree.</b> A person can now mark it checked.</p>
              : <p><b>The bill is on hold.</b> {WORDS[short] ?? short} {short === 1 ? "bundle isn’t" : "bundles aren’t"} on the receiving slip. That isn’t proof of a mistake.</p>}
            <button type="button" className="btn btn-primary approve mt-4" data-done={s.checked ? "" : undefined} disabled={!agrees} aria-disabled={s.checked || undefined} onClick={() => { if (s.checked) return; send({ type: "check" }); setSaid("Checked in this example. Nothing was posted and nothing was paid."); }}>{s.checked ? "Checked" : "Mark checked"}</button>
          </div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </Sheet>
  );
}
