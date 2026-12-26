"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useId, useReducer, useRef, useState } from "react";
import { InkCheck, Tick } from "./InkCheck";
import { Picture, type CropName } from "./Picture";
import { track } from "@/lib/analytics";
import { moves } from "@/lib/moves";
import { APPROVED_TEXT, DEMO_LABEL_TEXT, SAMPLE_ORDER, SAMPLES, whole, type FixedLine, type SampleId } from "@/lib/demo/fixtures";
import {
  canApprove, fresh, isLocked, isStopped, parseQty, qtyError, reduce, remainingChecks, total,
  type DemoAction, type DemoState,
} from "@/lib/demo/state";
import { usd } from "@/lib/pricing";

type CheckId = "maple" | "bundles" | "purple" | "duplicate";
type Mark = { phrase: string; check?: CheckId; done?: boolean };

const { maple } = SAMPLES.nursery;
const { bundle } = SAMPLES.packaging;
const { purple, duplicate } = SAMPLES.cleaning;
const CONTAINER: Record<(typeof maple.options)[number]["code"], CropName> = { "MAP-15": "pot15", "MAP-24": "box24" };

const purpleDone = (s: DemoState) => s.purple === "remove" || (s.purple === "degreaser" && parseQty(s.qtyInput) !== null);

function marksFor(s: DemoState): Mark[] {
  const lines = (l: readonly FixedLine[]): Mark[] => l.map(({ phrase }) => ({ phrase }));
  if (s.sample === "nursery") return [...lines(SAMPLES.nursery.lines), { phrase: maple.phrase, check: "maple", done: s.maple !== null }];
  if (s.sample === "packaging") return [{ phrase: bundle.phrase, check: "bundles", done: s.bundlesConfirmed }, ...lines(SAMPLES.packaging.lines)];
  return [
    { phrase: duplicate.phrase, check: "duplicate", done: s.duplicate === "new" },
    ...lines(SAMPLES.cleaning.lines),
    { phrase: purple.phrase, check: "purple", done: purpleDone(s) },
  ];
}

const Code = ({ children }: { children: React.ReactNode }) => <span className="num whitespace-nowrap" translate="no">{children}</span>;

/** One line of the order: the customer's words, then your item. */
function Line({ phrase, item, math, sum }: { phrase: string; item?: React.ReactNode; math?: React.ReactNode; sum?: string }) {
  return (
    <>
      <p className="line-said"><span className="sr-only">From the email: </span>“{phrase}”</p>
      <p className="line-item">{item}</p>
      <p className="line-math num">{math}</p>
      <p className="line-sum num">{sum && <><span className="sr-only">Line total </span>{sum}</>}</p>
    </>
  );
}
const fixed = (l: Pick<FixedLine, "phrase" | "code" | "name" | "qty" | "unitCents">, glue = " ") => ({
  phrase: l.phrase,
  item: <><Code>{l.code}</Code>{glue}{whole(l.name)}</>,
  math: <><span className="sr-only">Quantity </span>{l.qty} × <span className="sr-only">price </span>{usd(l.unitCents)}</>,
  sum: usd(l.qty * l.unitCents),
});

const totalText = (n: DemoState) => {
  const t = total(n);
  return `${t.partial ? "Subtotal" : "Total"} ${usd(t.cents)}.`;
};

/** One question about the order. The words in the email that raised it lead here. */
function Check({ lit, onLeave, children, ...rest }: { id: string; "aria-labelledby": string; lit: boolean; onLeave: () => void; children: React.ReactNode }) {
  return <div {...rest} role="group" tabIndex={-1} className="check" data-lit={lit ? "" : undefined} onBlur={onLeave}>{children}</div>;
}

