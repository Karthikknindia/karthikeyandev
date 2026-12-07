import { appApiError, requireAppAdmin } from "@/lib/app-api";
import { jsonResponse, readJSON } from "@/lib/api-utils";
import { beginApkUpload } from "@/lib/app-releases";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireAppAdmin(request); if (denied) return denied;
  try { return jsonResponse(await beginApkUpload(await readJSON(request))); }
  catch (error) { return appApiError(error); }
}
