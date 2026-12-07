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

The scheduled function `netlify/functions/analytics-retention.ts` removes events older than 90 days and expired login-attempt buckets daily at 03:00 UTC. Confirm that function appears in Netlify after deploying. Scheduled functions run on the published deployment. Ordinary `next dev` / `next start` uses `.data/analytics` for local storage; the scheduled cleanup does not run automatically locally. Test data uses a separate temporary directory and is removed after tests.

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
