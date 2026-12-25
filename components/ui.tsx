import Link from "next/link";
import { BookButton } from "./BookButton";
import { Picture } from "./Picture";
import { DEMO_LABEL, FOUNDER_NAME } from "@/lib/site";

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

/** The last thing on a page: one question and one action, on the same evening ground as the footer below it. */
export function Closing({ children, who = true }: { children?: React.ReactNode; who?: boolean }) {
  const name = who && FOUNDER_NAME;
  return (
    <section className="night closing">
      <div className="frame closing-in">
        <div>
          <h2 className="h2 closing-q" data-reveal="lift">{QUESTION}</h2>
          <div className="mt-8"><BookButton /></div>
          <div className="closing-who">
            {name && <span className="closing-face"><Picture crop="neel-bhat" sizes="4rem" alt="" /></span>}
            <p className="soft">
              {name && <>You will talk to <Link className="link" href="/about">{name}</Link>, who runs BetterDesk.<br /></>}
              Prefer to write? <Link className="link" href="/contact">Send an inquiry</Link>.
            </p>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Home only: the end of Dana's email again, lying above the tree it asked for. */
export function ClosingWithSlip() {
  return (
    <Closing>
      <p className="closing-slip paper" aria-hidden="true">and one of <span className="ask">the big Japanese maples</span>? Need it Thursday. Thanks, Dana</p>
    </Closing>
  );
}

/** Shown only in private drafts. The release check refuses to launch while any of these remain. */
export function FillIn({ what }: { what: string }) {
  return <span className="rounded-sm bg-check px-1.5 py-0.5 text-check-ink">[FILL IN: {what}]</span>;
}
