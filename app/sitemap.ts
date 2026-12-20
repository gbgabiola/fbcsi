import type { MetadataRoute } from "next";
import { church } from "../lib/church";
import { publicSermonSitemap } from "../lib/sermons";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = ["/", "/events", "/sermons"].map(
    (path) => ({ url: new URL(path, church.url).href }),
  );
  try {
    const sermons = await publicSermonSitemap();
    return [
      ...pages,
      ...sermons.map(({ id, updatedAt }) => ({
        url: new URL(`/sermons/${id}`, church.url).href,
        lastModified: updatedAt,
      })),
    ];
  } catch {
    return pages;
  }
}
