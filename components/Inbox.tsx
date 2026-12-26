"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Row } from "./workflows/Sheet";
import { SERVICES, SERVICE_ORDER, type ServiceId } from "@/lib/services";

const WORK = { quotes: "Work through the quote", orders: "Check this order", bills: "Work through the bill", collections: "Work through the payment" } as const;

/**
 * Four things people really write, and what each one turns into. Every line says what a person would check, open or not. Pressing one shows its figures.
 * On a phone they open under the line. Without scripts all four are open.
 */
export function Inbox({ papers }: { papers: Record<ServiceId, readonly { label: string; note?: string; value: string; ask?: boolean; total?: boolean }[]> }) {
  const [open, setOpen] = useState<ServiceId>("quotes");
  const uid = useId();
  return (
    <div className="inbox">
      {SERVICE_ORDER.map((id) => {
        const w = SERVICES[id], on = open === id;
        return (
          <div key={id} className="inbox-item" data-open={on ? "" : undefined}>
            <div className="inbox-row">
              <h3 className="inbox-name"><Link className="link" href={w.page}>{w.name}</Link></h3>
              <button type="button" className="inbox-say" aria-expanded={on} aria-controls={`${uid}-${id}`} onClick={() => setOpen(id)}>
                <span className="mail-says">“{w.says}”</span>
                <span className="inbox-does">{w.does}</span>
              </button>
            </div>
            <div id={`${uid}-${id}`} className="inbox-paper order">
              <p className="inbox-label small soft">Example with made-up data</p>
              <dl className="paper">{papers[id].map((r) => <Row key={r.label} {...r} />)}</dl>
              <p className="mt-3"><a className="more" href={w.start}><span>{WORK[id]}</span></a></p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
