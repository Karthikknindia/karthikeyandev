import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { spawn, type ChildProcess } from "node:child_process";
import { createHash, randomBytes, randomUUID, scryptSync } from "node:crypto";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { apkFixture } from "./fixtures/apk-builder.mjs";
import { getApkDownloadUrl } from "../lib/utils.ts";

let processHandle: ChildProcess;
let origin: string;
let directory: string;
let cookie = "";
let revision: string;
let firstRelease: string;
let binary: Buffer;
const password = randomBytes(24).toString("hex");
const slug = "managed-test-app";
const metadata = { name: "Managed Test App", tagline: "Published from the admin panel.", category: "Testing", shortDescription: "A test app published through the real upload workflow.", features: "First feature\nSecond feature", techStack: "Android", releaseNotes: "A test release." };
async function request(route: string, body?: unknown, auth = true) { return fetch(`${origin}${route}`, { method: body === undefined ? "GET" : "POST", headers: { "Content-Type": "application/json", Origin: origin, Cookie: auth ? cookie : "" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); }
async function upload(file: Buffer, expectedRevision: string | null, appSlug = slug) {
  const response = await request("/api/admin/apps/uploads", { slug: appSlug, filename: "release.apk", size: file.length, expectedRevision });
  assert.equal(response.status, 200, await response.clone().text());
  const started = await response.json();
  for (let index = 0; index < started.chunkCount; index++) {
    const part = file.subarray(index * started.chunkBytes, Math.min(file.length, (index + 1) * started.chunkBytes));
    const saved = await fetch(`${origin}/api/admin/apps/uploads/${started.uploadId}/${index}`, { method: "PUT", headers: { Origin: origin, Cookie: cookie, "Content-Type": "application/octet-stream" }, body: new Uint8Array(part) });
    assert.equal(saved.status, 200, await saved.clone().text());
  }
  return { id: started.uploadId as string, completed: await request(`/api/admin/apps/uploads/${started.uploadId}/complete`, {}) };
}

before(async () => {
  await mkdir(path.join(process.cwd(), ".tmp"), { recursive: true });
  directory = await mkdtemp(path.join(process.cwd(), ".tmp", "apk-manager-test-"));
  const port = await new Promise<number>(resolve => { const server = createServer(); server.listen(0, "127.0.0.1", () => { const port = (server.address() as { port: number }).port; server.close(() => resolve(port)); }); });
  origin = `http://127.0.0.1:${port}`;
  const salt = randomBytes(16).toString("hex");
  processHandle = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: process.cwd(), env: { ...process.env, APK_RELEASE_PROVIDER: "blobs", NETLIFY: "false", NETLIFY_BLOBS_CONTEXT: "", ANALYTICS_NETLIFY_SITE_ID: "", ANALYTICS_NETLIFY_TOKEN: "", ADMIN_PASSWORD_HASH: `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`, ADMIN_SESSION_SECRET: randomBytes(48).toString("hex"), ANALYTICS_LOCAL_DIR: path.join(directory, "analytics"), APPS_LOCAL_DIR: path.join(directory, "apps") }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  let output = "";
  processHandle.stdout?.on("data", data => { output += data; }); processHandle.stderr?.on("data", data => { output += data; });
  for (let i = 0; i < 100; i++) { if (processHandle.exitCode !== null) throw new Error(output); try { await fetch(`${origin}/admin`); break; } catch { await new Promise(resolve => setTimeout(resolve, 100)); } }
  const login = await request("/api/admin/login", { password }, false);
  assert.equal(login.status, 200);
  cookie = login.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
}, { timeout: 20000 });

after(async () => { processHandle?.kill(); if (directory) { assert.ok(path.resolve(directory).startsWith(path.resolve(process.cwd(), ".tmp") + path.sep)); await rm(directory, { recursive: true, force: true }); } });

test("application management requires the owner and rejects cross-origin uploads", async () => {
  assert.equal((await request("/api/admin/apps", undefined, false)).status, 401);
  assert.equal((await request("/api/admin/apps/uploads", { slug }, false)).status, 401);
  const cross = await fetch(`${origin}/api/admin/apps/uploads`, { method: "POST", headers: { Origin: "https://evil.example", Cookie: cookie } });
  assert.equal(cross.status, 403);
  const listed = await (await request("/api/admin/apps")).json();
  assert.equal(listed.apps.length, 4);
  assert.equal((await request(`/api/admin/apps/publish-status?slug=${slug}&releaseId=00000000-0000-0000-0000-000000000001`, undefined, false)).status, 401);
  assert.equal((await request("/api/admin/apps/publish-status?slug=invalid/slug&releaseId=invalid")).status, 400);
});

test("multi-part APK upload reads actual Android metadata and stays private before publish", async () => {
  binary = apkFixture({ padding: 7 * 1024 * 1024 });
  const { id, completed } = await upload(binary, null);
  assert.equal(completed.status, 200, await completed.clone().text());
  const { inspection } = await completed.json();
  assert.equal(inspection.packageName, "com.studio.managedfixture");
  assert.equal(inspection.versionCode, 2);
  assert.equal(inspection.version, "2.0");
  assert.equal(inspection.minSdk, 24);
  assert.equal(inspection.size, binary.length);
  assert.equal(inspection.sha256, createHash("sha256").update(binary).digest("hex").toUpperCase());
  firstRelease = id;
  assert.equal((await (await request(`/api/admin/apps/publish-status?slug=${slug}&releaseId=${id}`)).json()).published, false);
  assert.equal((await fetch(`${origin}/downloads/${slug}/${id}.apk`)).status, 404);
  const unpublished = await (await fetch(`${origin}/apps/${slug}`)).text();
  assert.ok(!unpublished.includes(metadata.tagline));
  assert.ok(unpublished.includes("Application Not Found") || unpublished.includes("NEXT_HTTP_ERROR_FALLBACK;404"));
});

test("publishing adds the new app, page, sitemap entry, icon, and complete APK download", async () => {
  const iconData = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jB+QAAAAASUVORK5CYII=";
  const response = await request("/api/admin/apps", { ...metadata, uploadId: firstRelease, iconData });
  assert.equal(response.status, 200, await response.clone().text());
  const { app } = await response.json();
  revision = app.revision;
  assert.equal(app.project.version, "2.0");
  assert.equal(app.releases.length, 1);
  const confirmed = await (await request(`/api/admin/apps/publish-status?slug=${slug}&releaseId=${firstRelease}`)).json();
  assert.equal(confirmed.published, true);
  assert.equal(confirmed.app.revision, revision);
  const retried = await request("/api/admin/apps", { ...metadata, uploadId: firstRelease, iconData });
  assert.equal(retried.status, 200);
  const sameRelease = (await retried.json()).app;
  assert.equal(sameRelease.revision, revision);
  assert.equal(sameRelease.releases.length, 1);
  const home = await (await fetch(`${origin}/`)).text();
  assert.ok(home.includes(metadata.name));
  assert.ok(home.includes("New app"));
  const detail = await fetch(`${origin}/apps/${slug}`); assert.equal(detail.status, 200); assert.ok((await detail.text()).includes(metadata.tagline));
  assert.ok((await (await fetch(`${origin}/sitemap.xml`)).text()).includes(`/apps/${slug}`));
  const icon = await fetch(`${origin}${app.project.icon}`); assert.equal(icon.headers.get("content-type"), "image/png");
  const download = await fetch(`${origin}${app.project.apkPath}`);
  assert.equal(download.status, 200);
  assert.match(download.headers.get("content-disposition") || "", /attachment; filename="managed-test-app-v2.0.apk"/);
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), binary);
  const head = await fetch(`${origin}${app.project.apkPath}`, { method: "HEAD" }); assert.equal(head.status, 200); assert.equal(head.headers.get("content-type"), "application/vnd.android.package-archive"); assert.equal((await head.arrayBuffer()).byteLength, 0);
  const unchanged = await fetch(`${origin}${app.project.apkPath}`, { headers: { "If-None-Match": head.headers.get("etag")! } }); assert.equal(unchanged.status, 304);
});

