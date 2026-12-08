import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, test } from "node:test";
import { signPublishJob } from "../lib/app-publish-job-token.ts";
import { readPublishInvocation } from "../lib/app-publish-invocation.ts";

const saved = process.env.ADMIN_SESSION_SECRET;
const originalError = console.error;
beforeEach(() => { process.env.ADMIN_SESSION_SECRET = "test-worker-secret-".repeat(4); console.error = () => {}; });
afterEach(() => { console.error = originalError; if (saved === undefined) delete process.env.ADMIN_SESSION_SECRET; else process.env.ADMIN_SESSION_SECRET = saved; });

test("a worker accepts its signed body token without an Authorization header", async () => {
  const jobId = randomUUID(), token = await signPublishJob(jobId);
  const request = new Request("https://worker.invalid", { method: "POST", body: JSON.stringify({ jobId, token }) });
  assert.ok((await request.clone().text()).length > 200);
  assert.equal(await readPublishInvocation(request), jobId);
});

test("the original Authorization header still works for already queued invocations", async () => {
  const jobId = randomUUID(), token = await signPublishJob(jobId);
  const request = new Request("https://worker.invalid", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ jobId }) });
  assert.equal(await readPublishInvocation(request), jobId);
});

test("missing or mismatched worker secrets reject the invocation with a useful safe error", async () => {
  const jobId = randomUUID(), token = await signPublishJob(jobId);
  process.env.ADMIN_SESSION_SECRET = "different-worker-secret-".repeat(4);
  const result = await readPublishInvocation(new Request("https://worker.invalid", { method: "POST", body: JSON.stringify({ jobId, token }) }));
  assert.ok(result instanceof Response); assert.equal(result.status, 401);
  const body = await result.text(); assert.match(body, /ADMIN_SESSION_SECRET.*Functions scope/); assert.ok(!body.includes(token));
});

test("malformed and oversized worker requests fail before job execution", async () => {
  for (const [body, status] of [["null", 400], ["{broken", 400], ["x".repeat(4097), 413]] as const) {
    const result = await readPublishInvocation(new Request("https://worker.invalid", { method: "POST", body }));
    assert.ok(result instanceof Response); assert.equal(result.status, status);
  }
});
