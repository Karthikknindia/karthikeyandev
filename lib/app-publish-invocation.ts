import { authorizePublishJob } from "./app-publish-job-token.ts";

// Background function responses are discarded by Netlify, so rejected requests
// must leave a useful log instead of silently returning an invisible HTTP error.
export async function readPublishInvocation(request: Request): Promise<string | Response> {
  if (request.method !== "POST") return Response.json({ error: "POST required." }, { status: 405 });
  const text = await request.text();
  if (text.length > 4096) return Response.json({ error: "Invalid publishing invocation." }, { status: 413 });
  let body: { jobId?: unknown; token?: unknown };
  try { body = JSON.parse(text); } catch { return Response.json({ error: "Invalid publishing invocation." }, { status: 400 }); }
  if (!body || typeof body.jobId !== "string") return Response.json({ error: "Invalid publishing job." }, { status: 400 });
  // Scoped job token in the signed request body avoids relying on forwarding of
  // Authorization through the site's proxies. Accept the old header for retries.
  const token = typeof body.token === "string" ? body.token : request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!await authorizePublishJob(token, body.jobId)) {
    console.error("[apk-publish] Job authorization rejected. Verify ADMIN_SESSION_SECRET is identical and available with Functions scope for the worker and Next.js server.");
    return Response.json({ error: "Publishing worker authentication failed. Check ADMIN_SESSION_SECRET has Functions scope for Production, then redeploy." }, { status: 401 });
  }
  return body.jobId;
}
