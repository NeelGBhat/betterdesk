import Link from "next/link";
import { LastLeaf } from "./LastLeaf";
import { Picture } from "./Picture";
import { WORKFLOWS, statusText } from "@/lib/workflows/registry";
import { CONTACT_EMAIL, CONTACT_PHONE, LEGAL_NAME, SITE_NAME, telHref } from "@/lib/site";

const GROUPS = [
  { name: "Explore", links: [
    { href: "/how-it-works", label: "How it works" },
    { href: "/workflows", label: "Workflows" },
    { href: "/demo", label: "Demo" },
    { href: "/pricing", label: "Pricing" },
    { href: "/industries/wholesale-nurseries", label: "Wholesale nurseries" },
  ] },
  { name: "BetterDesk", links: [
    { href: "/about", label: "About" },
    { href: "/security", label: "Security" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ] },
];

/** The nursery at the end of the day, printed in two inks, then the plain links on a solid ground. */
export function Footer() {
  return (
    <footer className="site-footer dark" data-tone="dark">
      <div className="field" aria-hidden="true">
        <Picture crop="lane" phone="lane_phone" sizes="100vw" alt="" />
        <LastLeaf />
      </div>
      <div className="frame">
        <nav aria-label="Footer" className="foot-groups">
          {GROUPS.map((g) => (
            <div key={g.name}>
              <p className="foot-name" id={`foot-${g.name}`}>{g.name}</p>
              <ul aria-labelledby={`foot-${g.name}`}>
                {g.links.map((l) => <li key={l.href}><Link href={l.href} className="foot-link">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <p className="foot-name" id="foot-examples">Examples</p>
            {/* Plain links: the page opens the sheet that its address names. */}
            <ul aria-labelledby="foot-examples">
              {Object.values(WORKFLOWS).map((w) => <li key={w.id}><a href={w.href} className="foot-link">{w.name} <small>{statusText(w.status)}</small></a></li>)}
            </ul>
          </div>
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
          BetterDesk is a new service. The orders, customers, items and prices in the demo and in our examples are made up. The product pictures are <span className="whitespace-nowrap">computer-made</span> and do not show real stock.
        </p>
        <div className="foot-base">
          <p>© {new Date().getFullYear()} {LEGAL_NAME ?? SITE_NAME}</p>
          <a href="#top" className="foot-link">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
