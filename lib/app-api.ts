import { getAdminSession, sameOrigin } from "./admin-auth";
import { jsonResponse } from "./api-utils";
import { AppManagementError } from "./app-releases";
import { GitHubReleaseError } from "./github-releases";
import { WorkerStartupError } from "./app-publish-jobs";

export async function requireAppAdmin(request: Request, mutation = true) {
  if (mutation && !sameOrigin(request)) return jsonResponse({ error: "Invalid request origin" }, 403);
  if (!await getAdminSession()) return jsonResponse({ error: "Your admin session expired. Sign in again." }, 401);
  return null;
}

export function appApiError(error: unknown) {
  if (error instanceof WorkerStartupError) return jsonResponse({ error: error.message, confirmedFailure: true }, error.status);
  if (error instanceof AppManagementError || error instanceof GitHubReleaseError) return jsonResponse({ error: error.message }, error.status);
  if (error instanceof SyntaxError || (error instanceof Error && /Expected JSON|Missing body|Invalid JSON|Request is too large/.test(error.message))) return jsonResponse({ error: "Invalid application request." }, 400);
  console.error("Application storage operation failed:", error instanceof Error ? error.message : "Unknown failure");
  return jsonResponse({ error: "Application storage did not confirm this operation. If you were publishing, check the release status before retrying. Your uploaded APK does not need to be selected again." }, 503);
}

export async function readChunk(request: Request, max: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new AppManagementError("The upload part is empty.");
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) { await reader.cancel(); throw new AppManagementError("Upload part is too large.", 413); }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
