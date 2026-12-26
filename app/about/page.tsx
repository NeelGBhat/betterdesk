import { Picture } from "@/components/Picture";
import { Closing, FillIn, PageIntro, Tile } from "@/components/ui";
import { CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_BIO, FOUNDER_NAME, telHref } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "About",
  "BetterDesk is a new, local service for small wholesalers in Fremont, Newark, Union City and Hayward.",
  "/about",
);

export default function Page() {
  return (
    <>
      <PageIntro title={<>A new service. <span className="quiet">Close to home.</span></>}>
        <p>BetterDesk is just starting. It is for small wholesalers in Fremont, Newark, Union City and Hayward first, then the wider Bay Area.</p>
      </PageIntro>
      <Tile tone="sun" aria-labelledby="who">
        <div className="frame person">
          {FOUNDER_NAME ? (
            <div className="person-photo"><Picture crop="neel-bhat" sizes="(min-width: 48rem) 20rem, 18rem" alt={`${FOUNDER_NAME} in a dark suit and tie.`} first /></div>
          ) : <p className="h3">Who runs it</p>}
          <div>
            <h2 id="who" className="h2">{FOUNDER_NAME ?? <FillIn what="founder name" />}</h2>
            <p className="lead mt-5 max-w-[36rem]">{FOUNDER_BIO ?? <FillIn what="short founder bio" />}</p>
            {(CONTACT_EMAIL || CONTACT_PHONE) && (
              <p className="mt-5 flex flex-wrap gap-x-7">
                {CONTACT_PHONE && <a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a>}
                {CONTACT_EMAIL && <a className="link inline-flex min-h-11 items-center" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
              </p>
            )}
          </div>
        </div>
      </Tile>
      <Tile>
        <div className="frame">
          <h2 className="h2 head-copy" data-reveal="rise">One person, start to finish.</h2>
          <p className="lead mt-6 max-w-[46rem]">The same person sets up your service, learns your item list and updates it when it changes.</p>
        </div>
      </Tile>
      <Closing who={false} />
    </>
  );
}
