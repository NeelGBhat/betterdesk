import { InquiryForm } from "@/components/InquiryForm";
import { PageIntro, Tile } from "@/components/ui";
import { WriteInstead } from "@/components/WriteInstead";
import { BOOK_LABEL, BOOKING_URL, CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_NAME, INQUIRY_FORM, telHref } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Contact",
  "Call or write about the quotes, orders, supplier bills or payment reminders your team does by hand. We reply within one business day.",
  "/contact",
);

export default function Page() {
  return (
    <>
      <PageIntro title="Talk to us about your orders.">
        <p>You can also ask about quotes, supplier bills or overdue invoices. Call or write, and we’ll reply within one business day.</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short">
        <div className="frame grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <section id="call" aria-labelledby="call-t" className="dark scroll-mt-16 rounded-xl p-7 sm:p-10">
            <h2 id="call-t" className="h2">{!BOOKING_URL && CONTACT_PHONE ? <>A <span className="whitespace-nowrap">15-minute</span> call is enough to start.</> : "Would you rather talk?"}</h2>
            {BOOKING_URL ? (
              <p className="mt-6"><a className="btn btn-primary btn-large" href={BOOKING_URL} rel="noopener">{BOOK_LABEL}</a></p>
            ) : (
              <p className="soft mt-4">
                {FOUNDER_NAME && `You’ll talk to ${FOUNDER_NAME}, who runs BetterDesk. `}
                {CONTACT_PHONE ? "If nobody answers, leave your name and number, or write to us. We’ll reply within one business day." : "Send the form and we’ll arrange a 15-minute call."}
              </p>
            )}
            {CONTACT_PHONE && !BOOKING_URL && <p className="mt-7"><a className="btn btn-primary btn-large num" href={telHref(CONTACT_PHONE)}>Call {CONTACT_PHONE}</a></p>}
            {CONTACT_PHONE && BOOKING_URL && <p className="mt-3"><a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a></p>}
            <div className="mt-8 border-t border-rule pt-6">
              <h3 className="font-semibold">In 15 minutes we can</h3>
              <ul className="mt-2 ml-5 list-disc soft">
                <li>work out how much time the job takes now,</li>
                <li>find out which system the work goes into, and</li>
                <li>tell you if it isn’t worth paying for. Order entry usually isn’t if you get fewer than about 10 emailed orders a day.</li>
              </ul>
            </div>
          </section>
          {!INQUIRY_FORM && CONTACT_EMAIL ? <WriteInstead email={CONTACT_EMAIL} /> : <InquiryForm />}
        </div>
      </Tile>
    </>
  );
}
