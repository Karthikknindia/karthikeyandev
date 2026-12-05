import type { MetadataRoute } from "next";
import { developerConfig } from "@/data/portfolio";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = developerConfig.siteUrl.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
