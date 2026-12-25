import Link from "next/link";
import { Nursery } from "./Nursery";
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
    { href: "/terms#photos", label: "Photo credits" },
  ] },
];

export function Footer() {
  return (
    <footer className="night site-footer">
      <div className="frame foot">
        <div>
          <p className="wordmark" translate="no">{SITE_NAME}</p>
          <p className="soft mt-1 max-w-[25rem]">A new service for small wholesalers. The demo on this site uses made-up orders.</p>
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <p className="mt-3 grid justify-items-start">
              {CONTACT_EMAIL && <a className="link inline-flex min-h-11 items-center" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
              {CONTACT_PHONE && <a className="link num inline-flex min-h-11 items-center" href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a>}
            </p>
          )}
        </div>
        <nav aria-label="Footer" className="foot-groups">
          {GROUPS.map((g) => (
            <div key={g.name}>
              <p className="foot-name" id={`foot-${g.name}`}>{g.name}</p>
              <ul aria-labelledby={`foot-${g.name}`}>
                {g.links.map((l) => <li key={l.href}><Link href={l.href} className="foot-link">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="frame foot-base">
        <p className="soft">© {new Date().getFullYear()} {LEGAL_NAME ?? SITE_NAME}</p>
        <a href="#top" className="foot-link">Back to top</a>
      </div>
      <Nursery />
    </footer>
  );
}
