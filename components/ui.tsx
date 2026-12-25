import Link from "next/link";
import { BookButton } from "./BookButton";
import { Picture, WideShot } from "./Picture";
import { DEMO_LABEL, FOUNDER_NAME } from "@/lib/site";

export type Tone = "light" | "grey" | "dark";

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
      <div className="frame center">
        <div className="head-copy">
          <h1 className="h1">{title}</h1>
          {children && <div className="lead mx-auto mt-5 max-w-[40rem]">{children}</div>}
          {action && <div className="mt-7">{action}</div>}
        </div>
      </div>
    </Tile>
  );
}

/** The last thing on a page: one question, one action, and the tree somebody had to ask about. */
export function Closing({ who = true }: { who?: boolean }) {
  const name = who && FOUNDER_NAME;
  return (
    <Tile tone="dark" className="!pb-0">
      <div className="frame center">
        <div data-reveal="rise">
          <h2 className="display">Tell us about your <br className="max-sm:hidden" />messiest order.</h2>
          <p className="lead mx-auto mt-6 max-w-[34rem]">In 15 minutes we’ll tell you honestly whether BetterDesk can handle it.</p>
          <div className="mt-8"><BookButton large /></div>
          {name && (
            <div className="who">
              <span className="face"><Picture crop="neel-bhat" sizes="3rem" alt="" /></span>
              <p className="soft small">You will talk to <Link className="link" href="/about">{name}</Link>,<br />who runs BetterDesk.</p>
            </div>
          )}
        </div>
      </div>
      <WideShot crop="solo" alt="" zoom={1.6} at={0.49} lights className="mt-4" />
    </Tile>
  );
}

/** Shown only in private drafts. The release check refuses to launch while any of these remain. */
export function FillIn({ what }: { what: string }) {
  return <span className="rounded-md bg-check px-1.5 py-0.5 text-check-ink">[FILL IN: {what}]</span>;
}
