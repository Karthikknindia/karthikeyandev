import { getAdminApps } from "@/lib/app-catalog";
import { appApiError, requireAppAdmin } from "@/lib/app-api";
import { jsonResponse, readJSON } from "@/lib/api-utils";
import { publishApk } from "@/lib/app-releases";
import { revalidatePath } from "next/cache";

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
    revalidatePath("/", "layout");
    revalidatePath(`/apps/${app.project.slug}`);
    revalidatePath("/sitemap.xml");
    return jsonResponse({ app });
  } catch (error) { return appApiError(error); }
}
