import { pruneRecords } from "../../lib/analytics-storage";
import { pruneApkUploads } from "../../lib/app-releases";

export default async function handler() {
  const deleted = await pruneRecords();
  console.info(`Analytics retention: removed ${deleted} expired records.`);
  const uploads = await pruneApkUploads();
  console.info(`Removed ${uploads} expired APK upload sessions.`);
}

export const config = { schedule: "0 3 * * *" };
