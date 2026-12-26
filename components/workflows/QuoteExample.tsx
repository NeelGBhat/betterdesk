"use client";

import { useId, useReducer, useRef, useState } from "react";
import { Paper, Row, Sheet } from "./Sheet";
import { useSettled } from "./useSettled";
import { bring } from "@/lib/bring";
import { count } from "@/lib/demo/catalog";
import { usd } from "@/lib/pricing";
import { QUOTE } from "@/lib/workflows/fixtures";
import { canReview, followUp, freshQuote, needsOwner, priceLines, reduceQuote, type Thread } from "@/lib/workflows/quote";

const goods = priceLines(QUOTE.lines);
/** What the customer may have done in the two days since a person sent the quote. */
const SINCE: { answer: Thread["answer"]; label: React.ReactNode }[] = [
  { answer: "none", label: "No reply yet" },
  { answer: "reply", label: "They wrote back" },
  { answer: "order", label: <>PO&nbsp;{QUOTE.po} arrived</> },
  { answer: "declined", label: "They said no" },
];
const WHY = { "not-sent": "The quote hasn’t gone out yet.", reply: "Answer what they wrote. A standard follow-up would read as if nobody looked.", order: "They already ordered. A follow-up now would only confuse them.", declined: "They’ve decided. Asking again would only annoy them." };

export function QuoteExample({ contact }: { contact?: React.ReactNode }) {
  const [s, send] = useReducer(reduceQuote, undefined, freshQuote);
  /** The follow-up is another day and another decision, so it is not on the desk until somebody goes there. */
  const [later, setLater] = useState(false);
  const [answer, setAnswer] = useState<Thread["answer"] | null>(null);
  const [said, setSaid] = useState("");
  const uid = useId();
  const draft = useRef<HTMLDivElement | null>(null), first = useRef<HTMLInputElement | null>(null), desk = useRef<HTMLInputElement | null>(null), since = useRef<HTMLDivElement | null>(null);
  const { turn, settled } = useSettled();
  const mine = !needsOwner(s);
  const next = answer && followUp({ sent: true, answer });

  function own(owner: "me" | "desk") {
    send({ type: "owner", owner });
    if (owner !== s.owner) { setLater(false); setAnswer(null); }
    setSaid(owner === "me" ? "You have this one. A draft is ready to read." : "Left for the sales desk. It still needs a reply.");
  }
  function hear(what: Thread["answer"]) {
    setAnswer(what);
    setSaid(what === "none" ? "No reply yet. Here is a draft follow-up. Somebody still has to send it." : "No follow-up.");
  }

  return (
    <Sheet id="quotes" foot={contact} onReset={() => { send({ type: "reset" }); setLater(false); setAnswer(null); setSaid("Started this example again."); bring(first.current); }}>
      <div className="order-body">
        <div className="order-ask">
          <h4 className="cell-name">{QUOTE.from} <span className="soft font-normal">at {QUOTE.at}</span></h4>
          <p className="letter letter-large">“{QUOTE.email}”</p>
          <div className="check">
            <h4 id={`${uid}-q`} className="check-q">Who’s getting back to them?</h4>
            <p className="soft mb-4">It’s {QUOTE.now} in this example, and they’re still waiting.</p>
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
            {mine && !s.open && <><p data-testid="quote-state"><b>It’s yours.</b> The prices are from the same list as the order.</p><button type="button" className="btn btn-primary mt-4" onClick={() => { turn(); send({ type: "open" }); requestAnimationFrame(() => bring(draft.current)); }}>Review quote</button></>}
            {mine && s.open && (
              <div ref={draft} tabIndex={-1} className="outline-none">
                <p className="soft small">{later ? "Sent by a rep, in this example." : "Draft reply. Not sent."}</p>
                <p className="draft">“{QUOTE.reply}”</p>
                <button type="button" className="btn btn-primary approve mt-4" data-done={s.reviewed ? "" : undefined} aria-disabled={!canReview(s)} onClick={() => { if (!canReview(s) || !settled()) return; send({ type: "review" }); setSaid("Reviewed in this example. It has not been sent."); }}>{s.reviewed ? "Reviewed" : "Mark reviewed"}</button>
                <p className="mt-3" data-testid="quote-state">{later ? <><b>A rep read it and sent it.</b> BetterDesk doesn’t send quotes.</> : s.reviewed ? <><b>Reviewed in this example.</b> It hasn’t been sent.</> : "Someone on your team reads it before it goes out."}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {!s.reviewed ? <p className="later later-wait">Mark the quote reviewed, and you can skip two days ahead.</p> : !later ? (
        <div className="later"><button type="button" className="btn btn-quiet" onClick={() => { setLater(true); setSaid("Two days later, after a rep sent the quote."); requestAnimationFrame(() => bring(since.current)); }}>Go to two days later</button></div>
      ) : (
        <div ref={since} tabIndex={-1} className="outline-none">
          <p className="later">Two days later, after a rep sent the quote</p>
          <div className="order-body">
            <div className="order-ask">
              <h4 id={`${uid}-later`} className="check-q">What has the customer done since?</h4>
              <fieldset aria-labelledby={`${uid}-later`}>
                <div className="picks">
                  {SINCE.map((o) => <label key={o.answer} className="pick"><input type="radio" autoComplete="off" name={`${uid}-later`} checked={answer === o.answer} onChange={() => hear(o.answer)} /><span>{o.label}</span></label>)}
                </div>
              </fieldset>
            </div>
            <div className="order-ready">
              <div className="verdict verdict-first" data-testid="follow-up">
                {!next ? <><p><b>Is a follow-up still needed?</b></p><p>That depends on what they did.</p></>
                  : next.needed ? <><p><b>Yes. Here’s a draft. Somebody still has to send it.</b></p><p className="draft">“{QUOTE.followUp}”</p></>
                  : <><p><b>No follow-up.</b> {WHY[next.why]}</p>{next.why === "order" && <p className="mt-4"><a className="btn btn-primary" href="/demo#sample-packaging">Check the order</a></p>}</>}
              </div>
            </div>
          </div>
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </Sheet>
  );
}
