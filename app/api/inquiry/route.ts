import { createHmac } from "node:crypto";
import { handleInquiry, MAX_BODY_BYTES } from "@/lib/inquiry/core";
import { liveDeps } from "@/lib/inquiry/live";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function allowedOrigins(req: Request): string[] {
  const out = new Set<string>();
  if (SITE_URL) out.add(SITE_URL);
  // Vercel sets this for each deployment, so a protected preview can post to itself.
  if (process.env.VERCEL_URL) out.add(`https://${process.env.VERCEL_URL}`);
  if (!process.env.VERCEL) out.add(new URL(req.url).origin);
  return [...out];
}

async function readLimited(req: Request): Promise<string | null> {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function POST(req: Request): Promise<Response> {
  const deps = liveDeps(allowedOrigins(req));
  if (!deps) return json(503, { ok: false, code: "unavailable" });

  const rawBody = await readLimited(req);
  if (rawBody === null) return json(413, { ok: false, code: "size" });

  // The address is used only to count attempts, and only as a keyed hash that cannot be turned back into an address.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const clientKey = createHmac("sha256", deps.hashSecret).update(ip).digest("hex").slice(0, 32);

  const length = req.headers.get("content-length");
  const out = await handleInquiry(
    {
      method: "POST",
      origin: req.headers.get("origin"),
      contentType: req.headers.get("content-type"),
      contentLength: length && /^\d+$/.test(length) ? Number(length) : null,
      clientKey,
      rawBody,
    },
    deps,
  );
  return json(out.status, out.body);
}
