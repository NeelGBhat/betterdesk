"use client";

import Link from "next/link";
import { useJobs } from "./Address";
import { JobPicker } from "./JobPicker";
import { priceFor } from "@/lib/pricing";
import { listed, scopeFor } from "@/lib/selection";
import { SERVICE_ORDER } from "@/lib/services";

/** The short way in: pick jobs here, see what they cost on the pricing page. */
export function Chooser() {
  const { ids, pick, address } = useJobs();
  const all = ids.length === SERVICE_ORDER.length;
  return (
    <div className="chooser light">
      {address}
      <JobPicker plain ids={ids} onChange={pick} legend="Which of these take too long?" />
      <div className="btn-pair mt-6">
        <Link className="btn btn-primary btn-large" href={all ? "/complete-package" : scopeFor(ids)}>{all ? "Include all four" : ids.length ? priceFor(ids).kind === "published" ? `See the price for ${listed(ids)}` : `See how we’d price ${listed(ids)}` : "Choose services"}</Link>
        {!all && <Link className="more" href="/complete-package"><span>Include all four</span></Link>}
      </div>
    </div>
  );
}
