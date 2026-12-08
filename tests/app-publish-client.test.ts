import { strict as assert } from "node:assert";
import { afterEach, test } from "node:test";
import { AdminAppRequestError, publishWithConfirmation, waitForPublication } from "../lib/app-publish-client.ts";

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
const draft = { slug: "test-app", uploadId: "00000000-0000-0000-0000-000000000001" };
const app = { revision: "saved-revision", project: { slug: "test-app", version: "2.0" } };
const json = (body: unknown, status = 200) => Response.json(body, { status });

test("a 504 after a successful commit is recovered without publishing twice", async () => {
  const requests: { url: string; method: string }[] = [];
  let checking = false;
  globalThis.fetch = (async (input: string | URL | Request, options?: RequestInit) => {
    requests.push({ url: String(input), method: options?.method || "GET" });
    return requests.length === 1 ? new Response("Gateway timeout", { status: 504 }) : json({ published: true, app });
  }) as typeof fetch;
  const result = await publishWithConfirmation(draft, () => { checking = true; });
  assert.equal(checking, true);
  assert.equal(result.app.revision, "saved-revision");
  assert.equal(requests.filter(request => request.method === "POST").length, 1);
  assert.match(requests[1].url, /publish-status\?slug=test-app&releaseId=/);
});

test("lost network responses also check whether the release was committed", async () => {
  let calls = 0;
  globalThis.fetch = (async () => { if (++calls === 1) throw new TypeError("Connection lost"); return json({ published: true, app }); }) as typeof fetch;
  assert.equal((await publishWithConfirmation(draft)).app.revision, "saved-revision");
  assert.equal(calls, 2);
});

test("ordinary validation errors are returned without recovery requests", async () => {
  let calls = 0;
  globalThis.fetch = (async () => { calls++; return json({ error: "Increase the Android version code." }, 400); }) as typeof fetch;
  await assert.rejects(() => publishWithConfirmation(draft), /Increase the Android version code/);
  assert.equal(calls, 1);
});

test("unconfirmed failures preserve the upload and do not claim the release is unchanged", async () => {
  let calls = 0;
  globalThis.fetch = (async () => ++calls === 1 ? json({}, 504) : json({ published: false })) as typeof fetch;
  await assert.rejects(() => publishWithConfirmation(draft), error => {
    assert.ok(error instanceof AdminAppRequestError);
    assert.match(error.message, /uploaded APK is still selected/);
    assert.match(error.message, /Check publish status/);
    assert.doesNotMatch(error.message, /release is unchanged|previous release is still live/);
    return true;
  });
});

test("a failed status lookup cannot be presented as a successful publish", async () => {
  globalThis.fetch = (async () => json({}, 503)) as typeof fetch;
  await assert.rejects(() => publishWithConfirmation(draft), /has not confirmed publication/);
});

test("a queued background publish waits for confirmation before reporting success", async () => {
  const requests: string[] = [];
  globalThis.fetch = async input => { requests.push(String(input)); return requests.length === 1 ? json({ pending: true, jobId: "job-123" }, 202) : json({ published: true, app }); };
  let job = "";
  assert.equal((await publishWithConfirmation(draft, id => { job = id || ""; })).app.revision, "saved-revision");
  assert.equal(job, "job-123");
  assert.match(requests[1], /jobId=job-123/);
});

test("polling tolerates transient status outages and returns only a confirmed app", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; if (calls === 1) throw new TypeError("Offline"); return calls === 2 ? json({ job: { state: "running" } }) : json({ published: true, app }); };
  const result = await waitForPublication("test-app", "upload-id", "job-id", { attempts: 3, wait: async () => {} });
  assert.equal(result.app.revision, "saved-revision"); assert.equal(calls, 3);
});

test("GitHub job failures show the actionable error and do not claim success", async () => {
  globalThis.fetch = async () => json({ job: { state: "failed", error: "GitHub rejected publishing access.", errorStatus: 503 } });
  await assert.rejects(() => waitForPublication("test-app", "upload-id", "job-id", { attempts: 1, wait: async () => {} }), /GitHub rejected publishing access/);
});

test("a pending job that exceeds the polling window keeps the upload available", async () => {
  globalThis.fetch = async () => json({ job: { state: "running" } });
  await assert.rejects(() => waitForPublication("test-app", "upload-id", "job-id", { attempts: 1, wait: async () => {} }), /uploaded APK is still selected/);
});

test("startup check errors are preserved instead of hidden behind generic recovery", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return json({ error: "Publishing worker authentication failed. Check ADMIN_SESSION_SECRET.", confirmedFailure: true }, 503); };
  await assert.rejects(() => publishWithConfirmation(draft), /worker authentication failed/);
  assert.equal(calls, 1);
});

test("a queued worker that never starts stops polling with its actionable error", async () => {
  globalThis.fetch = async () => json({ job: { state: "queued", delayed: true, error: "The publishing worker has not started after one minute." } });
  await assert.rejects(() => waitForPublication("test-app", "upload-id", "job-id", { wait: async () => {} }), /has not started/);
});

test("the polling time limit includes time spent waiting for status responses", async () => {
  let elapsed = 0, calls = 0;
  globalThis.fetch = async () => { calls++; elapsed += 20000; return json({ job: { state: "running" } }); };
  await assert.rejects(() => waitForPublication("test-app", "upload-id", "job-id", { now: () => elapsed, timeoutMs: 30000, wait: async () => {} }), /uploaded APK is still selected/);
  assert.equal(calls, 2);
});
