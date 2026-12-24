import type { Metadata } from "next";
import { LegalNote } from "@/components/LegalNote";
import { FillIn, PageIntro } from "@/components/ui";
import { LEGAL_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the BetterDesk website.", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <>
      <PageIntro title="Website terms" />
      <div className="frame prose-w pb-16">
        <LegalNote />
        <p>These terms cover this website, run by {LEGAL_NAME ?? <FillIn what="legal business name" />}. They do not cover client work.</p>
        <h2 className="h3 mt-8">The demo is a sample</h2>
        <p className="mt-2">The demo uses made-up orders, customers, items and prices. It shows how the service is meant to work. It does not process real orders.</p>
        <h2 className="h3 mt-8">The calculator is an estimate</h2>
        <p className="mt-2">The savings calculator uses the numbers you enter. It is an estimate, not a promise or a quote.</p>
        <h2 className="h3 mt-8">Prices and service</h2>
        <p className="mt-2">Prices on this site describe our current offer. Service begins only under a separate written agreement signed by both sides, which sets the scope, the accuracy target, payment and how data is handled.</p>
        <h2 className="h3 mt-8">Please don&apos;t send private information</h2>
        <p className="mt-2">Do not send customer orders or private information through this website.</p>
      </div>
    </>
  );
}
