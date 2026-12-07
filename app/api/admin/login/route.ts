import { cookies } from "next/headers";
import { adminConfigured, ADMIN_COOKIE, allowLoginAttempt, sameOrigin, secureCookie, SESSION_SECONDS, signToken, verifyPassword } from "@/lib/admin-auth";
import { requestIdentity } from "@/lib/analytics-server";
import { jsonResponse, readJSON } from "@/lib/api-utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonResponse({ error: "Invalid request origin" }, 403);
  if (!adminConfigured()) return jsonResponse({ error: "Admin access has not been configured." }, 503);
  try {
    const body = await readJSON(request, 1024);
    if (!await allowLoginAttempt(requestIdentity(request).ip)) return jsonResponse({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    if (typeof body.password !== "string" || !await verifyPassword(body.password)) return jsonResponse({ error: "Incorrect password." }, 401);
    (await cookies()).set(ADMIN_COOKIE, await signToken("owner", "admin", SESSION_SECONDS), { httpOnly: true, secure: secureCookie(request), sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ error: "Sign-in is unavailable. Check your analytics storage configuration." }, 503);
  }
}
