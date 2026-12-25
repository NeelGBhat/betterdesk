// Founder-supplied values. Never guess these: a missing value stays null and the release check blocks launch.
const env = (v: string | undefined) => {
  const t = v?.trim();
  return t ? t : null;
};

export const SITE_NAME = "BetterDesk";
export const SITE_URL = env(process.env.NEXT_PUBLIC_SITE_URL)?.replace(/\/$/, "") ?? null;
export const BOOKING_URL = env(process.env.NEXT_PUBLIC_BOOKING_URL);
export const CONTACT_EMAIL = env(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
export const CONTACT_PHONE = env(process.env.NEXT_PUBLIC_CONTACT_PHONE);
export const FOUNDER_NAME = env(process.env.NEXT_PUBLIC_FOUNDER_NAME);
export const FOUNDER_BIO = env(process.env.NEXT_PUBLIC_FOUNDER_BIO);
export const LEGAL_NAME = env(process.env.NEXT_PUBLIC_LEGAL_NAME);
export const MAILING_ADDRESS = env(process.env.NEXT_PUBLIC_MAILING_ADDRESS);
/** Set to "yes" only after a qualified person has reviewed the privacy page and terms. */
export const LEGAL_REVIEWED = process.env.NEXT_PUBLIC_LEGAL_REVIEWED === "yes";
/** The form needs storage and email behind it. Until those exist, set this to "off" and the contact page asks for an email instead. */
export const INQUIRY_FORM = process.env.NEXT_PUBLIC_INQUIRY_FORM !== "off";
/** A ten-digit US number, ready to dial. */
export const telHref = (phone: string) => {
  const n = phone.replace(/[^\d+]/g, "");
  return `tel:${/^\d{10}$/.test(n) ? `+1${n}` : n}`;
};
/** Previews and local builds are never indexed. */
export const INDEXABLE = process.env.VERCEL_ENV === "production" && SITE_URL !== null;

/** Says what really happens. A booking page exists only once its link does; until then this leads to a phone number. */
export const BOOK_LABEL = BOOKING_URL ? "Book a 15-minute call" : "Talk to us";
export const DEMO_LABEL = "Try the demo";

export const PUBLIC_ROUTES = [
  "/",
  "/how-it-works",
  "/demo",
  "/pricing",
  "/industries/wholesale-nurseries",
  "/security",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
] as const;

export const NAV = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/demo", label: "Demo" },
  { href: "/pricing", label: "Pricing" },
  { href: "/industries/wholesale-nurseries", label: "Nurseries" },
] as const;
