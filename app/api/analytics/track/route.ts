import { adminConfigured, sameOrigin } from "@/lib/admin-auth";
import { recordEvent } from "@/lib/analytics-server";
import { jsonResponse, readJSON } from "@/lib/api-utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonResponse({ error: "Invalid request origin" }, 403);
  if (!adminConfigured()) return jsonResponse({ error: "Analytics is not configured." }, 503);
  try {
    await recordEvent(request, await readJSON(request));
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && /Invalid|Expected|Missing|too large|JSON/.test(error.message)) return jsonResponse({ error: "Invalid analytics event" }, 400);
    return jsonResponse({ error: "Analytics storage is unavailable" }, 503);
  }
}
