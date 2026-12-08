import { randomUUID } from "node:crypto";
import { mobileApps, type MobileAppProject } from "../data/portfolio";
import { getAdminApps } from "./app-catalog";
import { commitManagedApp, getAppBinary, getAppRecord, listAppRecords, putAppBinary, putAppRecord, removeAppObject } from "./app-storage";
import { APK_CHUNK_BYTES, APK_MAX_BYTES, UPLOAD_LIFETIME_MS, validId, validSlug, type AdminApp, type ApkRelease, type ApkUpload, type ManagedApp } from "./apps-types";
import { inspectApk } from "./apk-inspection";
import { apkReleaseDestination, publishGitHubApk, requireGitHubConfig } from "./github-releases";

export class AppManagementError extends Error { constructor(message: string, public status = 400) { super(message); } }
const field = (body: Record<string, unknown>, key: string, max: number, required = true) => {
  const value = typeof body[key] === "string" ? body[key].trim() : "";
  if ((required && !value) || value.length > max || /[\x00-\x08\x0b-\x1f\x7f]/.test(value)) throw new AppManagementError(`Enter a valid ${key} (up to ${max} characters).`);
  return value;
};

export async function beginApkUpload(body: Record<string, unknown>) {
  if (apkReleaseDestination().provider === "github") requireGitHubConfig();
  const slug = field(body, "slug", 60);
  const filename = field(body, "filename", 150);
  const size = Number(body.size);
  if (!validSlug(slug)) throw new AppManagementError("Use lowercase letters, numbers, and hyphens for the app URL.");
  if (!filename.toLowerCase().endsWith(".apk") || !Number.isSafeInteger(size) || size < 100 || size > APK_MAX_BYTES) throw new AppManagementError("Choose an APK file between 100 bytes and 100 MB.");
  const existing = (await getAdminApps()).find(app => app.project.slug === slug);
  const expectedRevision = typeof body.expectedRevision === "string" ? body.expectedRevision : null;
  if ((existing?.revision ?? null) !== expectedRevision) throw new AppManagementError("This app changed, or that URL is already in use. Refresh the app list and try again.", 409);
  const upload: ApkUpload = { id: randomUUID(), slug, filename, size, expectedRevision, chunkCount: Math.ceil(size / APK_CHUNK_BYTES), createdAt: new Date().toISOString() };
  await putAppRecord(`uploads/${upload.id}`, upload);
  return { uploadId: upload.id, chunkBytes: APK_CHUNK_BYTES, chunkCount: upload.chunkCount };
}

export async function getUpload(id: string) {
  if (!validId(id)) throw new AppManagementError("Invalid upload ID.");
  const upload = await getAppRecord<ApkUpload>(`uploads/${id}`);
  if (!upload) throw new AppManagementError("Upload not found. Please upload your APK again.", 404);
  if (Date.now() - Date.parse(upload.createdAt) > UPLOAD_LIFETIME_MS) throw new AppManagementError("This upload expired. Please upload your APK again.", 410);
  return upload;
}

export async function saveApkChunk(id: string, index: number, data: Buffer) {
  const upload = await getUpload(id);
  if (upload.inspection) throw new AppManagementError("This APK has already been inspected.", 409);
  if (!Number.isInteger(index) || index < 0 || index >= upload.chunkCount) throw new AppManagementError("Invalid upload part.");
  const expectedSize = index === upload.chunkCount - 1 ? upload.size - index * APK_CHUNK_BYTES : APK_CHUNK_BYTES;
  if (data.length !== expectedSize) throw new AppManagementError("Upload part size did not match. Retry the upload.");
  await putAppBinary(`chunks/${id}/${index}`, data);
}

