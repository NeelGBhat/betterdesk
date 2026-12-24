import type { Metadata } from "next";
import { LegalNote } from "@/components/LegalNote";
import { FillIn, PageIntro } from "@/components/ui";
import { CONTACT_EMAIL, LEGAL_NAME, MAILING_ADDRESS } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy", description: "What this website collects and how it is used.", alternates: { canonical: "/privacy" } };

export default function Page() {
  return (
    <>
      <PageIntro title="Privacy" />
      <div className="frame prose-w pb-16">
        <LegalNote />
        <h2 className="h3">Who we are</h2>
        <p className="mt-2">
          This website is run by {LEGAL_NAME ?? <FillIn what="legal business name" />}, {MAILING_ADDRESS ?? <FillIn what="mailing address" />}.
        </p>
        <h2 className="h3 mt-8">What this site collects</h2>
        <ul className="ml-5 mt-2 list-disc">
          <li><strong>Inquiry form.</strong> Your name, company, work email, optional phone number, what you sell, your order volume, your current system and anything you add. We use these only to reply to you.</li>
          <li><strong>Sending limits.</strong> To stop automated abuse, the form counts recent attempts using a scrambled form of the sender&apos;s network address that cannot be turned back into the address. These counts are cleared within a day.</li>
          <li><strong>Usage counts.</strong> We may count five actions, without any detail about you: starting the demo, finishing the demo, using the calculator, opening the booking link and sending an inquiry. No form answers, order contents or calculator numbers are attached.</li>
        </ul>
        <h2 className="h3 mt-8">What this site does not collect</h2>
        <ul className="ml-5 mt-2 list-disc">
          <li>The demo and calculator run in your browser. Your choices and numbers are not sent to us.</li>
          <li>The site does not accept real orders, uploads or payments.</li>
          <li>We do not sell inquiry details or use them for advertising.</li>
        </ul>
        <h2 className="h3 mt-8">Service providers</h2>
        <p className="mt-2">Inquiries are stored with a database provider and sent to us by an email provider. The site is hosted by a web hosting provider. The named providers are listed here before launch.</p>
        <h2 className="h3 mt-8">Client work</h2>
        <p className="mt-2">Orders and item lists handled for clients are covered by a separate written agreement, not by this page.</p>
        <h2 className="h3 mt-8">Questions or requests</h2>
        <p className="mt-2">
          To ask what we hold about you or to have it deleted, write to {CONTACT_EMAIL ? <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <FillIn what="business email" />}.
        </p>
      </div>
    </>
  );
}
