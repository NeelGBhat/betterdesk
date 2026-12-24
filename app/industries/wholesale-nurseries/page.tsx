import type { Metadata } from "next";
import Link from "next/link";
import { OrderDemo } from "@/components/OrderDemo";
import { Closing, PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "For wholesale nurseries",
  description: "BetterDesk for wholesale nurseries: emailed plant orders matched to your item codes, with sizes and substitutions checked by your team.",
  alternates: { canonical: "/industries/wholesale-nurseries" },
};

const POINTS = [
  { t: "Common and botanical names", d: "Customers write “lavender” or “Lavandula.” Both are matched to the same item code on your list." },
  { t: "Container sizes", d: "“1 gal,” “#1” and “one gallon” mean the same thing. When a size is missing or two sizes could fit, BetterDesk asks." },
  { t: "Substitutions that need approval", d: "BetterDesk never swaps one plant for another. If a substitution is possible, a person decides." },
  { t: "Changing availability lists", d: "Your list changes week to week. Part of the monthly service is keeping your item list current as you send updates." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="Plant orders in. No retyping.">
        <p>For wholesale nurseries whose customers order by email. The demo below uses made-up nursery data.</p>
      </PageIntro>
      <div className="frame pb-10">
        <dl>
          {POINTS.map((p) => (
            <div key={p.t} className="rule-t grid gap-1 py-5 md:grid-cols-[1fr_1.4fr] md:gap-8">
              <dt className="font-semibold">{p.t}</dt>
              <dd>{p.d}</dd>
            </div>
          ))}
        </dl>
      </div>
      <section className="section rule-t">
        <div className="frame">
          <h2 className="h2 max-w-[24ch]">“One of the big Japanese maples”</h2>
          <p className="prose-w mt-4 text-lg">
            Two sizes on the sample list could be “big”: a 15 gallon at $95.00 and a 24 inch box at $240.00. BetterDesk does not pick one. It shows both and waits for a person.
          </p>
          <div className="mt-8"><OrderDemo headingLevel={3} /></div>
          <p className="mt-6">
            <Link className="link" href="/how-it-works">How it works, step by step</Link>
          </p>
        </div>
      </section>
      <Closing />
    </>
  );
}
