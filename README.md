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
```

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
   - Individual detail pages (`/apps/<slug>`), stats, search/filtering, and `sitemap.xml` update automatically.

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