test("updates replace the live release while preserving earlier versioned downloads", async () => {
  const next = apkFixture({ versionCode: 3 });
  const uploaded = await upload(next, revision); assert.equal(uploaded.completed.status, 200);
  const response = await request("/api/admin/apps", { ...metadata, uploadId: uploaded.id, releaseNotes: "The new version." });
  assert.equal(response.status, 200, await response.clone().text());
  const { app } = await response.json(); revision = app.revision;
  assert.equal(app.project.versionCode, 3); assert.equal(app.releases.length, 2);
  const detail = await (await fetch(`${origin}/apps/${slug}`)).text();
  assert.ok(detail.includes("New version available"));
  assert.ok(detail.includes("Replaces v2.0"));
  assert.ok(detail.includes("The new version."));
  assert.ok((await (await fetch(`${origin}/`)).text()).includes("New version available"));
  assert.deepEqual(Buffer.from(await (await fetch(`${origin}${app.project.apkPath}`)).arrayBuffer()), next);
  assert.deepEqual(Buffer.from(await (await fetch(`${origin}/downloads/${slug}/${firstRelease}.apk`)).arrayBuffer()), binary);
  const listed = await (await request("/api/admin/apps")).json(); assert.equal(listed.apps.length, 5);
});

test("the same version and code can replace an APK while preserving history and safe publish retries", async () => {
  const replacement = apkFixture({ versionCode: 3, padding: 1024 });
  const uploaded = await upload(replacement, revision); assert.equal(uploaded.completed.status, 200);
  const response = await request("/api/admin/apps", { ...metadata, uploadId: uploaded.id, releaseNotes: "Replaced the APK without changing its version." });
  assert.equal(response.status, 200, await response.clone().text());
  const { app } = await response.json(); revision = app.revision;
  assert.equal(app.project.version, "3.0");
  assert.equal(app.project.versionCode, 3);
  assert.equal(app.releases.length, 3);
  assert.notEqual(app.releases[0].sha256, app.releases[1].sha256);
  assert.deepEqual(Buffer.from(await (await fetch(`${origin}${app.project.apkPath}`)).arrayBuffer()), replacement);
  assert.deepEqual(Buffer.from(await (await fetch(`${origin}/downloads/${slug}/${app.releases[1].id}.apk`)).arrayBuffer()), apkFixture({ versionCode: 3 }));
  const retried = await request("/api/admin/apps", { ...metadata, uploadId: uploaded.id });
  assert.equal(retried.status, 200);
  const repeated = (await retried.json()).app;
  assert.equal(repeated.revision, revision);
  assert.equal(repeated.releases.length, 3);
});