/** told: the page has just shown the whole nursery email, so here it is quoted, with the full text one press away. full: every matched line is open from the start. */
export function OrderDemo({ headingLevel = 2, showLinks = false, told = false, full = false }: { headingLevel?: 2 | 3; showLinks?: boolean; told?: boolean; full?: boolean }) {
  const [s, send] = useReducer(reduce, undefined, () => fresh("nursery"));
  const [said, setSaid] = useState("");
  const [lit, setLit] = useState<CheckId | null>(null);
  const started = useRef(false);
  const completed = useRef(false);
  const root = useRef<HTMLElement | null>(null);
  const tabs = useRef<Partial<Record<SampleId, HTMLButtonElement | null>>>({});
  const row = useRef<HTMLDivElement | null>(null);
  const thumb = useRef<HTMLElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const before = useRef<SampleId>("nursery");
  const outcome = useRef<HTMLDivElement | null>(null);
  const place = useRef<HTMLSpanElement | null>(null);
  const ghost = useRef<HTMLImageElement | null>(null);
  const trip = useRef<Animation | null>(null);
  const home = useRef<Animation | null>(null);
  const uid = useId();
  const H = `h${headingLevel}` as "h2" | "h3";
  const Sub = `h${headingLevel + 1}` as "h3" | "h4";

  const sample = SAMPLES[s.sample];
  const stopped = isStopped(s);
  const locked = isLocked(s);
  const checks = remainingChecks(s);
  const sum = total(s);
  const ready = canApprove(s);
  const qty = parseQty(s.qtyInput);
  const size = maple.options.find((o) => o.code === s.maple);

  // One light thumb sits behind the chosen order and slides to the next. It is the whole track, clipped to one label, so its
  // corners never stretch. Until it is measured, a plain background does the job.
  useEffect(() => {
    const box = row.current, bar = thumb.current, tab = tabs.current[s.sample];
    if (!box || !bar || !tab) return;
    const put = () => {
      const a = tab.getBoundingClientRect(), o = box.getBoundingClientRect();
      bar.style.clipPath = `inset(${a.top - o.top}px ${o.right - a.right}px ${o.bottom - a.bottom}px ${a.left - o.left}px round 8px)`;
    };
    put();
    const shown = requestAnimationFrame(() => { box.dataset.ruled = ""; });
    const resized = new ResizeObserver(put);
    resized.observe(box);
    resized.observe(tab);
    return () => { cancelAnimationFrame(shown); resized.disconnect(); };
  }, [s.sample]);

  // The next order comes in from the side its name is on. The words are already the new ones; only their place moves.
  useEffect(() => {
    const from = before.current;
    before.current = s.sample;
    if (from === s.sample || !moves()) return;
    const x = SAMPLE_ORDER.indexOf(s.sample) > SAMPLE_ORDER.indexOf(from) ? 10 : -10;
    const slide = [...(body.current?.querySelectorAll(".order-ask > *, .answer") ?? [])].map((el) =>
      el.animate([{ opacity: 0.4, transform: `translateX(${x}px)` }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(0.2, 0, 0, 1)" }));
    return () => slide.forEach((m) => m.cancel());
  }, [s.sample]);

  // The travelling container is aimed at one place on the screen. If the window changes shape, it stops.
  useEffect(() => {
    const stop = () => { trip.current?.cancel(); home.current?.cancel(); };
    window.addEventListener("resize", stop);
    return () => { window.removeEventListener("resize", stop); stop(); };
  }, []);

  /** A change of mind halfway: the container turns round where it is and goes back to its own place, while the other one sets off. */
  function turnBack() {
    const t = trip.current, g = ghost.current;
    if (!g || t?.playState !== "running" || !moves()) return t?.cancel();
    const e = t.effect as KeyframeEffect, now = getComputedStyle(g).transform;
    const start = e.getKeyframes()[0].transform as string, gone = e.getComputedTiming().progress ?? 0;
    const copy = g.cloneNode() as HTMLImageElement;
    g.after(copy);
    t.cancel();
    home.current?.cancel();
    const back = copy.animate([{ opacity: 1, transform: now }, { opacity: 1, transform: start }], { duration: 120 + 150 * gone, easing: "cubic-bezier(0.2, 0, 0, 1)" });
    back.onfinish = back.oncancel = () => copy.remove();
    home.current = back;
  }

  function act(a: DemoAction, announce?: (next: DemoState) => string) {
    if (a.type === "maple" || a.type === "reset") turnBack();
    else { trip.current?.cancel(); home.current?.cancel(); }
    if (a.type === "select" || a.type === "reset") {
      started.current = false;
      completed.current = false;
      setLit(null);
    }
    if (a.type !== "reset" && !started.current) {
      started.current = true;
      track("demo_started");
    }
    const next = reduce(s, a);
    if (a.type === "approve" && next.approved && !completed.current) {
      completed.current = true;
      track("demo_completed");
    }
    send(a);
    if (announce) setSaid(announce(next));
    if (a.type === "reset") requestAnimationFrame(() => tabs.current.nursery?.focus());
    if ((a.type === "approve" && next.approved) || (a.type === "duplicate" && a.choice === "stop")) {
      requestAnimationFrame(() => outcome.current?.focus());
    }
  }

  // A size picked in the moment before the scripts were ready is already marked on the page. Take it as the choice it is.
  const early = useEffectEvent(() => {
    const pick = maple.options.find((o) => root.current?.querySelector<HTMLInputElement>(`input[value="${o.code}"]`)?.checked);
    if (pick && s.maple === null) act({ type: "maple", choice: pick.code }, (n) => `${pick.name} chosen at ${usd(pick.unitCents)}. ${totalText(n)}`);
  });
  useEffect(() => early(), []);

  /** “Stop” ends the order at once, so the arrow keys only move between these two. The space bar chooses. */
  function step(e: React.KeyboardEvent<HTMLElement>) {
    if (!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    const [a, b] = e.currentTarget.querySelectorAll("input");
    (e.target === a ? b : a).focus();
  }

  /** The chosen container goes to its place on the order. The order itself is already up to date: this is a picture of a picture, and nobody can press or read it. */
  function carry(from: HTMLElement) {
    const img = from.closest(".pick")?.querySelector("img"), to = place.current, box = root.current, g = ghost.current;
    if (!img || !to || !box || !g || !moves()) return;
    const a = img.getBoundingClientRect(), b = to.getBoundingClientRect(), o = box.getBoundingClientRect();
    if (a.top < 0 || b.bottom > innerHeight || !a.width) return;
    g.src = img.currentSrc;
    const at = (r: DOMRect) => `translate(${r.left - o.left}px, ${r.top - o.top}px) scale(${r.width / 100})`;
    trip.current = g.animate([{ opacity: 1, transform: at(a) }, { opacity: 1, transform: at(b) }], { duration: 270, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    const wait = to.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 250 });
    trip.current.oncancel = () => wait.cancel();
  }

  function goTo(e: React.MouseEvent<HTMLAnchorElement>, id: CheckId) {
    e.preventDefault();
    const to = document.getElementById(`${uid}-${id}`);
    if (!to) return;
    const r = to.getBoundingClientRect();
    to.focus({ preventScroll: true });
    setLit(id); // After the focus: leaving the words clears the mark.
    if (r.top < 0 || r.bottom > innerHeight) to.scrollIntoView({ block: r.height > innerHeight * 0.8 ? "start" : "nearest", behavior: moves() ? "smooth" : "instant" });
  }

  /** The customer's words, unchanged. Words with a question link to their check. */
  function letter(text: string = sample.email) {
    const parts: React.ReactNode[] = [];
    let at = 0;
    for (const m of marksFor(s).sort((a, b) => text.indexOf(a.phrase) - text.indexOf(b.phrase))) {
      const i = text.indexOf(m.phrase, at);
      if (i < 0) continue;
      parts.push(text.slice(at, i));
      const id = m.check;
      parts.push(id ? (
        <a
          key={m.phrase}
          href={`#${uid}-${id}`}
          className="ask"
          data-lit={lit === id ? "" : undefined}
          data-done={m.done ? "" : undefined}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setLit(id); }}
          onBlur={() => setLit(null)}
          onClick={(e) => goTo(e, id)}
        >
          {m.phrase}
          <span className="sr-only">{m.done ? " (checked)" : " (needs checking)"}</span>
        </a>
      ) : <span key={m.phrase} className="said">{whole(m.phrase)}</span>);
      at = i + m.phrase.length;
    }
    parts.push(text.slice(at));
    return parts;
  }

  const checkProps = (id: CheckId) => ({
    id: `${uid}-${id}`,
    "aria-labelledby": `${uid}-${id}-q`,
    lit: lit === id,
    onLeave: () => setLit((l) => (l === id ? null : l)),
  });

  /** The line somebody has to answer for. It always has its place on the order, so the list never jumps when it is filled in. */
  function answer() {
    if (s.sample === "nursery") return size ? fixed({ ...size, phrase: maple.phrase, qty: maple.qty }) : { phrase: maple.phrase };
    if (s.sample === "packaging") return fixed(bundle, ", ");
    if (s.purple === "remove") return { phrase: purple.phrase, item: "Removed. Ask the customer later." };
    if (s.purple === "degreaser") return qty === null ? { phrase: purple.phrase, item: <><Code>{purple.option.code}</Code> {whole(purple.option.name)}</> } : fixed({ ...purple.option, phrase: purple.phrase, qty });
    return { phrase: purple.phrase };
  }

  const qtyErr = s.purple === "degreaser" && s.qtyInput.trim() !== "" ? qtyError(s.qtyInput) : null;
  const quoted = told && s.sample === "nursery";
  const matched = sample.lines.length;
  const sumLabel = s.sample === "nursery" ? (sum.partial ? "Subtotal before the maple" : "Total")
    : s.sample === "packaging" ? (s.bundlesConfirmed ? "Total" : `Total with ${bundle.qty} bundles`)
    : sum.partial ? "Subtotal before the purple stuff" : s.purple === "remove" ? "Total without the purple stuff" : "Total";

  return (
    <section ref={root} aria-labelledby={`${uid}-title`} className="order demo">
      <div className="order-bar">
        <H id={`${uid}-title`} className="order-label">{DEMO_LABEL_TEXT}</H>
        <div ref={row} role="group" aria-label="Sample order" className="samples">
          {SAMPLE_ORDER.map((id) => (
            <button
              key={id}
              id={`sample-${id}`}
              type="button"
              ref={(el) => { tabs.current[id] = el; }}
              aria-pressed={s.sample === id}
              onClick={() => act({ type: "select", sample: id }, () => `${SAMPLES[id].tab} sample order.`)}
              className="sample"
            >
              <span data-label={SAMPLES[id].tab}>{SAMPLES[id].tab}</span>
            </button>
          ))}
          <span className="thumb" aria-hidden="true"><i ref={thumb} /></span>
        </div>
      </div>

      <div ref={body} className="order-body" data-sample={s.sample}>
        <div className="order-ask">
          <Sub className="cell-name"><span className="sr-only">Email from </span>{sample.from}</Sub>
          {quoted ? (
            <>
              <p className="letter letter-large">“…and one of {letter(maple.phrase)}?”</p>
              <details className="fold" key="told">
                <summary>Read Dana’s email<Chevron /></summary>
                <p className="letter" data-testid="demo-email">{sample.email}</p>
              </details>
            </>
          ) : <p key={s.sample} className="letter" data-testid="demo-email">{letter()}</p>}
          <noscript><p className="hint mt-3">Turn on JavaScript to choose a size and approve this order.</p></noscript>

          {s.sample === "nursery" && (
            <Check key="maple" {...checkProps("maple")}>
              <Sub id={`${uid}-maple-q`} className="check-q">Which maple did Dana mean?</Sub>
              <fieldset disabled={locked}>
                <legend className="sr-only">Maple size</legend>
                <div className="picks">
                  {maple.options.map((o) => (
                    <label key={o.code} className="pick pick-pot">
                      <input
                        type="radio"
                        name={`${uid}-maple`}
                        value={o.code}
                        autoComplete="off"
                        checked={s.maple === o.code}
                        onChange={(e) => { act({ type: "maple", choice: o.code }, (n) => `${o.name} chosen at ${usd(o.unitCents)}. ${totalText(n)}`); carry(e.currentTarget); }}
                      />
                      <span className="pick-words">
                        <span className="pick-name"><span className="sr-only">Japanese Maple, </span>{whole(o.name.split(", ")[1])}</span>
                        <span className="soft"><Code>{o.code}</Code></span>
                        <span className="num pick-price">{usd(o.unitCents)}</span>
                      </span>
                      <span className="pick-art"><Picture crop={CONTAINER[o.code]} sizes="7rem" alt="" /></span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <details className="fold fold-small" open={full}>
                <summary>About the sizes<Chevron /></summary>
                <p className="hint">The pictures show the container, not the height of the tree.</p>
              </details>
            </Check>
          )}

          {s.sample === "packaging" && (
            <Check key="bundles" {...checkProps("bundles")}>
              <Sub id={`${uid}-bundles-q`} className="check-q">300 boxes. Is 12 bundles right?</Sub>
              <p className="equation num">{bundle.requested} ÷ {bundle.perBundle} = {bundle.qty} bundles</p>
              <fieldset disabled={locked} className="mt-4 max-w-[24rem]">
                <legend className="sr-only">Bundles</legend>
                <label className="pick">
                  <input type="checkbox" checked={s.bundlesConfirmed} onChange={(e) => act({ type: "bundles", confirmed: e.target.checked }, () => (e.target.checked ? "12 bundles confirmed." : "Confirmation removed."))} />
                  <span>Yes, 12 bundles is right</span>
                </label>
              </fieldset>
              <p className="hint">{s.bundlesConfirmed ? <><Tick />You confirmed 12 bundles.</> : `${bundle.flag}.`}</p>
            </Check>
          )}

          {s.sample === "cleaning" && (
            <Check key="duplicate" {...checkProps("duplicate")}>
              <Sub id={`${uid}-duplicate-q`} className="check-q">{duplicate.flag}</Sub>
              <fieldset disabled={locked}>
                <legend className="sr-only">Duplicate order</legend>
                <div className="picks" onKeyDown={step}>
                  <label className="pick">
                    <input type="radio" name={`${uid}-dup`} checked={s.duplicate === "new"} onChange={() => act({ type: "duplicate", choice: "new" }, () => "Marked as a new order.")} />
                    <span>{duplicate.newOrder}</span>
                  </label>
                  <label className="pick">
                    <input type="radio" name={`${uid}-dup`} checked={s.duplicate === "stop"} onChange={() => act({ type: "duplicate", choice: "stop" }, () => "")} />
                    <span>{duplicate.stop}</span>
                  </label>
                </div>
              </fieldset>
            </Check>
          )}

          {s.sample === "cleaning" && (
            <Check key="purple" {...checkProps("purple")}>
              <Sub id={`${uid}-purple-q`} className="check-q">What is “the purple stuff”?</Sub>
              <fieldset disabled={locked}>
                <legend className="sr-only">The purple stuff</legend>
                <div className="picks">
                  <label className="pick">
                    <input type="radio" name={`${uid}-purple`} checked={s.purple === "degreaser"} onChange={() => act({ type: "purple", choice: "degreaser" }, () => "Purple Degreaser chosen. Enter a quantity.")} />
                    <span className="pick-words">
                      <span className="pick-name">{whole(purple.option.name)}</span>
                      <span className="soft"><Code>{purple.option.code}</Code></span>
                      <span className="num pick-price">{usd(purple.option.unitCents)}</span>
                    </span>
                  </label>
                  <label className="pick">
                    <input type="radio" name={`${uid}-purple`} checked={s.purple === "remove"} onChange={() => act({ type: "purple", choice: "remove" }, (n) => `Line removed. Ask the customer later. ${totalText(n)}`)} />
                    <span>Remove the line and ask the customer</span>
                  </label>
                </div>
                <div className="how-many">
                  <label htmlFor={`${uid}-qty`} className="field-label">How many?</label>
                  <input
                    id={`${uid}-qty`}
                    className="input num"
                    inputMode="numeric"
                    autoComplete="off"
                    disabled={locked || s.purple !== "degreaser"}
                    value={s.qtyInput}
                    aria-invalid={qtyErr ? true : undefined}
                    aria-describedby={`${uid}-qty-msg`}
                    onChange={(e) => act({ type: "qty", value: e.target.value })}
                    onBlur={() => { if (qty !== null) setSaid(`Quantity ${qty}. ${totalText(s)}`); }}
                  />
                  <p id={`${uid}-qty-msg`} className={qtyErr ? "err" : "hint"}>
                    {qtyErr ?? (s.purple === "remove" ? "No quantity needed. Nothing is sent from this demo." : "The email doesn’t say. Your team would ask. Here, try 2.")}
                  </p>
                </div>
              </fieldset>
            </Check>
          )}

        </div>

        <div className="order-ready">
          <div className="answer" data-testid="answer-line" data-empty={s.sample === "nursery" && !size ? "" : undefined}>
            {s.sample === "nursery" && <span ref={place} className="answer-art" aria-hidden="true">{size && <Picture crop={CONTAINER[size.code]} sizes="7rem" alt="" />}</span>}
            <div className="line"><Line {...answer()} /></div>
          </div>

          <div className="order-foot">
            <div className="order-total">
              <p>{sumLabel}</p>
              <p className="num" data-testid="order-total">{usd(sum.cents)}</p>
            </div>
            <div className="order-do">
              {/* Both keep their places after approval, so a second tap cannot land on “Start again” and lose the order. */}
              {!stopped && <button type="button" className="btn btn-primary approve" data-approved={s.approved ? "" : undefined} disabled={!ready} aria-describedby={`${uid}-why`} onClick={() => act({ type: "approve" })}>{s.approved ? "Approved" : "Approve"}</button>}
              <button type="button" className="btn btn-quiet" onClick={() => act({ type: "reset" }, () => "Started again with the nursery order.")}>Start again</button>
            </div>
            <div id={`${uid}-why`} className="order-why">
              <div ref={outcome} tabIndex={-1} className="outline-none">
                {s.approved && <div className="approved"><InkCheck /><p data-testid="approved">{APPROVED_TEXT}</p></div>}
                {stopped && <p data-testid="stopped"><b>Stopped as a duplicate. Nothing was approved.</b> Start again or pick another sample.</p>}
              </div>
              {!locked && (checks.length > 0
                ? <ul>{checks.map((c) => <li key={c}>{c}</li>)}</ul>
                : <p>Everything is checked. Approving is up to you.</p>)}
            </div>
          </div>

          <details className="fold matched" key={s.sample} open={full}>
            <summary>{matched} matched {matched === 1 ? "item" : "items"}<Chevron /></summary>
            <ul>{sample.lines.map((l) => <li key={l.code} className="line"><Line {...fixed(l)} /></li>)}</ul>
          </details>
          {(showLinks || s.approved) && <p className="order-next">Next, <Link className="link" href="/pricing">see pricing</Link> or <Link className="link" href="/contact">talk to us</Link>.</p>}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- it only ever repeats a picture the browser already has */}
      <img ref={ghost} className="ghost" alt="" aria-hidden="true" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" width={100} height={100} />
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}

const Chevron = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 5.5L8 11l5.5-5.5" /></svg>
);
