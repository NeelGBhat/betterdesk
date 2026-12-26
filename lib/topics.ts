import { listed, PARAM, parseServices, servicesParam } from "./selection";
import { SERVICE_ORDER, type ServiceId } from "./services";

// What somebody wants to talk about when they reach the contact page. Only names from our own list can come in through the address.
export type About = { services: ServiceId[]; /** They told us they are past the volume the published price covers. */ volume: boolean };

/** Services first. Then the older ?about= links people already have. Otherwise nothing in particular. The volume belongs to Orders and goes with it. */
export function regarding(q: Pick<URLSearchParams, "get" | "getAll">): About {
  const services = parseServices(q.getAll(PARAM)), about = q.get("about"), volume = about === "volume";
  if (services.length) return { services, volume: volume && services.includes("orders") };
  return { services: SERVICE_ORDER.filter((id) => id === about || (volume && id === "orders")), volume };
}
/** The same thing as an address, so a reload and Back show what was picked. */
export const askingFor = ({ services, volume }: About) => {
  const q = [services.length && !(volume && services.length === 1) ? `${PARAM}=${servicesParam(services)}` : "", volume ? "about=volume" : ""].filter(Boolean).join("&");
  return q && `?${q}`;
};

export const contactAbout = (about: About) => `/contact${askingFor(about)}#call`;

export const VOLUME_NOTE = "We get more than 1,000 orders a month.";
/** Only our own sentence is ever put in or taken away, never something a person wrote. */
export function noteFor(volume: boolean, note: string): string {
  if (note.includes(VOLUME_NOTE) === volume) return note;
  return volume ? `${VOLUME_NOTE} ${note}`.trim() : note.replace(VOLUME_NOTE, "").trim();
}

const SUBJECT: Record<ServiceId, string> = { quotes: "Price requests", orders: "Emailed orders", bills: "Supplier bills", collections: "Payment follow-up" };
export function subjectFor({ services, volume }: About): string {
  if (volume && services.length === 1) return "More than 1,000 orders a month";
  if (services.length === 0) return "The part we do by hand";
  if (services.length === SERVICE_ORDER.length) return "All four jobs";
  return services.length === 1 ? SUBJECT[services[0]] : listed(services);
}

/** One question for each job: the count that tells us whether it is worth doing. */
const COUNT: Record<ServiceId, string> = {
  quotes: "About how many price requests do you get in a week, and how long does a reply take?",
  orders: "About how many orders arrive by email each day?",
  bills: "About how many supplier bills do you check in a month?",
  collections: "About how many overdue invoices do you check in a week?",
};
export function asksFor({ services }: About): string[] {
  return [
    "Your name and company, and what you sell",
    "The system you use now",
    ...(services.length > 1 ? ["Which job would you start with?"] : []),
    ...(services.length ? services.map((id) => COUNT[id]) : ["Which part does somebody do by hand?"]),
  ];
}

/** A ready subject and body for the visitor's own email. Nothing in it comes from anything they typed. */
export function mailTo(email: string, about: About): string {
  const body = ["Hi,", "", ...(about.volume ? [VOLUME_NOTE, ""] : []), ...asksFor(about).flatMap((a) => [a.endsWith("?") ? a : `${a}:`, "", ""])].join("\r\n");
  return `mailto:${email}?subject=${encodeURIComponent(subjectFor(about))}&body=${encodeURIComponent(body)}`;
}
