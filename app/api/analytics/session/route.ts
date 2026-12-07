import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminConfigured, sameOrigin, secureCookie, signToken, TRACKING_COOKIE, verifyToken, VISITOR_COOKIE } from "@/lib/admin-auth";
import { isBot, privacySignal } from "@/lib/analytics-server";
import { jsonResponse, readJSON } from "@/lib/api-utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonResponse({ error: "Invalid request origin" }, 403);
  if (!adminConfigured()) return jsonResponse({ error: "Analytics is not configured." }, 503);
  try {
    const body = await readJSON(request, 512);
    const jar = await cookies();
    if (body.consent !== true || privacySignal(request) || isBot(request) || await verifyToken(jar.get(ADMIN_COOKIE)?.value, "admin")) return jsonResponse({ tracking: false });
    const visitor = await verifyToken(jar.get(VISITOR_COOKIE)?.value, "visitor");
    const visitorId = visitor?.sub || randomUUID();
    const previous = await verifyToken(jar.get(TRACKING_COOKIE)?.value, "analytics");
    const sessionId = previous?.visitorId === visitorId && previous.sub ? previous.sub : randomUUID();
    const options = { httpOnly: true, secure: secureCookie(request), sameSite: "strict" as const, path: "/" };
    jar.set(VISITOR_COOKIE, await signToken(visitorId, "visitor", 180 * 86400), { ...options, maxAge: 180 * 86400 });
    jar.set(TRACKING_COOKIE, await signToken(sessionId, "analytics", 1800, { visitorId }), { ...options, maxAge: 1800 });
    return jsonResponse({ tracking: true });
  } catch { return jsonResponse({ error: "Invalid session request" }, 400); }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return jsonResponse({ error: "Invalid request origin" }, 403);
  const jar = await cookies();
  jar.delete(TRACKING_COOKIE);
  jar.delete(VISITOR_COOKIE);
  return jsonResponse({ ok: true });
}
