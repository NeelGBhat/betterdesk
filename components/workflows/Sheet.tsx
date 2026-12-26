import { Fragment } from "react";
import { UNTOUCHED, WORKFLOWS, exampleText, type WorkflowId } from "@/lib/workflows/registry";

/** One example on the desk: what it is, whose turn it is in the life of an order, the words that arrived, and what a person does about them. */
export function Sheet({ id, onReset, children, foot }: { id: WorkflowId; onReset?: () => void; children: React.ReactNode; foot: React.ReactNode }) {
  const w = WORKFLOWS[id];
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="order example">
      <div className="order-bar">
        <h3 id={`${id}-title`} className="example-name">{w.name}<span className="sr-only">. </span><span className="example-when">{w.when}</span></h3>
        <p className="order-label">{exampleText(w.status).split(/(?<=\.) /).map((s, i) => <Fragment key={s}>{i > 0 && " "}<span className="inline-block">{s}</span></Fragment>)}</p>
      </div>
      {children}
      <div className="example-foot">
        <p>{foot} <span className="soft whitespace-nowrap">{UNTOUCHED}</span></p>
        {onReset && <button type="button" className="btn btn-quiet" onClick={onReset}>Start again</button>}
      </div>
    </section>
  );
}

/** One line of a paper: what it is, and its figure at the right-hand measure that every line on the sheet shares. */
export function Row({ label, note, value, mark, ask = false, total = false }: { label: React.ReactNode; note?: React.ReactNode; value: React.ReactNode; mark?: React.ReactNode; ask?: boolean; total?: boolean }) {
  return (
    <div className="paper-row" data-ask={ask ? "" : undefined} data-total={total ? "" : undefined}>
      <dt>{label}{note && <small>{note}</small>}</dt>
      {mark && <dd className="paper-mark" aria-hidden="true">{mark}</dd>}
      <dd className="num">{value}</dd>
    </div>
  );
}

/** Bundles you can count. The ones that are missing leave their outline. */
export const Tally = ({ have, of }: { have: number; of: number }) => (
  <span className="tally">{Array.from({ length: of }, (_, i) => <i key={i} data-gone={i >= have ? "" : undefined} />)}</span>
);

export const Paper = ({ no }: { no: string }) => <span className="num whitespace-nowrap" translate="no">{no}</span>;
