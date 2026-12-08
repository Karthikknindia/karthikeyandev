// Loaded only by the isolated production-server integration test.
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
const originalFetch = globalThis.fetch;
const releases = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input.url || String(input));
  if (!["api.github.com", "uploads.github.com"].includes(url.hostname)) return originalFetch(input, init);
  const method = (init.method || "GET").toUpperCase();
  const prefix = "/repos/Karthikknindia/appReleases";
  const pathname = url.pathname;
  const json = (value, status = 200) => Response.json(value, { status });
  appendFileSync(process.env.APK_TEST_LOG, JSON.stringify({ method, path: pathname }) + "\n");
  if (new Headers(init.headers).get("authorization") !== "Bearer fake-test-token") return json({}, 401);
  if (pathname === prefix && method === "GET") return json({ private: false });
  const assetMatch = new RegExp("^" + prefix + "/releases/assets/(\\d+)$").exec(pathname);
  if (assetMatch && method === "GET") {
    const asset = releases.flatMap(item => item.assets).find(item => item.id === Number(assetMatch[1]));
    return asset ? json(asset) : json({}, 404);
  }
  if (pathname.startsWith(prefix + "/releases/tags/")) {
    const release = releases.find(item => !item.draft && item.tag_name === pathname.split("/").pop());
    return release ? json(release) : json({}, 404);
  }
  if (pathname === prefix + "/releases" && method === "GET") return json(releases);
  if (pathname === prefix + "/releases" && method === "POST") {
    const body = JSON.parse(init.body);
    if (releases.some(item => item.tag_name === body.tag_name)) return json({}, 422);
    const release = { ...body, id: releases.length + 1, assets: [] };
    releases.push(release); return json(release, 201);
  }
  const match = new RegExp("^" + prefix + "/releases/(\\d+)(/assets)?$").exec(pathname);
  if (match) {
    const release = releases.find(item => item.id === Number(match[1]));
    if (!release) return json({}, 404);
    if (match[2] && method === "GET") return json(release.assets);
    if (match[2] && method === "POST" && url.hostname === "uploads.github.com") {
      const control = existsSync(process.env.APK_TEST_CONTROL) ? JSON.parse(readFileSync(process.env.APK_TEST_CONTROL, "utf8")) : {};
      if (control.failUpload) return json({}, 502);
      const bytes = Buffer.from(init.body);
      const name = url.searchParams.get("name");
      if (release.assets.some(item => item.name === name)) return json({}, 422);
      const asset = { id: release.id * 100, name, state: "uploaded", size: bytes.length, digest: "sha256:" + createHash("sha256").update(bytes).digest("hex"), browser_download_url: `https://github.com/Karthikknindia/appReleases/releases/download/untagged-${release.id}/${name}` };
      release.assets.push(asset); return json(asset, 201);
    }
    if (!match[2] && method === "PATCH") {
      Object.assign(release, JSON.parse(init.body));
      if (!release.draft) for (const asset of release.assets) asset.browser_download_url = `https://github.com/Karthikknindia/appReleases/releases/download/${release.tag_name}/${asset.name}`;
      return json(release);
    }
  }
  throw new Error(`Unexpected GitHub test request: ${method} ${pathname}`);
};
