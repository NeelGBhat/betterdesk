"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useState } from "react";
import { PARAM, servicesParam } from "@/lib/selection";
import type { ServiceId } from "@/lib/services";
import { askingFor, regarding, type About } from "@/lib/topics";

type Query = Pick<URLSearchParams, "get" | "getAll" | "has">;

function Changes({ on }: { on: () => void }) {
  const q = useSearchParams(), tell = useEffectEvent(on);
  useEffect(() => tell(), [q]);
  return null;
}

/**
 * Tells a page what the address asks for, and tells it again when that changes. It draws nothing, so the page itself is in the HTML and the same for everybody.
 * It always reads the address bar. The router may be a moment behind a job that was just picked, and on a slow line it wakes later than the first tap.
 */
export function Address({ on }: { on: (q: Query) => void }) {
  const tell = () => on(new URLSearchParams(location.search)), first = useEffectEvent(tell);
  useEffect(() => first(), []);
  return <Suspense fallback={null}><Changes on={tell} /></Suspense>;
}

const same = (a: readonly ServiceId[], b: readonly ServiceId[]) => servicesParam(a) === servicesParam(b);

/**
 * The jobs somebody has picked, and whether they get more orders than the published price covers. Both are kept in the address, so a reload,
 * Back and a copied link all show the same thing. The address changes in place: ten changes of mind are not ten steps Back.
 * Put {address} somewhere on the page.
 */
export function useJobs(initial: readonly ServiceId[] = []) {
  const [about, setAbout] = useState<About>({ services: [...initial], volume: false });
  function pick(services: ServiceId[], volume = about.volume) {
    const next = { services, volume: volume && services.includes("orders") };
    setAbout(next);
    const asks = !next.volume && same(services, initial) ? "" : askingFor(next) || `?${PARAM}=`;
    history.replaceState(null, "", `${location.pathname}${asks}${location.hash}`);
  }
  const address = <Address on={(q) => {
    const next = q.has(PARAM) || q.get("about") === "volume" ? regarding(q) : { services: [...initial], volume: false };
    setAbout((now) => (now.volume === next.volume && same(now.services, next.services) ? now : next));
  }} />;
  return { ids: about.services, volume: about.volume, pick, address };
}

/**
 * For a link that leaves the page: what the address asks for, or null when it says nothing. "Talk to us" in the bar then keeps the jobs
 * somebody has just picked further down.
 */
export function useAsked() {
  const [asked, setAsked] = useState<About | null>(null);
  return { asked, address: <Address on={(q) => {
    const a = regarding(q);
    setAsked(q.has(PARAM) || a.services.length ? a : null);
  }} /> };
}
