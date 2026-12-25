import type { Metadata } from "next";
import Link from "next/link";
import { FillIn, PageIntro } from "@/components/ui";
import { FOUNDER_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Security",
  description: "What is true about this website today, and the commitments BetterDesk makes in every client agreement.",
  alternates: { canonical: "/security" },
};

const COMMITMENTS = [
  { t: "Separate data.", d: "Each client's orders and item list are kept apart from every other client's." },
  { t: "Limited access.", d: "Only the people who need a client's data to do the work can reach it." },
  { t: "Agreed deletion dates.", d: "We agree in writing how long original order files are kept." },
  { t: "Approval of every order.", d: "Nothing is entered until someone on your team approves it." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="Security, stated plainly"><p>BetterDesk is a new service. This page says only what is true today.</p></PageIntro>
      <div className="frame pb-20 md:pb-28">
        <div className="prose text-[1.125rem]">
          <h2 className="h3 !mt-0">This website</h2>
          <p>This website&apos;s demo uses made-up data and does not accept real orders.</p>
          <p>The demo and the savings calculator run in your browser. What you choose or type there is not sent to us.</p>
          <p>Inquiry details are used only to reply.</p>
          <h2 className="h3">Client work</h2>
          <p>These are service commitments, confirmed in the client agreement before any work starts. They describe how we agree to work, not features you can inspect on this site.</p>
          <dl className="grid-rows mt-5 border-y border-rule">
            {COMMITMENTS.map((c) => <div key={c.t} className="py-4"><dt className="font-semibold">{c.t}</dt><dd>{c.d}</dd></div>)}
          </dl>
          <p className="!mt-8">If something here is unclear, <Link className="link" href="/contact">ask me</Link>. You can also read <Link className="link" href="/how-it-works">how it works</Link>.</p>
          <p className="font-semibold">{FOUNDER_NAME ?? <FillIn what="founder name" />}, who runs BetterDesk</p>
        </div>
      </div>
    </>
  );
}
