"use client";

import { useEffect, useEffectEvent, useId, useReducer, useRef, useState } from "react";
import { Paper, Row, Sheet } from "./Sheet";
import { useSettled } from "./useSettled";
import { bring } from "@/lib/bring";
import { count } from "@/lib/demo/catalog";
import { usd } from "@/lib/pricing";
import { QUOTE } from "@/lib/workflows/fixtures";
import { canReview, followUp, freshQuote, needsOwner, priceLines, reduceQuote, type Thread } from "@/lib/workflows/quote";

const goods = priceLines(QUOTE.lines);
/** Two days later, in the same made-up thread. A person sent the quote. Did the customer answer? */
const LATER: Record<"none" | "order", Thread> = { none: { sent: true, answer: "none" }, order: { sent: true, answer: "order" } };

export function QuoteExample({ contact }: { contact: React.ReactNode }) {
  const [s, send] = useReducer(reduceQuote, undefined, freshQuote);
  const [answer, setAnswer] = useState<"none" | "order">("none");
  const [said, setSaid] = useState("");
  const uid = useId();
  const draft = useRef<HTMLDivElement | null>(null), first = useRef<HTMLInputElement | null>(null), desk = useRef<HTMLInputElement | null>(null), order = useRef<HTMLInputElement | null>(null);
  const { turn, settled } = useSettled();
  const mine = !needsOwner(s);
  const next = followUp(LATER[answer]);

  function own(owner: "me" | "desk") {
    send({ type: "owner", owner });
    setSaid(owner === "me" ? "You have this one. A draft is ready to read." : "Left for the sales desk. It still needs a reply.");
  }
  function hear(what: "none" | "order") {
    setAnswer(what);
    setSaid(what === "none" ? "No reply yet. A follow-up is still needed." : `PO ${QUOTE.po} arrived. No follow-up needed.`);
  }
  // Something chosen in the moment before the scripts were ready is already marked on the page. Take it as the choice it is.
  const early = useEffectEvent(() => {
    if (first.current?.checked) own("me");
    else if (desk.current?.checked) own("desk");
    if (order.current?.checked) hear("order");
  });
  useEffect(() => early(), []);

  return (
    <Sheet id="quotes" foot={contact} onReset={() => { send({ type: "reset" }); setAnswer("none"); setSaid("Started this example again."); bring(first.current); }}>
      <div className="order-body">
        <div className="order-ask">
          <h4 className="cell-name">{QUOTE.from} <span className="soft font-normal">at {QUOTE.at}</span></h4>
          <p className="letter letter-large">“{QUOTE.email}”</p>
          <div className="check">
            <h4 id={`${uid}-q`} className="check-q">Who’s getting back to them?</h4>
            <p className="soft mb-4">It’s {QUOTE.now} in this example. Nobody has replied, and nobody has said they will.</p>
            <fieldset>
              <legend className="sr-only">Who’s getting back to them?</legend>
              <div className="picks">
                <label className="pick"><input ref={first} type="radio" autoComplete="off" name={`${uid}-who`} checked={s.owner === "me"} onChange={() => own("me")} /><span>I’ll take this</span></label>
                <label className="pick"><input ref={desk} type="radio" autoComplete="off" name={`${uid}-who`} checked={s.owner === "desk"} onChange={() => own("desk")} /><span>Leave for the sales desk</span></label>
              </div>
            </fieldset>
          </div>
        </div>

        <div className="order-ready">
          <h4 className="cell-name">Quote <Paper no={QUOTE.no} /></h4>
          <dl className="paper">
            {mine ? (
              <>
                {QUOTE.lines.map((l) => <Row key={l.sku} label={<><Paper no={l.sku} /> {l.name}</>} note={`${count(l.qty ?? 0, l.unit)} × ${usd(l.sellPriceCents)}`} value={usd((l.qty ?? 0) * l.sellPriceCents)} />)}
                <Row total label="Total" note="Before any shipping and tax" value={goods.cents === null ? "–" : usd(goods.cents)} />
              </>
            ) : (
              <>
                <Row label="Asked" value={QUOTE.at} />
                <Row label="Reply" value="None yet" ask />
                <Row label="Who has it" value={s.owner === "desk" ? "The sales desk" : "Nobody"} ask />
              </>
            )}
          </dl>
          <div className="verdict">
            {!mine && <p data-testid="quote-state"><b>This quote still needs a reply.</b> {s.owner === "desk" ? "Nobody at the desk has picked it up, so it could sit." : "Say who answers, and you’ll see the prices to check."}</p>}
            {mine && !s.open && <><p data-testid="quote-state"><b>It’s yours.</b> The prices are from the same list as the order.</p><button type="button" className="btn btn-primary mt-4" onClick={() => { turn(); send({ type: "open" }); requestAnimationFrame(() => bring(draft.current)); }}>Review draft</button></>}
            {mine && s.open && (
              <div ref={draft} tabIndex={-1} className="outline-none">
                <p className="soft small">Draft reply</p>
                <p className="draft">“{QUOTE.reply}”</p>
                <button type="button" className="btn btn-primary approve mt-4" data-done={s.reviewed ? "" : undefined} aria-disabled={!canReview(s)} onClick={() => { if (!canReview(s) || !settled()) return; send({ type: "review" }); setSaid("Reviewed in this example. It has not been sent."); }}>{s.reviewed ? "Reviewed" : "Mark reviewed"}</button>
                <p className="mt-3" data-testid="quote-state">{s.reviewed ? <><b>Reviewed in this example.</b> It hasn’t been sent.</> : "Someone on your team reads it before it goes out."}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="order-body order-later">
        <div className="order-ask">
          <p className="soft">Now say it’s two days later, and somebody has sent the quote.</p>
          <h4 id={`${uid}-later`} className="check-q mt-1">Is a follow-up still needed?</h4>
          <fieldset>
            <legend className="sr-only">What has the customer done since?</legend>
            <div className="picks">
              <label className="pick"><input type="radio" autoComplete="off" name={`${uid}-later`} checked={answer === "none"} onChange={() => hear("none")} /><span>No reply yet</span></label>
              <label className="pick"><input ref={order} type="radio" autoComplete="off" name={`${uid}-later`} checked={answer === "order"} onChange={() => hear("order")} /><span>PO&nbsp;{QUOTE.po} arrived</span></label>
            </div>
          </fieldset>
        </div>
        <div className="order-ready">
          <div className="verdict verdict-first" data-testid="follow-up">
            {next.needed
              ? <><p><b>Yes. Here’s a draft. Somebody still has to send it.</b></p><p className="draft">“{QUOTE.followUp}”</p></>
              : <><p><b>No. They already ordered.</b> A follow-up now would only confuse them.</p><p className="mt-4"><a className="btn btn-primary" href="/demo#sample-packaging">Check PO {QUOTE.po}</a></p></>}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </Sheet>
  );
}
