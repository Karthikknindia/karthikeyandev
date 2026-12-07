"use client";

import { createContext, useContext, type ReactNode } from "react";
import { mobileApps, type MobileAppProject } from "@/data/portfolio";

const AppCatalogContext = createContext({ apps: mobileApps, asOf: "1970-01-01T00:00:00.000Z" });

export function AppCatalogProvider({ apps, asOf, children }: { apps: MobileAppProject[]; asOf: string; children: ReactNode }) {
  return <AppCatalogContext.Provider value={{ apps, asOf }}>{children}</AppCatalogContext.Provider>;
}

export function useMobileApps() { return useContext(AppCatalogContext).apps; }
export function useCatalogTimestamp() { return useContext(AppCatalogContext).asOf; }
