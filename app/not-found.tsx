import type { Metadata } from "next";
import Link from "next/link";
import { BOOKING_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="frame py-16 md:py-24">
      <h1 className="h1">Page not found</h1>
      <p className="lede mt-5">
        This page isn&apos;t here. Go to the <Link className="link" href="/">home page</Link> or{" "}
        {BOOKING_URL ? <a className="link" href={BOOKING_URL} rel="noopener">book a call</a> : <Link className="link" href="/contact#call">book a call</Link>}.
      </p>
    </div>
  );
}
