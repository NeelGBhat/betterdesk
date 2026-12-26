"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useId, useReducer, useRef, useState } from "react";
import { InkCheck, Tick } from "./InkCheck";
import { Picture, type CropName } from "./Picture";
import { track } from "@/lib/analytics";
import { moves } from "@/lib/moves";
import { APPROVED_TEXT, CHANGED, DEMO_LABEL_TEXT, SAMPLE_ORDER, SAMPLES, whole, type FixedLine, type SampleId } from "@/lib/demo/fixtures";
import {
  canApprove, fresh, isHeld, isLocked, isStopped, reduce, remainingChecks, revised, revisionError, total,
  type DemoAction, type DemoState,
} from "@/lib/demo/state";
import { guide, IF_APPROVED, stepOf, STEPS, WHY } from "@/lib/demo/guide";
import { bring } from "@/lib/bring";
import { count as units } from "@/lib/demo/catalog";
import { usd } from "@/lib/pricing";
import { sampleFrom, SERVICES, UNTOUCHED } from "@/lib/services";

type CheckId = "maple" | "bundles" | "revision" | "count";
type Mark = { phrase: string; check?: CheckId; done?: boolean };

const { maple } = SAMPLES.nursery;
const { bundle } = SAMPLES.packaging;
const { revision } = SAMPLES.cleaning;
const CONTAINER: Record<(typeof maple.options)[number]["code"], CropName> = { "MAP-15": "pot15", "MAP-24": "box24" };

