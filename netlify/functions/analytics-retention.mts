import { pruneRecords } from "../../lib/analytics-storage";
// This function also loads the publisher and its ESM-only jose dependency.
import { pruneApkUploads } from "../../lib/app-releases";
import { prunePublicationJobs } from "../../lib/app-publish-jobs";

export default async function handler() {
  const deleted = await pruneRecords();
  console.info(`Analytics retention: removed ${deleted} expired records.`);
  const uploads = await pruneApkUploads();
  console.info(`Removed ${uploads} expired APK upload sessions.`);
  await prunePublicationJobs();
}

export const config = { schedule: "0 3 * * *" };
