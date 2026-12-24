import Link from "next/link";
import { BookButton } from "./BookButton";
import { DEMO_LABEL } from "@/lib/site";

export function Buttons({ demoHref = "/demo" }: { demoHref?: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <BookButton />
      <Link href={demoHref} className="btn btn-quiet">{DEMO_LABEL}</Link>
    </div>
  );
}

export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="frame pb-8 pt-12 md:pt-16">
      <h1 className="display max-w-[18ch]">{title}</h1>
      {children && <div className="lede prose-w mt-5">{children}</div>}
    </div>
  );
}

export function Closing({ children }: { children?: React.ReactNode }) {
  return (
    <section className="section rule-t">
      <div className="frame">
        <h2 className="h2 max-w-[22ch]">{children ?? "How many orders did your team type today?"}</h2>
        <div className="mt-6"><Buttons /></div>
        <p className="mt-4">Prefer to write? <Link className="link" href="/contact">Send an inquiry</Link>.</p>
      </div>
    </section>
  );
}

/** Shown only in private drafts. The release check refuses to launch while any of these remain. */
export function FillIn({ what }: { what: string }) {
  return <span className="flag rounded px-1.5 py-0.5 font-mono text-[0.9em] text-check-ink">[FILL IN: {what}]</span>;
}
