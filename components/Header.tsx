"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookButton } from "./BookButton";
import { NAV, SITE_NAME } from "@/lib/site";

export function Header() {
  const path = usePathname();
  /** "closing" lasts only as long as the menu takes to go, so turning a phone never plays a menu that was not open. */
  const [menu, setMenu] = useState<"open" | "closing" | null>(null);
  const open = menu === "open";
  const [openPath, setOpenPath] = useState(path);
  const button = useRef<HTMLButtonElement | null>(null);
  const root = useRef<HTMLElement | null>(null);
  if (openPath !== path) { setOpenPath(path); setMenu(null); }

  const close = () => setMenu((m) => (m ? "closing" : null));

  useEffect(() => {
    if (menu !== "closing") return;
    const t = setTimeout(() => setMenu(null), 200);
    return () => clearTimeout(t);
  }, [menu]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); button.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(); };
    const wide = window.matchMedia("(min-width: 60rem)");
    const grow = () => { if (wide.matches) setMenu(null); };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    wide.addEventListener("change", grow);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", away); wide.removeEventListener("change", grow); };
  }, [open]);

  return (
    <header ref={root} className="site-header night" data-menu={menu ?? undefined}>
      <div className="frame flex min-h-[var(--header-h)] flex-wrap items-center gap-x-3">
        <Link href="/" className="wordmark mr-auto" translate="no">{SITE_NAME}</Link>
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" onClick={() => setMenu(open ? "closing" : "open")}>
          <span className="menu-glyph" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M2 6h14M2 12h14" /></svg>
            <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M4 4l10 10M14 4 4 14" /></svg>
          </span>
          <span className="min-w-[2.85rem] text-right">{open ? "Close" : "Menu"}</span>
        </button>
        <nav aria-label="Main" id="main-nav" className="main-nav">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="nav-link" aria-current={path === n.href ? "page" : undefined} onClick={close}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <div className="main-nav-cta" onClick={close}><BookButton /></div>
        </nav>
        <div className="header-cta"><BookButton small /></div>
      </div>
    </header>
  );
}
