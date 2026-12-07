import { getAdminSession } from "@/lib/admin-auth";
import { getReport } from "@/lib/analytics-server";
import { jsonResponse } from "@/lib/api-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!await getAdminSession()) return jsonResponse({ error: "Please sign in." }, 401);
  const days = Number(new URL(request.url).searchParams.get("days") || "7");
  if (![1, 7, 30, 90].includes(days)) return jsonResponse({ error: "Invalid date range." }, 400);
  try { return jsonResponse(await getReport(days)); }
  catch { return jsonResponse({ error: "Could not read analytics storage. Check Netlify function logs and Blobs configuration." }, 503); }
}
