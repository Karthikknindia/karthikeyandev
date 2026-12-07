import { cookies } from "next/headers";
import { ADMIN_COOKIE, sameOrigin } from "@/lib/admin-auth";
import { jsonResponse } from "@/lib/api-utils";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonResponse({ error: "Invalid request origin" }, 403);
  (await cookies()).delete(ADMIN_COOKIE);
  return jsonResponse({ ok: true });
}
