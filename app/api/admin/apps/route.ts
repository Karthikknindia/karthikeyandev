import { getAdminApps } from "@/lib/app-catalog";
import { appApiError, requireAppAdmin } from "@/lib/app-api";
import { jsonResponse, readJSON } from "@/lib/api-utils";
import { publishApk } from "@/lib/app-releases";
import { apkReleaseDestination } from "@/lib/github-releases";
import { publicationWorkerOrigin, queuePublication } from "@/lib/app-publish-jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireAppAdmin(request, false); if (denied) return denied;
  try { return jsonResponse({ apps: await getAdminApps(), destination: apkReleaseDestination() }); } catch (error) { return appApiError(error); }
}

export async function POST(request: Request) {
  const denied = await requireAppAdmin(request); if (denied) return denied;
  try {
    const body = await readJSON(request, 800000);
    if (apkReleaseDestination().provider === "github") {
      const origin = publicationWorkerOrigin();
      if (origin) return jsonResponse(await queuePublication(body, origin), 202);
    }
    const app = await publishApk(body);
    // Public pages and the sitemap are force-dynamic and read Blobs directly.
    // Global cache invalidation adds platform work after the commit with no benefit.
    return jsonResponse({ app });
  } catch (error) { return appApiError(error); }
}
