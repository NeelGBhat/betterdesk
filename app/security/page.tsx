import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Security",
  description: "What is true about this website today, and the commitments BetterDesk makes in every client agreement.",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="Security, stated plainly">
        <p>BetterDesk is a new service. This page says only what is true today.</p>
      </PageIntro>
      <div className="frame pb-16">
        <section className="rule-t py-8">
          <h2 className="h2">This website</h2>
          <ul className="prose-w mt-4 grid gap-3">
            <li>This website&apos;s demo uses made-up data and does not accept real orders.</li>
            <li>The demo and the savings calculator run in your browser. What you choose or type there is not sent to us.</li>
            <li>Inquiry details are used only to reply.</li>
          </ul>
        </section>
        <section className="rule-t py-8">
          <h2 className="h2">Client work</h2>
          <p className="prose-w soft mt-3">
            These are service commitments, confirmed in the client agreement before any work starts. They describe how we agree to work, not features you can inspect on this site.
          </p>
          <ul className="prose-w mt-4 grid gap-3">
            <li><strong>Separate data.</strong> Each client&apos;s orders and item list are kept apart from every other client&apos;s.</li>
            <li><strong>Limited access.</strong> Only the people who need a client&apos;s data to do the work can reach it.</li>
            <li><strong>Agreed deletion dates.</strong> We agree in writing how long original order files are kept.</li>
            <li><strong>Approval of every order.</strong> Nothing is entered until someone on your team approves it.</li>
          </ul>
        </section>
        <p className="rule-t pt-8">
          Questions about any of this? <Link className="link" href="/contact">Contact us</Link>, or read <Link className="link" href="/how-it-works">how it works</Link>.
        </p>
      </div>
    </>
  );
}
