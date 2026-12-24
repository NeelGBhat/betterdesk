import Link from "next/link";
import { Calculator } from "@/components/Calculator";
import { OrderDemo } from "@/components/OrderDemo";
import { Buttons, Closing } from "@/components/ui";

const STEPS = [
  { t: "An order arrives.", d: "Your customer emails you as usual." },
  { t: "BetterDesk prepares it.", d: "Items, sizes and quantities are matched to your list." },
  { t: "Your team checks it.", d: "Anything unclear is highlighted." },
  { t: "It goes into your system.", d: "No retyping." },
];

export default function Home() {
  return (
    <>
      <div className="frame pb-8 pt-10 md:pt-14">
        <p className="soft font-medium">A new service for small wholesalers. Explore a sample order.</p>
        <h1 className="display mt-3 max-w-[14ch]">Stop retyping emailed orders.</h1>
        <p className="lede prose-w mt-5">
          BetterDesk reads each order, matches it to your item codes and gets it ready for your system. Your team approves every one.
        </p>
        <div className="mt-7"><Buttons demoHref="#demo" /></div>
        <p className="soft mt-4">Set up for you. Your customers keep ordering the way they do now.</p>
      </div>

      <div id="demo" className="frame scroll-mt-6 pb-4">
        <OrderDemo />
      </div>

      <section className="section">
        <div className="frame grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <h2 className="h2">Sound familiar?</h2>
          <ul className="grid gap-4 text-lg">
            <li className="rule-t pt-4">Orders arrive as PDFs, spreadsheets and quick emails.</li>
            <li className="rule-t pt-4">Someone types every line into your system.</li>
            <li className="rule-t pt-4">&quot;The big ones, same as last time&quot; takes a phone call to work out.</li>
          </ul>
        </div>
      </section>

      <section className="section rule-t">
        <div className="frame">
          <h2 className="h2">How it works</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="border-t-2 border-ink pt-4">
                <span className="num soft block text-sm">{i + 1}</span>
                <strong className="mt-1 block text-lg">{s.t}</strong>
                <span className="soft mt-1 block">{s.d}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8"><Link className="link" href="/how-it-works">See each step in detail</Link></p>
        </div>
      </section>

      <section className="section rule-t">
        <div className="frame grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <h2 className="h2">You stay in control</h2>
          <p className="text-xl leading-relaxed">
            BetterDesk does not guess when something is unclear. It asks. Nothing is entered until someone on your team approves it.
          </p>
        </div>
      </section>

      <section className="section rule-t">
        <div className="frame"><Calculator /></div>
      </section>

      <section className="section rule-t">
        <div className="frame grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <h2 className="h2">Set up with you, not handed to you</h2>
          <p className="text-xl leading-relaxed">
            We learn your items, your customers&apos; wording and your most common order formats. When something changes, we update it.
          </p>
        </div>
      </section>

      <section className="section rule-t">
        <div className="frame grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <h2 className="h2">Simple pricing</h2>
          <div>
            <p className="text-xl leading-relaxed">$1,500 setup, then $400 a month. The first two clients pay $750 for setup.</p>
            <p className="mt-4"><Link className="link" href="/pricing">See what is included and the terms</Link></p>
          </div>
        </div>
      </section>

      <Closing />
    </>
  );
}
