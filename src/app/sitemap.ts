import type { MetadataRoute } from "next";
import { getProperties } from "@/lib/properties";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = ["", "/buy", "/rent", "/loans"].map((path) => ({ url: `${SITE_URL}${path}`, lastModified: now }));
  const props = (await getProperties()).map((p) => ({ url: `${SITE_URL}/p/${p.slug}`, lastModified: now }));
  return [...pages, ...props];
}
