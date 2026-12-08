import type { ApkInspection } from "./apps-types";
import { safeGitHubDownload } from "./apps-types.ts";

export class GitHubReleaseError extends Error {
  status: number;
  constructor(message: string, status = 502) { super(message); this.status = status; }
}

export function apkReleaseDestination() {
  const provider = process.env.APK_RELEASE_PROVIDER || "blobs";
  if (!["github", "blobs"].includes(provider)) throw new GitHubReleaseError("Set APK_RELEASE_PROVIDER to github or blobs.", 503);
  return { provider, repository: process.env.APK_GITHUB_REPOSITORY || "Karthikknindia/appReleases", configured: provider !== "github" || Boolean(process.env.APK_GITHUB_TOKEN?.trim()) };
}

export function requireGitHubConfig() {
  const { repository } = apkReleaseDestination();
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-]*\/[a-zA-Z0-9_.-]+$/.test(repository)) throw new GitHubReleaseError("APK_GITHUB_REPOSITORY must be owner/repository.", 503);
  const token = process.env.APK_GITHUB_TOKEN?.trim();
  if (!token) throw new GitHubReleaseError("Add APK_GITHUB_TOKEN to Netlify with Contents: Read and write access to appReleases, then redeploy.", 503);
  return { repository, token };
}

interface Asset { id: number; name: string; state: string; size: number; digest?: string; browser_download_url: string }
interface Release { id: number; tag_name: string; draft: boolean; assets?: Asset[] }

// Never forward a server token to URLs supplied by the API or by a browser.
async function github(path: string, init: RequestInit = {}) {
  const { token } = requireGitHubConfig();
  const response = await fetch(`https://api.github.com${path}`, {
    ...init, cache: "no-store", redirect: "error",
    signal: AbortSignal.timeout(20000),
    headers: { Accept: "application/vnd.github+json", "Content-Type": "application/json", "User-Agent": "Karthikeyan-App-Publisher", "X-GitHub-Api-Version": "2026-03-10", ...init.headers, Authorization: `Bearer ${token}` },
  });
  return response;
}

async function checked<T>(response: Response): Promise<T> {
  if (response.ok) return response.json();
  // GitHub errors can contain request data. Only expose our own bounded messages.
  await response.text();
  if (response.status === 401 || response.status === 403) throw new GitHubReleaseError("GitHub rejected publishing access. Check the token expiry and Contents: Read and write permission for appReleases.", 503);
  if (response.status === 404) throw new GitHubReleaseError("GitHub repository or release was not found. Check APK_GITHUB_REPOSITORY and the token's selected repository.", 503);
  if (response.status === 422) throw new GitHubReleaseError("GitHub could not create this release or asset. Ensure appReleases has an initial commit (add a README), then retry Publish.", 503);
  throw new GitHubReleaseError(`GitHub did not confirm the operation (${response.status}). Retry Publish with the same uploaded APK.`);
}

export async function publishGitHubApk(input: { id: string; slug: string; name: string; filename: string; notes: string; inspection: ApkInspection }, binary: Buffer) {
  const { repository, token } = requireGitHubConfig();
  const base = `/repos/${repository}`;
  const repo = await checked<{ private: boolean }>(await github(base));
  if (repo.private) throw new GitHubReleaseError("The APK release repository must be public so visitors can download without signing in.", 503);
  // Upload UUID makes same-version replacements distinct; retries use the same tag.
  const tag = `${input.slug}-${input.id}`;
  const findRelease = async () => {
    const response = await github(`${base}/releases/tags/${tag}`);
    if (response.status !== 404) return checked<Release>(response);
    await response.text();
    // The tag endpoint excludes drafts. Authenticated listing includes them.
    for (let page = 1; ; page++) {
      const releases = await checked<Release[]>(await github(`${base}/releases?per_page=100&page=${page}`));
      const found = releases.find(item => item.tag_name === tag);
      if (found) return found;
      if (releases.length < 100) return null;
    }
  };
  let release = await findRelease();
  if (!release) {
    const response = await github(`${base}/releases`, { method: "POST", body: JSON.stringify({ tag_name: tag, name: `${input.name} v${input.inspection.version}`, body: input.notes, draft: true, prerelease: false, make_latest: "false" }) });
    if (response.status === 422) {
      // Another retry may have created the same tag. Find it rather than duplicate.
      await response.text();
      release = await findRelease();
      if (!release) throw new GitHubReleaseError("GitHub could not create a release. Add an initial README commit to appReleases, then retry Publish.", 503);
    } else release = await checked<Release>(response);
  }
  const assets = await checked<Asset[]>(await github(`${base}/releases/${release.id}/assets?per_page=100`));
  let asset = assets.find(item => item.name === input.filename);
  if (!asset) {
    const uploaded = await fetch(`https://uploads.github.com/repos/${repository}/releases/${release.id}/assets?${new URLSearchParams({ name: input.filename })}`, {
      method: "POST", body: new Uint8Array(binary), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5 * 60 * 1000),
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/vnd.android.package-archive", Accept: "application/vnd.github+json", "User-Agent": "Karthikeyan-App-Publisher", "X-GitHub-Api-Version": "2026-03-10" },
    });
    if (uploaded.status === 422) {
      await uploaded.text();
      asset = (await checked<Asset[]>(await github(`${base}/releases/${release.id}/assets?per_page=100`))).find(item => item.name === input.filename);
    } else asset = await checked<Asset>(uploaded);
  }
  if (!asset || asset.state !== "uploaded") throw new GitHubReleaseError("GitHub has not finished receiving this APK. Wait a moment, then retry Publish with the same upload.");
  if (asset.size !== input.inspection.size || asset.digest?.toLowerCase() !== `sha256:${input.inspection.sha256.toLowerCase()}`) throw new GitHubReleaseError("The GitHub APK size or SHA-256 did not match the inspected file. Publication was stopped.");
  const expected = `https://github.com/${repository}/releases/download/${tag}/${input.filename}`;
  if (!safeGitHubDownload(asset.browser_download_url) || asset.browser_download_url.toLowerCase() !== expected.toLowerCase()) throw new GitHubReleaseError("GitHub returned an unexpected APK download URL. Publication was stopped.");
  if (release.draft) release = await checked<Release>(await github(`${base}/releases/${release.id}`, { method: "PATCH", body: JSON.stringify({ draft: false, make_latest: "false" }) }));
  if (release.draft) throw new GitHubReleaseError("GitHub has not made the release public yet. Retry Publish with the same upload.");
  return { url: asset.browser_download_url, repository, releaseId: release.id, assetId: asset.id, tag };
}
