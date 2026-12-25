import type { Metadata } from "next";
import { LegalNote } from "@/components/LegalNote";
import { FillIn, PageIntro } from "@/components/ui";
import { FOUNDER_NAME, LEGAL_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the BetterDesk website.", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <>
      <PageIntro title="Website terms" />
      <div className="frame narrow pb-20 md:pb-28" data-tone="light"><div className="prose mx-auto">
        <LegalNote />
        <p>These terms cover this website, run by {LEGAL_NAME ?? FOUNDER_NAME ?? <FillIn what="legal business name" />}. They do not cover client work.</p>
        <h2 className="h3">The demo is a sample</h2>
        <p>The demo uses made-up orders, customers, items and prices. It shows how the service is meant to work. It does not process real orders.</p>
        <h2 className="h3">The calculator is an estimate</h2>
        <p>The savings calculator uses the numbers you enter. It is an estimate, not a promise or a quote.</p>
        <h2 className="h3">Prices and service</h2>
        <p>Prices on this site describe our current offer. Service begins only under a separate written agreement signed by both sides, which sets the scope, the accuracy target, payment and how data is handled.</p>
        <h2 className="h3">Please don’t send private information</h2>
        <p>Do not send customer orders or private information through this website.</p>
        <h2 className="h3">The product pictures are computer-made</h2>
        <p>We modeled the plants, containers, boxes and bottles ourselves. They show the kind of goods a wholesaler ships, not real stock, a real client or a promise about size.</p>
      </div></div>
    </>
  );
}
