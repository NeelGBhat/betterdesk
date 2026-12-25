import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { PageIntro } from "@/components/ui";
import { WriteInstead } from "@/components/WriteInstead";
import { BOOK_LABEL, BOOKING_URL, CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_NAME, INQUIRY_FORM, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send BetterDesk an inquiry or arrange a 15-minute call.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="Tell us about your order desk">
        <p>{INQUIRY_FORM ? "A few questions so the first call is useful." : "Call, or send a short email."} We reply within one business day.</p>
      </PageIntro>
      <div className="frame grid gap-12 pb-20 md:pb-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16">
        {!INQUIRY_FORM && CONTACT_EMAIL ? <WriteInstead email={CONTACT_EMAIL} /> : <InquiryForm />}
        {/* Until there is a booking link, the number is what the main button promises, so on a phone it comes first. */}
        <aside id="call" className={`scroll-mt-8 ${!BOOKING_URL && CONTACT_PHONE ? "max-lg:order-first" : ""}`}>
          <h2 className="h3">{!BOOKING_URL && CONTACT_PHONE ? "Talk for 15 minutes" : "Rather talk?"}</h2>
          {BOOKING_URL ? (
            <p className="mt-2"><a className="link" href={BOOKING_URL} rel="noopener">{BOOK_LABEL}</a></p>
          ) : (
            <p className="mt-2">
              {FOUNDER_NAME && `You will talk to ${FOUNDER_NAME}, who runs BetterDesk. `}
              {CONTACT_PHONE ? "If nobody picks up, write and we will find a time." : "Send the form and we will arrange a 15-minute call."}
            </p>
          )}
          {CONTACT_PHONE && !BOOKING_URL && <p className="mt-5"><a className="btn btn-primary num" href={telHref(CONTACT_PHONE)}>Call {CONTACT_PHONE}</a></p>}
          <ul className="mt-3">
            {CONTACT_EMAIL && <li><a className="link inline-flex min-h-11 items-center" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>}
            {CONTACT_PHONE && BOOKING_URL && <li><a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a></li>}
          </ul>
          <p className="soft mt-6">BetterDesk fits best at 15 or more emailed orders a day. Below about 10, it probably isn&apos;t worth it, and we&apos;ll tell you.</p>
        </aside>
      </div>
    </>
  );
}
