import Link from "next/link";
import { BookButton } from "./BookButton";
import { Picture } from "./Picture";
import type { ServiceId } from "@/lib/services";
import { CONTACT_PHONE, DEMO_LABEL, FOUNDER_NAME, telHref } from "@/lib/site";

export type Tone = "light" | "sun" | "dark";

/** One full-width tile. The change of colour is the divider, so tiles carry no borders. */
export function Tile({ tone = "light", className = "", children, ...rest }: { tone?: Tone; className?: string; children: React.ReactNode; id?: string; "aria-labelledby"?: string; "aria-label"?: string }) {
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
export function Buttons({ demoHref, demo = DEMO_LABEL, about, talk }: { demoHref: string; demo?: string; about?: readonly ServiceId[]; talk?: string }) {
  return (
    <div className="btn-pair">
      {/* On this page a plain link: the browser then moves the keyboard's place along with the view. */}
      {demoHref.startsWith("#")
        ? <a href={demoHref} className="btn btn-primary btn-large">{demo}</a>
        : <Link href={demoHref} className="btn btn-primary btn-large">{demo}</Link>}
      <BookButton link about={about}>{talk}</BookButton>
    </div>
  );
}

/** The top of a page: what it is about in one large line, the short answer under it, and nothing else. A picture can follow (art). */
export function PageIntro({ title, children, action, art, className = "" }: { title: React.ReactNode; children?: React.ReactNode; action?: React.ReactNode; art?: React.ReactNode; className?: string }) {
  return (
    <Tile className={`page-hero ${className}`}>
      <div className="frame page-open">
        <h1 className="h1">{title}</h1>
        {children && <div className="lead">{children}</div>}
        {action && <div className="page-do">{action}</div>}
      </div>
      {art && <div className="frame page-art">{art}</div>}
    </Tile>
  );
}

/** A few short facts, two beside each other, with a rule over each. */
export function Cards({ items, label }: { items: readonly { t: string; d: React.ReactNode }[]; label?: string }) {
  return <dl className="cards" aria-label={label}>{items.map((c) => <div key={c.t} className="fact-card"><dt>{c.t}</dt><dd>{c.d}</dd></div>)}</dl>;
}

/**
 * The last thing on a page: one question about what the page was about, and one way to answer it. The footer carries straight on from here.
 * On the home page and the products it is a whole last screen with the evening picture under it (full). Elsewhere it is short, and says who answers (who) only where a price has just been read.
 */
export function Closing({ ask, children, cta, about, full = false, who = full }: { ask: string; children: React.ReactNode; cta?: string; about?: readonly ServiceId[]; who?: boolean; full?: boolean }) {
  const name = who && FOUNDER_NAME;
  return (
    <Tile tone="dark" className={full ? "closing closing-full" : "closing tile-short"}>
      <div className="frame closing-in">
        <h2 className={full ? "display" : "h2"}><span className="print block">{ask}</span></h2>
        <div>
          <p className="lead">{children}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
            <BookButton large about={about}>{cta}</BookButton>
            {name && (
              <div className="who">
                <span className="face"><Picture crop="neel-bhat" sizes="3rem" alt="" /></span>
                <p className="text-left">You’ll talk to <Link className="link" href="/about">{name}</Link>,<br />the one person who runs BetterDesk.{CONTACT_PHONE && <><br />Or call <a className="link num" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a>.</>}</p>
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
