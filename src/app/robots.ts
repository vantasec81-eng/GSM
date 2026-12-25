import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getEnv, getSiteUrl } from "@/config/env";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  if (getEnv().TEST_MODE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
