import Link from "next/link";
import { FillIn, PageIntro, Tile } from "@/components/ui";
import { FOUNDER_NAME } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Security",
  "What BetterDesk promises in a client agreement, and what this website does with your details.",
  "/security",
);

const COMMITMENTS = [
  { t: "Separate data.", d: "Each client’s orders and item list are kept apart from every other client’s." },
  { t: "Limited access.", d: "Only the people who need a client’s data to do the work can reach it." },
  { t: "Agreed deletion dates.", d: "We agree in writing how long original order files are kept." },
  { t: "Approval of every order.", d: "Nothing is entered until someone on your team approves it." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="How we handle your data."><p>What is true today, and what we put in writing for clients.</p></PageIntro>
      <Tile tone="sun">
        <div className="frame">
          <h2 className="h2 head-copy" data-reveal="rise">If you become a client.</h2>
          <p className="soft mt-5 max-w-[42rem]">We put these four promises in your client agreement before any work starts. They cover how we handle your orders, which this website can’t show you.</p>
          <dl className="mt-10 border-b border-rule">
            {COMMITMENTS.map((c) => <div key={c.t} className="fact"><dt>{c.t}</dt><dd>{c.d}</dd></div>)}
          </dl>
        </div>
      </Tile>
      <Tile>
        <div className="frame">
          <h2 className="h2">This website.</h2>
          <ul className="grid-rows mt-8 border-y border-rule text-[clamp(1.1875rem,1.1rem+0.4vw,1.375rem)] leading-[1.35] tracking-[-0.014em]">
            <li className="py-5">This website’s demo uses made-up data and does not accept real orders.</li>
            <li className="py-5">The demo, the examples and the calculator run in your browser. What you choose or type there is not sent to us.</li>
            <li className="py-5">Inquiry details are used only to reply.</li>
          </ul>
          <p className="mt-8">Questions? <Link className="link" href="/contact">Ask {FOUNDER_NAME ?? <FillIn what="founder name" />}</Link>, who runs BetterDesk. You can also read <Link className="link" href="/how-it-works">how it works</Link>.</p>
        </div>
      </Tile>
    </>
  );
}
