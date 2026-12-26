import { SERVICES, SERVICE_ORDER, type ServiceId } from "./services";

// Which jobs somebody has picked. It lives in the address as ?services=quotes,bills and nowhere else: names from this list, in this order, and nothing besides.
export const PARAM = "services";
/** Longer than all four names together. Anything past it is not read. */
export const MAX_QUERY = 80;

export function parseServices(raw: string | readonly string[] | null | undefined): ServiceId[] {
  const said = (typeof raw === "string" ? raw : (raw ?? []).join(",")).slice(0, MAX_QUERY).split(",");
  return SERVICE_ORDER.filter((id) => said.includes(id));
}

const inOrder = (ids: readonly ServiceId[]) => SERVICE_ORDER.filter((id) => ids.includes(id));
export const servicesParam = (ids: readonly ServiceId[]) => inOrder(ids).join(",");
const to = (path: string, hash: string) => (ids: readonly ServiceId[]) => `${path}${ids.length ? `?${PARAM}=${servicesParam(ids)}` : ""}#${hash}`;

export const contactFor = to("/contact", "call");
export const scopeFor = to("/pricing", "scope");
export const estimateFor = to("/savings", "estimate");

export const toggled = (ids: readonly ServiceId[], id: ServiceId, on: boolean) => inOrder(on ? [...ids, id] : ids.filter((x) => x !== id));

const and = new Intl.ListFormat("en-US", { type: "conjunction" });
/** “Quotes, Orders and Bills”: no comma before the last one, as on the rest of the site. */
export const listed = (ids: readonly ServiceId[]) => and.format(inOrder(ids).map((id) => SERVICES[id].name)).replace(", and ", " and ");
