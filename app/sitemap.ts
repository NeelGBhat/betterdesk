import type { MetadataRoute } from "next";
import { INDEXABLE, PUBLIC_ROUTES, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE || !SITE_URL) return [];
  return PUBLIC_ROUTES.map((r) => ({ url: `${SITE_URL}${r === "/" ? "" : r}` }));
}
