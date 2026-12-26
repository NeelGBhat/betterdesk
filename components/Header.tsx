"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookButton } from "./BookButton";
import { INDUSTRY_NAV, NAV, PRODUCT_NAV, routeNamed, type RoutePath } from "@/lib/routes";
import { CONTACT_PHONE, DEMO_LABEL, SITE_NAME, telHref } from "@/lib/site";

/** The home page opens on a sunlit wall and the demo on the gold tile. Everything else opens on paper, so the bar has the right tone before any script runs. */
const firstTone = (path: string) => (path === "/" ? "wall" : path === "/demo" ? "sun" : "light");

const Chevron = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 6L8 10.5 12.5 6" /></svg>
);

/** One group of links behind its name. A plain disclosure: it opens on a press, never on a passing pointer, and works before and without scripts. */
function Group({ name, paths, last, here, onGo }: { name: string; paths: readonly RoutePath[]; /** What the general page is called at the end of its own list. */ last: string; here: string; onGo: () => void }) {
  const under = here.startsWith(`/${name.toLowerCase()}`) || (name === "Products" && here === "/complete-package");
  return (
    <details name="nav" className="nav-group" data-here={under ? "" : undefined}>
      <summary className="nav-link"><span>{name}</span><Chevron /></summary>
      <div className="nav-panel light">
        <ul>
          {paths.map((p) => {
            const r = routeNamed(p), general = r.name === name;
            return (
              <li key={p} data-general={general || p === "/complete-package" ? "" : undefined}>
                <Link href={p} className="nav-item" aria-current={here === p ? "page" : undefined} onClick={onGo}><b>{general ? last : r.name}</b><span>{r.about}</span></Link>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}

export function Header() {
  const path = usePathname();
  /** "closing" lasts only as long as the menu takes to go, so turning a phone never plays a menu that was not open. */
  const [menu, setMenu] = useState<"open" | "closing" | null>(null);
  const [tone, setTone] = useState(firstTone(path));
  const open = menu === "open";
  const [seen, setSeen] = useState(path);
  const button = useRef<HTMLButtonElement | null>(null), nav = useRef<HTMLElement | null>(null);
  if (seen !== path) { setSeen(path); setMenu(null); setTone(firstTone(path)); }

  // A link in the footer opens a page at its top, so the keyboard's place goes there too and doesn't stay at the bottom.
  const was = useRef(path);
  useEffect(() => {
    if (was.current === path) return;
    was.current = path;
    if (document.activeElement?.closest("footer")) document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);

  const groups = () => [...(nav.current?.querySelectorAll<HTMLDetailsElement>("details") ?? [])];
  const fold = () => groups().forEach((d) => { d.open = false; });
  const close = () => { setMenu((m) => (m ? "closing" : null)); fold(); };
  /** On a phone the four products are already showing when the menu opens, so a page is two presses away. */
  function toggle() {
    if (open) return close();
    groups().forEach((d, i) => { d.open = i === 0; });
    setMenu("open");
  }

  useEffect(() => { groups().forEach((d) => { d.open = false; }); }, [path]);

  // A list goes when you press Escape, press somewhere else, or tab out of it. Escape gives the keyboard's place back to its name.
  useEffect(() => {
    const wide = () => window.matchMedia("(min-width: 60rem)").matches;
    const shown = () => groups().find((d) => d.open);
    const key = (e: KeyboardEvent) => {
      const d = shown();
      if (e.key !== "Escape" || !d || !wide()) return;
      d.open = false;
      if (d.contains(document.activeElement)) d.querySelector("summary")?.focus();
    };
    const away = (e: Event) => { const d = shown(); if (d && wide() && !d.contains(e.target as Node)) d.open = false; };
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => { window.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); };
  }, []);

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
    const t = setTimeout(() => setMenu(null), 180);
    return () => clearTimeout(t);
  }, [menu]);

  // While the menu covers the page, the page behind it cannot be scrolled or reached.
  useEffect(() => {
    if (!open) return;
    const behind = [...document.querySelectorAll<HTMLElement>(".skip, #main, footer")];
    behind.forEach((el) => { el.inert = true; });
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu("closing"); button.current?.focus(); } };
    const wide = window.matchMedia("(min-width: 60rem)");
    const grow = () => { if (wide.matches) { setMenu(null); groups().forEach((d) => { d.open = false; }); } };
    window.addEventListener("keydown", key);
    wide.addEventListener("change", grow);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", key);
      wide.removeEventListener("change", grow);
    };
  }, [open]);

  const single = (p: (typeof NAV)[number]) => (
    <li key={p}><Link href={p} className="nav-link" aria-current={path === p ? "page" : undefined} onClick={close}><span>{p === "/demo" ? DEMO_LABEL : routeNamed(p).name}</span></Link></li>
  );
  const [how, pricing, demo] = NAV;

  return (
    <header className="site-header" data-menu={menu ?? undefined} data-tone={tone}>
      <div className="bar-glass" aria-hidden="true" />
      <div className="frame bar-in">
        <Link href="/" className="wordmark mr-auto" translate="no" onClick={close}>{SITE_NAME}</Link>
        {/* Before the menu it opens, so Tab goes from one to the other. The style sheet keeps it at the end of the bar. */}
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Close menu" : "Menu"} onClick={toggle}>
          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 9h14" /><path d="M2 9h14" /></svg>
        </button>
        <nav ref={nav} aria-label="Main" id="main-nav" className="main-nav">
          <ul>
            <li><Group name="Products" paths={PRODUCT_NAV} last="Compare all four" here={path} onGo={close} /></li>
            {single(how)}
            <li><Group name="Industries" paths={INDUSTRY_NAV} last="Every industry" here={path} onGo={close} /></li>
            {single(pricing)}
            {single(demo)}
          </ul>
          <div className="main-nav-cta">
            <div onClick={close}><BookButton large /></div>
            <p>{CONTACT_PHONE && <a className="foot-link num" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a>}<Link href="/about" className="foot-link" aria-current={path === "/about" ? "page" : undefined} onClick={close}>{routeNamed("/about").name}</Link></p>
          </div>
        </nav>
        <div className="header-cta"><BookButton small /></div>
      </div>
    </header>
  );
}
