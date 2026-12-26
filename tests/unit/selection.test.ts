import { describe, expect, it } from "vitest";
import { contactFor, estimateFor, MAX_QUERY, parseServices, scopeFor, servicesParam, toggled, listed } from "@/lib/selection";
import { ORDERS_TERMS, priceFor, PRICING, QUOTE_LINE } from "@/lib/pricing";
import { SERVICES, SERVICE_ORDER, exampleLabel, sampleFrom, serviceFrom } from "@/lib/services";
import { EVERY } from "../every";

describe("the four services", () => {
  it("are all on offer, and only one has a published price", () => {
    expect(SERVICE_ORDER).toEqual(["quotes", "orders", "bills", "collections"]);
    expect(SERVICE_ORDER.map((id) => [id, SERVICES[id].terms])).toEqual([["quotes", "quoted"], ["orders", "published"], ["bills", "quoted"], ["collections", "quoted"]]);
    expect(JSON.stringify(SERVICES)).not.toMatch(/planned|coming soon|future|beta|\blive\b|connects? to/i);
  });
  it("each have a page, a place on the desk and words of their own", () => {
    for (const id of SERVICE_ORDER) {
      expect(SERVICES[id].page).toBe(`/products/${id}`);
      expect(SERVICES[id].href).toBe(`/workflows#${id}`);
    }
    for (const k of ["says", "checks", "ask", "what", "plain"] as const) expect(new Set(SERVICE_ORDER.map((id) => SERVICES[id][k])).size, k).toBe(4);
  });
  it("carry the label the example needs", () => {
    expect(exampleLabel("orders")).toBe("Demo with made-up orders.");
    for (const id of ["quotes", "bills", "collections"] as const) expect(exampleLabel(id)).toBe("Example with made-up data.");
  });
  it("lets an address name only what exists", () => {
    expect(serviceFrom("#bills")).toBe("bills");
    expect(sampleFrom("#sample-packaging")).toBe("packaging");
    for (const bad of ["", "#", "#bill", "#BILLS", "bills", "#__proto__", "#constructor", "#sample-", "#sample-toString"]) { expect(serviceFrom(bad), bad).toBeNull(); expect(sampleFrom(bad), bad).toBeNull(); }
  });
});

describe("a selection in the address", () => {
  it("reads back all sixteen exactly as written, always in one order", () => {
    for (const ids of EVERY) {
      expect(parseServices(servicesParam(ids))).toEqual(ids);
      expect(parseServices(servicesParam([...ids].reverse()))).toEqual(ids);
    }
    expect(servicesParam(["collections", "quotes"])).toBe("quotes,collections");
  });
  it("drops what is unknown, empty or repeated, and never reads far", () => {
    expect(parseServices("bills,,bills,quotes,Orders, orders,toString,__proto__,<b>,https://x.example")).toEqual(["quotes", "bills"]);
    for (const none of [null, undefined, "", ",", ",,,", "all", "Quotes", "%00", "constructor"]) expect(parseServices(none), String(none)).toEqual([]);
    expect(parseServices(`${"x,".repeat(MAX_QUERY)}orders`)).toEqual([]);
    expect(parseServices(["orders", "bills"])).toEqual(["orders", "bills"]);
  });
  it("makes links that carry it and nothing else", () => {
    expect(contactFor([])).toBe("/contact#call");
    expect(contactFor(["bills"])).toBe("/contact?services=bills#call");
    expect(contactFor(["orders", "quotes"])).toBe("/contact?services=quotes,orders#call");
    expect(scopeFor([...SERVICE_ORDER])).toBe("/pricing?services=quotes,orders,bills,collections#scope");
    expect(estimateFor(["bills"])).toBe("/savings?services=bills#estimate");
  });
  it("adds and takes away one at a time", () => {
    expect(toggled(["orders"], "bills", true)).toEqual(["orders", "bills"]);
    expect(toggled(["orders", "bills"], "quotes", true)).toEqual(["quotes", "orders", "bills"]);
    expect(toggled(["orders"], "orders", true)).toEqual(["orders"]);
    expect(toggled(["orders", "bills"], "orders", false)).toEqual(["bills"]);
    expect(toggled([], "orders", false)).toEqual([]);
  });
  it("can be said in a sentence", () => {
    expect(EVERY.map(listed).slice(0, 8)).toEqual(["", "Quotes", "Orders", "Quotes and Orders", "Bills", "Quotes and Bills", "Orders and Bills", "Quotes, Orders and Bills"]);
    expect(listed([...SERVICE_ORDER])).toBe("Quotes, Orders, Bills and Collections");
  });
});

describe("what a selection costs", () => {
  it("has a price only for Orders alone, and never a zero", () => {
    for (const ids of EVERY) {
      const p = priceFor(ids), alone = ids.length === 1 && ids[0] === "orders";
      expect(p.kind, ids.join()).toBe(ids.length === 0 ? "none" : alone ? "published" : "quote");
      if (p.kind === "quote") expect(p.withOrders, ids.join()).toBe(ids.includes("orders"));
      expect(JSON.stringify(p), ids.join()).not.toMatch(/\d/);
    }
    expect(QUOTE_LINE).toBe("We’ll quote this after we check your volume and system.");
  });
  it("is quoted above the volume that is included", () => {
    expect(priceFor(["orders"], PRICING.includedOrdersPerMonth).kind).toBe("published");
    expect(priceFor(["orders"], PRICING.includedOrdersPerMonth + 1).kind).toBe("quote");
    expect(priceFor(["bills"], 5).kind).toBe("quote");
  });
  it("keeps the approved terms with Orders", () => {
    expect(ORDERS_TERMS.join(" ")).toMatch(/Half of setup is paid upfront and half at go-live.*starts the month after go-live.*30 days’ notice.*accuracy target.*Up to 1,000 orders/s);
    expect([PRICING.setupCents, PRICING.introSetupCents, PRICING.monthlyCents, PRICING.introClients, PRICING.includedOrdersPerMonth]).toEqual([150_000, 75_000, 40_000, 2, 1_000]);
  });
});
