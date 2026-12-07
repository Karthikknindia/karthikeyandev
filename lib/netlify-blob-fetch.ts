// The Blobs SDK cancels response bodies for missing keys and conditional writes.
// Next's fetch deduplication tees GET responses and retains an unread branch;
// awaiting cancellation of the other branch then stalls until garbage collection.
// An explicit signal opts out of that deduplication (the documented Next API).
export const netlifyBlobFetch: typeof fetch = (input, init) => fetch(input, {
  ...init,
  cache: "no-store",
  signal: init?.signal ?? new AbortController().signal,
});
