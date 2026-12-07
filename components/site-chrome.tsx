"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { ScrollChrome } from "./scroll-chrome";
import { AnalyticsTracker } from "./analytics-tracker";

export function SiteChrome({ children }: { children: ReactNode }) {
  const admin = usePathname().startsWith("/admin");
  return <div className="min-h-screen flex flex-col justify-between">{!admin && <Navbar />}{children}{!admin && <><Footer /><ScrollChrome /><AnalyticsTracker /></>}</div>;
}
