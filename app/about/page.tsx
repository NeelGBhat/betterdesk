import { Picture } from "@/components/Picture";
import { Cards, Closing, FillIn, More, PageIntro, Tile } from "@/components/ui";
import { CONTACT_EMAIL, CONTACT_PHONE, FOUNDER_BIO, FOUNDER_NAME, telHref } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "About",
  "BetterDesk is a new service for wholesale distributors in Fremont, Newark, Union City and Hayward. One person sets it up and keeps it running.",
  "/about",
);

export default function Page() {
  return (
    <>
      <PageIntro title="BetterDesk is new, and one person runs it.">
        <p>I’m starting with wholesale distributors in Fremont, Newark, Union City and Hayward, and then the rest of the Bay Area.</p>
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
        <div className="frame">
          <h2 id="one" className="h2 mid" data-reveal="rise">Working with one person.</h2>
          <Cards items={[
            { t: "You explain it once", d: "You talk to me on the first call. I set it up, learn your item list and update it when it changes." },
            { t: "There are no reviews to read yet", d: "The service is too new. That’s why I run a trial on your own past paperwork before anyone relies on it." },
            { t: "One job at a time", d: "The first one has to work before I add another." },
            { t: "If I’m away", d: "Your customers still email you and your records stay in your own system, so your team can always enter orders the way it does now. Ask me about cover before you sign." },
          ]} />
          <p className="mid mt-8"><More href="/how-it-works">How setup works</More></p>
        </div>
      </Tile>
      <Closing ask="Tell me about the last order that went wrong.">Who noticed it, who fixed it, and how long did that take?</Closing>
    </>
  );
}
