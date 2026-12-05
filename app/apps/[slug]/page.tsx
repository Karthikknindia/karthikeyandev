import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { developerConfig, getAppBySlug, mobileApps } from "@/data/portfolio";
import { AppDetailClient } from "@/components/app-detail-client";

export function generateStaticParams() {
  return mobileApps.map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) {
    return { title: "Application Not Found" };
  }

  const appUrl = `${developerConfig.siteUrl.replace(/\/$/, "")}/apps/${app.slug}`;

  return {
    title: `${app.name} — ${app.tagline}`,
    description: app.shortDescription,
    alternates: {
      canonical: `/apps/${app.slug}`,
    },
    openGraph: {
      title: `${app.name} | ${developerConfig.brandName}`,
      description: `${app.tagline} — ${app.shortDescription}`,
      url: appUrl,
      type: "website",
      images: [
        {
          url: app.icon,
          width: 192,
          height: 192,
          alt: `${app.name} icon`,
        },
      ],
    },
    twitter: {
      card: "summary",
      title: `${app.name} — Android APK`,
      description: app.shortDescription,
      images: [app.icon],
    },
  };
}

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) {
    notFound();
  }

  return <AppDetailClient app={app} />;
}
