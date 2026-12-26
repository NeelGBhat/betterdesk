import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FOOTER, GROUPS, INDUSTRY_NAV, NAV, PRODUCT_NAV, PUBLIC_ROUTES, ROUTES, routeNamed } from "@/lib/routes";

const app = path.resolve("app");
/** Every folder under app/ that has a page of its own, as the address it answers to. */
function pages(dir = app, at = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pages(path.join(dir, e.name), `${at}/${e.name}`) : e.name === "page.tsx" ? [at || "/"] : []);
}

describe("the pages people can visit", () => {
  it("are these 24, in this order", () => {
    expect(PUBLIC_ROUTES).toEqual([
      "/", "/products", "/products/quotes", "/products/orders", "/products/bills", "/products/collections", "/complete-package", "/workflows", "/demo",
      "/how-it-works", "/pricing", "/savings", "/industries", "/industries/packaging", "/industries/cleaning-supplies", "/industries/electrical-supplies",
      "/industries/wholesale-nurseries", "/compare", "/security", "/about", "/contact", "/privacy", "/terms", "/sitemap",
    ]);
  });
  it("are exactly the pages that exist", () => expect(pages().sort()).toEqual([...PUBLIC_ROUTES].sort()));
  it("each have a name, a plain line about them and a group on the site map", () => {
    for (const r of ROUTES) {
      expect(r.name.length, r.path).toBeGreaterThan(2);
      expect(r.about, r.path).toMatch(/[.?]$/);
      expect(GROUPS, r.path).toContain(r.group);
    }
    expect(new Set(ROUTES.map((r) => r.name)).size).toBe(24);
    expect(new Set(ROUTES.map((r) => r.about)).size).toBe(24);
  });
  it("say nothing of what we used to call unfinished", () => expect(JSON.stringify(ROUTES)).not.toMatch(/planned|coming soon|beta|\$/i));
  it("are where every menu and footer link leads", () => {
    const all = [...NAV, ...PRODUCT_NAV, ...INDUSTRY_NAV, ...FOOTER.flatMap((g) => g.links)];
    for (const href of all) expect(PUBLIC_ROUTES, href).toContain(href);
    expect(PRODUCT_NAV).toEqual(["/products/quotes", "/products/orders", "/products/bills", "/products/collections", "/products", "/complete-package"]);
    expect(INDUSTRY_NAV).toHaveLength(5);
    for (const p of ["/sitemap", "/privacy", "/terms", "/contact"]) expect(FOOTER.flatMap((g) => g.links), p).toContain(p);
  });
  it("can be looked up by address", () => {
    expect(routeNamed("/pricing").name).toBe("Pricing");
  });
});
