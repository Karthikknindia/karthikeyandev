import { getAppRecord, getAppStream } from "@/lib/app-storage";
import { downloadHeaders, safeGitHubDownload, validId, validSlug, type ManagedApp } from "@/lib/apps-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function serve(request: Request, params: Promise<{ slug: string; release: string }>) {
  const { slug, release: name } = await params;
  const id = name.endsWith(".apk") ? name.slice(0, -4) : "";
  if (!validSlug(slug) || !validId(id)) return new Response("Not found", { status: 404 });
  try {
    const app = await getAppRecord<ManagedApp>(`apps/${slug}`);
    const release = app?.releases.find(item => item.id === id);
    if (!release) return new Response("Release not found", { status: 404 });
    if (release.github) return safeGitHubDownload(release.github.url)
      ? new Response(null, { status: 302, headers: { Location: release.github.url, "Cache-Control": "no-store" } })
      : new Response("Release download unavailable", { status: 503 });
    if (request.headers.get("if-none-match") === `"${release.sha256}"`) return new Response(null, { status: 304, headers: { ETag: `"${release.sha256}"` } });
    const headers = downloadHeaders(release);
    if (request.method === "HEAD") return new Response(null, { headers });
    const stream = await getAppStream(`releases/${slug}/${id}.apk`);
    if (!stream) return new Response("Release file unavailable", { status: 503 });
    return new Response(stream, { headers });
  } catch { return new Response("Download temporarily unavailable", { status: 503 }); }
}

export function GET(request: Request, { params }: { params: Promise<{ slug: string; release: string }> }) { return serve(request, params); }
export function HEAD(request: Request, { params }: { params: Promise<{ slug: string; release: string }> }) { return serve(request, params); }
