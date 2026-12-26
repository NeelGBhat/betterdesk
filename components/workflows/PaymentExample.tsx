"use client";

import { useId, useReducer, useRef, useState } from "react";
import { Paper, Row, Sheet } from "./Sheet";
import { useSettled } from "./useSettled";
import { bring } from "@/lib/bring";
import { moves } from "@/lib/moves";
import { usd } from "@/lib/pricing";
import { CLAIM, INVOICE, LEDGERS, type LedgerCase } from "@/lib/workflows/fixtures";
import { applied, draft, freshPayment, paymentReducer, verdict, type PaymentState, type Wait } from "@/lib/workflows/payment";

const judge = (s: PaymentState<LedgerCase>) => verdict(INVOICE, LEDGERS[s.books], s.looked);
const reduce = paymentReducer<LedgerCase>("part", (s) => judge(s).state === "remind");
const whole = (id: LedgerCase) => usd(LEDGERS[id].payments[0].cents, { whole: true });
const BOOKS: { id: LedgerCase; label: string }[] = [
  { id: "part", label: `${whole("part")} was posted to this invoice` },
  { id: "full", label: `The full ${whole("full")} was posted` },
  { id: "loose", label: `${whole("loose")} came in without an invoice number` },
  { id: "disputed", label: "They say two bundles arrived crushed" },
  { id: "promised", label: "They promised the rest by Friday" },
];
/** Why a reminder waits. Said to the person who would have sent it. */
const WAIT: Record<Wait, string> = {
  claim: "There’s a payment to check first.",
  "loose-payment": `Somebody has to say which invoice the ${whole("loose")} is for.`,
  disputed: "Sort out the crushed bundles before you ask for the rest.",
  promised: "They promised it by Friday, and it isn’t Friday yet.",
  stale: "The books haven’t been updated today.",
  "not-due": "The invoice isn’t due yet.",
  contacted: "Somebody already wrote to them this week.",
  overpaid: "They’ve paid more than the invoice.",
};

