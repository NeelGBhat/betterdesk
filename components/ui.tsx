import Link from "next/link";
import { BookButton } from "./BookButton";
import { Picture } from "./Picture";
import { DEMO_LABEL, FOUNDER_NAME } from "@/lib/site";

export type Tone = "light" | "sun" | "dark";

/** One full-width tile. The change of colour is the divider, so tiles carry no borders. */
export function Tile({ tone = "light", className = "", children, ...rest }: { tone?: Tone; className?: string; children: React.ReactNode; id?: string; "aria-labelledby"?: string }) {
  return <section {...rest} className={`tile ${tone} ${className}`} data-tone={tone}>{children}</section>;
}

/** A link that leads on, with its small arrow. */
export function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="more">
      <span>{children}</span>
      <svg viewBox="0 0 6 11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4.5L1 10" /></svg>
    </Link>
  );
}

/** The two things a visitor can do. The demo costs nothing, so it comes first where people have just arrived. */
export function Buttons({ demoHref = "/demo" }: { demoHref?: string }) {
  return (
    <div className="btn-pair">
      {/* On this page a plain link: the browser then moves the keyboard's place along with the view. */}
      {demoHref.startsWith("#")
        ? <a href={demoHref} className="btn btn-primary btn-large">{DEMO_LABEL}</a>
        : <Link href={demoHref} className="btn btn-primary btn-large">{DEMO_LABEL}</Link>}
      <BookButton link />
    </div>
  );
}

export function PageIntro({ title, children, tone = "light", action }: { title: React.ReactNode; children?: React.ReactNode; tone?: Tone; action?: React.ReactNode }) {
  return (
    <Tile tone={tone} className="page-hero">
      <div className="frame">
        <h1 className="h1 head-copy">{title}</h1>
        {children && <div className="lead mt-6 max-w-[40rem]">{children}</div>}
        {action && <div className="mt-8">{action}</div>}
      </div>
    </Tile>
  );
}

/** The last thing on a page: one question and one way to answer it. The footer's landscape carries straight on from here. */
export function Closing({ who = true }: { who?: boolean }) {
  const name = who && FOUNDER_NAME;
  return (
    <Tile tone="dark" className="closing">
      <div className="frame closing-in">
        <h2 className="display"><span className="print block">Tell us about your messiest order.</span></h2>
        <div>
          <p className="lead">Which part takes longest to type? Describe it in a sentence or two. There’s no need to send the order.</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
            <BookButton large />
            {name && (
              <div className="who">
                <span className="face"><Picture crop="neel-bhat" sizes="3rem" alt="" /></span>
                <p className="small">You’ll talk to <Link className="link" href="/about">{name}</Link>,<br />who runs BetterDesk.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Tile>
  );
}

/** Shown only in private drafts. The release check refuses to launch while any of these remain. */
export function FillIn({ what }: { what: string }) {
  return <span className="rounded-md bg-ask-wash px-1.5 py-0.5 text-ask">[FILL IN: {what}]</span>;
}
