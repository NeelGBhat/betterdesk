import type { Metadata } from "next";
import { Picture } from "@/components/Picture";
import { Closing, FillIn, PageIntro } from "@/components/ui";
import { CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_BIO, FOUNDER_NAME, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "BetterDesk is a new, local service for small wholesalers in Fremont, Newark, Union City and Hayward.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="A new, local service">
        <p>BetterDesk is just starting, with small wholesalers in Fremont, Newark, Union City and Hayward first and the wider Bay Area after that.</p>
      </PageIntro>
      <section className="frame person pb-14 md:pb-20" aria-labelledby="who">
        {FOUNDER_NAME ? (
          <div className="person-photo"><Picture crop="neel-bhat" sizes="(min-width: 48rem) 17rem, 14rem" alt={`${FOUNDER_NAME} in a dark suit and tie.`} first /></div>
        ) : <p className="h3">Who runs it</p>}
        <div>
          <h2 id="who" className="h2">{FOUNDER_NAME ?? <FillIn what="founder name" />}</h2>
          <p className="lede mt-4 max-w-[34rem]">{FOUNDER_BIO ?? <FillIn what="short founder bio" />}</p>
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <p className="mt-4 flex flex-wrap gap-x-6">
              {CONTACT_EMAIL && <a className="link inline-flex min-h-11 items-center" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
              {CONTACT_PHONE && <a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a>}
            </p>
          )}
        </div>
      </section>
      <dl className="frame pb-16 md:pb-24">
        <div className="fact border-t border-rule">
          <dt>What to expect</dt>
          <dd>You deal with one person, who sets up the service, learns your item list and fixes things when they change. If BetterDesk is not a good fit for your volume, we will say so.</dd>
        </div>
      </dl>
      <Closing who={false} />
    </>
  );
}
