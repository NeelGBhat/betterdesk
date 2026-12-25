import type { Metadata } from "next";
import Link from "next/link";
import { Tile } from "@/components/ui";
import { BOOKING_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Tile className="page-hero">
      <div className="frame center py-[6vh]">
        <h1 className="h1">Page not found</h1>
        <p className="lead mt-5">
          This page isn’t here. Go to the <Link className="link" href="/">home page</Link> or{" "}
          {BOOKING_URL ? <a className="link" href={BOOKING_URL} rel="noopener">book a call</a> : <Link className="link" href="/contact#call">talk to us</Link>}.
        </p>
      </div>
    </Tile>
  );
}
