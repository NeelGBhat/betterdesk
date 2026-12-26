"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { sampleFrom, serviceFrom, type ServiceId } from "@/lib/services";

export type DeskLink = { id: ServiceId; name: string; title: React.ReactNode };
export type Side = { /** Said above its links when the examples have two sides. */ name?: string; links: readonly DeskLink[] };

/** An address can name an example, or one of the orders inside the order example. */
const named = (hash: string): ServiceId | null => serviceFrom(hash) ?? (sampleFrom(hash) ? "orders" : null);

/**
 * The index and the four sheets. The index is four plain links to four places on this page, and the style sheet shows the one that the
 * address names, so a fresh link and a reload are right before any script runs. This keeps it right afterwards, when somebody comes
 * Back from another page, and tells a screen reader which one is open.
 */
export function Desk({ sides, first, children }: { sides: readonly Side[]; first: "quotes" | "orders"; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState<ServiceId | null>(null);
  useEffect(() => {
    // A link to the top of the page or past the menu is not a request for another example. The bare address is one for the first.
    const read = () => { if (location.pathname === path) setOpen((now) => named(location.hash) ?? (location.hash === "" ? first : now ?? first)); };
    const nav = (window as { navigation?: EventTarget }).navigation; // Hears the menu's own link to this page, which moves no hash. Older browsers go without.
    const again = requestAnimationFrame(read);
    window.addEventListener("hashchange", read);
    window.addEventListener("popstate", read);
    nav?.addEventListener("currententrychange", read);
    return () => { cancelAnimationFrame(again); window.removeEventListener("hashchange", read); window.removeEventListener("popstate", read); nav?.removeEventListener("currententrychange", read); };
  }, [path, first]);
  return (
    <div className="desk" data-first={first} data-open={open ?? undefined}>
      <nav aria-label="Examples" className="desk-index" data-sides={sides.length > 1 ? "" : undefined}>
        {sides.map((side, n) => (
          <div key={n}>
            {side.name && <p className="desk-side" id={`side-${n}`}>{side.name}</p>}
            <ul aria-labelledby={side.name ? `side-${n}` : undefined}>
              {side.links.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className="desk-link" aria-current={(open ?? first) === l.id ? "true" : undefined}>
                    <span className="desk-name">{l.name}</span><span className="sr-only">. </span>
                    <span className="desk-title">{l.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="desk-sheets">{children}</div>
    </div>
  );
}