export function PaymentExample({ contact }: { contact?: React.ReactNode }) {
  const [s, send] = useReducer(reduce, undefined, () => freshPayment<LedgerCase>("part"));
  const [said, setSaid] = useState("");
  const uid = useId();
  const v = judge(s), books = LEDGERS[s.books], [payment] = books.payments, words = draft(INVOICE, books, v);
  const look = useRef<HTMLButtonElement | null>(null), found = useRef<HTMLDivElement | null>(null), note = useRef<HTMLDivElement | null>(null), tells = useRef<HTMLDivElement | null>(null);

  const { turn, settled } = useSettled();

  function open(id: LedgerCase) {
    if (!settled()) return;
    const n = verdict(INVOICE, LEDGERS[id], true);
    send({ type: "books", books: id });
    setSaid(n.state === "remind" ? `${usd(n.openCents)} still open.` : n.state === "none" ? "Paid in full. No reminder." : `On hold. ${n.state === "hold" ? WAIT[n.why] : ""}`);
    // On a phone the invoice stands under the choices. The part that changed comes onto the screen, and where it already is nothing moves.
    requestAnimationFrame(() => tells.current?.scrollIntoView({ block: "nearest", behavior: moves() ? "smooth" : "instant" }));
  }

  const guide = !s.looked ? "This invoice is overdue, but the customer says they’ve paid. Check your books before anyone sends a reminder."
    : v.state === "none" ? "The books show the invoice is paid, so there’s nothing to send."
    : v.state === "hold" ? "Somebody has to sort this out before a reminder goes out."
    : s.left ? "You’ve read the reminder. In real life, you’d send it now."
    : s.open ? `This reminder asks only for the ${usd(v.openCents)} that’s left. Read it, then mark it reviewed.`
    : `The payment is in your books and covers part of the invoice. ${usd(v.openCents)} is still open.`;

  return (
    <Sheet id="collections" guide={guide} foot={contact} onReset={() => { send({ type: "reset" }); setSaid("Started this example again."); requestAnimationFrame(() => bring(look.current)); }}>
      <div className="order-body">
        <div className="order-ask">
          <h4 className="cell-name">{CLAIM.from}</h4>
          <p className="letter letter-large">“{CLAIM.email}”</p>
          <div className="check">
            {!s.looked ? (
              <>
                <h4 className="check-q">Is the payment in your books?</h4>
                <p className="mb-4">If you ask for the full {usd(INVOICE.cents, { whole: true })} and they’ve paid {whole("part")}, you could annoy a good customer.</p>
                <button ref={look} type="button" className="btn btn-primary" onClick={() => { const n = verdict(INVOICE, books, true); turn(); send({ type: "look" }); setSaid(`A ${usd(payment.cents)} payment is on ${INVOICE.no}. ${usd(n.openCents ?? 0)} still open.`); // On a phone the answer stands under the question, so it is brought into view. Where it is already there, nothing moves.
                  requestAnimationFrame(() => bring(found.current, found.current?.parentElement)); }}>Check the payment</button>
              </>
            ) : (
              <>
                <h4 id={`${uid}-if`} className="check-q">What if the books said something else?</h4>
                <fieldset>
                  <legend className="sr-only">What the books say</legend>
                  <div className="picks picks-lead">
                    {BOOKS.map((b) => <label key={b.id} className="pick"><input type="radio" autoComplete="off" name={`${uid}-books`} checked={s.books === b.id} onChange={() => open(b.id)} /><span>{b.label}</span></label>)}
                  </div>
                </fieldset>
              </>
            )}
          </div>
        </div>

        <div className="order-ready">
          <h4 className="cell-name">Invoice <Paper no={INVOICE.no} /></h4>
          <div ref={found} tabIndex={-1} className="outline-none">
            <dl className="paper" data-testid="ledger">
              <Row label="Invoiced" note="Past due in this example" value={usd(INVOICE.cents)} />
              {!s.looked ? <Row label="Payment" note="They say Tuesday" value="Not checked" ask />
                : payment.invoice ? <Row label="Payment" note={<><Paper no={payment.no} />, posted Tuesday to <Paper no={payment.invoice} /></>} value={`−${usd(applied(INVOICE, books))}`} />
                : <Row label="Payment" note={<><Paper no={payment.no} />, posted Tuesday with no invoice on it</>} value={usd(payment.cents)} ask />}
              <Row total label="Still open" value={v.openCents === null ? <span className="soft">{s.looked ? "Can’t say yet" : "Check first"}</span> : usd(v.openCents)} />
            </dl>
          </div>
          <div ref={tells} className="verdict" data-testid="payment-state">
            {v.state === "hold" && <p><b>The reminder is on hold.</b> {WAIT[v.why]}</p>}
            {v.state === "none" && <p><b>Paid in full. No reminder.</b> There’s nothing to ask them for.</p>}
            {v.state === "remind" && !s.open && <><p><b>{usd(v.openCents)} is still open.</b> The reminder can ask for that, and thank them for what they’ve paid.</p><button type="button" className="btn btn-primary mt-4" onClick={() => { if (!settled()) return; turn(); send({ type: "open" }); requestAnimationFrame(() => bring(note.current)); }}>Read the draft reminder</button></>}
            {v.state === "remind" && s.open && (
              <div ref={note} tabIndex={-1} className="outline-none">
                <p className="soft small">Draft reminder. Not sent.</p>
                <p className="draft" data-testid="reminder">“{words}”</p>
                <button type="button" className="btn btn-primary approve mt-4" data-done={s.left ? "" : undefined} aria-disabled={s.left} onClick={() => { if (s.left || !settled()) return; send({ type: "leave" }); setSaid("Reviewed in this example. It hasn’t been sent."); }}>{s.left ? "Reviewed" : "Mark reviewed"}</button>
                <p className="mt-3">{s.left ? <><b>Reviewed in this example.</b> It hasn’t been sent.</> : "Your team reads it before it goes out."}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </Sheet>
  );
}
