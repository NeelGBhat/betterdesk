import type { MetadataRoute } from "next";
import { PUBLIC_ROUTES } from "@/lib/routes";
import { INDEXABLE, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE || !SITE_URL) return [];
  return PUBLIC_ROUTES.map((r) => ({ url: `${SITE_URL}${r === "/" ? "" : r}` }));
}
