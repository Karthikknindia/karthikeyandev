import ApkReader from "@devicefarmer/adbkit-apkreader";
import { createHash } from "node:crypto";
import type { ApkInspection } from "./apps-types";

export async function inspectApk(buffer: Buffer): Promise<ApkInspection> {
  if (buffer.length < 100 || buffer.readUInt32LE(0) !== 0x04034b50) throw new Error("Select a valid APK file, not an archive or app bundle.");
  const reader = await ApkReader.open(buffer);
  // Bound decompression before invoking the manifest parser.
  await reader.usingFileStream(ApkReader.MANIFEST, async stream => {
    let size = 0;
    for await (const chunk of stream) {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) { stream.destroy(); throw new Error("APK manifest is too large."); }
    }
  });
  const manifest = await reader.readManifest();
  const versionCode = Number(manifest.versionCode);
  const minSdk = Number(manifest.usesSdk?.minSdkVersion || 1);
  const targetSdk = Number(manifest.usesSdk?.targetSdkVersion || minSdk);
  if (!/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/.test(manifest.package) || !Number.isSafeInteger(versionCode) || versionCode < 1 || !Number.isSafeInteger(minSdk) || !Number.isSafeInteger(targetSdk)) throw new Error("The APK has missing or unsupported Android package/version metadata.");
  if (!manifest.application || !Object.keys(manifest.application).length) throw new Error("The APK has no Android application manifest.");
  return { packageName: manifest.package, version: String(manifest.versionName || versionCode).slice(0, 60), versionCode, minSdk, targetSdk, size: buffer.length, sha256: createHash("sha256").update(buffer).digest("hex").toUpperCase(), permissions: manifest.usesPermissions.map(permission => String(permission.name || "")).filter(Boolean).slice(0, 150) };
}
