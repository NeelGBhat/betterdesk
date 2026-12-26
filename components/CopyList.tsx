"use client";

import { useEffect, useRef, useState } from "react";

/** Copies a list of questions as plain lines. The questions are on the page as text, so nothing is lost where copying isn't allowed. */
export function CopyList({ lines, label }: { lines: readonly string[]; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setState("copied");
      timer.current = setTimeout(() => setState("idle"), 4000);
    } catch {
      setState("failed");
    }
  }
  return (
    <p className="needs-js mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" className="btn btn-quiet" onClick={copy}>{label}</button>
      <span role="status" className="soft">{state === "copied" ? "Copied." : state === "failed" ? "Your browser didn’t allow that. Select the questions and copy them." : ""}</span>
    </p>
  );
}
