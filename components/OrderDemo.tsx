"use client";

import Link from "next/link";
import { useEffect, useId, useReducer, useRef, useState } from "react";
import { RoundPot, WoodBox } from "./Containers";
import { InkCheck, Tick } from "./InkCheck";
import { World } from "./World";
import { track } from "@/lib/analytics";
import { moves } from "@/lib/moves";
import { APPROVED_TEXT, DEMO_LABEL_TEXT, SAMPLE_ORDER, SAMPLES, whole, type FixedLine, type SampleId } from "@/lib/demo/fixtures";
import {
  canApprove, fresh, isStopped, parseQty, qtyError, reduce, remainingChecks, total,
  type DemoAction, type DemoState, type MapleChoice,
} from "@/lib/demo/state";
import { usd } from "@/lib/pricing";

type CheckId = "maple" | "bundles" | "purple" | "duplicate";
type Mark = { phrase: string; check?: CheckId; done?: boolean };

const purpleDone = (s: DemoState) => s.purple === "remove" || (s.purple === "degreaser" && parseQty(s.qtyInput) !== null);

function marksFor(s: DemoState): Mark[] {
  const lines = (l: readonly FixedLine[]): Mark[] => l.map(({ phrase }) => ({ phrase }));
  if (s.sample === "nursery") return [...lines(SAMPLES.nursery.lines), { phrase: SAMPLES.nursery.maple.phrase, check: "maple", done: s.maple !== null }];
  if (s.sample === "packaging") return [{ phrase: SAMPLES.packaging.bundle.phrase, check: "bundles", done: s.bundlesConfirmed }, ...lines(SAMPLES.packaging.lines)];
  return [
    { phrase: SAMPLES.cleaning.duplicate.phrase, check: "duplicate", done: s.duplicate === "new" },
    ...lines(SAMPLES.cleaning.lines),
    { phrase: SAMPLES.cleaning.purple.phrase, check: "purple", done: purpleDone(s) },
  ];
}

const Code = ({ children }: { children: React.ReactNode }) => <span className="num" translate="no">{children}</span>;

function Line({ phrase, item, qty, price, sum }: { phrase: string; item: React.ReactNode; qty: string; price: string; sum: string }) {
  return (
    <li className="line">
      <p className="line-said"><span className="sr-only">From the email: </span>“{phrase}”</p>
      <p className="line-item">{item}</p>
      <p className="line-math num"><span className="sr-only">Quantity </span>{qty} × <span className="sr-only">price </span>{price}</p>
      <p className="line-sum num"><span className="sr-only">Line total </span>{sum}</p>
    </li>
  );
}

const fixed = (l: FixedLine) => (
  <Line key={l.code} phrase={l.phrase} item={<><Code>{l.code}</Code> {whole(l.name)}</>} qty={String(l.qty)} price={usd(l.unitCents)} sum={usd(l.qty * l.unitCents)} />
);

/** A line that still needs a person, or was taken out by one. It keeps its place, so the list never jumps when it is answered. */
const Waiting = ({ phrase, item, note, open = true }: { phrase: string; item: React.ReactNode; note: string; open?: boolean }) => (
  <li className="line" data-open={open ? "" : undefined}>
    <p className="line-said"><span className="sr-only">From the email: </span>“{phrase}”</p>
    <p className="line-item">{item}</p>
    <p className="line-note">{note}</p>
  </li>
);

/** One question about the order. The amber words in the email lead here. */
function Check({ done, lit, onLeave, children, ...rest }: { id: string; "aria-labelledby": string; done: boolean; lit: boolean; onLeave: () => void; children: React.ReactNode }) {
  return (
    <div {...rest} role="group" tabIndex={-1} className="check" data-done={done ? "" : undefined} data-lit={lit ? "" : undefined} onBlur={onLeave}>
      {children}
    </div>
  );
}

