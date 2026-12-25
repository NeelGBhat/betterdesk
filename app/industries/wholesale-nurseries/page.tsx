import type { Metadata } from "next";
import Link from "next/link";
import { OrderDemo } from "@/components/OrderDemo";
import { Picture } from "@/components/Picture";
import { Closing } from "@/components/ui";

export const metadata: Metadata = {
  title: "For wholesale nurseries",
  description: "BetterDesk for wholesale nurseries: emailed plant orders matched to your item codes, with sizes and substitutions checked by your team.",
  alternates: { canonical: "/industries/wholesale-nurseries" },
};

const POINTS = [
  { t: "Common and botanical names", d: "Customers write “lavender” or “Lavandula.” Both can lead to the same item code on your list." },
  { t: "Container sizes", d: "“1 gal,” “#1” and “one gallon” can all mean the same pot. When a size is missing or two sizes could fit, BetterDesk asks." },
  { t: "Substitutions that need approval", d: "BetterDesk never swaps one plant for another. If a substitution is possible, a person decides." },
  { t: "Changing availability lists", d: "Your list changes week to week. Part of the monthly service is keeping your item list current as you send updates." },
];

export default function Page() {
  return (
    <>
      <div className="frame pb-10 md:pb-16">
        <div className="bench">
          <div className="bench-photo"><Picture crop="stock" phone="stock-phone" sizes="(min-width: 75rem) 40rem, (min-width: 56rem) 52vw, 100vw" alt="Rows of leafy young plants, each in its own container, across an outdoor growing area." first /></div>
          <div>
            <h1 className="h1">Plant orders in. No retyping.</h1>
            <p className="lede mt-5">For wholesale nurseries whose customers order by email. The demo below uses made-up nursery data.</p>
          </div>
        </div>
        <dl className="border-t border-rule">{POINTS.map((p) => <div key={p.t} className="fact"><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
      </div>
      <section className="section band">
        <div className="frame">
          <h2 className="h2">“One of the big Japanese maples”</h2>
          <p className="lede mb-9 mt-5 max-w-[42rem]">
            Two sizes on the sample list could be “big”: a 15 gallon at $95.00 and a 24 inch box at $240.00. BetterDesk does not pick one. It shows both and waits for a person.
          </p>
          <OrderDemo headingLevel={3} />
          <p className="mt-6"><Link className="link inline-flex min-h-11 items-center" href="/how-it-works">How it works, step by step</Link></p>
        </div>
      </section>
      <Closing />
    </>
  );
}
