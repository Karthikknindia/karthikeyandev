import { mobileApps, type MobileAppProject } from "../data/portfolio";
import { getAppRecord, listAppRecords } from "./app-storage";
import { validSlug, type AdminApp, type ManagedApp } from "./apps-types";
import { projectWithReleaseInfo } from "./app-release-notice";

export async function getAdminApps(): Promise<AdminApp[]> {
  const apps = new Map(mobileApps.map(project => [project.slug, { project, revision: `builtin:${project.sha256}`, releases: [], updatedAt: null } as AdminApp]));
  const keys = await listAppRecords("apps/");
  for (let i = 0; i < keys.length; i += 20) {
    const records = await Promise.all(keys.slice(i, i + 20).map(key => getAppRecord<ManagedApp>(key)));
    for (const record of records) if (record) apps.set(record.project.slug, { ...record, project: projectWithReleaseInfo(record, mobileApps.find(app => app.slug === record.project.slug)) });
  }
  return [...apps.values()].sort((a, b) => Number(a.project.order) - Number(b.project.order));
}

export async function getAppCatalog(): Promise<MobileAppProject[]> { return (await getAdminApps()).map(app => app.project); }

export async function getCatalogSnapshot() { return { apps: await getAppCatalog(), asOf: new Date().toISOString() }; }

export async function getCatalogApp(slug: string) {
  if (!validSlug(slug)) return undefined;
  const stored = await getAppRecord<ManagedApp>(`apps/${slug}`);
  const bundled = mobileApps.find(app => app.slug === slug);
  return stored ? projectWithReleaseInfo(stored, bundled) : bundled;
}