function validateUpgrade(existing: AdminApp | undefined, upload: ApkUpload) {
  if (!upload.inspection) throw new AppManagementError("Inspect the APK before publishing.");
  if (!existing) return;
  if (existing.project.packageName !== upload.inspection.packageName) throw new AppManagementError(`This file belongs to ${upload.inspection.packageName}. Choose an APK for ${existing.project.packageName}, or add it as a new application.`);
  if (upload.inspection.versionCode < existing.project.versionCode) throw new AppManagementError(`Use Android version code ${existing.project.versionCode} or higher. This APK uses ${upload.inspection.versionCode}; lower version codes cannot replace the live release.`);
}

export async function completeApkUpload(id: string) {
  const upload = await getUpload(id);
  if (upload.inspection) return upload.inspection;
  const parts: Buffer[] = [];
  for (let i = 0; i < upload.chunkCount; i += 8) {
    const batch = await Promise.all(Array.from({ length: Math.min(8, upload.chunkCount - i) }, (_, offset) => getAppBinary(`chunks/${id}/${i + offset}`)));
    for (const part of batch) { if (!part) throw new AppManagementError("The upload is incomplete. Retry the missing parts."); parts.push(part); }
  }
  const binary = Buffer.concat(parts);
  if (binary.length !== upload.size) throw new AppManagementError("The uploaded file size does not match.");
  try { upload.inspection = await inspectApk(binary); }
  catch (error) { throw new AppManagementError(error instanceof Error ? `Cannot inspect this APK: ${error.message}` : "Cannot inspect this APK."); }
  const existing = (await getAdminApps()).find(app => app.project.slug === upload.slug);
  if ((existing?.revision ?? null) !== upload.expectedRevision) throw new AppManagementError("Another release was published. Refresh and upload against the latest version.", 409);
  validateUpgrade(existing, upload);
  await putAppBinary(`releases/${upload.slug}/${id}.apk`, binary);
  await putAppRecord(`uploads/${id}`, upload);
  // Keep temporary parts until publish/expiry, allowing safe inspection retries.
  return upload.inspection;
}

function sdkLabel(sdk: number) {
  const versions: Record<number, string> = { 21: "5.0", 22: "5.1", 23: "6.0", 24: "7.0", 25: "7.1", 26: "8.0", 27: "8.1", 28: "9", 29: "10", 30: "11", 31: "12", 32: "12L", 33: "13", 34: "14", 35: "15", 36: "16", 37: "17" };
  return versions[sdk] ? `Android ${versions[sdk]} (API ${sdk})` : `Android API ${sdk}`;
}

function decodeIcon(body: Record<string, unknown>) {
  if (!body.iconData) return null;
  if (typeof body.iconData !== "string" || body.iconData.length > 720000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.iconData)) throw new AppManagementError("Choose a PNG or JPEG icon up to 512 KB.");
  const bytes = Buffer.from(body.iconData, "base64");
  const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if ((!png && !jpeg) || bytes.length > 512 * 1024) throw new AppManagementError("Choose a valid PNG or JPEG icon up to 512 KB.");
  return { bytes, contentType: png ? "image/png" : "image/jpeg" };
}

