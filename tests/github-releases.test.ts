import { strict as assert } from "node:assert";
import { afterEach, beforeEach, test } from "node:test";
import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import { publishGitHubApk, requireGitHubConfig } from "../lib/github-releases.ts";
import { safeGitHubDownload } from "../lib/apps-types.ts";
import { authorizePublishJob, signPublishJob } from "../lib/app-publish-job-token.ts";

const originalFetch = globalThis.fetch;
const keys = ["APK_RELEASE_PROVIDER", "APK_GITHUB_REPOSITORY", "APK_GITHUB_TOKEN", "ADMIN_SESSION_SECRET"] as const;
const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
beforeEach(() => { process.env.APK_RELEASE_PROVIDER = "github"; process.env.APK_GITHUB_REPOSITORY = "Karthikknindia/appReleases"; process.env.APK_GITHUB_TOKEN = "test-secret-token"; process.env.ADMIN_SESSION_SECRET = "a".repeat(48); });
afterEach(() => { globalThis.fetch = originalFetch; for (const key of keys) { if (saved[key] === undefined) delete process.env[key]; else process.env[key] = saved[key]; } });
const input = { id: randomUUID(), slug: "test-app", name: "Test App", filename: "test-app-v1.apk", notes: "Notes", inspection: { packageName: "com.test.app", version: "1", versionCode: 1, minSdk: 24, targetSdk: 36, sha256: "a".repeat(64), size: 100, permissions: [] } };

test("missing publishing credentials fail before contacting GitHub", () => {
  delete process.env.APK_GITHUB_TOKEN;
  assert.throws(requireGitHubConfig, /Add APK_GITHUB_TOKEN/);
});

test("private repositories are rejected for anonymous APK downloads", async () => {
  globalThis.fetch = async () => Response.json({ private: true });
  await assert.rejects(() => publishGitHubApk(input, Buffer.alloc(100)), /must be public/);
});

test("digest mismatches cannot publish a GitHub draft or return a download link", async () => {
  let mutations = 0;
  globalThis.fetch = async (url, init) => {
    if (init?.method === "PATCH" || init?.method === "POST") mutations++;
    if (String(url).endsWith("/appReleases")) return Response.json({ private: false });
    if (String(url).includes("/tags/")) return Response.json({ id: 1, draft: true, tag_name: `test-app-${input.id}` });
    return Response.json([{ id: 1, name: input.filename, state: "uploaded", size: 100, digest: "sha256:wrong", browser_download_url: "https://github.com/Karthikknindia/appReleases/releases/download/tag/app.apk" }]);
  };
  await assert.rejects(() => publishGitHubApk(input, Buffer.alloc(100)), /SHA-256 did not match/);
  assert.equal(mutations, 0);
});

test("a retry reuses the uploaded draft APK and fetches its final URL after publishing", async () => {
  const tag = `${input.slug}-${input.id}`;
  let draft = true, patches = 0, refreshes = 0;
  const asset = { id: 100, name: input.filename, state: "uploaded", size: input.inspection.size, digest: `sha256:${input.inspection.sha256}` };
  globalThis.fetch = async (url, init) => {
    const pathname = new URL(String(url)).pathname;
    if (pathname.endsWith("/appReleases")) return Response.json({ private: false });
    if (pathname.includes("/tags/")) return draft ? Response.json({}, { status: 404 }) : Response.json({ id: 1, draft, tag_name: tag });
    if (pathname.endsWith("/releases")) return Response.json([{ id: 1, draft, tag_name: tag }]);
    if (pathname.endsWith("/releases/1/assets")) return Response.json([{ ...asset, browser_download_url: `https://github.com/Karthikknindia/appReleases/releases/download/${draft ? "untagged-draft" : tag}/${input.filename}` }]);
    if (init?.method === "PATCH") { draft = false; patches++; return Response.json({ id: 1, draft, tag_name: tag }); }
    if (pathname.endsWith("/releases/assets/100")) {
      assert.equal(draft, false); refreshes++;
      return Response.json({ ...asset, browser_download_url: `https://github.com/Karthikknindia/appReleases/releases/download/${tag}/${input.filename}` });
    }
    assert.fail(`Unexpected request: ${init?.method || "GET"} ${pathname}`);
  };
  const result = await publishGitHubApk(input, Buffer.alloc(100));
  assert.match(result.url, new RegExp(`/download/${tag}/`));
  assert.doesNotMatch(result.url, /untagged/);
  assert.equal(patches, 1); assert.equal(refreshes, 1);
  assert.equal((await publishGitHubApk(input, Buffer.alloc(100))).assetId, 100);
  assert.equal(patches, 1); assert.equal(refreshes, 2);
});

test("an unsafe refreshed URL is rejected even after the draft becomes public", async () => {
  const tag = `${input.slug}-${input.id}`;
  const asset = { id: 100, name: input.filename, state: "uploaded", size: input.inspection.size, digest: `sha256:${input.inspection.sha256}`, browser_download_url: "https://evil.test/app.apk" };
  globalThis.fetch = async url => {
    const pathname = new URL(String(url)).pathname;
    if (pathname.endsWith("/appReleases")) return Response.json({ private: false });
    if (pathname.includes("/tags/")) return Response.json({ id: 1, draft: false, tag_name: tag });
    if (pathname.endsWith("/releases/1/assets")) return Response.json([asset]);
    return Response.json(asset);
  };
  await assert.rejects(() => publishGitHubApk(input, Buffer.alloc(100)), /unexpected APK download URL after publication/);
});

test("upstream credentials and response bodies are not exposed in publishing errors", async () => {
  globalThis.fetch = async () => new Response("test-secret-token PRIVATE RESPONSE", { status: 403 });
  await assert.rejects(() => publishGitHubApk(input, Buffer.alloc(100)), error => {
    assert.ok(error instanceof Error); assert.match(error.message, /publishing access/); assert.doesNotMatch(error.message, /test-secret-token|PRIVATE RESPONSE/); return true;
  });
});

test("historical download redirects allow only public GitHub APK asset URLs", () => {
  assert.ok(safeGitHubDownload("https://github.com/Karthikknindia/appReleases/releases/download/tag/app.apk"));
  for (const url of ["https://evil.test/a.apk", "https://github.com.evil.test/a.apk", "https://secret@github.com/a/b/releases/download/c/d.apk", "http://github.com/a/b/releases/download/c/d.apk", "https://github.com/a/b/releases/download/c/d.apk?token=secret", "javascript:alert(1)"]) assert.equal(safeGitHubDownload(url), false);
});

test("worker authorization is bound to the exact job and rejects admin-session JWTs", async () => {
  const id = randomUUID(), token = await signPublishJob(id);
  assert.equal(await authorizePublishJob(token, id), true);
  assert.equal(await authorizePublishJob(token, randomUUID()), false);
  assert.equal(await authorizePublishJob(undefined, id), false);
  const adminToken = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject("owner").setAudience("admin").setIssuer("studio-analytics").setExpirationTime("1h").sign(new TextEncoder().encode(process.env.ADMIN_SESSION_SECRET));
  assert.equal(await authorizePublishJob(adminToken, id), false);
  const expired = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(id).setAudience("apk-publish-worker").setIssuer("studio-publisher").setExpirationTime(1).sign(new TextEncoder().encode(process.env.ADMIN_SESSION_SECRET));
  assert.equal(await authorizePublishJob(expired, id), false);
});