function marksFor(s: DemoState): Mark[] {
  const lines = (l: readonly FixedLine[]): Mark[] => l.map(({ phrase }) => ({ phrase }));
  if (s.sample === "nursery") return [...lines(SAMPLES.nursery.lines), { phrase: maple.phrase, check: "maple", done: s.maple !== null }, { phrase: SAMPLES.nursery.wanted.phrase }];
  if (s.sample === "packaging") return [{ phrase: bundle.phrase, check: "bundles", done: s.bundlesConfirmed }, ...lines(SAMPLES.packaging.lines)];
  // The new count has a question of its own only once somebody has said this is a change.
  return [
    { phrase: revision.reference, check: "revision", done: s.revision !== null },
    { phrase: revision.change, check: s.revision === "change" ? "count" : "revision", done: revised(s) !== null },
    { phrase: SAMPLES.cleaning.wanted.phrase },
    { phrase: revision.before },
    { phrase: revision.item },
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
const fixed = (l: Pick<FixedLine, "phrase" | "code" | "name" | "qty" | "unit" | "unitCents">, glue = " ") => ({
  phrase: l.phrase,
  item: <><Code>{l.code}</Code>{glue}{whole(l.name)}</>,
  math: <><span className="sr-only">Quantity </span>{l.unit ? units(l.qty, l.unit) : l.qty} × <span className="sr-only">price </span>{usd(l.unitCents)}</>,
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

type Props = {
  /** The order that is open when nobody has asked for another. Each page starts with the one it is about. */
  initial: SampleId;
  headingLevel?: 2 | 3;
  showLinks?: boolean;
  /** The page has just shown the whole nursery email, so here it is quoted, with the full text one press away. */
  told?: boolean;
  /** The small print about sizes is open from the start. */
  full?: boolean;
  /** Its own place on a page that shows several examples. */
  id?: string;
  /** Just the one order. The others are on the demo page. */
  solo?: boolean;
};

export function OrderDemo({ initial, headingLevel = 2, showLinks = false, told = false, full = false, id, solo = false }: Props) {
  const [s, send] = useReducer(reduce, undefined, () => fresh(initial));
  const [said, setSaid] = useState("");
  const [lit, setLit] = useState<CheckId | null>(null);
  const [typing, setTyping] = useState(false);
  const pause = useRef(0);
  const started = useRef(false);
  const completed = useRef(false);
  const root = useRef<HTMLElement | null>(null);
  const tabs = useRef<Partial<Record<SampleId, HTMLButtonElement | null>>>({});
  const row = useRef<HTMLDivElement | null>(null);
  const thumb = useRef<HTMLElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const before = useRef<SampleId>(initial);
  const outcome = useRef<HTMLDivElement | null>(null), draft = useRef<HTMLDivElement | null>(null);
  const place = useRef<HTMLSpanElement | null>(null);
  const sheet = useRef<HTMLDivElement | null>(null);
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
  const held = isHeld(s);
  const qty = revised(s);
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
    if (a.type !== "qty") { clearTimeout(pause.current); setTyping(false); }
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
    // After a tap the page stays where it is. By keyboard the button that now has the focus has to be on the screen.
    if (a.type === "reset") requestAnimationFrame(() => { const to = tabs.current[next.sample] ?? body.current?.querySelector("input") ?? null; if (document.documentElement.dataset.input === "keys") bring(to); else to?.focus({ preventScroll: true }); });
    if ((a.type === "approve" && next.approved) || (a.type === "revision" && a.choice === "stop")) {
      requestAnimationFrame(() => bring(outcome.current));
    }
    // The button that was pressed is gone, so the reading place moves to what it wrote.
    if (a.type === "ask-bundles") requestAnimationFrame(() => bring(draft.current));
  }

  // An address like /demo#sample-packaging opens that order: on arrival, with Back, and from a link on this page. It is not yet somebody trying the demo.
  const open = useEffectEvent(() => {
    const named = sampleFrom(location.hash);
    if (!named || named === s.sample) return;
    trip.current?.cancel();
    started.current = completed.current = false;
    setLit(null);
    setTyping(false);
    setSaid("");
    send({ type: "select", sample: named });
  });
  useEffect(() => {
    const named = () => open();
    const arrived = requestAnimationFrame(named);
    window.addEventListener("hashchange", named);
    return () => { cancelAnimationFrame(arrived); window.removeEventListener("hashchange", named); clearTimeout(pause.current); };
  }, []);

  /** The order, brought onto the screen when a choice has just added something to it. The keyboard's place stays on the choice. */
  const show = () => requestAnimationFrame(() => sheet.current?.scrollIntoView({ block: "nearest", behavior: moves() ? "smooth" : "instant" }));

  /** A count is judged when the typing stops, not halfway through "10". */
  function count(value: string) {
    clearTimeout(pause.current);
    setTyping(true);
    setSaid(""); // The same mistake twice is said twice.
    act({ type: "qty", value });
    pause.current = window.setTimeout(() => settle(value), 600);
  }
  function settle(value: string) {
    clearTimeout(pause.current);
    setTyping(false);
    if (value.trim() !== "") setSaid(revisionError(value) ?? `${revision.now} boxes. ${usd(revision.was * revision.unitCents)} becomes ${usd(revision.now * revision.unitCents)}.`);
  }

  /** “Stop” ends the order at once, so the arrow keys only move between these. The space bar chooses. */
  function step(e: React.KeyboardEvent<HTMLElement>) {
    if (!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll("input")], by = /Down|Right/.test(e.key) ? 1 : -1;
    all[(all.indexOf(e.target as HTMLInputElement) + by + all.length) % all.length].focus();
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
    if (s.sample === "nursery") return size ? fixed({ ...size, phrase: maple.phrase, qty: maple.qty }) : { phrase: maple.phrase, item: <span className="soft font-normal">No size chosen yet</span> };
    if (s.sample === "packaging") return bundle.qty === null ? { phrase: bundle.phrase } : fixed({ ...bundle, qty: bundle.qty }, ", ");
    return fixed({ ...revision, phrase: revision.item, qty: qty ?? revision.was });
  }

  const qtyErr = !typing && s.qtyInput.trim() !== "" ? revisionError(s.qtyInput) : null;
  const quoted = told && s.sample === "nursery";
  const sumLabel = s.sample === "nursery" ? (sum.partial ? "Subtotal before the maple" : "Total")
    : s.sample === "packaging" ? (s.bundlesConfirmed ? "Total" : `Total with ${bundle.qty} bundles`)
    : qty === null ? "Yesterday’s order" : s.approved ? "PO 7731" : "PO 7731 with the change";

  return (
    <section ref={root} id={id} tabIndex={id ? -1 : undefined} aria-labelledby={`${uid}-title`} className={`order demo ${id ? "example" : ""}`}>
      <div className="order-bar">
        <H id={`${uid}-title`} className="order-label">{DEMO_LABEL_TEXT}</H>
        {!solo && (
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
        )}
      </div>

      <div className="order-guide">
        <ol className="order-steps">
          {STEPS.map((name, i) => <li key={name} data-done={i < stepOf(s) ? "" : undefined} aria-current={i === stepOf(s) ? "step" : undefined}><svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.5 3 3 6-6.5" /></svg>{name}{i < stepOf(s) && <span className="sr-only">, done</span>}</li>)}
        </ol>
        <p data-testid="guide">{guide(s)}</p>
      </div>

      <div ref={body} className="order-body" data-sample={s.sample}>
        <div className="order-ask">
          <Sub className="cell-name">Email from {sample.from}</Sub>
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
              <p className="check-why">{WHY.nursery}</p>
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
              {!locked && <p className="hint">If you aren’t sure, leave it open and ask Dana.</p>}
              <details className="fold fold-small" open={full}>
                <summary>About the sizes<Chevron /></summary>
                <p className="hint">The pictures show the container, not the height of the tree.</p>
              </details>
            </Check>
          )}

          {s.sample === "packaging" && (
            <Check key="bundles" {...checkProps("bundles")}>
              <Sub id={`${uid}-bundles-q`} className="check-q">They want {bundle.requested} boxes. Is {bundle.qty} bundles right?</Sub>
              <p className="equation num">{bundle.requested} boxes ÷ {bundle.perBundle} in a bundle = {bundle.qty} bundles</p>
              <p className="check-why">{WHY.packaging}</p>
              {/* The answer keeps its place and says what was answered. Pressed again, it takes the answer back. */}
              <div className="answers">
                <button type="button" className={`btn ${s.bundlesConfirmed ? "btn-quiet" : "btn-primary"} yes`} aria-pressed={s.bundlesConfirmed} disabled={locked} onClick={() => act({ type: "bundles", confirmed: !s.bundlesConfirmed }, (n) => (n.bundlesConfirmed ? `${bundle.qty} bundles confirmed. You can approve the order.` : "Answer taken back."))}>{s.bundlesConfirmed && <Tick />}Yes, {bundle.qty} bundles</button>
                {!locked && !s.asked && !s.bundlesConfirmed && <button type="button" className="btn btn-quiet" onClick={() => act({ type: "ask-bundles" }, () => `On hold. Here is a draft question. ${UNTOUCHED}`)}>Ask the customer</button>}
              </div>
              {s.asked && (
                <div ref={draft} tabIndex={-1} className="mt-4 outline-none" data-testid="bundle-question">
                  <p className="soft small">A draft question for the customer. It hasn’t been sent.</p>
                  <p className="draft">“{bundle.question}”</p>
                </div>
              )}
            </Check>
          )}

          {s.sample === "cleaning" && (
            <Check key="revision" {...checkProps("revision")}>
              <Sub id={`${uid}-revision-q`} className="check-q">PO 7731 is already open. What should happen to it?</Sub>
              <p className="check-why">{WHY.cleaning}</p>
              <fieldset disabled={locked}>
                <legend className="sr-only">What should happen to PO 7731</legend>
                <div className="picks picks-lead" onKeyDown={step}>
                  <label className="pick">
                    <input type="radio" autoComplete="off" name={`${uid}-rev`} checked={s.revision === "change"} onChange={() => { act({ type: "revision", choice: "change" }, () => "You’re changing PO 7731. Enter the new total on the order."); show(); }} />
                    <span>Change PO&nbsp;7731</span>
                  </label>
                  <label className="pick">
                    <input type="radio" autoComplete="off" name={`${uid}-rev`} checked={stopped} onChange={() => act({ type: "revision", choice: "stop" }, () => "")} />
                    <span>Ignore it as a duplicate</span>
                  </label>
                  <label className="pick">
                    <input type="radio" autoComplete="off" name={`${uid}-rev`} checked={held} onChange={() => act({ type: "revision", choice: "ask" }, () => `On hold. PO 7731 stays at ${revision.was} boxes. ${UNTOUCHED}`)} />
                    <span>Ask the customer</span>
                  </label>
                </div>
              </fieldset>
              {held && (
                <div className="mt-4" data-testid="revision-question">
                  <p className="soft small">A draft question for the customer. It hasn’t been sent.</p>
                  <p className="draft">“{revision.question}”</p>
                </div>
              )}
            </Check>
          )}
        </div>

        <div ref={sheet} className="order-ready">
          <Sub className="cell-name">{s.sample === "cleaning" ? "The order BetterDesk found" : "The order BetterDesk prepared"}</Sub>
          <div className="answer" data-testid="answer-line" data-empty={s.sample === "nursery" && !size ? "" : undefined}>
            {s.sample === "nursery" && <span ref={place} className="answer-art" aria-hidden="true">{size && <Picture crop={CONTAINER[size.code]} sizes="7rem" alt="" />}</span>}
            {s.sample === "cleaning" && <span className="answer-art"><Picture crop="glove" sizes="7rem" alt="" /></span>}
            <div className="line"><Line {...answer()} /></div>
          </div>
          {(sample.lines.length > 0 || sample.wanted) && (
            <ul key={s.sample} className="matched" aria-label="The rest of the order">
              {sample.lines.map((l) => <li key={l.code} className="line"><Line {...fixed(l)} /></li>)}
              {/* The day they need it is part of the order too. */}
              {sample.wanted && <li className="line" data-testid="wanted"><Line phrase={sample.wanted.phrase} item={`Wanted by ${sample.wanted.day}`} /></li>}
            </ul>
          )}

          {/* The new total is written on the order, right above what it does to the price. */}
          {s.sample === "cleaning" && s.revision === "change" && (
            <Check key="count" {...checkProps("count")}>
              <Sub id={`${uid}-count-q`} className="check-q"><label htmlFor={`${uid}-qty`}>How many boxes should the order show now?</label></Sub>
              <div className="how-many">
                <input
                  id={`${uid}-qty`}
                  className="input num"
                  inputMode="numeric"
                  autoComplete="off"
                  disabled={locked}
                  value={s.qtyInput}
                  aria-invalid={qtyErr ? true : undefined}
                  aria-describedby={`${uid}-qty-unit ${uid}-qty-msg`}
                  onChange={(e) => count(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") settle(e.currentTarget.value); }}
                  onBlur={(e) => { if (typing) settle(e.currentTarget.value); }}
                />
                <span id={`${uid}-qty-unit`}>boxes</span>
                <p id={`${uid}-qty-msg`} className={qtyErr ? "err" : "hint"}>
                  {qtyErr ?? (qty === null ? `Yesterday’s order had ${revision.was}. Today they wrote “${revision.change}.”` : <span><Tick />{revision.now - revision.was} more than yesterday.</span>)}
                </p>
              </div>
              <p className="hint">On a real order BetterDesk would fill this in and you’d check it. Here you type it, so you can see what a wrong number does.</p>
            </Check>
          )}

          <div className="order-foot">
            <div className="order-total" data-stacked={s.sample === "cleaning" ? "" : undefined}>
              <p>{sumLabel}</p>
              {s.sample === "cleaning" && qty !== null && !s.approved
                ? <p className="num was-now" data-testid="order-total"><s><span className="sr-only">Was </span>{usd(revision.was * revision.unitCents)}</s> <span><span className="sr-only">, now </span>{usd(sum.cents)}</span></p>
                : <p className="num" data-testid="order-total">{usd(sum.cents)}</p>}
              {/* This line is there from the start, so nothing below it moves while somebody types. */}
              {s.sample === "cleaning" && <p className="differs num" data-testid="difference">{qty === null ? "No change yet" : `${revision.now - revision.was} more boxes, ${usd((revision.now - revision.was) * revision.unitCents)} more`}</p>}
            </div>
            <div className="order-do">
              {/* Both keep their places after approval, so a second tap cannot land on “Start again” and lose the order. */}
              {!stopped && <button type="button" className="btn btn-primary approve" data-approved={s.approved ? "" : undefined} disabled={!ready} aria-describedby={`${uid}-why`} onClick={() => act({ type: "approve" })}><span data-label={s.sample === "cleaning" ? "Approve change" : "Approve order"}>{s.approved ? "Approved" : s.sample === "cleaning" ? "Approve change" : "Approve order"}</span></button>}
              <button type="button" className="link again" onClick={() => act({ type: "reset" }, () => "Started this order again.")}>Start again</button>
            </div>
            <div id={`${uid}-why`} className="order-why">
              <div ref={outcome} tabIndex={-1} className="outline-none">
                {s.approved && <div className="approved"><InkCheck /><p data-testid="approved">{s.sample === "cleaning" ? <>{CHANGED.lead} <span className="soft font-normal">{CHANGED.rest}</span></> : APPROVED_TEXT}</p></div>}
                {stopped && <p data-testid="stopped"><b>Ignored as a duplicate. Nothing was approved.</b> PO 7731 still shows {revision.was} boxes, but the email asked for {revision.now}.</p>}
              </div>
              {held && <p data-testid="held"><b>On hold.</b> {s.sample === "cleaning" ? <>PO 7731 stays at {revision.was} boxes until the customer answers.</> : <>PO {SAMPLES.packaging.po} waits for the customer’s answer. If you hear back, confirm the count above.</>} {UNTOUCHED}</p>}
              {!locked && !held && (checks.length > 0
                ? <ul>{checks.map((c) => <li key={c}>{c}</li>)}</ul>
                : <p className="font-normal">{IF_APPROVED}</p>)}
            </div>
          </div>

          {s.approved ? <p className="order-next">Next, {NEXT[s.sample] === "packaging"
            ? <button type="button" className="link" onClick={() => { act({ type: "select", sample: "packaging" }, () => "Packaging sample order."); requestAnimationFrame(() => tabs.current.packaging?.focus()); }}>check an order for 300 boxes</button>
            : NEXT[s.sample] === "quotes" ? <a className="link" href={SERVICES.quotes.href}>see the quote that came first</a>
            : <a className="link" href={SERVICES.bills.href}>check a supplier’s bill</a>} or <Link className="link" href="/pricing">see pricing</Link>.</p>
          : showLinks && <p className="order-next">Next, <Link className="link" href="/pricing">see pricing</Link> or <a className="link" href="/workflows">follow this order through the office</a>.</p>}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- it only ever repeats a picture the browser already has */}
      <img ref={ghost} className="ghost" alt="" aria-hidden="true" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" width={100} height={100} />
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}

/** After an approval there is one quiet way on. Nothing opens by itself. */
const NEXT = { nursery: "packaging", packaging: "quotes", cleaning: "bills" } as const satisfies Record<SampleId, string>;

const Chevron = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 5.5L8 11l5.5-5.5" /></svg>
);
