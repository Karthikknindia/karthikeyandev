import { getStore } from "@netlify/blobs";
import { getContext } from "@netlify/functions";
import { mkdir, readFile, readdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { netlifyBlobFetch } from "./netlify-blob-fetch.ts";

export const RETENTION_DAYS = 90;
export const REPORT_LIMIT = 5000;

export function usesNetlifyStorage() {
  if (process.env.NETLIFY === "true" || process.env.NETLIFY_BLOBS_CONTEXT || process.env.ANALYTICS_NETLIFY_SITE_ID) return true;
  try { return Boolean(getContext().site.id); } catch { return false; }
}

function store() {
  const siteID = process.env.ANALYTICS_NETLIFY_SITE_ID;
  const token = process.env.ANALYTICS_NETLIFY_TOKEN;
  const context = process.env.CONTEXT === "production" ? "production" : (process.env.CONTEXT || "production");
  return getStore({ name: `studio-analytics-v1-${context}`, consistency: "strong", fetch: netlifyBlobFetch, ...(siteID && token ? { siteID, token } : {}) });
}

function localPath(key: string) {
  if (!/^[a-zA-Z0-9/_-]+$/.test(key) || key.includes("..")) throw new Error("Invalid analytics key");
  return path.join(process.env.ANALYTICS_LOCAL_DIR || path.join(process.cwd(), ".data", "analytics"), `${key}.json`);
}

export async function putRecord(key: string, data: unknown, onlyIfNew = false): Promise<boolean> {
  if (usesNetlifyStorage()) return (await store().setJSON(key, data, { onlyIfNew })).modified;
  const file = localPath(key);
  await mkdir(path.dirname(file), { recursive: true });
  try {
    await writeFile(file, JSON.stringify(data), { flag: onlyIfNew ? "wx" : "w", mode: 0o600 });
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST" && onlyIfNew) return false;
    throw error;
  }
}

export async function getRecord<T>(key: string): Promise<T | null> {
  if (usesNetlifyStorage()) return store().get(key, { type: "json" }) as Promise<T | null>;
  try { return JSON.parse(await readFile(/* turbopackIgnore: true */ localPath(key), "utf8")) as T; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}

export async function listRecordKeys(prefix: string): Promise<string[]> {
  if (usesNetlifyStorage()) {
    const keys: string[] = [];
    for await (const page of store().list({ prefix, paginate: true })) keys.push(...page.blobs.map(blob => blob.key));
    return keys;
  }
  const folder = path.dirname(localPath(`${prefix}placeholder`));
  try { return (await readdir(/* turbopackIgnore: true */ folder)).filter(file => file.endsWith(".json")).map(file => `${prefix}${file.slice(0, -5)}`); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
}

export async function deleteRecord(key: string) {
  if (usesNetlifyStorage()) { await store().delete(key); return; }
  try { await unlink(localPath(key)); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
}

export async function pruneRecords() {
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 86400000).toISOString().slice(0, 10);
  const rateCutoff = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let deleted = 0;
  for (const namespace of ["events", "rate"]) {
    let directories: string[];
    if (usesNetlifyStorage()) directories = (await store().list({ prefix: `${namespace}/`, directories: true })).directories;
    else {
      try { directories = (await readdir(/* turbopackIgnore: true */ path.dirname(localPath(`${namespace}/placeholder`)))).map(day => `${namespace}/${day}/`); }
      catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") continue; throw error; }
    }
    for (const directory of directories) {
      const day = directory.split("/")[1];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day >= (namespace === "events" ? cutoff : rateCutoff)) continue;
      const keys = await listRecordKeys(directory);
      for (let i = 0; i < keys.length; i += 20) {
        await Promise.all(keys.slice(i, i + 20).map(deleteRecord));
        deleted += Math.min(20, keys.length - i);
      }
    }
  }
  return deleted;
}
