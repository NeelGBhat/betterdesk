"use client";

import Link from "next/link";
import { useAsked } from "@/components/Address";
import { track } from "@/lib/analytics";
import type { ServiceId } from "@/lib/services";
import { BOOK_LABEL, BOOKING_URL } from "@/lib/site";
import { contactAbout } from "@/lib/topics";

const Arrow = () => (
  <svg viewBox="0 0 6 11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4.5L1 10" /></svg>
);

/**
 * The way to a person. With jobs named, it goes to the contact page with those jobs picked, and says so. Without, it uses the founder's
 * booking link once there is one; until then it leads to the phone number on the contact page. Jobs picked on this page go along.
 */
export function BookButton({ small = false, large = false, link = false, about = [], children }: { small?: boolean; large?: boolean; link?: boolean; about?: readonly ServiceId[]; children?: string }) {
  const { asked, address } = useAsked();
  const cls = link ? "more" : `btn btn-primary ${small ? "btn-small" : ""} ${large ? "btn-large" : ""}`;
  const says = children ?? BOOK_LABEL, label = <>{link ? <span>{says}</span> : says}{link && <Arrow />}</>;
  if (BOOKING_URL && !about.length && !asked?.services.length) {
    return <>{address}<a href={BOOKING_URL} className={cls} rel="noopener" onClick={() => track("book_call_clicked")}>{label}</a></>;
  }
  // On the contact page itself it only brings the block back into view. The jobs already picked there stay picked.
  return (
    <>{address}<Link href={contactAbout(asked ?? { services: [...about], volume: false })} className={cls} onClick={(e) => { if (location.pathname !== "/contact") return; if (!about.length) e.preventDefault(); document.getElementById("call")?.scrollIntoView(); }}>{label}</Link></>
  );
}
