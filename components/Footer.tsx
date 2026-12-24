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
];

export function Footer() {
  return (
    <footer className="mt-8 border-t border-rule">
      <div className="frame grid gap-8 py-10 md:grid-cols-[1fr_auto]">
        <div className="prose-w">
          <p className="text-lg font-bold">{SITE_NAME}</p>
          <p className="soft mt-1">A new service for small wholesalers. The demo on this site uses made-up orders.</p>
          {(CONTACT_EMAIL || CONTACT_PHONE) && (
            <p className="mt-3">
              {CONTACT_EMAIL && <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
              {CONTACT_EMAIL && CONTACT_PHONE && <span aria-hidden="true"> · </span>}
              {CONTACT_PHONE && <a className="link" href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, "")}`}>{CONTACT_PHONE}</a>}
            </p>
          )}
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 sm:grid-cols-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="frame soft border-t border-rule py-4 text-sm">
        © {new Date().getFullYear()} {LEGAL_NAME ?? SITE_NAME}
      </div>
    </footer>
  );
}
