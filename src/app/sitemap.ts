import type { MetadataRoute } from "next";
import { CASES } from "@/lib/projects";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.url }, ...CASES.map((c) => ({ url: `${SITE.url}/work/${c.slug}` }))];
}