test("wrong package IDs, lower version codes, and broken APKs cannot replace a release", async () => {
  const wrong = await upload(apkFixture({ packageName: "com.other.package", versionCode: 4 }), revision); assert.equal(wrong.completed.status, 400);
  const old = await upload(apkFixture({ versionCode: 2 }), revision); assert.equal(old.completed.status, 400);
  const invalid = await upload(Buffer.alloc(200, 1), revision); assert.equal(invalid.completed.status, 400);
  const current = (await (await request("/api/admin/apps")).json()).apps.find((app: { project: { slug: string } }) => app.project.slug === slug);
  assert.equal(current.project.versionCode, 3);
});

test("stale publish attempts cannot overwrite a newer release", async () => {
  const first = await upload(apkFixture({ versionCode: 4 }), revision); assert.equal(first.completed.status, 200);
  const second = await upload(apkFixture({ versionCode: 5 }), revision); assert.equal(second.completed.status, 200);
  assert.equal((await request("/api/admin/apps", { ...metadata, uploadId: first.id })).status, 200);
  assert.equal((await request("/api/admin/apps", { ...metadata, uploadId: second.id })).status, 409);
  const current = (await (await request("/api/admin/apps")).json()).apps.find((app: { project: { slug: string } }) => app.project.slug === slug);
  assert.equal(current.project.versionCode, 4);
});

test("newly published apps are included in page and download analytics", async () => {
  const session = await request("/api/analytics/session", { consent: true }, false);
  const visitorCookie = session.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
  for (const type of ["page_view", "download_click"]) {
    const response = await fetch(`${origin}/api/analytics/track`, { method: "POST", headers: { Origin: origin, Cookie: visitorCookie, "Content-Type": "application/json" }, body: JSON.stringify({ id: randomUUID(), type, path: `/apps/${slug}`, appSlug: slug }) });
    assert.equal(response.status, 204);
  }
  const report = await (await request("/api/admin/analytics?days=1")).json();
  assert.equal(report.events.filter((event: { appSlug: string; type: string }) => event.appSlug === slug && event.type === "download_click").length, 1);
  assert.equal(report.events.filter((event: { path: string; type: string }) => event.path === `/apps/${slug}` && event.type === "page_view").length, 1);
});

test("managed download links bypass an optional legacy external APK base URL", () => {
  const previous = process.env.NEXT_PUBLIC_APK_BASE_URL;
  process.env.NEXT_PUBLIC_APK_BASE_URL = "https://cdn.example.com/releases";
  try {
    const managed = `/downloads/${slug}/${firstRelease}.apk`;
    assert.equal(getApkDownloadUrl(managed), managed);
    assert.equal(getApkDownloadUrl("/apps/walletbook.apk"), "https://cdn.example.com/releases/walletbook.apk");
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_APK_BASE_URL;
    else process.env.NEXT_PUBLIC_APK_BASE_URL = previous;
  }
});
