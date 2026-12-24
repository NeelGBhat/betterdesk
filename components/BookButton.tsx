"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";
import { BOOK_LABEL, BOOKING_URL } from "@/lib/site";

/** The main button. Uses the founder's booking link once it exists; until then it leads to the contact form. */
export function BookButton({ small = false, quiet = false }: { small?: boolean; quiet?: boolean }) {
  const cls = `btn ${quiet ? "btn-quiet" : "btn-primary"} ${small ? "btn-small" : ""}`;
  if (BOOKING_URL) {
    return (
      <a href={BOOKING_URL} className={cls} rel="noopener" onClick={() => track("book_call_clicked")}>
        {BOOK_LABEL}
      </a>
    );
  }
  return (
    <Link href="/contact#call" className={cls}>
      {BOOK_LABEL}
    </Link>
  );
}
