import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getSiteUrl } from "@/config/env";
import { listPublicCategories, listSitemapArticles } from "@/modules/articles/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const site = getSiteUrl();
  const [categories, articles] = await Promise.all([listPublicCategories(), listSitemapArticles()]);
  return [
    { url: `${site}/` },
    ...categories.map((c) => ({ url: `${site}/categorie/${c.slug}` })),
    ...articles.map((a) => ({ url: `${site}/article/${a.slug}`, lastModified: a.updatedAt })),
  ];
}
