import { getAdminApps } from "@/lib/app-catalog";
import { appApiError, requireAppAdmin } from "@/lib/app-api";
import { jsonResponse, readJSON } from "@/lib/api-utils";
import { publishApk } from "@/lib/app-releases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireAppAdmin(request, false); if (denied) return denied;
  try { return jsonResponse({ apps: await getAdminApps() }); } catch (error) { return appApiError(error); }
}

export async function POST(request: Request) {
  const denied = await requireAppAdmin(request); if (denied) return denied;
  try {
    const app = await publishApk(await readJSON(request, 800000));
    // Public pages and the sitemap are force-dynamic and read Blobs directly.
    // Global cache invalidation adds platform work after the commit with no benefit.
    return jsonResponse({ app });
  } catch (error) { return appApiError(error); }
}
