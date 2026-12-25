import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { PageIntro } from "@/components/ui";
import { BOOK_LABEL, BOOKING_URL, CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send BetterDesk an inquiry or arrange a 15-minute call.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="Tell us about your order desk">
        <p>A few questions so the first call is useful. We reply within one business day.</p>
      </PageIntro>
      <div className="frame grid gap-12 pb-20 md:pb-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16">
        <InquiryForm />
        <aside id="call" className="scroll-mt-10">
          <h2 className="h3">Rather talk?</h2>
          {BOOKING_URL ? (
            <p className="mt-2"><a className="link" href={BOOKING_URL} rel="noopener">{BOOK_LABEL}</a></p>
          ) : (
            <p className="mt-2">Online booking is not set up yet. Send the form and we will arrange a 15-minute call.</p>
          )}
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <ul className="mt-4 grid gap-1">
              {CONTACT_EMAIL && <li><a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>}
              {CONTACT_PHONE && <li><a className="link" href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, "")}`}>{CONTACT_PHONE}</a></li>}
            </ul>
          )}
          <p className="soft mt-6 ">BetterDesk fits best at 15 or more emailed orders a day. Below about 10, it probably isn&apos;t worth it, and we&apos;ll tell you.</p>
        </aside>
      </div>
    </>
  );
}
