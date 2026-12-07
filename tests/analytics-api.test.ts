import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { SignJWT } from "jose";

let processHandle: ChildProcess;
let origin: string;
let directory: string;
const password = randomBytes(24).toString("hex");
const salt = randomBytes(16).toString("hex");
const signingSecret = randomBytes(48).toString("hex");
let adminCookie = "";
let visitorCookie = "";

function cookiesFrom(response: Response) { return response.headers.getSetCookie().map(value => value.split(";")[0]).join("; "); }
async function post(route: string, body: unknown, cookie = "", extra: Record<string, string> = {}) { return fetch(`${origin}${route}`, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin, Cookie: cookie, "User-Agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/130.0", ...extra }, body: JSON.stringify(body) }); }
const payload = (extra: Record<string, unknown> = {}) => ({ id: randomUUID(), type: "page_view", path: "/", screen: "390x844", language: "en-IN", timezone: "Asia/Kolkata", referrer: "https://example.com/private?secret=hidden", ...extra });

before(async () => {
  await mkdir(path.join(process.cwd(), ".tmp"), { recursive: true });
  directory = await mkdtemp(path.join(process.cwd(), ".tmp", "analytics-test-"));
  const port = await new Promise<number>(resolve => { const server = createServer(); server.listen(0, "127.0.0.1", () => { const port = (server.address() as { port: number }).port; server.close(() => resolve(port)); }); });
  origin = `http://127.0.0.1:${port}`;
  processHandle = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: process.cwd(), env: { ...process.env, NETLIFY: "false", NETLIFY_BLOBS_CONTEXT: "", ANALYTICS_NETLIFY_SITE_ID: "", ANALYTICS_NETLIFY_TOKEN: "", ADMIN_PASSWORD_HASH: `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`, ADMIN_SESSION_SECRET: signingSecret, ANALYTICS_LOCAL_DIR: directory, APPS_LOCAL_DIR: path.join(directory, "apps") }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  let output = "";
  processHandle.stdout?.on("data", chunk => { output += chunk.toString(); });
  processHandle.stderr?.on("data", chunk => { output += chunk.toString(); });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (processHandle.exitCode !== null) throw new Error(`Test server exited: ${output}`);
    try { await fetch(`${origin}/admin`); return; } catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  throw new Error("Test server failed to start.");
}, { timeout: 20000 });

after(async () => {
  processHandle?.kill();
  if (directory) {
    const allowed = path.resolve(process.cwd(), ".tmp") + path.sep;
    assert.ok(path.resolve(directory).startsWith(allowed), "Cleanup must stay inside the test workspace");
    await rm(directory, { recursive: true, force: true });
  }
});

test("admin data is private and missing origin blocks sign-in", async () => {
  assert.equal((await fetch(`${origin}/api/admin/analytics`)).status, 401);
  assert.ok((await (await fetch(`${origin}/admin`)).text()).includes("Admin password"));
  assert.equal((await post("/api/admin/login", { password }, "", { Origin: "https://evil.example" })).status, 403);
  assert.equal((await post("/api/admin/login", { password: "incorrect" })).status, 401);
});

test("owner login sets an HttpOnly session and reports start empty", async () => {
  const response = await post("/api/admin/login", { password });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie") || "", /HttpOnly/i);
  assert.match(response.headers.get("set-cookie") || "", /SameSite=strict/i);
  adminCookie = cookiesFrom(response);
  assert.ok((await (await fetch(`${origin}/admin`, { headers: { Cookie: adminCookie } })).text()).includes("Your workspace"));
  const report = await fetch(`${origin}/api/admin/analytics?days=7`, { headers: { Cookie: adminCookie } });
  assert.equal(report.status, 200);
  assert.equal((await report.json()).events.length, 0);
  assert.match(report.headers.get("cache-control") || "", /no-store/);
  assert.equal((await fetch(`${origin}/api/admin/analytics?days=999`, { headers: { Cookie: adminCookie } })).status, 400);
});

