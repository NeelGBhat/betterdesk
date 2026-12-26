"use client";

import Link from "next/link";
import { Tile } from "@/components/ui";

/** Something on a page broke. Nothing about the fault is shown or sent anywhere. */
export default function PageError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Tile className="page-hero">
      <div className="frame">
        <h1 className="h1">That page didn’t load.</h1>
        <p className="lead mt-5 max-w-[34rem]">Something on our side broke. Try it again, or call or write instead.</p>
        <div className="btn-pair mt-7">
          <button type="button" className="btn btn-primary btn-large" onClick={() => retry()}>Try again</button>
          <Link className="link" href="/contact#call">Talk to us</Link>
        </div>
      </div>
    </Tile>
  );
}
