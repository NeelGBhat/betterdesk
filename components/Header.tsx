"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookButton } from "./BookButton";
import { NAV, SITE_NAME } from "@/lib/site";

/** Pages that open on black. Everything else opens on white, so the bar has the right tone before any script runs. */
const DARK_FIRST = new Set(["/"]);
const GREY_FIRST = new Set(["/demo"]);
const firstTone = (path: string) => (DARK_FIRST.has(path) ? "dark" : GREY_FIRST.has(path) ? "grey" : "light");

export function Header() {
  const path = usePathname();
  /** "closing" lasts only as long as the menu takes to go, so turning a phone never plays a menu that was not open. */
  const [menu, setMenu] = useState<"open" | "closing" | null>(null);
  const [tone, setTone] = useState(firstTone(path));
  const open = menu === "open";
  const [seen, setSeen] = useState(path);
  const button = useRef<HTMLButtonElement | null>(null);
  if (seen !== path) { setSeen(path); setMenu(null); setTone(firstTone(path)); }

  const close = () => setMenu((m) => (m ? "closing" : null));

  // The bar takes the tone of the tile that is passing under it.
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    const watch = () => {
      io?.disconnect();
      io = new IntersectionObserver((es) => {
        for (const e of es) if (e.isIntersecting) setTone((e.target as HTMLElement).dataset.tone ?? "light");
      }, { rootMargin: `-24px 0px -${Math.max(0, innerHeight - 25)}px 0px` });
      document.querySelectorAll("[data-tone]:not(header)").forEach((el) => io!.observe(el));
    };
    watch();
    window.addEventListener("resize", watch);
    return () => { io?.disconnect(); window.removeEventListener("resize", watch); };
  }, [path]);

  useEffect(() => {
    if (menu !== "closing") return;
    const t = setTimeout(() => setMenu(null), 190);
    return () => clearTimeout(t);
  }, [menu]);

  // While the menu covers the page, the page behind it cannot be scrolled or reached.
  useEffect(() => {
    if (!open) return;
    const behind = [...document.querySelectorAll<HTMLElement>("#main, footer")];
    behind.forEach((el) => { el.inert = true; });
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); button.current?.focus(); } };
    const wide = window.matchMedia("(min-width: 52rem)");
    const grow = () => { if (wide.matches) setMenu(null); };
    window.addEventListener("keydown", key);
    wide.addEventListener("change", grow);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", key);
      wide.removeEventListener("change", grow);
    };
  }, [open]);

  return (
    <header className="site-header" data-menu={menu ?? undefined} data-tone={tone}>
      <div className="bar-glass" aria-hidden="true" />
      <div className="frame bar-in">
        <Link href="/" className="wordmark mr-auto" translate="no" onClick={close}>{SITE_NAME}</Link>
        <nav aria-label="Main" id="main-nav" className="main-nav">
          <ul>
            {NAV.map((n, i) => (
              <li key={n.href} style={{ "--i": i } as React.CSSProperties}>
                <Link href={n.href} className="nav-link" aria-current={path === n.href ? "page" : undefined} onClick={close}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <div className="main-nav-cta" onClick={close}><BookButton large /></div>
        </nav>
        <div className="header-cta"><BookButton small /></div>
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Close menu" : "Menu"} onClick={() => setMenu(open ? "closing" : "open")}>
          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 9h14" /><path d="M2 9h14" /></svg>
        </button>
      </div>
    </header>
  );
}
