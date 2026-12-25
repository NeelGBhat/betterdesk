import type { Metadata } from "next";
import { LegalNote } from "@/components/LegalNote";
import { FillIn, PageIntro } from "@/components/ui";
import { CC_BY, CREDITS } from "@/lib/credits";
import { FOUNDER_NAME, LEGAL_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the BetterDesk website.", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <>
      <PageIntro title="Website terms" />
      <div className="frame pb-20 md:pb-28"><div className="prose">
        <LegalNote />
        <p>These terms cover this website, run by {LEGAL_NAME ?? FOUNDER_NAME ?? <FillIn what="legal business name" />}. They do not cover client work.</p>
        <h2 className="h3">The demo is a sample</h2>
        <p>The demo uses made-up orders, customers, items and prices. It shows how the service is meant to work. It does not process real orders.</p>
        <h2 className="h3">The calculator is an estimate</h2>
        <p>The savings calculator uses the numbers you enter. It is an estimate, not a promise or a quote.</p>
        <h2 className="h3">Prices and service</h2>
        <p>Prices on this site describe our current offer. Service begins only under a separate written agreement signed by both sides, which sets the scope, the accuracy target, payment and how data is handled.</p>
        <h2 className="h3">Please don&apos;t send private information</h2>
        <p>Do not send customer orders or private information through this website.</p>
        <h2 id="photos" className="h3 scroll-mt-10">Photo credits</h2>
        <p>These photographs are used under the <a className="link" href={CC_BY} rel="noopener license">Creative Commons Attribution 2.0 license</a>. The people who took them have no connection to BetterDesk and do not endorse it. The places shown are not BetterDesk clients.</p>
        <ul className="grid-rows !mt-4">
          {CREDITS.map((c) => (
            <li key={c.href} className="py-3">
              <a className="link" href={c.href} rel="noopener">{c.title}</a> by {c.by}. <span className="soft">{c.where}. {c.changes}</span>
            </li>
          ))}
        </ul>
      </div></div>
    </>
  );
}
