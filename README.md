# Developer Portfolio & Digital Product Studio

A production-ready Next.js (App Router) portfolio and app showcase platform featuring Android APK direct downloads, SHA-256 checksum verification, interactive device & browser mockups, individual app product pages, dark/light themes, and live website showcases.

---

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS v4 + `next-themes` (dark default + light mode)
- **Motion & Icons:** Framer Motion + Lucide React

---

## Project Structure

```text
app/                  # App Router pages, layout, sitemap, robots, 404, icon
components/           # Reusable UI sections, device mockups, download modal
data/portfolio.ts     # Centralized developer profile, apps, websites & tech config
lib/utils.ts          # Helpers (byte formatting, APK download URL resolution)
public/
  apps/               # Android APK binaries
  icons/              # Extracted application launcher icons
  screenshots/        # Real app screenshots (optional, see below)
  websites/           # Live website logos and desktop/mobile screenshots
```

---

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open `http://localhost:3000` in your browser.

---

## Build & Verification Commands

```bash
# Type-check & production build
npm run build

# Start production server locally
npm run start

# Run ESLint
npm run lint

# Analytics and admin authorization tests (requires a production build)
npm run test:analytics
```

## Private Admin & Analytics

The admin sidebar also includes **Applications** for adding apps and publishing APK updates. See the app publishing workflow below.

Open `/admin` to see traffic, anonymous visitor records, approximate location and IP, devices, browsers, operating systems, page performance, referrers, UTM campaigns, engaged time, download clicks per app, and CSV exports. Data refreshes every minute while the dashboard is visible. Use Today, 7-, 30-, or 90-day views. “Today” and chart buckets use UTC; individual timestamps use the browser timezone.

### Set up access

1. Run `npm run admin:setup`. This generates a strong random password, a scrypt password hash, and a session signing secret. It creates `.env.local` and `.data/admin-access.txt`; both are excluded from Git. Existing admin credentials are never overwritten.
2. Open `.data/admin-access.txt` privately for your password. Restart the local server after setup.
3. In Netlify **Project configuration → Environment variables**, add `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` using the exact values in that file. Include the **Functions** scope. These are server-side secrets; do not use `NEXT_PUBLIC_` prefixes.
4. Deploy the updated code. Sign in at `https://your-domain/admin` using the generated password. New credentials take effect after the deploy.

Sessions use signed, HttpOnly, SameSite=Strict cookies and expire after eight hours. Admin data endpoints independently check authentication and return private, non-cacheable responses. Login attempts are limited to ten per IP per 15-minute bucket using atomic storage records. Local requests share an “Unavailable” IP bucket. Cross-origin mutations are rejected. Rotating both admin environment values invalidates old sessions. Keep the local access file private and remove your own copies when no longer needed.

### Storage on Netlify

Production uses the site-wide `@netlify/blobs` store `studio-analytics-v1-production`. It persists across deployments. Deploy previews use a separate store when Netlify exposes their deploy context. Netlify supplies Blobs credentials automatically inside functions. If your runtime does not expose them, configure the server-only `ANALYTICS_NETLIFY_SITE_ID` and `ANALYTICS_NETLIFY_TOKEN` fallback values. Never put a Netlify token in client code.

The request context supplies the client IP and approximate country, region, and city. If the platform context is unavailable, the trusted Netlify connection-IP header is used when running on Netlify; unavailable location stays “Unknown.” No external IP lookup service receives your visitors’ addresses. Browser, OS, and device labels are estimates based on the request user agent.

Each event is stored independently with an idempotency key, avoiding lost updates to shared counters. Reports read up to 5,000 events; the UI and export clearly show when a range is incomplete. Use a shorter range for complete totals if the limit is reached. At sustained higher traffic, migrate to an indexed analytics database rather than increasing this limit indefinitely. Netlify Blobs and Functions usage counts toward your hosting plan.

