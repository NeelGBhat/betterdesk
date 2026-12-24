import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Closing, PageIntro } from "@/components/ui";
import { FAQ, INCLUDED, PRICE_ROWS, TERMS } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "BetterDesk pricing: $1,500 setup, then $400 a month. The first two clients pay $750 for setup. Month to month.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="Simple pricing">
        <p>$1,500 setup, then $400 a month. The first two clients pay $750 for setup.</p>
      </PageIntro>
      <div className="frame grid gap-10 pb-12 lg:grid-cols-2">
        <div>
          <table className="w-full border-collapse text-left text-lg">
            <caption className="sr-only">Prices</caption>
            <thead>
              <tr className="border-b-2 border-ink"><th scope="col" className="py-2 font-semibold">Item</th><th scope="col" className="py-2 text-right font-semibold">Price</th></tr>
            </thead>
            <tbody>
              {PRICE_ROWS.map((r) => (
                <tr key={r.item} className="border-b border-rule"><th scope="row" className="py-3 pr-4 font-normal">{r.item}</th><td className="num py-3 text-right font-semibold">{r.price}</td></tr>
              ))}
            </tbody>
          </table>
          <h2 className="h3 mt-10">Terms</h2>
          <ul className="mt-3 grid gap-2">
            {TERMS.map((t) => <li key={t} className="rule-t pt-2">{t}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="h3">What the client gets</h2>
          <ul className="mt-3 grid gap-2">
            {INCLUDED.map((t) => <li key={t} className="rule-t pt-2">{t}</li>)}
          </ul>
        </div>
      </div>
      <section className="section rule-t">
        <div className="frame"><Calculator /></div>
      </section>
      <section className="section rule-t">
        <div className="frame">
          <h2 className="h2">Questions</h2>
          <dl className="mt-6">
            {FAQ.map((f) => (
              <div key={f.q} className="rule-t grid gap-1 py-5 md:grid-cols-[1fr_1.4fr] md:gap-8">
                <dt className="font-semibold">{f.q}</dt>
                <dd>{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Closing />
    </>
  );
}
