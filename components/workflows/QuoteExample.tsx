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
const WHY = { "not-sent": "The quote hasn’t gone out yet.", reply: "Answer what they wrote. A standard follow-up would look as if nobody read it.", order: "They’ve already ordered, so a follow-up would only confuse them.", declined: "They’ve already said no, and asking again would annoy them." };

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
    setSaid(owner === "me" ? "You’re answering this one. The prices are ready to check." : "Left for the sales desk. It still needs a reply.");
  }
  function hear(what: Thread["answer"]) {
    setAnswer(what);
    setSaid(what === "none" ? "No reply yet. Here is a draft follow-up. Somebody still has to send it." : "No follow-up.");
  }

  const guide = !mine ? (s.owner === "desk" ? "You left this for the sales desk. The customer is still waiting for an answer." : "A customer asked for a price an hour ago and nobody has answered yet. Decide who will.")
    : later ? "Two days have passed. What the customer has done since then decides whether you should follow up."
    : s.reviewed ? "The draft is ready. In real life, you’d send it now."
    : s.open ? "This is the reply BetterDesk drafted. Read it, then mark it reviewed."
    : "BetterDesk filled in the pack sizes and this customer’s prices. Look them over, then open the draft reply.";

  return (
    <Sheet id="quotes" guide={guide} foot={contact} onReset={() => { send({ type: "reset" }); setLater(false); setAnswer(null); setSaid("Started this example again."); bring(first.current); }}>
      <div className="order-body">
        <div className="order-ask">
          <h4 className="cell-name">{QUOTE.from} <span className="soft font-normal">at {QUOTE.at}</span></h4>
          <p className="letter letter-large">“{QUOTE.email}”</p>
          <div className="check">
            <h4 id={`${uid}-q`} className="check-q">Who will answer this customer?</h4>
            <p className="soft mb-4">They wrote at {QUOTE.at} In this example, it’s {QUOTE.now} now.</p>
            <fieldset>
              <legend className="sr-only">Who will answer this customer?</legend>
              <div className="picks">
                <label className="pick"><input ref={first} type="radio" autoComplete="off" name={`${uid}-who`} checked={s.owner === "me"} onChange={() => own("me")} /><span>I’ll answer it</span></label>
                <label className="pick"><input ref={desk} type="radio" autoComplete="off" name={`${uid}-who`} checked={s.owner === "desk"} onChange={() => own("desk")} /><span>Leave it for the sales desk</span></label>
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
                <Row total label="Total" note="Before delivery and tax" value={goods.cents === null ? "–" : usd(goods.cents)} />
              </>
            ) : (
              <>
                <Row label="Asked" value={QUOTE.at} />
                <Row label="Reply" value="None yet" ask />
                <Row label="Who’s answering" value={s.owner === "desk" ? "The sales desk" : "Nobody"} ask />
              </>
            )}
          </dl>
          <div className="verdict">
            {!mine && <p data-testid="quote-state"><b>This quote still needs a reply.</b> {s.owner === "desk" ? "Nobody there has picked it up yet." : "Choose who answers, and you’ll see the prices to check."}</p>}
            {mine && !s.open && <><p data-testid="quote-state"><b>You’re answering this one.</b> Check the prices, then read the reply.</p><button type="button" className="btn btn-primary mt-4" onClick={() => { turn(); send({ type: "open" }); requestAnimationFrame(() => bring(draft.current)); }}>Read the draft reply</button></>}
            {mine && s.open && (
              <div ref={draft} tabIndex={-1} className="outline-none">
                <p className="soft small">{later ? "Sent by a rep, in this example." : "Draft reply. Not sent."}</p>
                <p className="draft">“{QUOTE.reply}”</p>
                <button type="button" className="btn btn-primary approve mt-4" data-done={s.reviewed ? "" : undefined} aria-disabled={!canReview(s)} onClick={() => { if (!canReview(s) || !settled()) return; send({ type: "review" }); setSaid("Reviewed in this example. It has not been sent."); }}>{s.reviewed ? "Reviewed" : "Mark reviewed"}</button>
                <p className="mt-3" data-testid="quote-state">{later ? <><b>A rep read it and sent it.</b> BetterDesk doesn’t send quotes.</> : s.reviewed ? <><b>Reviewed in this example.</b> It hasn’t been sent.</> : "Your rep reads it before it goes out."}</p>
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
              <h4 id={`${uid}-later`} className="check-q">What has the customer done since then?</h4>
              <fieldset aria-labelledby={`${uid}-later`}>
                <div className="picks">
                  {SINCE.map((o) => <label key={o.answer} className="pick"><input type="radio" autoComplete="off" name={`${uid}-later`} checked={answer === o.answer} onChange={() => hear(o.answer)} /><span>{o.label}</span></label>)}
                </div>
              </fieldset>
            </div>
            <div className="order-ready">
              <div className="verdict verdict-first" data-testid="follow-up">
                {!next ? <p>Choose what the customer has done, and you’ll see whether to follow up.</p>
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