test("tracking requires consent, honors privacy signals, and excludes the owner", async () => {
  assert.equal((await post("/api/analytics/session", { consent: false })).headers.get("set-cookie"), null);
  assert.equal((await post("/api/analytics/session", { consent: true }, "", { DNT: "1" })).headers.get("set-cookie"), null);
  assert.equal((await post("/api/analytics/session", { consent: true }, "", { "Sec-GPC": "1" })).headers.get("set-cookie"), null);
  assert.equal((await post("/api/analytics/session", { consent: true }, adminCookie)).headers.get("set-cookie"), null);
  assert.equal((await post("/api/analytics/track", payload())).status, 204);
  const session = await post("/api/analytics/session", { consent: true });
  visitorCookie = cookiesFrom(session);
  assert.match(visitorCookie, /studio_analytics=/);
});

test("events deduplicate, sanitize referrers, ignore supplied IPs, and validate paths", async () => {
  const view = payload({ ip: "198.51.100.99", country: "Forged" });
  assert.equal((await post("/api/analytics/track", view, visitorCookie)).status, 204);
  assert.equal((await post("/api/analytics/track", view, visitorCookie)).status, 204);
  assert.equal((await post("/api/analytics/track", payload({ type: "download_click", appSlug: "walletbook" }), visitorCookie)).status, 204);
  assert.equal((await post("/api/analytics/track", payload({ path: "/admin" }), visitorCookie)).status, 400);
  assert.equal((await post("/api/analytics/track", payload({ type: "download_click", appSlug: "missing" }), visitorCookie)).status, 400);
  assert.equal((await post("/api/analytics/track", payload(), visitorCookie, { Origin: "https://evil.example" })).status, 403);
  await post("/api/analytics/track", payload(), `${visitorCookie}; ${adminCookie}`);
  await post("/api/analytics/track", payload(), visitorCookie, { DNT: "1" });
  await post("/api/analytics/track", payload(), visitorCookie, { "User-Agent": "Googlebot/2.1" });
  const report = await (await fetch(`${origin}/api/admin/analytics?days=1`, { headers: { Cookie: adminCookie } })).json();
  assert.equal(report.events.length, 2);
  assert.equal(report.events.filter((event: { type: string }) => event.type === "download_click").length, 1);
  assert.equal(report.events[0].referrer, "example.com");
  assert.notEqual(report.events[0].ip, "198.51.100.99");
  assert.notEqual(report.events[0].country, "Forged");
});

test("malformed tokens fail closed and logout clears the admin cookie", async () => {
  assert.equal((await fetch(`${origin}/api/admin/analytics`, { headers: { Cookie: "studio_admin=malformed" } })).status, 401);
  const response = await post("/api/admin/logout", {}, adminCookie);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie") || "", /studio_admin=;/);
});

test("expired and wrong-audience signed tokens cannot access admin data", async () => {
  const sign = (audience: string, expires: number) => new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject("owner").setIssuer("studio-analytics").setAudience(audience).setExpirationTime(expires).sign(new TextEncoder().encode(signingSecret));
  for (const token of [await sign("admin", Math.floor(Date.now() / 1000) - 1), await sign("visitor", Math.floor(Date.now() / 1000) + 60)]) {
    const response = await fetch(`${origin}/api/admin/analytics`, { headers: { Cookie: `studio_admin=${token}` } });
    assert.equal(response.status, 401);
  }
});

test("withdrawing analytics permission clears both visitor cookies", async () => {
  const response = await fetch(`${origin}/api/analytics/session`, { method: "DELETE", headers: { Origin: origin, Cookie: visitorCookie } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie") || "", /studio_visitor=;/);
  assert.match(response.headers.get("set-cookie") || "", /studio_analytics=;/);
});

test("sign-in throttling persists across repeated failed attempts", async () => {
  let status = 0;
  for (let i = 0; i < 12; i++) { status = (await post("/api/admin/login", { password: "incorrect" })).status; if (status === 429) break; }
  assert.equal(status, 429);
});
