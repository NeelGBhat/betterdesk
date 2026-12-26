// The Worker on betterdesk.ai. It hands every request to the production site on Vercel and hands the answer back,
// so the domain keeps its DNS as it is. To undo a release, redeploy the Worker's previous version in Cloudflare.
const SITE = "https://betterdesk-redesign.vercel.app";
/** The one address of the site. www only points here. */
const HOME = "betterdesk.ai";
/** These names carry a content hash, so Cloudflare may keep them for good. */
const HASHED = /^\/(_next\/static|photos|art)\//;

const frontDoor = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.protocol === "http:" || url.hostname === "www." + HOME) {
      url.protocol = "https:";
      url.hostname = HOME;
      return Response.redirect(url.href, 308);
    }
    const keep = request.method === "GET" && HASHED.test(url.pathname);
    const answer = await fetch(new Request(new URL(url.pathname + url.search, SITE), request), {
      redirect: "manual",
      ...(keep ? { cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 31536000, "300-599": 0 } } } : {}),
    });
    const out = new Response(answer.body, answer);
    const to = out.headers.get("location");
    if (to?.startsWith(SITE)) out.headers.set("location", to.slice(SITE.length) || "/");
    for (const name of [...out.headers.keys()]) if (name.startsWith("x-vercel-") || name === "x-matched-path") out.headers.delete(name);
    // The privacy page says visits are not counted. Without this word Cloudflare adds a visit counter and a cookie to every page.
    if (out.headers.get("content-type")?.startsWith("text/html")) {
      out.headers.set("cache-control", [out.headers.get("cache-control"), "no-transform"].filter(Boolean).join(", "));
    }
    return out;
  },
};

export default frontDoor;
