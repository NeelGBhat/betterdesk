import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_PHONE, LEGAL_NAME, SITE_NAME } from "@/lib/site";

const LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/demo", label: "Demo" },
  { href: "/pricing", label: "Pricing" },
  { href: "/industries/wholesale-nurseries", label: "Wholesale nurseries" },
  { href: "/security", label: "Security" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/terms#photos", label: "Photo credits" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="frame grid gap-8 pb-8 pt-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-[4.5rem]">
        <div>
          <p className="wordmark" translate="no">{SITE_NAME}</p>
          <p className="soft mt-1 max-w-[25rem]">A new service for small wholesalers. The demo on this site uses made-up orders.</p>
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <p className="mt-4 flex flex-wrap gap-x-4">
              {CONTACT_EMAIL && <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
              {CONTACT_PHONE && <a className="link" href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, "")}`}>{CONTACT_PHONE}</a>}
            </p>
          )}
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 sm:grid-cols-3">
            {LINKS.map((l) => <li key={l.href}><Link href={l.href} className="foot-link">{l.label}</Link></li>)}
          </ul>
        </nav>
      </div>
      <div className="frame soft pb-8 text-[0.9688rem]">© {new Date().getFullYear()} {LEGAL_NAME ?? SITE_NAME}</div>
    </footer>
  );
}
