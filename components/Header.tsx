"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookButton } from "./BookButton";
import { NAV, SITE_NAME } from "@/lib/site";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [openPath, setOpenPath] = useState(path);
  const button = useRef<HTMLButtonElement | null>(null);
  const root = useRef<HTMLElement | null>(null);
  if (openPath !== path) { setOpenPath(path); setOpen(false); }

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const wide = window.matchMedia("(min-width: 60rem)");
    const grow = () => { if (wide.matches) setOpen(false); };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    wide.addEventListener("change", grow);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", away); wide.removeEventListener("change", grow); };
  }, [open]);

  return (
    <header ref={root} className="site-header" data-open={open ? "" : undefined}>
      <div className="frame flex min-h-[var(--header-h)] flex-wrap items-center gap-x-3">
        <Link href="/" className="wordmark mr-auto" translate="no">{SITE_NAME}</Link>
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav aria-label="Main" id="main-nav" className="main-nav">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="nav-link" aria-current={path === n.href ? "page" : undefined} onClick={() => setOpen(false)}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <div className="main-nav-cta"><BookButton /></div>
        </nav>
        <div className="header-cta"><BookButton small /></div>
      </div>
    </header>
  );
}
