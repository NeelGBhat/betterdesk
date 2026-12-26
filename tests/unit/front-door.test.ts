import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error -- plain JavaScript, exactly as Cloudflare runs it
import frontDoor from "../../cloudflare/front-door.js";

const ask = (url: string): Promise<Response> => frontDoor.fetch(new Request(url));

describe("the Worker in front of betterdesk.ai", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["https://www.betterdesk.ai/", "https://betterdesk.ai/"],
    ["https://www.betterdesk.ai/pricing?from=mail&x=1", "https://betterdesk.ai/pricing?from=mail&x=1"],
    ["http://www.betterdesk.ai/demo", "https://betterdesk.ai/demo"],
    ["http://betterdesk.ai/contact", "https://betterdesk.ai/contact"],
  ])("sends %s to %s in one step", async (from, to) => {
    const site = vi.fn();
    vi.stubGlobal("fetch", site);
    const r = await ask(from);
    expect([r.status, r.headers.get("location")]).toEqual([308, to]);
    expect(site).not.toHaveBeenCalled();
  });

  it("answers the main address itself, without Vercel's own headers", async () => {
    const site = vi.fn<(r: Request) => Promise<Response>>(async () => new Response("<h1>", { headers: { "content-type": "text/html", "cache-control": "public", "x-vercel-id": "a" } }));
    vi.stubGlobal("fetch", site);
    const r = await ask("https://betterdesk.ai/demo?a=1");
    expect(site.mock.calls[0][0].url).toBe("https://betterdesk-redesign.vercel.app/demo?a=1");
    expect([r.status, r.headers.get("cache-control"), r.headers.get("x-vercel-id")]).toEqual([200, "public, no-transform", null]);
  });
});
