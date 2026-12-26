import { Picture } from "@/components/Picture";
import { Closing, FillIn, More, PageIntro, Tile } from "@/components/ui";
import { CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_BIO, FOUNDER_NAME, telHref } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "About",
  "BetterDesk is a new, local service for wholesale distributors in Fremont, Newark, Union City and Hayward. One person sets it up and keeps it running.",
  "/about",
);

export default function Page() {
  return (
    <>
      <PageIntro title="A new service, close to home.">
        <p>BetterDesk is just starting. It’s for wholesale distributors in Fremont, Newark, Union City and Hayward first, then the wider Bay Area.</p>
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
      <Tile aria-labelledby="one" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="one" className="h2" data-reveal="rise">One person, start to finish.</h2>
            <p className="lead mt-5 max-w-[34rem]">The same person sets up your service, learns your item list and updates it when it changes.</p>
          </div>
          <div>
            <h2 className="h3">What that means for you</h2>
            <ul className="grid-rows mt-5 border-y border-rule">
              <li className="py-3.5">You explain your pack sizes to one person.</li>
              <li className="py-3.5">There are no customer names on this site, because the service is new. We test on your own past paperwork before anyone relies on it.</li>
              <li className="py-3.5">We set up one job at a time. It has to work before we add the next.</li>
            </ul>
            <p className="mt-4"><More href="/how-it-works">How we’d work together</More></p>
          </div>
        </div>
      </Tile>
      <Closing ask="Tell me how you handled the last order that changed.">Who noticed, who fixed it and how long it took.</Closing>
    </>
  );
}
