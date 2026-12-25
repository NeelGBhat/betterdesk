import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_PHONE, LEGAL_NAME, SITE_NAME, telHref } from "@/lib/site";

const GROUPS = [
  { name: "Explore", links: [
    { href: "/how-it-works", label: "How it works" },
    { href: "/demo", label: "Demo" },
    { href: "/pricing", label: "Pricing" },
    { href: "/industries/wholesale-nurseries", label: "Wholesale nurseries" },
  ] },
  { name: "BetterDesk", links: [
    { href: "/about", label: "About" },
    { href: "/security", label: "Security" },
    { href: "/contact", label: "Contact" },
  ] },
  { name: "Details", links: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ] },
];

export function Footer() {
  return (
    <footer className="site-footer grey" data-tone="grey">
      <div className="frame">
        <p className="foot-note">
          BetterDesk is a new service. The orders, customers, items and prices in the demo and in our examples are made up. The product pictures are computer-made and do not show real stock.
        </p>
        <nav aria-label="Footer" className="foot-groups">
          {GROUPS.map((g) => (
            <div key={g.name}>
              <p className="foot-name" id={`foot-${g.name}`}>{g.name}</p>
              <ul aria-labelledby={`foot-${g.name}`}>
                {g.links.map((l) => <li key={l.href}><Link href={l.href} className="foot-link">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <div>
              <p className="foot-name" id="foot-reach">Reach us</p>
              <ul aria-labelledby="foot-reach">
                {CONTACT_PHONE && <li><a className="foot-link num" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a></li>}
                {CONTACT_EMAIL && <li><a className="foot-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>}
              </ul>
            </div>
          )}
        </nav>
        <div className="foot-base">
          <p>© {new Date().getFullYear()} {LEGAL_NAME ?? SITE_NAME}</p>
          <a href="#top" className="foot-link">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