The scheduled function `netlify/functions/analytics-retention.mts` removes events older than 90 days and expired login-attempt buckets daily at 03:00 UTC. Confirm that function appears in Netlify after deploying. Scheduled functions run on the published deployment. Ordinary `next dev` / `next start` uses `.data/analytics` for local storage; the scheduled cleanup does not run automatically locally. Test data uses a separate temporary directory and is removed after tests.

### What the numbers mean

- Analytics starts after the visitor opts in. Do Not Track and Global Privacy Control are respected. The footer provides a preferences control and `/privacy` explains the collection. Declined or blocked analytics are not included.
- Visitor IDs are random, signed identifiers, not people’s names or email addresses. Their cookie lasts up to 180 days; sessions expire after 30 minutes without renewal. Shared devices, VPNs, cookie clearing, and private browsing affect counts and location estimates.
- Page views count navigation to public pages. The signed-in owner and common bot user agents are excluded. The visitor list includes the last recorded IP, location, device, and page for each identifier.
- Download counts measure clicks on the **final APK download link** in the download dialog. Opening the dialog alone is not a download click. Completed transfers and installs cannot be confirmed. Direct APK URLs bypass this metric.
- Outbound click metrics cover the configured portfolio websites and resume. Session source attribution uses the earliest recorded event’s referral hostname. General query strings and full referral paths are not stored; UTM labels are stored separately.
- Engaged time estimates focused, visible viewing time using periodic events. “Active in 5 min” means an identifier produced an event in the last five minutes, not a guaranteed open connection.
- This records new events only; it cannot reconstruct visits or clicks from before installation.

### Verification

Run `npm run build`, `npm run lint`, and `npm run test:analytics`. The API tests start an isolated local production server and check authentication, cross-origin rejection, secure cookie attributes, consent and privacy signals, owner exclusion, event deduplication, payload validation, unauthorized access, logout, and durable login throttling. Unit tests check distinct visitors/sessions, conversion, source attribution, zero-data states, and CSV formula escaping.

---

## Deployment & APK Hosting Strategy

The bundled APK files range from **26.3 MB to 36.8 MB** (~131.6 MiB / ~138 MB total across all 4 APKs):

| Application | File | Size |
| --- | --- | --- |
| AI Life Assistant | `public/apps/ai-life-assistant.apk` | 32.9 MB (34,549,277 bytes) |
| Movie Tracker | `public/apps/movie-tracker.apk` | 35.5 MB (37,247,211 bytes) |
| Room Mate | `public/apps/room-mate.apk` | 36.8 MB (38,607,200 bytes) |
| WalletBook | `public/apps/walletbook.apk` | 26.3 MB (27,548,592 bytes) |

### Recommended Platforms

1. **Netlify (Configured via `netlify.toml`)**
   - Connect the GitHub repository in Netlify (`Build command: npm run build`, `Publish directory: .next`).
   - Netlify automatically detects Next.js and serves `public/apps/*.apk` directly from CDN with `application/vnd.android.package-archive` headers configured in `netlify.toml`.
   - Set custom domain `karthikeyandev.work` (default canonical & sitemap URL) or override via `NEXT_PUBLIC_SITE_URL`.
2. **Vercel**
   - Supports Next.js natively and serves `public/apps/*.apk` directly.
3. **Cloudflare Pages (Requires External APK Storage)**
   - Cloudflare Pages enforces a **25 MiB per-file limit**, which all four APKs exceed.
   - Upload the APKs from `public/apps/` to **GitHub Releases**, **Cloudflare R2**, or **Amazon S3**, then set:
     ```bash
     NEXT_PUBLIC_APK_BASE_URL=https://your-cdn-or-release-base-url
     ```
   - `getApkDownloadUrl()` in `lib/utils.ts` automatically routes downloads to `${NEXT_PUBLIC_APK_BASE_URL}/<filename>.apk`.

---

## Managing Content & Customizations

### Publish APKs from the admin panel

#### Use GitHub Releases for APK downloads

