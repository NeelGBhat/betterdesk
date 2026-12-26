import { BookButton } from "@/components/BookButton";
import { Calculator } from "@/components/Calculator";
import { Faq } from "@/components/Faq";
import { Closing, PageIntro, Tile } from "@/components/ui";
import { COMPARE, INCLUDED, PRICE_ROWS, PRICING, TERMS } from "@/lib/pricing";
import { meta } from "@/lib/meta";

const [intro, setup, monthly] = PRICE_ROWS;

export const metadata = meta(
  "Pricing",
  `Order entry is ${monthly.price} a month after a ${setup.price} setup. The first two clients pay ${intro.price} for setup. Month to month.`,
  "/pricing",
);

export default function Page() {
  return (
    <>
      <PageIntro title="What it costs." action={<BookButton large />}>
        <p>Order entry is {monthly.price} a month after a {setup.price} setup. The first two clients pay {intro.price} for setup.</p>
        <p className="soft mt-3">It covers reading your emailed orders, matching them to your item codes and getting each one ready for your team to approve.</p>
      </PageIntro>
      <Tile tone="sun">
        <ul className="frame fees">
          <li>
            <h2 className="h3">{monthly.item}</h2>
            <p className="big-num">{monthly.price}</p>
            <p>a month, for up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders. Month to month, with 30 days’ notice.</p>
          </li>
          <li>
            <h2 className="h3">{setup.item}</h2>
            <p className="big-num">{setup.price}</p>
            <p>once. Half to start, half when it goes live.</p>
            <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-rule pt-4"><span>{intro.item}</span><span className="num text-[1.375rem] font-semibold">{intro.price}</span></p>
          </li>
        </ul>
      </Tile>
      <Tile>
        <div className="frame" data-reveal="rise">
          <h2 className="h2 head-copy">Accurate on your orders, <span className="quiet">or your setup fee back.</span></h2>
          <p className="lead mt-5 max-w-[40rem]">We agree on an accuracy target in writing, then run a trial on your own past orders. If it misses the target, you get back everything you paid for setup.</p>
        </div>
        <div className="frame mt-[clamp(3.5rem,7vw,6rem)] grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="h3">What you get</h2>
            <ul className="grid-rows mt-4 border-t border-rule">{INCLUDED.map((t) => <li key={t} className="py-4">{t}</li>)}</ul>
          </div>
          <div>
            <h2 className="h3">The terms</h2>
            <ul className="grid-rows mt-4 border-t border-rule">{TERMS.map((t) => <li key={t} className="text-balance py-4">{t}</li>)}</ul>
          </div>
        </div>
      </Tile>
      <Tile tone="sun"><div className="frame"><Calculator /></div></Tile>
      <Tile aria-labelledby="compare">
        <div className="frame">
          <h2 id="compare" className="h2 head-copy" data-reveal="rise">Three ways to take orders.</h2>
          <table className="compare mt-8 md:mt-12">
            <caption className="sr-only">Three ways to take orders</caption>
            <thead><tr><td />{COMPARE.ways.map((w) => <th key={w} scope="col">{w}</th>)}</tr></thead>
            <tbody>
              {COMPARE.rows.map((r) => (
                <tr key={r.t}><th scope="row">{r.t}</th>{r.v.map((v, i) => <td key={COMPARE.ways[i]} data-by={COMPARE.ways[i]}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="frame mt-[clamp(4rem,8vw,7rem)]">
          <h2 className="h2">Questions you may have.</h2>
          <Faq />
        </div>
      </Tile>
      <Closing />
    </>
  );
}
