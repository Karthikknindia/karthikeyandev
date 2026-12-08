import { requireAppAdmin, appApiError } from "@/lib/app-api";
import { getAppRecord } from "@/lib/app-storage";
import { validId, validSlug, type ManagedApp } from "@/lib/apps-types";
import { jsonResponse } from "@/lib/api-utils";
import { publicationJobStatus } from "@/lib/app-publish-jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireAppAdmin(request, false); if (denied) return denied;
  const params = new URL(request.url).searchParams;
  const slug = params.get("slug") || "";
  const releaseId = params.get("releaseId") || "";
  if (!validSlug(slug) || !validId(releaseId)) return jsonResponse({ error: "Invalid publication status request." }, 400);
  try {
    const app = await getAppRecord<ManagedApp>(`apps/${slug}`);
    const published = Boolean(app?.releases.some(release => release.id === releaseId));
    const jobId = params.get("jobId");
    const job = !published && jobId ? await publicationJobStatus(jobId, slug, releaseId) : null;
    return jsonResponse({ published, ...(published ? { app } : {}), ...(job ? { job } : {}) });
  } catch (error) { return appApiError(error); }
}
