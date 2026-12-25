"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";
import { BOOK_LABEL, BOOKING_URL } from "@/lib/site";

const Arrow = () => (
  <svg viewBox="0 0 6 11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4.5L1 10" /></svg>
);

/** The way to a person. Uses the founder's booking link once it exists; until then it leads to the phone number on the contact page. */
export function BookButton({ small = false, large = false, link = false }: { small?: boolean; large?: boolean; link?: boolean }) {
  const cls = link ? "more" : `btn btn-primary ${small ? "btn-small" : ""} ${large ? "btn-large" : ""}`;
  const label = <>{link ? <span>{BOOK_LABEL}</span> : BOOK_LABEL}{link && <Arrow />}</>;
  if (BOOKING_URL) {
    return <a href={BOOKING_URL} className={cls} rel="noopener" onClick={() => track("book_call_clicked")}>{label}</a>;
  }
  return (
    // A second press of a link to where you already are does nothing by itself, so bring the block back into view.
    <Link href="/contact#call" className={cls} onClick={() => { if (location.pathname === "/contact") document.getElementById("call")?.scrollIntoView(); }}>{label}</Link>
  );
}
