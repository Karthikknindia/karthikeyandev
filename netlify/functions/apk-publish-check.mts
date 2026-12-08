import { readPublishInvocation } from "../../lib/app-publish-invocation";
// Native ESM entry point preserves ESM-only dependency imports in the bundle.
import { getAppRecord } from "../../lib/app-storage";
import { requireGitHubConfig } from "../../lib/github-releases";
import type { PublishJob } from "../../lib/app-publish-jobs";

// Synchronous preflight: a background invocation's 202 cannot confirm that its
// handler authenticated successfully or can read the job from the same store.
export default async function handler(request: Request) {
  const id = await readPublishInvocation(request);
  if (id instanceof Response) return id;
  try {
    requireGitHubConfig();
    const job = await getAppRecord<PublishJob>(`publish-jobs/${id}`);
    if (!job) return Response.json({ error: "Publishing worker cannot find the queued job. Check both functions use the Production deploy context and the same Netlify Blobs site." }, { status: 503 });
    return Response.json({ ready: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error(`[apk-publish] Startup check failed for job ${id}. Check Functions-scoped GitHub settings and Blobs access.`);
    return Response.json({ error: "Publishing worker setup failed. Check APK_GITHUB_TOKEN and ADMIN_SESSION_SECRET have Functions scope for Production, and that Netlify Blobs is available." }, { status: 503 });
  }
}
