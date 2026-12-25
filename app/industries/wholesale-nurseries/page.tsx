import type { Metadata } from "next";
import { OrderDemo } from "@/components/OrderDemo";
import { WideShot } from "@/components/Picture";
import { Buttons, Closing, More, Tile } from "@/components/ui";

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
      <Tile className="page-hero !pb-0">
        <div className="frame center">
          <h1 className="h1">Plant orders. <span className="quiet">No retyping.</span></h1>
          <p className="lead mx-auto mt-5 max-w-[40rem]">For wholesale nurseries whose customers order by email.</p>
          <div className="mt-7"><Buttons demoHref="#try" /></div>
        </div>
        <WideShot crop="range" alt="Lavender, a round boxwood and a small red maple in black pots, next to a large red maple in a wooden box." zoom={1.2} at={0.525} first className="mt-6" />
      </Tile>
      <Tile>
        <div className="frame">
          <h2 className="h2 head-copy" data-reveal="rise">Built for how nurseries order. <span className="quiet">Names, sizes, swaps and all.</span></h2>
          <ul className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2" data-reveal="group">
            {POINTS.map((p) => <li key={p.t} className="card p-8 sm:p-10"><h3 className="h3">{p.t}</h3><p className="soft mt-3">{p.d}</p></li>)}
          </ul>
        </div>
      </Tile>
      <Tile tone="grey" id="try" className="scroll-mt-[-4rem]">
        <div className="frame">
          <div className="center" data-reveal="rise">
            <h2 className="h2">“One of the big Japanese maples”</h2>
            <p className="lead mx-auto mt-5 max-w-[44rem]">
              Two sizes on the sample list could be “big”: a 15 gallon at $95.00 and a 24-inch box at $240.00. BetterDesk does not pick one. It shows both and waits for a person.
            </p>
          </div>
          <div className="mt-10 md:mt-14"><OrderDemo headingLevel={3} /></div>
          <p className="mt-6 text-center"><More href="/how-it-works">How it works, step by step</More></p>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
