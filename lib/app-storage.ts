import { getStore } from "@netlify/blobs";
import { getContext } from "@netlify/functions";
import { mkdir, open, readFile, readdir, rename, unlink, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { usesNetlifyStorage } from "./analytics-storage";
import type { ManagedApp } from "./apps-types";
import { netlifyBlobFetch } from "./netlify-blob-fetch";

function store() {
  let context = process.env.CONTEXT || "production";
  try { context = getContext().deploy.context || context; } catch { /* Local Next.js has no Netlify context. */ }
  const siteID = process.env.ANALYTICS_NETLIFY_SITE_ID;
  const token = process.env.ANALYTICS_NETLIFY_TOKEN;
  return getStore({ name: `studio-apps-v1-${context}`, consistency: "strong", fetch: netlifyBlobFetch, ...(siteID && token ? { siteID, token } : {}) });
}

function filePath(key: string) {
  if (!/^[a-zA-Z0-9/_.-]+$/.test(key) || key.includes("..") || key.startsWith("/")) throw new Error("Invalid application storage key");
  return path.join(/* turbopackIgnore: true */ process.env.APPS_LOCAL_DIR || path.join(process.cwd(), ".data", "apps"), key);
}

export async function getAppRecord<T>(key: string): Promise<T | null> {
  if (usesNetlifyStorage()) return store().get(key, { type: "json" }) as Promise<T | null>;
  try { return JSON.parse(await readFile(/* turbopackIgnore: true */ filePath(key), "utf8")) as T; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}

export async function putAppRecord(key: string, value: unknown) {
  if (usesNetlifyStorage()) { await store().setJSON(key, value); return; }
  const filename = filePath(key);
  await mkdir(path.dirname(filename), { recursive: true });
  const temporary = `${filename}.${randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify(value), { mode: 0o600 });
  await rename(temporary, filename);
}

export async function listAppRecords(prefix: string) {
  if (usesNetlifyStorage()) return (await store().list({ prefix })).blobs.map(blob => blob.key);
  try { return (await readdir(/* turbopackIgnore: true */ filePath(prefix))).filter(name => !name.endsWith(".tmp") && !name.endsWith(".lock")).map(name => `${prefix}${name}`); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
}

export async function putAppBinary(key: string, value: Uint8Array) {
  if (usesNetlifyStorage()) { await store().set(key, new Blob([new Uint8Array(value)])); return; }
  const filename = filePath(key);
  await mkdir(path.dirname(filename), { recursive: true });
  const temporary = `${filename}.${randomUUID()}.tmp`;
  await writeFile(temporary, value, { mode: 0o600 });
  await rename(temporary, filename);
}

export async function getAppBinary(key: string): Promise<Buffer | null> {
  if (usesNetlifyStorage()) { const data = await store().get(key, { type: "arrayBuffer" }); return data ? Buffer.from(data) : null; }
  try { return await readFile(/* turbopackIgnore: true */ filePath(key)); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}

export async function getAppStream(key: string): Promise<ReadableStream | null> {
  if (usesNetlifyStorage()) return store().get(key, { type: "stream" });
  const filename = filePath(key);
  try { const handle = await open(/* turbopackIgnore: true */ filename, "r"); await handle.close(); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
  return Readable.toWeb(createReadStream(/* turbopackIgnore: true */ filename)) as ReadableStream;
}

export async function removeAppObject(key: string) {
  if (usesNetlifyStorage()) { await store().delete(key); return; }
  try { await unlink(filePath(key)); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
}

export async function commitManagedApp(slug: string, expectedRevision: string | null, value: ManagedApp) {
  const key = `apps/${slug}`;
  if (usesNetlifyStorage()) {
    const bucket = store();
    const current = await bucket.getWithMetadata(key, { type: "json" });
    if ((current?.data?.revision ?? null) !== expectedRevision) return false;
    if (current && !current.etag) throw new Error("Application revision metadata is unavailable. Please retry publishing.");
    const result = await bucket.setJSON(key, value, current ? { onlyIfMatch: current.etag } : { onlyIfNew: true });
    return result.modified;
  }
  const lockPath = filePath(`${key}.lock`);
  await mkdir(path.dirname(lockPath), { recursive: true });
  let lock;
  for (let attempt = 0; attempt < 50; attempt++) {
    try { lock = await open(/* turbopackIgnore: true */ lockPath, "wx"); break; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; await new Promise(resolve => setTimeout(resolve, 40)); }
  }
  if (!lock) throw new Error("Another release is publishing. Please try again.");
  try {
    const current = await getAppRecord<ManagedApp>(key);
    if ((current?.revision ?? null) !== expectedRevision) return false;
    await putAppRecord(key, value);
    return true;
  } finally { await lock.close(); await unlink(lockPath); }
}
