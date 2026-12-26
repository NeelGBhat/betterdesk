"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { statusText, workflowFrom, WORKFLOW_ORDER, WORKFLOWS, type WorkflowId } from "@/lib/workflows/registry";

const FIRST: WorkflowId = "quotes";

/**
 * The index and the four sheets. The index is four plain links to four places on this page, and the style sheet shows the one that the
 * address names, so a fresh link and a reload are right before any script runs. This keeps it right afterwards, when somebody comes
 * Back from another page, and tells a screen reader which one is open.
 */
export function Desk({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState<WorkflowId | null>(null);
  useEffect(() => {
    // A link to the top of the page or past the menu is not a request for another example. The bare address is one for the first.
    const read = () => { if (location.pathname === path) setOpen((now) => workflowFrom(location.hash) ?? (location.hash === "" ? FIRST : now ?? FIRST)); };
    const nav = (window as { navigation?: EventTarget }).navigation; // Hears the menu's own link to this page, which moves no hash. Older browsers go without.
    const again = requestAnimationFrame(read);
    window.addEventListener("hashchange", read);
    window.addEventListener("popstate", read);
    nav?.addEventListener("currententrychange", read);
    return () => { cancelAnimationFrame(again); window.removeEventListener("hashchange", read); window.removeEventListener("popstate", read); nav?.removeEventListener("currententrychange", read); };
  }, [path]);
  return (
    <div className="desk" data-open={open ?? undefined}>
      <nav aria-label="Examples" className="desk-index">
        <ul>
          {WORKFLOW_ORDER.map((id) => {
            const w = WORKFLOWS[id];
            return (
              <li key={id}>
                <a href={`#${id}`} className="desk-link" aria-current={(open ?? FIRST) === id ? "true" : undefined}>
                  <span className="desk-name">{w.name}<span className="sr-only">, </span><span className="desk-status">{statusText(w.status)}</span></span>
                  <span className="desk-title">{w.title}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="desk-sheets">{children}</div>
    </div>
  );
}
