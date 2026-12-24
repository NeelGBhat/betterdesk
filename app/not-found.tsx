import Link from "next/link";
import { BOOKING_URL } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="frame py-20">
      <h1 className="display">Page not found</h1>
      <p className="mt-6 text-xl">
        This page isn&apos;t here. Go to the <Link className="link" href="/">home page</Link> or{" "}
        {BOOKING_URL ? <a className="link" href={BOOKING_URL} rel="noopener">book a call</a> : <Link className="link" href="/contact#call">book a call</Link>}.
      </p>
    </div>
  );
}
