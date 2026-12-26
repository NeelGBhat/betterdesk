"use client";

import { Paper, Row } from "../workflows/Sheet";
import { AskOne } from "./AskOne";
import { count } from "@/lib/demo/catalog";
import { around, PACK, type PackAnswer } from "@/lib/trades";

const { below, above, left } = around(PACK.asked, PACK.per)!;
const Result = ({ rows, children }: { rows: { label: string; value: string; ask?: boolean; total?: boolean }[]; children: React.ReactNode }) => (
  <>
    <h4 className="cell-name"><Paper no={PACK.sku} /> <span className="font-normal">in bundles of {PACK.per}</span></h4>
    <dl className="paper">{rows.map((r) => <Row key={r.label} {...r} />)}</dl>
    <div className="verdict">{children}</div>
  </>
);
const question = `You asked for ${PACK.asked} boxes. They come in bundles of ${PACK.per}, so we can send ${below.pieces} or ${above.pieces}. Which would you like?`;

export function PackCheck() {
  return (
    <AskOne<PackAnswer>
      name="pack-check" from={PACK.from} email={PACK.email}
      question={`${PACK.asked} doesn’t come out to whole bundles.`}
      why={<p>{below.packs} bundles would leave them {left} short, and {above.packs} would send {above.pieces - PACK.asked} they didn’t ask for. Somebody has to ask which they want.</p>}
      legend="What does the customer say?"
      waiting={<Result rows={[{ label: "They asked for", value: `${PACK.asked} boxes` }, { label: "Bundles", value: "Not decided", ask: true, total: true }]}><p><b>Waiting for an answer.</b> Until then, nobody can approve this line.</p></Result>}
      answers={[
        { id: "below", label: `“${below.pieces} is fine”`, said: `${below.packs} bundles, ${below.pieces} boxes. Your team can approve it.`, show: <Result rows={[{ label: "They asked for", value: `${PACK.asked} boxes` }, { label: "They agreed to", value: `${below.pieces} boxes` }, { label: "On the order", value: count(below.packs, "bundle"), total: true }]}><p><b>{below.packs} × {PACK.per} = {below.pieces}.</b> The customer said so, and your team can approve it.</p></Result> },
        { id: "above", label: `“Send ${above.pieces}, then”`, said: `${above.packs} bundles, ${above.pieces} boxes. Your team can approve it.`, show: <Result rows={[{ label: "They asked for", value: `${PACK.asked} boxes` }, { label: "They agreed to", value: `${above.pieces} boxes` }, { label: "On the order", value: count(above.packs, "bundle"), total: true }]}><p><b>{above.packs} × {PACK.per} = {above.pieces}.</b> The customer said so, and your team can approve it.</p></Result> },
        { id: "none", label: "They haven’t answered", said: "On hold. Here is a draft question. Not sent.", show: <Result rows={[{ label: "They asked for", value: `${PACK.asked} boxes` }, { label: "Bundles", value: "Not decided", ask: true, total: true }]}><p><b>On hold.</b> A draft question for somebody to send:</p><p className="draft">“{question}”</p></Result> },
      ]}
    />
  );
}
