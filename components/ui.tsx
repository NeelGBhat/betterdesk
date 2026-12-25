import Link from "next/link";
import { BookButton } from "./BookButton";
import { Picture } from "./Picture";
import { DEMO_LABEL } from "@/lib/site";

export function Buttons({ demoHref = "/demo" }: { demoHref?: string }) {
  return (
    <div className="btn-pair">
      <BookButton />
      <Link href={demoHref} className="btn btn-quiet">{DEMO_LABEL}</Link>
    </div>
  );
}

export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="frame pb-10 pt-10 md:pb-14 md:pt-16">
      <h1 className="h1 max-w-[17ch]">{title}</h1>
      {children && <div className="lede mt-5 max-w-[36rem]">{children}</div>}
    </div>
  );
}

const QUESTION = "How many orders did your team type today?";
const Ask = () => (
  <>
    <h2 className="h2 max-w-[15ch]">{QUESTION}</h2>
    <div className="mt-8"><BookButton /></div>
    <p className="soft mt-5">Prefer to write? <Link className="link" href="/contact">Send an inquiry</Link>.</p>
  </>
);

/** The last thing on a page: one question and one action. */
export function Closing() {
  return <section className="border-t border-rule"><div className="frame section">{<Ask />}</div></section>;
}

/** Home only: back to the maple and the end of the same email, closer in. */
export function ClosingWithSlip() {
  return (
    <section className="section border-t border-rule">
      <div className="frame split items-center">
        <div><Ask /></div>
        <div className="close-photo max-[55.99rem]:-order-1">
          <div className="shot"><Picture crop="maple-close" sizes="(min-width: 75rem) 41rem, (min-width: 56rem) 52vw, 100vw" alt="Red Japanese maple leaves, close up." /></div>
          <p className="close-slip paper on-photo" aria-hidden="true">and one of <span className="ask">the big Japanese maples</span>? Need it Thursday. Thanks, Dana</p>
        </div>
      </div>
    </section>
  );
}

/** Shown only in private drafts. The release check refuses to launch while any of these remain. */
export function FillIn({ what }: { what: string }) {
  return <span className="rounded-sm bg-check px-1.5 py-0.5 text-check-ink">[FILL IN: {what}]</span>;
}
