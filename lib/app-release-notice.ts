import type { MobileAppProject } from "../data/portfolio";
import type { ManagedApp } from "./apps-types";

export const NEW_RELEASE_DAYS = 30;

export function projectWithReleaseInfo(record: ManagedApp, bundled?: MobileAppProject): MobileAppProject {
  const latest = record.releases[0];
  if (!latest) return record.project;
  const previous = record.releases[1]?.version || bundled?.version || null;
  return { ...record.project, releaseInfo: { publishedAt: latest.publishedAt, previousVersion: previous, kind: previous ? "update" : "new", notes: latest.notes } };
}

export function recentRelease(app: MobileAppProject, asOf: string) {
  if (!app.releaseInfo) return null;
  const age = Date.parse(asOf) - Date.parse(app.releaseInfo.publishedAt);
  return Number.isFinite(age) && age >= 0 && age < NEW_RELEASE_DAYS * 86400000 ? app.releaseInfo : null;
}
