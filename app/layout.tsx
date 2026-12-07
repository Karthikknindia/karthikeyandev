import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { developerConfig, mobileApps } from "@/data/portfolio";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteChrome } from "@/components/site-chrome";
import { AppCatalogProvider } from "@/components/app-catalog-provider";
import { getCatalogSnapshot } from "@/lib/app-catalog";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(developerConfig.siteUrl),
  alternates: {
    canonical: "/",
  },
  title: {
    default: `${developerConfig.name} — Independent Developer & Digital Product Studio`,
    template: `%s | ${developerConfig.brandName}`,
  },
  description: developerConfig.heroDescription,
  keywords: [
    "Android APK",
    "Mobile App Developer",
    "Digital Product Studio",
    "AI Life Assistant",
    "Movie Tracker",
    "Room Mate",
    "WalletBook",
    "CholaBrain",
    "Next.js Portfolio",
  ],
  openGraph: {
    type: "website",
    url: developerConfig.siteUrl,
    title: `${developerConfig.name} — Digital Product Studio & App Showcase`,
    description: developerConfig.heroDescription,
    siteName: developerConfig.brandName,
    images: [
      {
        url: "/og-icon.png",
        width: 512,
        height: 512,
        type: "image/png",
        alt: `${developerConfig.brandName} Preview`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: `${developerConfig.name} — Digital Product Studio`,
    description: developerConfig.heroDescription,
    images: ["/og-icon.png"],
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { apps, asOf } = await getCatalogSnapshot().catch(error => {
    console.error("Application catalog is unavailable:", error instanceof Error ? error.message : "Unknown error");
    return { apps: mobileApps, asOf: "1970-01-01T00:00:00.000Z" };
  });
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen overflow-x-clip font-sans antialiased"
      >
        <ThemeProvider>
          <AppCatalogProvider apps={apps} asOf={asOf}><SiteChrome>{children}</SiteChrome></AppCatalogProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
