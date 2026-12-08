import type { MobileAppProject } from "../data/portfolio";

export const APK_CHUNK_BYTES = 2 * 1024 * 1024;
export const APK_MAX_BYTES = 100 * 1024 * 1024;
export const UPLOAD_LIFETIME_MS = 60 * 60 * 1000;
export const validSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 60;
export const validId = (value: string) => /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);

export interface ApkInspection {
  packageName: string;
  version: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  sha256: string;
  size: number;
  permissions: string[];
}

export interface ApkRelease extends ApkInspection {
  id: string;
  filename: string;
  publishedAt: string;
  notes: string;
  github?: { url: string; repository: string; releaseId: number; assetId: number; tag: string };
}

export interface ManagedApp {
  revision: string;
  project: MobileAppProject;
  releases: ApkRelease[];
  updatedAt: string;
}

export interface AdminApp {
  project: MobileAppProject;
  revision: string;
  releases: ApkRelease[];
  updatedAt: string | null;
}

export interface ApkUpload {
  id: string;
  slug: string;
  filename: string;
  size: number;
  chunkCount: number;
  createdAt: string;
  expectedRevision: string | null;
  inspection?: ApkInspection;
}

export function safeGitHubDownload(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "github.com" && !parsed.port && !parsed.username && !parsed.password && /^\/[^/]+\/[^/]+\/releases\/download\/[^/]+\/[^/]+\.apk$/.test(parsed.pathname) && !parsed.search && !parsed.hash;
  } catch { return false; }
}

export function downloadHeaders(release: ApkRelease) {
  return {
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Disposition": `attachment; filename="${release.filename.replace(/[^a-zA-Z0-9._-]/g, "-")}"`,
    "Content-Length": String(release.size),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: `"${release.sha256}"`,
  };
}
