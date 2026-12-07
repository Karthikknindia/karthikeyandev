"use client";

export class AdminAppRequestError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function adminAppApi(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { cache: "no-store", ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new AdminAppRequestError(body.error || (response.status >= 500 ? "The server did not confirm the request in time." : `Request failed (${response.status}). Please try again.`), response.status);
  return body;
}

export function uncertainPublish(error: unknown) {
  return !(error instanceof AdminAppRequestError) || error.status === 408 || error.status === 429 || error.status >= 500;
}

export async function checkPublication(slug: string, releaseId: string) {
  const query = new URLSearchParams({ slug, releaseId });
  return adminAppApi(`/api/admin/apps/publish-status?${query}`, { signal: AbortSignal.timeout(12000) });
}

export async function publishWithConfirmation(body: Record<string, unknown>, onChecking: () => void = () => {}) {
  try { return await adminAppApi("/api/admin/apps", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
  catch (error) {
    if (!uncertainPublish(error)) throw error;
    onChecking();
    try {
      const result = await checkPublication(String(body.slug), String(body.uploadId));
      if (result.published && result.app) return result;
    } catch { /* An unavailable status endpoint cannot confirm success or failure. */ }
    throw new AdminAppRequestError("The server has not confirmed publication. Your uploaded APK is still selected. Check publish status, or retry Publish using the same upload; it will not create a duplicate release.", 503);
  }
}
