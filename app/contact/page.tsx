import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { PageIntro, Tile } from "@/components/ui";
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
      <PageIntro title="Tell us about your order desk.">
        <p>{INQUIRY_FORM ? "A few questions so the first call is useful." : "Call, or send a short email."} We reply within one business day.</p>
      </PageIntro>
      <Tile tone="grey" className="!pt-16 md:!pt-24">
        <div className="frame grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <section id="call" aria-labelledby="call-t" className="dark scroll-mt-20 rounded-[1.75rem] p-7 sm:p-10">
            <h2 id="call-t" className="h2">{!BOOKING_URL && CONTACT_PHONE ? "Talk for 15 minutes." : "Rather talk?"}</h2>
            {BOOKING_URL ? (
              <p className="mt-6"><a className="btn btn-primary btn-large" href={BOOKING_URL} rel="noopener">{BOOK_LABEL}</a></p>
            ) : (
              <p className="soft mt-4">
                {FOUNDER_NAME && `You will talk to ${FOUNDER_NAME}, who runs BetterDesk. `}
                {CONTACT_PHONE ? "If nobody picks up, write and we will find a time." : "Send the form and we will arrange a 15-minute call."}
              </p>
            )}
            {CONTACT_PHONE && !BOOKING_URL && <p className="mt-7"><a className="btn btn-primary btn-large num" href={telHref(CONTACT_PHONE)}>Call {CONTACT_PHONE}</a></p>}
            {CONTACT_PHONE && BOOKING_URL && <p className="mt-3"><a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a></p>}
            <p className="soft mt-8 border-t border-rule pt-6">BetterDesk fits best at 15 or more emailed orders a day. Below about 10, it probably isn’t worth it, and we’ll tell you.</p>
          </section>
          {!INQUIRY_FORM && CONTACT_EMAIL ? <WriteInstead email={CONTACT_EMAIL} /> : <InquiryForm />}
        </div>
      </Tile>
    </>
  );
}
