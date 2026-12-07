import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { getRecord, putRecord, pruneRecords } from "../lib/analytics-storage.ts";

let directory: string;
before(async () => {
  await mkdir(path.join(process.cwd(), ".tmp"), { recursive: true });
  directory = await mkdtemp(path.join(process.cwd(), ".tmp", "analytics-storage-test-"));
  process.env.ANALYTICS_LOCAL_DIR = directory;
  process.env.NETLIFY = "false";
  delete process.env.NETLIFY_BLOBS_CONTEXT;
  delete process.env.ANALYTICS_NETLIFY_SITE_ID;
});
after(async () => {
  assert.ok(path.resolve(directory).startsWith(path.resolve(process.cwd(), ".tmp") + path.sep));
  await rm(directory, { recursive: true, force: true });
});

test("concurrent claims have exactly one winner", async () => {
  const day = new Date().toISOString().slice(0, 10);
  const winners = await Promise.all(Array.from({ length: 20 }, (_, i) => putRecord(`rate/${day}/atomic_slot`, { i }, true)));
  assert.equal(winners.filter(Boolean).length, 1);
});

test("retention removes expired events and rate buckets while preserving current events", async () => {
  const day = new Date().toISOString().slice(0, 10);
  const oldEvent = new Date(Date.now() - 92 * 86400000).toISOString().slice(0, 10);
  const oldRate = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
  await putRecord(`events/${oldEvent}/old`, { expired: true });
  await putRecord(`events/${day}/current`, { current: true });
  await putRecord(`rate/${oldRate}/old`, { expired: true });
  assert.equal(await pruneRecords(), 2);
  assert.equal(await getRecord(`events/${oldEvent}/old`), null);
  assert.equal(await getRecord(`rate/${oldRate}/old`), null);
  assert.deepEqual(await getRecord(`events/${day}/current`), { current: true });
});

test("storage keys cannot escape the analytics directory", async () => {
  await assert.rejects(() => putRecord("../escape", {}), /Invalid analytics key/);
});
