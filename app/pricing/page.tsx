import type { Metadata } from "next";
import { BookButton } from "@/components/BookButton";
import { Calculator } from "@/components/Calculator";
import { Faq } from "@/components/Faq";
import { Tick } from "@/components/InkCheck";
import { Closing, PageIntro, Tile } from "@/components/ui";
import { INCLUDED, PRICE_ROWS, PRICING, TERMS } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "BetterDesk pricing: $1,500 setup, then $400 a month. The first two clients pay $750 for setup. Month to month.",
  alternates: { canonical: "/pricing" },
};

const [intro, setup, monthly] = PRICE_ROWS;

export default function Page() {
  return (
    <>
      <PageIntro title="Simple pricing." action={<BookButton large />}>
        <p>$1,500 setup, then $400 a month. The first two clients pay $750 for setup.</p>
      </PageIntro>
      <Tile className="!pt-0">
        <div className="frame">
          <ul className="prices grid gap-5 md:grid-cols-2">
            <li className="card p-8 sm:p-10">
              <h2 className="h3">{monthly.item}</h2>
              <p className="big-num mt-8">{monthly.price}</p>
              <p className="soft mt-4">a month, for up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders. Month to month, with 30 days’ notice.</p>
            </li>
            <li className="card p-8 sm:p-10">
              <h2 className="h3">{intro.item}</h2>
              <p className="big-num mt-8">{intro.price}</p>
              <p className="soft mt-4">once. Half to start, half when it goes live.</p>
              <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-rule pt-5"><p>{setup.item}</p><p className="num text-[1.375rem] font-semibold">{setup.price}</p></div>
            </li>
          </ul>
        </div>
      </Tile>
      <Tile tone="dark">
        <div className="frame center" data-reveal="rise">
          <h2 className="h2 head-copy">Accurate on your orders, <span className="quiet">or your setup fee back.</span></h2>
          <p className="lead mx-auto mt-5 max-w-[40rem]">We agree on an accuracy target in writing, then run a trial on your own past orders. If it misses the target, you get back everything you paid for setup.</p>
        </div>
      </Tile>
      <Tile tone="grey">
        <div className="frame grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="h2">What you get.</h2>
            <ul className="grid-rows mt-8">{INCLUDED.map((t) => <li key={t} className="flex gap-3 py-4"><Tick /><span>{t}</span></li>)}</ul>
          </div>
          <div>
            <h2 className="h2">The terms.</h2>
            <ul className="grid-rows mt-8">{TERMS.map((t) => <li key={t} className="py-4">{t}</li>)}</ul>
          </div>
        </div>
      </Tile>
      <Tile><div className="frame"><Calculator /></div></Tile>
      <Tile tone="grey">
        <div className="frame narrow">
          <h2 className="h2">Questions? Answers.</h2>
          <Faq />
        </div>
      </Tile>
      <Closing />
    </>
  );
}
