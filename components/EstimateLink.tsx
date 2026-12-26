"use client";

import { useAsked } from "@/components/Address";
import { More } from "@/components/ui";
import { estimateFor } from "@/lib/selection";

/** On to the longer estimate, with the jobs that are picked on this page. */
export function EstimateLink({ children }: { children: string }) {
  const { asked, address } = useAsked();
  return <>{address}<More href={asked?.services.length ? estimateFor(asked.services) : "/savings"}>{children}</More></>;
}
