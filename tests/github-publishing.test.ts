import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { apkFixture } from "./fixtures/apk-builder.mjs";

let child: ChildProcess;
let directory: string;
let origin: string;
let cookie = "";
let revision: string;
let originalUrl: string;
const slug = "github-test-app";
const metadata = { name: "GitHub App", tagline: "Direct downloads", category: "Testing", shortDescription: "An APK distributed through GitHub.", features: "Works offline", releaseNotes: "First release" };
const request = (route: string, body?: unknown) => fetch(`${origin}${route}`, { method: body === undefined ? "GET" : "POST", headers: { Origin: origin, Cookie: cookie, "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
async function upload(revision: string | null, padding = 0) {
  const binary = apkFixture({ versionCode: 2, padding });
  const startedResponse = await request("/api/admin/apps/uploads", { slug, filename: "app.apk", size: binary.length, expectedRevision: revision });
  assert.equal(startedResponse.status, 200, await startedResponse.clone().text());
  const started = await startedResponse.json();
  for (let i = 0; i < started.chunkCount; i++) {
    const response = await fetch(`${origin}/api/admin/apps/uploads/${started.uploadId}/${i}`, { method: "PUT", headers: { Origin: origin, Cookie: cookie }, body: new Uint8Array(binary.subarray(i * started.chunkBytes, (i + 1) * started.chunkBytes)) });
    assert.equal(response.status, 200);
  }
  assert.equal((await request(`/api/admin/apps/uploads/${started.uploadId}/complete`, {})).status, 200);
  return started.uploadId as string;
}

before(async () => {
  await mkdir(path.join(process.cwd(), ".tmp"), { recursive: true });
  directory = await mkdtemp(path.join(process.cwd(), ".tmp", "github-publish-test-"));
  const port = await new Promise<number>(resolve => { const server = createServer(); server.listen(0, "127.0.0.1", () => { const port = (server.address() as { port: number }).port; server.close(() => resolve(port)); }); });
  origin = `http://127.0.0.1:${port}`;
  const password = randomBytes(20).toString("hex"), salt = randomBytes(16).toString("hex");
  child = spawn(process.execPath, ["--import", pathToFileURL(path.resolve("tests/fixtures/github-api-mock.mjs")).href, "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    env: { ...process.env, NETLIFY: "false", DEPLOY_URL: "", NETLIFY_BLOBS_CONTEXT: "", ANALYTICS_NETLIFY_SITE_ID: "", ANALYTICS_NETLIFY_TOKEN: "", APK_RELEASE_PROVIDER: "github", APK_GITHUB_REPOSITORY: "Karthikknindia/appReleases", APK_GITHUB_TOKEN: "fake-test-token", APK_TEST_LOG: path.join(directory, "requests.jsonl"), APK_TEST_CONTROL: path.join(directory, "control.json"), APPS_LOCAL_DIR: path.join(directory, "apps"), ANALYTICS_LOCAL_DIR: path.join(directory, "analytics"), ADMIN_PASSWORD_HASH: `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`, ADMIN_SESSION_SECRET: randomBytes(48).toString("hex") }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true,
  });
  let output = ""; child.stdout?.on("data", data => { output += data; }); child.stderr?.on("data", data => { output += data; });
  for (let i = 0; i < 100; i++) { if (child.exitCode !== null) throw new Error(output); try { await fetch(`${origin}/admin`); break; } catch { await new Promise(resolve => setTimeout(resolve, 100)); } }
  const login = await request("/api/admin/login", { password }); assert.equal(login.status, 200);
  cookie = login.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
}, { timeout: 20000 });
after(async () => { child?.kill(); if (directory) { assert.ok(path.resolve(directory).startsWith(path.resolve(process.cwd(), ".tmp") + path.sep)); await rm(directory, { recursive: true, force: true }); } });

test("publishing uploads an inspected APK to GitHub and sends visitors directly there", async () => {
  const id = await upload(null, 3 * 1024 * 1024);
  const response = await request("/api/admin/apps", { ...metadata, uploadId: id });
  assert.equal(response.status, 200, await response.clone().text());
  const { app } = await response.json(); revision = app.revision;
  originalUrl = app.project.externalDownloadUrl;
  assert.match(originalUrl, new RegExp(`https://github.com/Karthikknindia/appReleases/releases/download/${slug}-${id}/`));
  assert.equal(app.releases[0].github.url, originalUrl);
  const redirect = await fetch(`${origin}${app.project.apkPath}`, { redirect: "manual" });
  assert.equal(redirect.status, 302); assert.equal(redirect.headers.get("location"), originalUrl);
  const head = await fetch(`${origin}${app.project.apkPath}`, { method: "HEAD", redirect: "manual" });
  assert.equal(head.status, 302); assert.equal(head.headers.get("location"), originalUrl);
  assert.ok((await (await fetch(`${origin}/apps/${slug}`)).text()).includes(originalUrl));
  const retry = await request("/api/admin/apps", { ...metadata, uploadId: id });
  const repeated = (await retry.json()).app;
  assert.equal(repeated.revision, revision); assert.equal(repeated.releases.length, 1);
  const requests = (await readFile(path.join(directory, "requests.jsonl"), "utf8")).trim().split("\n").map(line => JSON.parse(line));
  assert.equal(requests.filter(r => r.method === "POST" && r.path.endsWith("/assets")).length, 1);
  assert.ok(!JSON.stringify(app).includes("fake-test-token"));
});

test("a GitHub failure preserves the live release and retries reuse the original draft", async () => {
  const id = await upload(revision, 1024);
  await writeFile(path.join(directory, "control.json"), JSON.stringify({ failUpload: true }));
  assert.equal((await request("/api/admin/apps", { ...metadata, uploadId: id })).status, 502);
  let current = (await (await request("/api/admin/apps")).json()).apps.find((a: { project: { slug: string } }) => a.project.slug === slug);
  assert.equal(current.revision, revision); assert.equal(current.project.externalDownloadUrl, originalUrl);
  await writeFile(path.join(directory, "control.json"), "{}");
  const response = await request("/api/admin/apps", { ...metadata, uploadId: id });
  assert.equal(response.status, 200, await response.clone().text());
  current = (await response.json()).app;
  assert.equal(current.project.versionCode, 2); assert.equal(current.releases.length, 2);
  assert.notEqual(current.project.externalDownloadUrl, originalUrl);
  const previous = await fetch(`${origin}/downloads/${slug}/${current.releases[1].id}.apk`, { redirect: "manual" });
  assert.equal(previous.headers.get("location"), originalUrl);
  const requests = (await readFile(path.join(directory, "requests.jsonl"), "utf8")).trim().split("\n").map(line => JSON.parse(line));
  assert.equal(requests.filter(r => r.method === "POST" && r.path === "/repos/Karthikknindia/appReleases/releases").length, 2);
});

test("background status exposes only the matching job's state and safe error", async () => {
  const id = randomUUID(), uploadId = randomUUID();
  const jobDirectory = path.join(directory, "apps", "publish-jobs");
  await mkdir(jobDirectory, { recursive: true });
  await writeFile(path.join(jobDirectory, id), JSON.stringify({ id, uploadId, slug, state: "failed", body: { iconData: "PRIVATE_ICON", name: "PRIVATE_DRAFT" }, error: "GitHub rejected publishing access.", errorStatus: 503 }));
  const response = await request(`/api/admin/apps/publish-status?slug=${slug}&releaseId=${uploadId}&jobId=${id}`);
  assert.equal(response.status, 200);
  const status = await response.json();
  assert.equal(status.published, false); assert.equal(status.job.state, "failed");
  assert.equal(status.job.error, "GitHub rejected publishing access.");
  assert.doesNotMatch(JSON.stringify(status), /PRIVATE_ICON|PRIVATE_DRAFT/);
  const other = await request(`/api/admin/apps/publish-status?slug=${slug}&releaseId=${randomUUID()}&jobId=${id}`);
  assert.equal((await other.json()).job, undefined);
  await writeFile(path.join(jobDirectory, id), JSON.stringify({ id, uploadId, slug, state: "queued", createdAt: new Date(Date.now() - 120000).toISOString(), body: { name: "PRIVATE_DRAFT" } }));
  const delayed = await (await request(`/api/admin/apps/publish-status?slug=${slug}&releaseId=${uploadId}&jobId=${id}`)).json();
  assert.equal(delayed.job.state, "queued"); assert.equal(delayed.job.delayed, true);
  assert.match(delayed.job.error, /worker has not started/);
  assert.doesNotMatch(JSON.stringify(delayed), /PRIVATE_DRAFT/);
});