export function OrderDemo({ headingLevel = 2, showLinks = false, picture = false, onSample, onMaple }: {
  headingLevel?: 2 | 3; showLinks?: boolean; picture?: boolean; onSample?: (id: SampleId) => void; onMaple?: (code: MapleChoice | null) => void;
}) {
  const [s, send] = useReducer(reduce, undefined, () => fresh("nursery"));
  const [said, setSaid] = useState("");
  const [lit, setLit] = useState<CheckId | null>(null);
  const started = useRef(false);
  const completed = useRef(false);
  const root = useRef<HTMLElement | null>(null);
  const tabs = useRef<Partial<Record<SampleId, HTMLButtonElement | null>>>({});
  const row = useRef<HTMLDivElement | null>(null);
  const rule = useRef<HTMLSpanElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const before = useRef<SampleId>("nursery");
  const outcome = useRef<HTMLDivElement | null>(null);
  const approve = useRef<HTMLButtonElement | null>(null);
  const travel = useRef<HTMLSpanElement | null>(null);
  const trip = useRef<Animation | null>(null);
  const uid = useId();
  const H = `h${headingLevel}` as "h2" | "h3";
  const Sub = `h${headingLevel + 1}` as "h3" | "h4";

  const sample = SAMPLES[s.sample];
  const stopped = isStopped(s);
  const locked = s.approved || stopped;
  const checks = remainingChecks(s);
  const sum = total(s);
  const ready = canApprove(s);

  // One rule sits under the chosen order and moves to the next. Until it is measured, a plain underline does the job.
  useEffect(() => {
    const box = row.current, bar = rule.current, label = tabs.current[s.sample]?.firstElementChild;
    if (!box || !bar || !(label instanceof HTMLElement)) return;
    const place = () => {
      const a = label.getBoundingClientRect(), o = box.getBoundingClientRect();
      bar.style.transform = `translate(${a.left - o.left}px, ${a.bottom - o.bottom}px) scaleX(${a.width})`;
    };
    place();
    const shown = requestAnimationFrame(() => { box.dataset.ruled = ""; });
    const size = new ResizeObserver(place);
    size.observe(box);
    size.observe(label);
    return () => { cancelAnimationFrame(shown); size.disconnect(); };
  }, [s.sample]);

  // The next order comes in from the side its name is on. The words are already the new ones; only their place moves.
  useEffect(() => {
    const from = before.current;
    before.current = s.sample;
    if (from === s.sample || !moves()) return;
    const x = SAMPLE_ORDER.indexOf(s.sample) > SAMPLE_ORDER.indexOf(from) ? 8 : -8;
    const slide = [...(body.current?.querySelectorAll(".letter, .order-lines ul, .check-in") ?? [])].map((el) =>
      el.animate([{ opacity: 0.6, transform: `translateX(${x}px)` }, { opacity: 1, transform: "none" }], { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }));
    return () => slide.forEach((m) => m.cancel());
  }, [s.sample]);

  // The travelling rule is aimed at one place on the screen. If the window changes shape, it stops.
  useEffect(() => {
    const stop = () => trip.current?.cancel();
    window.addEventListener("resize", stop);
    return () => window.removeEventListener("resize", stop);
  }, []);

  function act(a: DemoAction, announce?: (next: DemoState) => string) {
    if (a.type === "select" || a.type === "reset") {
      started.current = false;
      completed.current = false;
      trip.current?.cancel();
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
    if (next.sample !== s.sample) onSample?.(next.sample);
    if (next.maple !== s.maple) onMaple?.(next.maple);
    if (announce) setSaid(announce(next));
    if (a.type === "reset") requestAnimationFrame(() => tabs.current.nursery?.focus());
    if ((a.type === "approve" && next.approved) || (a.type === "duplicate" && a.choice === "stop")) {
      requestAnimationFrame(() => outcome.current?.focus());
    }
  }

  /** The amber rule under the words travels to the check they belong to, but only when both are on screen. */
  function lead(from: HTMLElement, id: CheckId) {
    const to = document.getElementById(`${uid}-${id}`), box = root.current, dot = travel.current;
    trip.current?.cancel();
    if (!to || !box || !dot || !moves() || !window.matchMedia("(min-width: 56rem)").matches) return;
    const rects = from.getClientRects();
    const a = rects[rects.length - 1], b = to.getBoundingClientRect(), o = box.getBoundingClientRect();
    if (a.top < 0 || a.bottom > innerHeight || b.top < 0 || b.top + 48 > innerHeight) return;
    trip.current = dot.animate(
      [
        { opacity: 1, transform: `translate(${a.left - o.left}px, ${a.bottom - o.top - 4}px) scale(${a.width}, 2)` },
        { opacity: 1, transform: `translate(${a.left - o.left}px, ${b.top - o.top}px) scale(${a.width}, 2)`, offset: 0.8 },
        { opacity: 0, transform: `translate(${b.left - o.left}px, ${b.top - o.top}px) scale(${b.width}, 2)` },
      ],
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  function follow(e: React.MouseEvent<HTMLAnchorElement>, id: CheckId) {
    e.preventDefault();
    const to = document.getElementById(`${uid}-${id}`);
    if (!to) return;
    const r = to.getBoundingClientRect();
    lead(e.currentTarget, id);
    to.focus({ preventScroll: true });
    setLit(id); // After the focus: leaving the words clears the mark.
    if (r.top < 0 || r.bottom > innerHeight) to.scrollIntoView({ block: r.height > innerHeight * 0.8 ? "start" : "nearest", behavior: moves() ? "smooth" : "instant" });
  }

  const totalText = (n: DemoState) => {
    const t = total(n);
    return `${t.partial ? "Subtotal" : "Total"} ${usd(t.cents)}.`;
  };

  /** The customer's words, unchanged. Words with a question link to their check. */
  function letter() {
    const text = sample.email;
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
          onClick={(e) => follow(e, id)}
        >
          {m.phrase}
          <span className="sr-only">{m.done ? " (checked)" : " (needs checking)"}</span>
        </a>
      ) : <span key={m.phrase} className="said">{m.phrase}</span>);
      at = i + m.phrase.length;
    }
    parts.push(text.slice(at));
    return parts;
  }

  const checkProps = (id: CheckId, done: boolean) => ({
    id: `${uid}-${id}`,
    "aria-labelledby": `${uid}-${id}-q`,
    done,
    lit: lit === id,
    onLeave: () => setLit((l) => (l === id ? null : l)),
  });

  const maple = SAMPLES.nursery.maple;
  const size = maple.options.find((o) => o.code === s.maple);
  const bundle = SAMPLES.packaging.bundle;
  const { purple, duplicate } = SAMPLES.cleaning;
  const qty = parseQty(s.qtyInput);
  /** Every line of the email, in its order, so what is listed always adds up to the total. */
  function lines() {
    const rows = sample.lines.map(fixed);
    if (s.sample === "nursery") {
      rows.push(size
        ? fixed({ phrase: maple.phrase, code: size.code, name: size.name, qty: maple.qty, unitCents: size.unitCents })
        : <Waiting key="maple" phrase={maple.phrase} item="Not matched yet" note="Needs a size" />);
    } else if (s.sample === "packaging") {
      rows.unshift(<Line key={bundle.code} phrase={bundle.phrase} item={<><Code>{bundle.code}</Code>, {bundle.name}</>} qty={String(bundle.qty)} price={usd(bundle.unitCents)} sum={usd(bundle.qty * bundle.unitCents)} />);
    } else if (s.purple === "degreaser" && qty !== null) {
      rows.push(fixed({ phrase: purple.phrase, code: purple.option.code, name: purple.option.name, qty, unitCents: purple.option.unitCents }));
    } else {
      rows.push(s.purple === "remove"
        ? <Waiting key="purple" phrase={purple.phrase} item="Removed from this order" note="Ask the customer" open={false} />
        : <Waiting key="purple" phrase={purple.phrase} item={s.purple ? <><Code>{purple.option.code}</Code> {whole(purple.option.name)}</> : "Not matched yet"} note={s.purple ? "Needs a quantity" : "Needs an answer"} />);
    }
    return rows;
  }

  /** On a phone the total and the button are well below the choice, so the panel carries both. It is always there, so nothing below it moves. */
  const next = (
    <p className="check-next">
      <span>
        {stopped ? "Nothing was approved." : <>{sum.partial ? "Subtotal" : "Total"} <b className="num">{usd(sum.cents)}</b>{ready || s.approved ? "." : " so far."}</>}
        {s.approved && " Approved."}
      </span>
      {ready && <button type="button" className="link" onClick={() => { approve.current?.focus({ preventScroll: true }); approve.current?.scrollIntoView({ block: "center", behavior: moves() ? "smooth" : "instant" }); }}>Go to Approve</button>}
    </p>
  );
  const qtyErr = s.purple === "degreaser" && s.qtyInput.trim() !== "" ? qtyError(s.qtyInput) : null;

  return (
    <section ref={root} aria-labelledby={`${uid}-title`} className="order paper on-photo demo">
      <div className="order-bar">
        <H id={`${uid}-title`} className="order-label">{DEMO_LABEL_TEXT}</H>
        <div ref={row} role="group" aria-label="Sample order" className="samples">
          {SAMPLE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              ref={(el) => { tabs.current[id] = el; }}
              aria-pressed={s.sample === id}
              onClick={() => act({ type: "select", sample: id }, () => `${SAMPLES[id].tab} sample order.`)}
              className="sample"
            >
              <span data-label={SAMPLES[id].tab}>{SAMPLES[id].tab}</span>
            </button>
          ))}
          <span ref={rule} className="sample-rule" aria-hidden="true" />
        </div>
      </div>

      <div ref={body} className="order-body" data-sample={s.sample}>
        <div className="order-cell order-email">
          <Sub className="font-semibold"><span className="sr-only">Email from </span>{sample.from}</Sub>
          <p className="letter mt-2" data-testid="demo-email">{letter()}</p>
          <noscript><p className="hint mt-3">Turn on JavaScript to choose a size and approve this order.</p></noscript>
          {picture && (
            <div className="relative mt-6 hidden aspect-[1.6] min-[56rem]:block"><World sample={s.sample} focus={s.maple} sizes="28rem" phone={false} /></div>
          )}
        </div>

        {s.sample === "nursery" && (
          <Check key="maple" {...checkProps("maple", !!size)}>
            <div className="check-in">
              <div className="check-ask" data-testid="maple-line">
                <p className="soft">“{maple.phrase}”</p>
                <p className="check-flag">{size ? <><Code>{size.code}</Code> {size.name}</> : maple.flag}</p>
                <Sub id={`${uid}-maple-q`} className="check-q">{size ? "You chose this maple." : "Which maple did Dana mean?"}</Sub>
              </div>
              <div className="check-do">
                <fieldset disabled={locked}>
                  <legend className="sr-only">Maple size</legend>
                  <div className="picks">
                    {maple.options.map((o) => (
                      <label key={o.code} className="pick">
                        <input
                          type="radio"
                          name={`${uid}-maple`}
                          checked={s.maple === o.code}
                          onChange={() => act({ type: "maple", choice: o.code }, (n) => `${o.name} chosen at ${usd(o.unitCents)}. ${totalText(n)}`)}
                        />
                        <span className="leading-snug">
                          <span className="font-semibold"><Code>{o.code}</Code></span>
                          <span className="block">{whole(o.name)}</span>
                          <span className="num block font-semibold">{usd(o.unitCents)}</span>
                        </span>
                        {o.code === "MAP-15" ? <RoundPot className="pick-art" /> : <WoodBox className="pick-art" />}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p className="hint">The outlines show the container, not the height of the tree.</p>
                {next}
              </div>
            </div>
          </Check>
        )}

        {s.sample === "packaging" && (
          <Check key="bundles" {...checkProps("bundles", s.bundlesConfirmed)}>
            <div className="check-in">
              <div className="check-ask">
                <p className="soft">“{bundle.phrase}”</p>
                <p className="font-semibold"><Code>{bundle.code}</Code>, {bundle.name}</p>
                <p className="check-flag">{s.bundlesConfirmed ? <><Tick />You confirmed 12 bundles.</> : bundle.flag}</p>
              </div>
              <div className="check-do">
                <Sub id={`${uid}-bundles-q`} className="check-q !mt-0">300 boxes make 12 bundles of 25.</Sub>
                <p className="num mt-2">{bundle.requested} ÷ {bundle.perBundle} = {bundle.qty} bundles</p>
                <fieldset disabled={locked} className="mt-4 max-w-[24rem]">
                  <legend className="sr-only">Bundles</legend>
                  <label className="pick">
                    <input type="checkbox" checked={s.bundlesConfirmed} onChange={(e) => act({ type: "bundles", confirmed: e.target.checked }, () => (e.target.checked ? "12 bundles confirmed." : "Confirmation removed."))} />
                    <span>Yes, 12 bundles is right</span>
                  </label>
                </fieldset>
                {next}
              </div>
            </div>
          </Check>
        )}

        {s.sample === "cleaning" && (
          <Check key="duplicate" {...checkProps("duplicate", s.duplicate !== null)}>
            <div className="check-in">
              <Sub id={`${uid}-duplicate-q`} className="check-ask check-q !mt-0">{duplicate.flag}</Sub>
              <div className="check-do">
                <fieldset disabled={locked}>
                  <legend className="sr-only">Duplicate order</legend>
                  <div className="picks">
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
              </div>
            </div>
          </Check>
        )}

        {s.sample === "cleaning" && (
          <Check key="purple" {...checkProps("purple", purpleDone(s))}>
            <div className="check-in">
              <div className="check-ask">
                <p className="soft">“{purple.phrase}”</p>
                <p className="check-flag">
                  {s.purple === "remove" ? "Removed from this order. Marked to ask the customer."
                    : s.purple === "degreaser" ? <><Code>{purple.option.code}</Code> {purple.option.name}</>
                    : purple.flag}
                </p>
                <Sub id={`${uid}-purple-q`} className="check-q">
                  {s.purple === "remove" ? "Ask the customer first." : s.purple === "degreaser" ? "Matched to the degreaser." : "What is the purple stuff?"}
                </Sub>
              </div>
              <div className="check-do">
                <fieldset disabled={locked}>
                  <legend className="sr-only">The purple stuff</legend>
                  <div className="picks">
                    <label className="pick">
                      <input type="radio" name={`${uid}-purple`} checked={s.purple === "degreaser"} onChange={() => act({ type: "purple", choice: "degreaser" }, () => "Purple Degreaser chosen. Enter a quantity.")} />
                      <span className="leading-snug">
                        <span className="font-semibold"><Code>{purple.option.code}</Code></span>
                        <span className="block">{purple.option.name}</span>
                        <span className="num block font-semibold">{usd(purple.option.unitCents)}</span>
                      </span>
                    </label>
                    <label className="pick">
                      <input type="radio" name={`${uid}-purple`} checked={s.purple === "remove"} onChange={() => act({ type: "purple", choice: "remove" }, (n) => `Line removed and marked to ask the customer. ${totalText(n)}`)} />
                      <span className="leading-snug">Remove the line and ask the customer</span>
                    </label>
                  </div>
                  <div className="mt-4">
                    <label htmlFor={`${uid}-qty`} className="field-label">How many?</label>
                    <input
                      id={`${uid}-qty`}
                      className="input num max-w-[9rem]"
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
                      {qtyErr ?? (s.purple === "remove" ? "No quantity needed. Nothing is sent from this demo." : "The email doesn't say. Enter the number the customer gives you.")}
                    </p>
                  </div>
                </fieldset>
                {next}
              </div>
            </div>
          </Check>
        )}

        <div className="order-cell order-lines">
          <Sub className="font-semibold">Matched to your item codes</Sub>
          <ul className="mt-1">{lines()}</ul>
        </div>

        <div className="order-cell order-foot">
          <div id={`${uid}-why`} className="open-checks">
            <div ref={outcome} tabIndex={-1} className="outline-none">
              {s.approved && (
                <div className="flex items-center gap-4">
                  <InkCheck />
                  <p className="font-semibold leading-snug" data-testid="approved">{APPROVED_TEXT}</p>
                </div>
              )}
              {stopped && (
                <p className="font-semibold leading-snug" data-testid="stopped">
                  Stopped as a duplicate. Nothing was approved.
                  <span className="soft block font-normal">Start again or pick another sample.</span>
                </p>
              )}
            </div>
            {!locked && (checks.length > 0
              ? <ul className="font-medium">{checks.map((c) => <li key={c}>{c}</li>)}</ul>
              : <p className="font-medium">Everything is checked. Approving is up to you.</p>)}
          </div>
          <div>
            <div className="order-total">
              <p className="font-semibold">
                {sum.partial ? "Subtotal" : "Total"}
                <span className="soft block text-[0.9688rem] font-normal">
                  {s.sample === "nursery" ? (sum.partial ? "The maple isn't in it yet." : "With the maple you chose.")
                    : s.sample === "packaging" ? "12 bundles and 2 cases."
                    : sum.partial ? "The purple stuff isn't in it yet." : s.purple === "remove" ? "Without the purple stuff." : "With the degreaser."}
                </span>
              </p>
              <p key={sum.cents} className="num" data-testid="order-total">{usd(sum.cents)}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {/* It keeps its place after approval, so a second tap cannot land on “Start again” and lose the order. */}
              {!stopped && (
                <button ref={approve} type="button" className="btn btn-primary approve" data-approved={s.approved ? "" : undefined} disabled={!ready} aria-describedby={`${uid}-why`} onClick={() => act({ type: "approve" })}>{s.approved ? "Approved" : "Approve"}</button>
              )}
              <button type="button" className="btn btn-quiet" onClick={() => act({ type: "reset" }, () => "Started again with the nursery order.")}>Start again</button>
            </div>
            {(showLinks || s.approved) && (
              <p className="mt-4">Next, <Link className="link" href="/pricing">see pricing</Link> or <Link className="link" href="/contact">send an inquiry</Link>.</p>
            )}
          </div>
        </div>
      </div>
      <span ref={travel} className="travel" aria-hidden="true" />
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}
