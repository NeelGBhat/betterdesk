import { InquiryForm } from "@/components/InquiryForm";
import { PageIntro, Tile } from "@/components/ui";
import { WriteInstead } from "@/components/WriteInstead";
import { BOOK_LABEL, BOOKING_URL, CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_NAME, INQUIRY_FORM, telHref } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Contact",
  "Call or write about the quotes, orders, supplier bills or payment follow-up your team does by hand. We reply within one business day.",
  "/contact",
);

export default function Page() {
  return (
    <>
      <PageIntro title="What’s taking up your team’s time?">
        <p>Tell us which part someone does by hand. There’s no need to send an order or invoice. We reply within one business day.</p>
      </PageIntro>
      <Tile tone="sun" className="tile-short">
        <div className="frame grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <section id="call" aria-labelledby="call-t" className="dark scroll-mt-20 rounded-xl p-7 sm:p-10">
            <h2 id="call-t" className="h2">{!BOOKING_URL && CONTACT_PHONE ? "Talk for 15 minutes." : "Rather talk?"}</h2>
            {BOOKING_URL ? (
              <p className="mt-6"><a className="btn btn-primary btn-large" href={BOOKING_URL} rel="noopener">{BOOK_LABEL}</a></p>
            ) : (
              <p className="soft mt-4">
                {FOUNDER_NAME && `You’ll talk to ${FOUNDER_NAME}, who runs BetterDesk. `}
                {CONTACT_PHONE ? "No answer? Write and we’ll find a time." : "Send the form and we’ll arrange a 15-minute call."}
              </p>
            )}
            {CONTACT_PHONE && !BOOKING_URL && <p className="mt-7"><a className="btn btn-primary btn-large num" href={telHref(CONTACT_PHONE)}>Call {CONTACT_PHONE}</a></p>}
            {CONTACT_PHONE && BOOKING_URL && <p className="mt-3"><a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a></p>}
            <div className="mt-8 border-t border-rule pt-6">
              <h3 className="font-semibold">In 15 minutes we can</h3>
              <ul className="mt-2 ml-5 list-disc soft">
                <li>count how often the job comes up and how long it takes,</li>
                <li>find out which system it ends in, and</li>
                <li>tell you if it isn’t worth paying for. For orders, below about 10 a day, it probably isn’t.</li>
              </ul>
            </div>
          </section>
          {!INQUIRY_FORM && CONTACT_EMAIL ? <WriteInstead email={CONTACT_EMAIL} /> : <InquiryForm />}
        </div>
      </Tile>
    </>
  );
}