export async function publishApk(body: Record<string, unknown>) {
  const id = field(body, "uploadId", 36);
  const upload = await getUpload(id);
  const catalog = await getAdminApps();
  const existing = catalog.find(app => app.project.slug === upload.slug);
  if (existing?.releases.some(release => release.id === id)) return existing;
  if ((existing?.revision ?? null) !== upload.expectedRevision) throw new AppManagementError("Another update was published while you were editing. Refresh the app list before publishing.", 409);
  validateUpgrade(existing, upload);
  const inspection = upload.inspection!;
  if (catalog.some(app => app.project.slug !== upload.slug && app.project.packageName === inspection.packageName)) throw new AppManagementError("This Android package already belongs to another app. Update that app instead.");
  const name = field(body, "name", 80);
  const tagline = field(body, "tagline", 160);
  const category = field(body, "category", 100);
  const shortDescription = field(body, "shortDescription", 600);
  const detailedDescription = field(body, "detailedDescription", 5000, false) || shortDescription;
  const features = field(body, "features", 2500).split(/\r?\n/).map(value => value.trim()).filter(Boolean);
  const techStack = field(body, "techStack", 1000, false).split(/\r?\n/).map(value => value.trim()).filter(Boolean);
  if (!features.length || features.length > 20 || features.some(feature => feature.length > 200) || techStack.length > 15) throw new AppManagementError("Add 1–20 concise features, one per line, and up to 15 technologies.");
  const notes = field(body, "releaseNotes", 2000, false);
  const icon = decodeIcon(body);
  let iconPath = existing?.project.icon || "/og-icon.png";
  if (icon) {
    await putAppBinary(`icons/${id}`, icon.bytes);
    await putAppRecord(`icon-metadata/${id}`, { contentType: icon.contentType, size: icon.bytes.length });
    iconPath = `/media/apps/${id}`;
  }
  const now = new Date().toISOString();
  const filename = `${upload.slug}-v${inspection.version.replace(/[^a-zA-Z0-9._-]/g, "-")}.apk`;
  const release: ApkRelease = { ...inspection, id, filename, notes, publishedAt: now };
  if (apkReleaseDestination().provider === "github") {
    const binary = await getAppBinary(`releases/${upload.slug}/${id}.apk`);
    if (!binary) throw new AppManagementError("The staged APK is unavailable. Upload it again.", 410);
    release.github = await publishGitHubApk({ id, slug: upload.slug, name, filename, notes, inspection }, binary);
  }
  const project: MobileAppProject = {
    ...(existing?.project || mobileApps[0]),
    slug: upload.slug, name, apkLabel: name, category, tagline, shortDescription, detailedDescription, features, techStack,
    order: existing?.project.order || String(Math.max(0, ...catalog.map(app => Number(app.project.order))) + 1).padStart(2, "0"),
    icon: iconPath, apkPath: `/downloads/${upload.slug}/${id}.apk`, externalDownloadUrl: release.github?.url,
    apkFileName: filename, version: inspection.version, versionCode: inspection.versionCode,
    packageName: inspection.packageName, fileSizeBytes: inspection.size, minAndroid: sdkLabel(inspection.minSdk), targetAndroid: sdkLabel(inspection.targetSdk), sha256: inspection.sha256,
    featured: existing?.project.featured || false,
    releaseInfo: undefined,
    permissions: inspection.permissions.map(permission => ({ name: permission, label: permission.replace(/^android\.permission\./, "").replace(/_/g, " "), reason: "Declared in this APK’s Android manifest." })),
    screenshots: existing?.project.screenshots || [], faqs: existing?.project.faqs.filter(faq => !/version|large|checksum|permissions/i.test(faq.question)) || [],
  };
  const record: ManagedApp = { project, revision: randomUUID(), releases: [release, ...(existing?.releases || [])], updatedAt: now };
  const expectedStoredRevision = existing && !existing.revision.startsWith("builtin:") ? existing.revision : null;
  if (!await commitManagedApp(upload.slug, expectedStoredRevision, record)) throw new AppManagementError("Another update won the publish race. Your existing app was preserved. Refresh and try again.", 409);
  return record;
}

export async function pruneApkUploads() {
  const keys = await listAppRecords("uploads/");
  let removed = 0;
  for (const key of keys.slice(0, 100)) {
    const upload = await getAppRecord<ApkUpload>(key);
    if (!upload || Date.now() - Date.parse(upload.createdAt) < 24 * 60 * 60 * 1000) continue;
    const app = await getAppRecord<ManagedApp>(`apps/${upload.slug}`);
    const objects = Array.from({ length: upload.chunkCount }, (_, index) => `chunks/${upload.id}/${index}`);
    const published = app?.releases.find(release => release.id === upload.id);
    if (!published || published.github) objects.push(`releases/${upload.slug}/${upload.id}.apk`);
    if (!published) objects.push(`icons/${upload.id}`, `icon-metadata/${upload.id}`);
    for (let i = 0; i < objects.length; i += 20) await Promise.all(objects.slice(i, i + 20).map(removeAppObject));
    await removeAppObject(key);
    removed++;
  }
  return removed;
}
