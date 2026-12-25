import type { Metadata } from "next";
import Link from "next/link";
import { FillIn, PageIntro, Tile } from "@/components/ui";
import { FOUNDER_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Security",
  description: "What is true about this website today, and the commitments BetterDesk makes in every client agreement.",
  alternates: { canonical: "/security" },
};

const COMMITMENTS = [
  { t: "Separate data.", d: "Each client’s orders and item list are kept apart from every other client’s." },
  { t: "Limited access.", d: "Only the people who need a client’s data to do the work can reach it." },
  { t: "Agreed deletion dates.", d: "We agree in writing how long original order files are kept." },
  { t: "Approval of every order.", d: "Nothing is entered until someone on your team approves it." },
];

export default function Page() {
  return (
    <>
      <PageIntro title={<>Security. <span className="quiet">In plain words.</span></>}><p>BetterDesk is a new service. This page covers what is true of this website today, and what we commit to in writing for client work.</p></PageIntro>
      <Tile tone="grey">
        <div className="frame">
          <h2 className="h2 head-copy" data-reveal="rise">Client work. <span className="quiet">In writing, before we start.</span></h2>
          <p className="soft mt-5 max-w-[42rem]">These are service commitments, confirmed in the client agreement before any work starts. They describe how we agree to work, not features you can inspect on this site.</p>
          <dl className="mt-10 grid gap-5 md:grid-cols-2" data-reveal="group">
            {COMMITMENTS.map((c) => <div key={c.t} className="card p-8 sm:p-10"><dt className="h3">{c.t}</dt><dd className="soft mt-3">{c.d}</dd></div>)}
          </dl>
        </div>
      </Tile>
      <Tile>
        <div className="frame">
          <h2 className="h2">This website.</h2>
          <ul className="grid-rows mt-8 border-y border-rule text-[clamp(1.1875rem,1.1rem+0.4vw,1.375rem)] leading-[1.35] tracking-[-0.014em]">
            <li className="py-5">This website’s demo uses made-up data and does not accept real orders.</li>
            <li className="py-5">The demo and the savings calculator run in your browser. What you choose or type there is not sent to us.</li>
            <li className="py-5">Inquiry details are used only to reply.</li>
          </ul>
          <p className="mt-8">Questions? <Link className="link" href="/contact">Ask {FOUNDER_NAME ?? <FillIn what="founder name" />}</Link>, who runs BetterDesk. You can also read <Link className="link" href="/how-it-works">how it works</Link>.</p>
        </div>
      </Tile>
    </>
  );
}
