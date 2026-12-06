import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { developerConfig } from "@/data/portfolio";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { ScrollChrome } from "@/components/scroll-chrome";
import { Footer } from "@/components/footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen overflow-x-clip font-sans antialiased selection:bg-violet-500/30 selection:text-violet-200"
      >
        <ThemeProvider>
          <div className="min-h-screen flex flex-col justify-between">
            <Navbar />
            {children}
            <Footer />
            <ScrollChrome />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
