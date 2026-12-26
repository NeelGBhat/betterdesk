"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { More } from "./ui";
import { track } from "@/lib/analytics";
import { advice, CALC_DEFAULTS, calculate, hoursText, type CalcKey } from "@/lib/calculator";
import { PRICING, usd } from "@/lib/pricing";

/** The most a day that the published price still covers. */
const MOST = Math.floor(PRICING.includedOrdersPerMonth / Number(CALC_DEFAULTS.days));
const whole = (dollars: number) => usd(Math.round(dollars) * 100, { whole: true });

/** Two questions and one answer. The rest of the numbers are the calculator's own starting numbers, said underneath, and can be changed on the savings page. */
export function HoursBack({ title, foot }: { title: string; /** Where to go for the long version. */ foot?: React.ReactNode }) {
  const [orders, setOrders] = useState(CALC_DEFAULTS.orders);
  const [minutes, setMinutes] = useState(CALC_DEFAULTS.minutes);
  const [used, setUsed] = useState(false);
  const uid = useId();
  const box = useRef<HTMLElement | null>(null);
  // Somebody may have moved a slider before the scripts were ready. That counts.
  const early = useEffectEvent(() => {
    const [first, second] = [...(box.current?.querySelectorAll<HTMLInputElement>("input[type=range]") ?? [])];
    if (first && first.value !== orders) setOrders(first.value);
    if (second && second.value !== minutes) setMinutes(second.value);
  });
  useEffect(() => early(), []);
  const out = calculate({ ...CALC_DEFAULTS, orders, minutes });
  if (!out.ok || out.result.afterFee === null) return null;
  const { timeBack, saved } = out.result, hours = hoursText(timeBack), warn = advice(out.result);
  // Both amounts are whole dollars, and the second is worked out from the first, so the sum on the page is right as it stands.
  const worth = Math.round(saved), left = worth - PRICING.monthlyCents / 100;
  const verdict = warn || `At $${CALC_DEFAULTS.hourly} an hour, that’s about ${whole(worth)} of your team’s time. Take off the ${usd(PRICING.monthlyCents, { whole: true })} fee and about ${whole(left)} is left.`;
  const slide = (key: CalcKey, value: string, [min, max]: readonly [number, number], set: (v: string) => void, said: string) => (
    <input
      id={`${uid}-${key}`} type="range" min={min} max={max} step={1} value={value} className="slide" style={{ "--at": (Number(value) - min) / (max - min) } as React.CSSProperties}
      aria-valuetext={`${said}. ${hours} hours saved a month. ${verdict}`}
      onChange={(e) => { set(e.target.value); if (!used) { setUsed(true); track("calculator_used"); } }}
    />
  );
  return (
    <section ref={box} className="back" aria-labelledby={`${uid}-t`}>
      <div className="back-ask">
        <h2 id={`${uid}-t`} className="h2" data-reveal="rise">{title}</h2>
        <div>
          <label htmlFor={`${uid}-orders`}>If you type <b className="num">{orders}</b> emailed {orders === "1" ? "order" : "orders"} a day</label>
          {slide("orders", orders, [1, MOST], setOrders, `${orders} ${orders === "1" ? "order" : "orders"} a day`)}
        </div>
        <div>
          <label htmlFor={`${uid}-minutes`}>and each one takes <b className="num">{minutes}</b> {minutes === "1" ? "minute" : "minutes"}</label>
          {slide("minutes", minutes, [1, 30], setMinutes, `${minutes} ${minutes === "1" ? "minute" : "minutes"} an order`)}
        </div>
      </div>
      <div className="back-tell">
        <p className="back-num" data-testid="back-hours"><b className="num">{hours}</b> <span>{hours === "1" ? "hour" : "hours"} a month</span></p>
        <p className="back-says lead" data-testid="back-says">{verdict}</p>
        <p className="soft back-note">This is an estimate, and we haven’t measured it with a customer yet. It assumes {CALC_DEFAULTS.share}% of the typing time is saved once checking is counted, over {CALC_DEFAULTS.days} working days a month. Setup isn’t included. Saved time only turns into money if it means less overtime, a hire you can put off, or other work getting done.</p>
        <p className="mt-2">{foot ?? <More href="/savings">Use your own numbers</More>}</p>
      </div>
    </section>
  );
}
