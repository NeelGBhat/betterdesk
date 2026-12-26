import { LegalNote } from "@/components/LegalNote";
import { FillIn, PageIntro } from "@/components/ui";
import { CONTACT_EMAIL, FOUNDER_NAME, INQUIRY_FORM, LEGAL_NAME, MAILING_ADDRESS } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Privacy",
  "What this website collects and how it is used.",
  "/privacy",
);

export default function Page() {
  return (
    <>
      <PageIntro title="Privacy" />
      <div className="frame pb-20 md:pb-28" data-tone="light"><div className="prose">
        <LegalNote />
        <h2 className="h3">Who we are</h2>
        <p>
          {!LEGAL_NAME && !MAILING_ADDRESS && FOUNDER_NAME
            ? `This website is run by ${FOUNDER_NAME}. BetterDesk does not have a registered business name or a mailing address to list yet.`
            : <>This website is run by {LEGAL_NAME ?? <FillIn what="legal business name" />}, {MAILING_ADDRESS ?? <FillIn what="mailing address" />}.</>}
        </p>
        <h2 className="h3">What this site collects</h2>
        <ul className="ml-5 list-disc">
          {INQUIRY_FORM ? <>
          <li><strong>Inquiry form.</strong> Your name, company, work email, optional phone number, what you sell, your current system, the jobs you picked, your order volume if you picked Orders, and anything you add. We use these only to reply to you.</li>
          <li><strong>Sending limits.</strong> To stop automated abuse, the form counts recent attempts using a scrambled form of the sender’s network address that cannot be turned back into the address. Counts older than a day are deleted the next time anyone sends the form.</li>
          </> : <li><strong>What you send us.</strong> There is no form on this site yet. If you email or call, we use what you tell us only to reply to you.</li>}
          <li><strong>Usage counts.</strong> We do not count visits or clicks today. If we turn counting on, it will cover five actions, without any detail about you: starting the demo, finishing the demo, using a savings estimate, opening the booking link and sending an inquiry. No form answers, order contents or numbers you typed are attached.</li>
        </ul>
        <h2 className="h3">What this site does not collect</h2>
        <ul className="ml-5 list-disc">
          <li>The demo, the examples and the savings estimates run in your browser. Your choices and numbers are not sent to us.</li>
          <li>When you pick jobs, their names go into the page’s web address, such as <span translate="no">?services=quotes,bills</span>. That keeps your choice when you reload or share the link. The host sees that address like any other page address. Nothing else you type goes into it.</li>
          <li>The site does not accept real orders, uploads or payments.</li>
          <li>We do not sell inquiry details or use them for advertising.</li>
        </ul>
        <h2 className="h3">Service providers</h2>
        <p>This site is hosted by Vercel and delivered through Cloudflare. To serve a page, they handle the technical details every website receives, such as your network address and browser type.{INQUIRY_FORM && " Inquiries are stored with Supabase and emailed to us by Resend."}</p>
        <h2 className="h3">Client work</h2>
        <p>Quotes, orders, supplier bills, invoices, payment records and item lists handled for clients are covered by a separate written agreement, not by this page.</p>
        <h2 className="h3">Questions or requests</h2>
        <p>
          To ask what we hold about you or to have it deleted, write to {CONTACT_EMAIL ? <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <FillIn what="business email" />}.
        </p>
      </div></div>
    </>
  );
}
