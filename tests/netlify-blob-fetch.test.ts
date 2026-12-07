import { strict as assert } from "node:assert";
import { createRequire } from "node:module";
import { afterEach, test } from "node:test";
import { getStore } from "@netlify/blobs";
import { netlifyBlobFetch } from "../lib/netlify-blob-fetch.ts";

// Exercise the installed Next implementation, including its response-body tee.
const { createDedupeFetch } = createRequire(import.meta.url)("next/dist/server/lib/dedupe-fetch") as {
  createDedupeFetch: (original: typeof fetch) => typeof fetch;
};
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
const store = () => getStore({
  name: "publish-regression", siteID: "test-site", token: "test-token",
  edgeURL: "https://blobs.invalid", uncachedEdgeURL: "https://strong-blobs.invalid",
  consistency: "strong", fetch: netlifyBlobFetch,
});

test("a missing app returns null through Next fetch instead of hanging on body cancellation", { timeout: 1500 }, async () => {
  globalThis.fetch = createDedupeFetch(async (_input, init) => {
    assert.equal(init?.cache, "no-store");
    assert.ok(init?.signal);
    return new Response("Blob not found", { status: 404 });
  });
  assert.equal(await store().get("apps/first-release", { type: "json" }), null);
  assert.equal(await store().getWithMetadata("apps/first-release", { type: "json" }), null);
});

test("the first publish can read a missing record and commit it conditionally", { timeout: 1500 }, async () => {
  let saved: string | null = null;
  globalThis.fetch = createDedupeFetch(async (input, init) => {
    assert.equal(new URL(String(input)).origin, "https://strong-blobs.invalid");
    assert.ok(init?.signal);
    if (init?.method === "put") {
      assert.equal(new Headers(init.headers).get("if-none-match"), "*");
      saved = String(init.body);
      return new Response("", { headers: { etag: '"release-etag"' } });
    }
    return saved === null ? new Response("Missing", { status: 404 }) : new Response(saved, { headers: { etag: '"release-etag"' } });
  });
  const bucket = store();
  assert.equal(await bucket.getWithMetadata("apps/new-app", { type: "json" }), null);
  assert.equal((await bucket.setJSON("apps/new-app", { revision: "first" }, { onlyIfNew: true })).modified, true);
  assert.equal((await bucket.getWithMetadata("apps/new-app", { type: "json" }))?.data.revision, "first");
});

test("conditional update conflicts still preserve the stored release", { timeout: 1500 }, async () => {
  globalThis.fetch = createDedupeFetch(async (_input, init) => {
    assert.equal(new Headers(init?.headers).get("if-match"), '"previous-etag"');
    return new Response("Revision changed", { status: 412 });
  });
  assert.equal((await store().setJSON("apps/existing", { revision: "next" }, { onlyIfMatch: '"previous-etag"' })).modified, false);
});

test("large APK responses stay streamed and can be cancelled without an unread tee branch", { timeout: 1500 }, async () => {
  let cancelled = false;
  globalThis.fetch = createDedupeFetch(async () => new Response(new ReadableStream({
    pull(controller) { controller.enqueue(new Uint8Array(1024)); },
    cancel() { cancelled = true; },
  })));
  const stream = await store().get("releases/app/release.apk", { type: "stream" });
  assert.ok(stream);
  const reader = stream.getReader();
  assert.equal((await reader.read()).value?.byteLength, 1024);
  await reader.cancel();
  assert.equal(cancelled, true);
});

test("a caller's cancellation signal is preserved", async () => {
  const controller = new AbortController();
  globalThis.fetch = createDedupeFetch(async (_input, init) => {
    assert.equal(init?.signal, controller.signal);
    return new Response(null, { status: 204 });
  });
  await netlifyBlobFetch("https://blobs.invalid", { signal: controller.signal });
});
