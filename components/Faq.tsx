import { FAQ } from "@/lib/pricing";

/** Plain disclosure widgets, so they work without scripts, by keyboard and in the browser's own page search. */
export function Faq({ items = FAQ }: { items?: readonly { q: string; a: React.ReactNode }[] }) {
  return (
    <div className="faq mt-5">
      {items.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 5.5L8 11l5.5-5.5" /></svg>
          </summary>
          {typeof f.a === "string" ? <p>{f.a}</p> : <div className="faq-more">{f.a}</div>}
        </details>
      ))}
    </div>
  );
}
