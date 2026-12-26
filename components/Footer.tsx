import Link from "next/link";
import { Picture } from "./Picture";
import { FOOTER, routeNamed } from "@/lib/routes";
import { CONTACT_EMAIL, CONTACT_PHONE, LEGAL_NAME, SITE_NAME, telHref } from "@/lib/site";

/** The end of the desk after everybody has gone home: one sheet, the roll of tape, the last light on it. Then the plain links on a solid ground. */
export function Footer() {
  return (
    <footer className="site-footer dark" data-tone="dark">
      <div className="field" aria-hidden="true">
        <Picture crop="dusk" phone="dusk_phone" sizes="100vw" alt="" />
      </div>
      <div className="frame">
        <nav aria-label="Footer" className="foot-groups">
          {FOOTER.map((g) => {
            const id = `foot-${g.name.toLowerCase().replaceAll(" ", "-")}`;
            return (
              <div key={g.name}>
                <p className="foot-name" id={id}>{g.name}</p>
                <ul aria-labelledby={id}>
                  {g.links.map((p) => <li key={p}><Link href={p} className="foot-link">{routeNamed(p).name}</Link></li>)}
                </ul>
              </div>
            );
          })}
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <div>
              <p className="foot-name" id="foot-reach">Reach us</p>
              <ul aria-labelledby="foot-reach">
                {CONTACT_PHONE && <li><a className="foot-link num" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a></li>}
                {CONTACT_EMAIL && <li><a className="foot-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL.split("@")[0]}<wbr />@{CONTACT_EMAIL.split("@")[1]}</a></li>}
              </ul>
            </div>
          )}
        </nav>
        <p className="foot-note">
          BetterDesk is a new service. The customers, orders, items and prices in our examples are made up. The product pictures are <span className="whitespace-nowrap">computer-made</span> and don’t show real stock.
        </p>
        <div className="foot-base">
          <p>© {new Date().getFullYear()} {LEGAL_NAME ?? SITE_NAME}</p>
          <a href="#top" className="foot-link">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
