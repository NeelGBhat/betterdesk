import type { Metadata } from "next";
import { BookButton } from "@/components/BookButton";
import { Calculator } from "@/components/Calculator";
import { Closing } from "@/components/ui";
import { FAQ, INCLUDED, PRICE_ROWS, TERMS } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "BetterDesk pricing: $1,500 setup, then $400 a month. The first two clients pay $750 for setup. Month to month.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return (
    <>
      <div className="frame grid grid-cols-[minmax(0,1fr)] gap-8 pb-16 pt-10 min-[56rem]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[56rem]:gap-[4.5rem] md:pb-24 md:pt-16">
        <div>
          <h1 className="h1">Simple pricing</h1>
          <p className="lede mt-5 max-w-[26rem]">$1,500 setup, then $400 a month. The first two clients pay $750 for setup.</p>
          <div className="mt-7"><BookButton /></div>
        </div>
        <div className="paper px-6 pb-6 pt-3 sm:px-9 sm:pb-8 sm:pt-5">
          <table className="price-table w-full border-collapse text-left">
            <caption className="sr-only">Prices</caption>
            <thead className="sr-only"><tr><th scope="col">Item</th><th scope="col">Price</th></tr></thead>
            <tbody>
              {PRICE_ROWS.map((r) => (
                <tr key={r.item} className="border-b border-rule"><th scope="row" className="py-4 pr-4 text-[1.125rem] font-medium">{r.item}</th><td className="price whitespace-nowrap py-4">{r.price}</td></tr>
              ))}
            </tbody>
          </table>
          <h2 className="h3 mt-7">Terms</h2>
          <ul className="grid-rows mt-2">{TERMS.map((t) => <li key={t} className="py-3">{t}</li>)}</ul>
        </div>
      </div>
      <section className="border-t border-rule">
        <div className="frame section split">
          <h2 className="h2">What the client gets</h2>
          <ul className="grid-rows md:-mt-3">{INCLUDED.map((t) => <li key={t} className="py-3.5 text-[1.125rem]">{t}</li>)}</ul>
        </div>
      </section>
      <section className="section band"><div className="frame"><Calculator /></div></section>
      <section className="section">
        <div className="frame">
          <h2 className="h2">Questions</h2>
          <dl className="mt-6">{FAQ.map((f) => <div key={f.q} className="fact"><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
        </div>
      </section>
      <Closing />
    </>
  );
}
