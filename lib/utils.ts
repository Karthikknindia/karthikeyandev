import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function getApkDownloadUrl(apkPath: string | null, externalUrl?: string): string | null {
  if (externalUrl) return externalUrl;
  if (!apkPath) return null;
  if (apkPath.startsWith("/downloads/")) return apkPath;
  const baseUrl = process.env.NEXT_PUBLIC_APK_BASE_URL?.replace(/\/$/, "");
  if (baseUrl) {
    const fileName = apkPath.split("/").pop();
    return `${baseUrl}/${fileName}`;
  }
  return apkPath;
}
