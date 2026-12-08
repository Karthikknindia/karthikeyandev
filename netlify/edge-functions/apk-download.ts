import { getStore } from "@netlify/blobs";
import { downloadHeaders, safeGitHubDownload, validId, validSlug, type ManagedApp } from "../../lib/apps-types.ts";

interface EdgeContext { deploy: { context: string }; next(): Promise<Response> }

// Stream directly at the edge so large APKs do not pass through a buffered Node function.
export default async function handler(request: Request, context: EdgeContext) {
  if (!["GET", "HEAD"].includes(request.method)) return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  const pathname = new URL(request.url).pathname;
  const legacy = /^\/apps\/([a-z0-9-]+)\.apk$/.exec(pathname);
  const match = /^\/downloads\/([a-z0-9-]+)\/([a-f0-9-]+)\.apk$/.exec(pathname);
  const slug = legacy?.[1] || match?.[1] || "";
  if (!validSlug(slug) || (!legacy && !validId(match?.[2] || ""))) return new Response("Not found", { status: 404 });
  try {
    const store = getStore({ name: `studio-apps-v1-${context.deploy.context || "production"}`, consistency: "strong" });
    const app = await store.get(`apps/${slug}`, { type: "json" }) as ManagedApp | null;
    if (legacy) return app ? new Response(null, { status: 302, headers: { Location: app.project.apkPath!, "Cache-Control": "no-store" } }) : context.next();
    const release = app?.releases.find(item => item.id === match![2]);
    if (!release) return new Response("Release not found", { status: 404 });
    if (release.github) return safeGitHubDownload(release.github.url)
      ? new Response(null, { status: 302, headers: { Location: release.github.url, "Cache-Control": "no-store" } })
      : new Response("Release download unavailable", { status: 503 });
    const headers = downloadHeaders(release);
    if (request.headers.get("if-none-match") === headers.ETag) return new Response(null, { status: 304, headers: { ETag: headers.ETag } });
    if (request.method === "HEAD") return new Response(null, { headers });
    const stream = await store.get(`releases/${slug}/${release.id}.apk`, { type: "stream" });
    return stream ? new Response(stream, { headers }) : new Response("Release file unavailable", { status: 503 });
  } catch { return new Response("Download temporarily unavailable", { status: 503 }); }
}

export const config = { path: ["/downloads/*", "/apps/*.apk"] };
