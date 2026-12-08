import { randomUUID } from "node:crypto";
import { getContext } from "@netlify/functions";
import { getAppRecord, putAppRecord, listAppRecords, removeAppObject } from "./app-storage";
import { getUpload, publishApk, AppManagementError } from "./app-releases";
import { GitHubReleaseError, requireGitHubConfig } from "./github-releases";
import { validId, type ManagedApp } from "./apps-types";
import { signPublishJob } from "./app-publish-job-token";

export interface PublishJob {
  id: string; uploadId: string; slug: string; createdAt: string;
  state: "queued" | "running" | "failed" | "published";
  body: Record<string, unknown>; error?: string; errorStatus?: number;
  startedAt?: string;
}

export class WorkerStartupError extends GitHubReleaseError {}

export function publicationWorkerOrigin() {
  let deployId: string | undefined;
  let siteName: string | undefined;
  try { const context = getContext(); deployId = context.deploy.id; siteName = context.site.name; } catch { /* Local Next uses synchronous publishing. */ }
  if (deployId && siteName && /^[a-f0-9]+$/.test(deployId) && /^[a-zA-Z0-9-]+$/.test(siteName)) return `https://${deployId}--${siteName}.netlify.app`;
  if (process.env.NETLIFY !== "true" && !deployId) return null;
  const url = process.env.DEPLOY_URL;
  if (url && /^https:\/\/[a-zA-Z0-9-]+\.netlify\.app\/?$/.test(url)) return new URL(url).origin;
  throw new GitHubReleaseError("Netlify deployment URL is unavailable. Set DEPLOY_URL for the publishing background function.", 503);
}

export async function queuePublication(body: Record<string, unknown>, origin: string) {
  requireGitHubConfig();
  const upload = await getUpload(String(body.uploadId || ""));
  if (!upload.inspection) throw new AppManagementError("Inspect the APK before publishing.");
  const id = randomUUID();
  const job: PublishJob = { id, uploadId: upload.id, slug: upload.slug, createdAt: new Date().toISOString(), state: "queued", body };
  await putAppRecord(`publish-jobs/${id}`, job);
  const token = await signPublishJob(id);
  const invokeBody = JSON.stringify({ jobId: id, token });
  try {
    const check = await fetch(`${origin}/.netlify/functions/apk-publish-check`, {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json" }, body: invokeBody,
    });
    const result = await check.json().catch(() => ({}));
    if (!check.ok || result.ready !== true) throw new WorkerStartupError(typeof result.error === "string" ? result.error.slice(0, 500) : "Publishing startup check is unavailable. Confirm apk-publish-check and apk-publish are deployed, then retry Publish.", 503);
  } catch (error) {
    job.state = "failed";
    job.error = error instanceof WorkerStartupError ? error.message : "The publishing worker did not respond to its startup check. Check apk-publish-check in Netlify Functions, then retry with the same upload.";
    job.errorStatus = 503;
    await putAppRecord(`publish-jobs/${id}`, job);
    throw new WorkerStartupError(job.error, 503);
  }
  // The origin comes from Netlify's deployment context, never from request Host.
  const response = await fetch(`${origin}/.netlify/functions/apk-publish`, {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json" }, body: invokeBody,
  });
  await response.text();
  if (response.status !== 202) throw new GitHubReleaseError("The Netlify publishing worker did not start. Check that apk-publish is deployed as a background function, then retry Publish.", 503);
  return { pending: true, jobId: id };
}

export async function publicationJobStatus(id: string, slug: string, uploadId: string) {
  if (!validId(id)) throw new AppManagementError("Invalid publication job.");
  const job = await getAppRecord<PublishJob>(`publish-jobs/${id}`);
  if (!job || job.slug !== slug || job.uploadId !== uploadId) return null;
  // Request bodies, icons and internal credentials never go to the status API.
  const delayed = job.state === "queued" && Date.now() - Date.parse(job.createdAt) > 60000;
  return { state: job.state, error: delayed ? "The publishing worker has not started after one minute. Check apk-publish logs in Netlify, then retry Publish with the same uploaded APK." : job.error, errorStatus: job.errorStatus, delayed, startedAt: job.startedAt };
}

export async function runPublicationJob(id: string) {
  if (!validId(id)) throw new Error("Invalid publication job ID");
  const job = await getAppRecord<PublishJob>(`publish-jobs/${id}`);
  if (!job) throw new Error(`Publication job ${id} is missing in the worker's store. Check deployment context and Blobs configuration.`);
  if (job.state === "published") { console.info(`[apk-publish] Job ${id} was already published.`); return; }
  if (Date.now() - Date.parse(job.createdAt) > 24 * 3600000) throw new Error(`Publication job ${id} expired.`);
  job.state = "running"; delete job.error; delete job.errorStatus;
  job.startedAt = new Date().toISOString();
  await putAppRecord(`publish-jobs/${id}`, job);
  console.info(`[apk-publish] Job ${id} started.`);
  try {
    // A background retry after a lost success response must not publish twice.
    const current = await getAppRecord<ManagedApp>(`apps/${job.slug}`);
    if (current?.releases.some(release => release.id === job.uploadId)) {
      job.state = "published"; await putAppRecord(`publish-jobs/${id}`, job); return;
    }
    await publishApk(job.body);
    job.state = "published";
    console.info(`[apk-publish] Job ${id} published.`);
  } catch (error) {
    job.state = "failed";
    job.error = error instanceof GitHubReleaseError || error instanceof AppManagementError ? error.message : "Publishing could not be completed. Check the Netlify function log, then retry with the same uploaded APK.";
    job.errorStatus = error instanceof GitHubReleaseError || error instanceof AppManagementError ? error.status : 503;
    // Avoid logging upstream error bodies or the stored request/token.
    console.error(`APK publish job ${id} failed (${error instanceof Error ? error.name : "Error"}).`);
  }
  await putAppRecord(`publish-jobs/${id}`, job);
}

export async function prunePublicationJobs() {
  const keys = await listAppRecords("publish-jobs/");
  for (const key of keys.slice(0, 100)) {
    const job = await getAppRecord<PublishJob>(key);
    if (job && Date.now() - Date.parse(job.createdAt) > 24 * 3600000) await removeAppObject(key);
  }
}
