"use client";

import type { SampleId } from "@/lib/demo/fixtures";

/**
 * A link that opens one of the sample orders in the demo on this page. It presses the sample's own button, so there is one way
 * to switch. If that sample is already open, nothing is pressed and an answer in progress is kept. Without scripts it is a link to the button.
 */
export function SampleLink({ sample, children }: { sample: SampleId; children: React.ReactNode }) {
  const id = `sample-${sample}`;
  return (
    <a
      href={`#${id}`}
      className="more"
      onClick={() => {
        const tab = document.getElementById(id);
        if (tab?.getAttribute("aria-pressed") === "false") tab.click();
      }}
    >
      <span>{children}</span>
      <svg viewBox="0 0 6 11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4.5L1 10" /></svg>
    </a>
  );
}
