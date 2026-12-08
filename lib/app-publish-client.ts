"use client";

export class AdminAppRequestError extends Error {
  status: number;
  confirmedFailure: boolean;
  constructor(message: string, status: number, confirmedFailure = false) { super(message); this.status = status; this.confirmedFailure = confirmedFailure; }
}

export async function adminAppApi(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { cache: "no-store", ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new AdminAppRequestError(body.error || (response.status >= 500 ? "The server did not confirm the request in time." : `Request failed (${response.status}). Please try again.`), response.status, body.confirmedFailure === true);
  return body;
}

export function uncertainPublish(error: unknown) {
  if (error instanceof AdminAppRequestError && error.confirmedFailure) return false;
  return !(error instanceof AdminAppRequestError) || error.status === 408 || error.status === 429 || error.status >= 500;
}

export async function checkPublication(slug: string, releaseId: string, jobId?: string) {
  const query = new URLSearchParams({ slug, releaseId });
  if (jobId) query.set("jobId", jobId);
  return adminAppApi(`/api/admin/apps/publish-status?${query}`, { signal: AbortSignal.timeout(12000) });
}

export async function waitForPublication(slug: string, releaseId: string, jobId: string, options: { attempts?: number; wait?: () => Promise<void>; now?: () => number; timeoutMs?: number } = {}) {
  const now = options.now || Date.now;
  const deadline = now() + (options.timeoutMs ?? 300000);
  for (let attempt = 0; attempt < (options.attempts ?? 150); attempt++) {
    if (now() >= deadline) break;
    let result;
    try { result = await checkPublication(slug, releaseId, jobId); } catch { /* A transient status failure is not a failed job. */ }
    if (result?.published && result.app) return result;
    if (result?.job?.state === "failed" || result?.job?.delayed) throw new AdminAppRequestError(result.job.error || "The publishing worker did not start. Retry with the same upload.", result.job.errorStatus || 503);
    await (options.wait || (() => new Promise<void>(resolve => setTimeout(resolve, 2000))))();
  }
  throw new AdminAppRequestError("Publishing is still unconfirmed. Keep this page open and use Check publish status. Your uploaded APK is still selected.", 503);
}

export async function publishWithConfirmation(body: Record<string, unknown>, onChecking: (jobId?: string) => void = () => {}) {
  let result;
  try { result = await adminAppApi("/api/admin/apps", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
  catch (error) {
    if (!uncertainPublish(error)) throw error;
    onChecking();
    try {
      const result = await checkPublication(String(body.slug), String(body.uploadId));
      if (result.published && result.app) return result;
    } catch { /* An unavailable status endpoint cannot confirm success or failure. */ }
    throw new AdminAppRequestError("The server has not confirmed publication. Your uploaded APK is still selected. Check publish status, or retry Publish using the same upload; it will not create a duplicate release.", 503);
  }
  if (result.pending && result.jobId) {
    onChecking(result.jobId);
    return waitForPublication(String(body.slug), String(body.uploadId), result.jobId);
  }
  return result;
}