The configured release repository is [Karthikknindia/appReleases](https://github.com/Karthikknindia/appReleases). Keep it public and ensure it has at least one commit (add a README if it is empty).

`APK_GITHUB_REPOSITORY`, `APK_RELEASE_PROVIDER`, and `SECRETS_SCAN_OMIT_KEYS` are public configuration, not credentials. If marked secret in Netlify, their intentional appearances in documentation and code can fail scanning. `netlify.toml` excludes only these three keys with `SECRETS_SCAN_OMIT_KEYS=APK_GITHUB_REPOSITORY,APK_RELEASE_PROVIDER,SECRETS_SCAN_OMIT_KEYS`. The GitHub token and admin credentials remain scanned. If setting this variable in the dashboard, use this full value with Builds scope, then retry deployment; do not disable secret scanning globally. When creating public configuration variables, leave `Contains secret values` unchecked.

1. Create a [fine-grained GitHub personal access token](https://github.com/settings/personal-access-tokens/new). Select resource owner **Karthikknindia**, **Only select repositories > appReleases**, and repository permission **Contents: Read and write**. No access to the website source repository is needed. Renew the token before its expiration.
2. In Netlify, add these variables with **Functions** scope for the **Production** deploy context:

   ```dotenv
   APK_RELEASE_PROVIDER=github
   APK_GITHUB_REPOSITORY=Karthikknindia/appReleases
   APK_GITHUB_TOKEN=YOUR_FINE_GRAINED_TOKEN
   ```

   Keep `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` as configured. Never prefix the token with `NEXT_PUBLIC_`, place it in a public repository, or paste it into chat. Use a separate release repository/token for deploy previews if publishing from them is required.
3. Deploy this code once. Confirm **apk-publish** appears as a **background** function and **apk-publish-check** as a synchronous function in Netlify, alongside the existing retention and download functions. Background functions are available on current Netlify credit-based plans; legacy plan availability can differ. Both functions must have the same environment variables and Blobs access as the Next.js server. The admin editor displays the selected destination and whether a token is configured; this does not validate token permissions until publishing.
4. Continue using **Applications > Upload new version > Upload & inspect APK > Publish update**. Uploads and inspection are staged in Netlify Blobs. Publish queues a signed background job, which transfers the APK to GitHub, checks its size and SHA-256, publishes the GitHub draft, and commits the website's release record. The editor polls for confirmation. If you close the page, the background job continues; refresh the app list later to see its result.

Each upload uses its UUID in the GitHub release tag, so same-version replacements retain distinct URLs. Retries locate an existing draft/asset instead of uploading another copy. The website continues using the previous release if GitHub fails. A GitHub release can remain unreferenced if the final catalog commit loses a revision race; it is not deleted automatically. GitHub drafts left by failed uploads are also preserved for retries.

GitHub draft assets can have a temporary `untagged-...` download URL. The publisher checks the uploaded file's name, size, and SHA-256 before publishing the draft, then fetches the same asset by ID to verify its final tagged GitHub URL. Temporary draft URLs are never saved as public app downloads. A retry after publication rechecks the existing asset instead of creating another release.

Before dispatch, `apk-publish-check` verifies a scoped job JWT and confirms the native function can read the queued job from Blobs with its runtime configuration. The signed job token is sent in the internal request body; it is never returned to the browser. A Netlify background `202` only acknowledges invocation, not successful authentication or execution. The worker logs safe startup stages prefixed with `[apk-publish]`, and marks the job running before reading the catalog. Jobs still queued after one minute show an actionable startup warning without claiming the publish failed. Browser polling uses an elapsed-time limit of five minutes, including time spent on status requests, then keeps the upload available for manual checks. Startup errors identify missing Functions-scoped configuration or mismatched storage instead of silently polling an untouched job.

Public download buttons and admin release history link directly to GitHub. Existing `/downloads/<slug>/<release-id>.apk` links redirect to the matching GitHub asset, including HEAD requests, without proxying APK bytes through Netlify. Click analytics still records download clicks, not completed downloads. GitHub's release asset download count can be checked separately.

**Previously published Netlify APKs and bundled APKs are not migrated automatically.** Re-upload and publish each app (the same version is allowed) to move its current download to GitHub. Older Netlify-hosted release URLs keep working. The retention task removes temporary upload parts, publication jobs, and GitHub-published staged APK copies after 24 hours; GitHub assets and Netlify-hosted published releases are preserved.

The default provider stays `blobs` until `APK_RELEASE_PROVIDER=github` is configured. An enabled GitHub provider with missing credentials fails with a setup message rather than silently publishing to Netlify. APK uploads, metadata, analytics and website requests still use Netlify resources; direct APK downloads use GitHub. Local GitHub publishing runs synchronously because ordinary `next dev`/`next start` does not run Netlify background functions.

The GitHub integration tests use a mocked GitHub API and isolated production Next.js servers; they do not create real releases. A live test requires configuring the token and deploying to Netlify.

Native Netlify function entry points use `.mts` to preserve ES module output. Their dependency graph includes `jose` v6, which is ESM-only. A CommonJS `.cjs` bundle can fail during startup with `ERR_REQUIRE_ESM` before the handler logs or updates a job, even when a newer local Node runtime loads it successfully. Keep all three native function entry points as `.mts`. Run `npm run test:functions` to bundle their native ESM entry points using esbuild (also used by Netlify) and load them with CommonJS-to-ESM loading disabled. The function URLs remain unchanged by the extension.

After deploying this version once, app additions and APK updates can be published without changing source code or redeploying the site:

1. Sign in at `/admin` and choose **Applications**.
2. Choose **Add application**, or **Upload new version** on an existing app.
3. Fill in the app details. New app URLs use a lowercase slug; existing slugs stay fixed.
4. Choose the `.apk` file and click **Upload & inspect APK**. Uploads support APKs up to 100 MiB in 2 MiB parts. Progress is displayed, parts retry on failure, and upload sessions expire after one hour.
5. Review the version name, Android version code, package ID, SDK range, file size, and SHA-256 read from the uploaded APK. Optionally add a PNG/JPEG icon up to 512 KiB and release notes.
6. Click **Publish new app** or **Publish update**. The current release remains live until the new catalog record is committed successfully.

You can replace an APK using the same version name and version code. The replacement gets its own download URL and release-history entry; earlier downloads remain available. An update must use the same Android package ID and an equal or higher version code. Use a higher code for a new release. Android upgrades also require the same signing key used for the installed version; the admin parses APK metadata and calculates its hash, but does not verify the signing certificate or provide malware scanning. Keep using your original Android release signing key.

Publishing returns as soon as the release record is committed. It does not invalidate the whole Next.js cache, because catalog pages and the sitemap read current data dynamically. If Netlify returns a gateway error or the connection drops, the editor checks the exact release ID against saved release history. A confirmed release shows success; an unconfirmed outcome keeps the upload available and offers **Check publish status**. Retrying Publish with the same upload does not create a duplicate release.

Node Blobs stores use `netlifyBlobFetch`, with `cache: "no-store"` and an explicit abort signal to opt out of Next.js fetch deduplication. Without that signal, Next tees GET response bodies and retains an unread branch; the Blobs SDK waits indefinitely when cancelling a missing-key response. This affects the first publication's revision check and the publish-status lookup. Keep this fetch adapter on both app and analytics stores. Regression tests exercise the installed Next fetch implementation together with the actual Blobs SDK, including missing records, conditional writes, and streamed downloads.

Published changes update the home showcase, app details, footer links, app counts, related apps, sitemap, and analytics validation. The public catalog is read at request time; refresh an already-open page to see a newly published version. On storage failure, the layout falls back to bundled project links while the admin storage endpoint reports the error.

For 30 days after publication, updated apps display **New version available** and the new version number on the home showcase and app cards. Newly added applications display **New app** instead. App detail pages show the latest release, previous version, release notes, and a button opening the current APK download. Release details remain after the “new” badge expires. Notice metadata is derived from published release history, including the first update of a bundled app; client and server use the same catalog timestamp for badge freshness.

Managed apps and uploaded binary files are kept separately from analytics in the `studio-apps-v1-production` Netlify Blobs store. Deploy previews use their own context name. Locally, they are stored in the Git-ignored `.data/apps` directory. The existing admin credentials continue to apply, with no new environment values required when Netlify supplies automatic Blobs credentials.

Uploads use authenticated, same-origin endpoints and bounded request bodies. APK metadata comes from the file rather than client-supplied version fields. Publication checks the app revision using atomic conditional writes, so stale editors cannot overwrite newer releases. Invalid APKs, incomplete uploads, wrong package IDs, and lower version codes leave the published app unchanged. App icons accept PNG/JPEG bytes only; SVG uploads are not accepted.

Published APK URLs are versioned: `/downloads/<slug>/<release-id>.apk`. Earlier published URLs remain available in release history; switching to a new release does not delete the previous binary. Netlify serves these paths with `netlify/edge-functions/apk-download.ts`, streaming the binary directly from Blobs to avoid Node function response-size limits. The same edge function redirects a bundled app’s old `/apps/<slug>.apk` path to its managed release after that app is updated. During ordinary local Next.js development, `/downloads/...` uses a streaming Route Handler; original static `/apps/*.apk` URLs remain the bundled files locally.

Ensure **apk-download** appears under Netlify Edge Functions after the initial deployment. Large production APK downloads depend on that edge route, since they exceed buffered/streamed Node function response limits. Existing hosting configuration must continue deploying the `netlify/edge-functions` directory. The daily retention function also removes expired upload sessions and their unreferenced temporary binaries, while preserving all published release files.

To test this workflow, first build, then run `npm run test:apps`. The tests use isolated temporary storage and generated unsigned APK fixtures. They verify multipart upload beyond 6 MB, manifest extraction, private staging, publication, exact downloaded bytes, new public pages and sitemap entries, version replacement, historical downloads, invalid updates, stale publish conflicts, and analytics for new apps. They do not deploy to Netlify or replace your real APKs.

### 1. Updating Personal & Contact Information

Edit `developerConfig` in `data/portfolio.ts`:

```ts
export const developerConfig = {
  name: "Your Name",
  profilePhoto: "/avatar.jpg", // Place image in public/
  contact: {
    email: "hello@yourdomain.com",
    github: "https://github.com/yourusername",
    linkedin: "https://linkedin.com/in/yourusername",
    whatsapp: "https://wa.me/your-number",
  },
};
```

Any contact field left as `""` is automatically hidden in the UI.

### 2. Adding or Updating Android APKs

1. Place the `.apk` file in `public/apps/`.
2. Place its icon in `public/icons/`.
3. Compute its SHA-256 hash (`sha256sum your-app.apk` on Linux/macOS or `Get-FileHash your-app.apk -Algorithm SHA256` in PowerShell).
4. Add or update the entry in `mobileApps` inside `data/portfolio.ts`.
   - Individual detail pages (`/apps/<slug>`), stats, project listings, and `sitemap.xml` update automatically.

### 3. Adding Application Screenshots

1. Save real app screenshots in `public/screenshots/` (for example `public/screenshots/movie-tracker-1.png`).
2. Add them to that app's `screenshots` array in `data/portfolio.ts`:

```ts
screenshots: [
  {
    src: "/screenshots/movie-tracker-1.png",
    alt: "Movie Tracker watchlist screen",
    caption: "Personal watchlist and weekly stats",
  },
],
```

### 4. Adding New Live Websites

1. Save website screenshots and logo inside `public/websites/`.
2. Append a new entry to `websites` inside `data/portfolio.ts`.
