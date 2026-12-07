import type { MetadataRoute } from "next";
import { developerConfig } from "@/data/portfolio";
import { getAppCatalog } from "@/lib/app-catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const mobileApps = await getAppCatalog();
  const baseUrl = developerConfig.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const appRoutes: MetadataRoute.Sitemap = mobileApps.map((app) => ({
    url: `${baseUrl}/apps/${app.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...appRoutes,
  ];
}
