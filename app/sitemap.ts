import type { MetadataRoute } from "next";
import { developerConfig, mobileApps } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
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
