"use client";

import { useState } from "react";
import type { MobileAppProject } from "@/data/portfolio";
import { HeroSection } from "@/components/hero-section";
import { PortfolioShowcase } from "@/components/portfolio-showcase";
import { AboutContactSections } from "@/components/about-contact-sections";
import { ApkDownloadModal } from "@/components/apk-download-modal";

export function HomeClient() {
  const [selectedApkApp, setSelectedApkApp] = useState<MobileAppProject | null>(
    null
  );

  return (
    <>
      <main>
        <HeroSection onSelectDownload={setSelectedApkApp} />
        <PortfolioShowcase onSelectDownload={setSelectedApkApp} />
        <AboutContactSections />
      </main>
      <ApkDownloadModal
        app={selectedApkApp}
        onClose={() => setSelectedApkApp(null)}
      />
    </>
  );
}
