"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, FileArchive, Loader2, Package, Plus, RefreshCw, Upload, X } from "lucide-react";
import { APK_MAX_BYTES, type AdminApp, type ApkInspection } from "@/lib/apps-types";
import { formatBytes } from "@/lib/utils";
import styles from "./admin-app-manager.module.css";
import { adminAppApi as api, checkPublication, publishWithConfirmation } from "@/lib/app-publish-client";

interface AppDraft { name: string; slug: string; category: string; tagline: string; shortDescription: string; detailedDescription: string; features: string; techStack: string; releaseNotes: string }
const draftFor = (app: AdminApp | null): AppDraft => ({ name: app?.project.name || "", slug: app?.project.slug || "", category: app?.project.category || "", tagline: app?.project.tagline || "", shortDescription: app?.project.shortDescription || "", detailedDescription: app?.project.detailedDescription || "", features: app?.project.features.join("\n") || "", techStack: app?.project.techStack.join("\n") || "", releaseNotes: "" });

const json = (body: unknown): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function AdminAppManager() {
  const router = useRouter();
  const [apps, setApps] = useState<AdminApp[] | null>(null);
  const [destination, setDestination] = useState<{ provider: string; repository: string; configured: boolean } | null>(null);
  const [publishJobId, setPublishJobId] = useState("");
  const [editing, setEditing] = useState<AdminApp | null | undefined>(undefined);
  const [draft, setDraft] = useState<AppDraft>(draftFor(null));
  const [apk, setApk] = useState<File | null>(null);
  const [icon, setIcon] = useState<File | null>(null);
  const [inspection, setInspection] = useState<ApkInspection | null>(null);
  const [uploadId, setUploadId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const controller = useRef<AbortController | null>(null);
  const busy = uploading || publishing;

  const load = useCallback(() => api("/api/admin/apps").then(body => { setApps(body.apps); setDestination(body.destination); }).catch(cause => { setError(cause.message); }), []);
  useEffect(() => { void load(); return () => controller.current?.abort(); }, [load]);

  const openEditor = (app: AdminApp | null) => {
    setEditing(app); setDraft(draftFor(app)); setApk(null); setIcon(null); setInspection(null); setUploadId(""); setPublishJobId(""); setProgress(0); setError(""); setSuccess("");
  };
  const closeEditor = () => { controller.current?.abort(); setEditing(undefined); setUploading(false); setError(""); };
  const update = (key: keyof AppDraft, value: string) => setDraft(previous => ({ ...previous, [key]: value }));

  const published = async (app: AdminApp) => {
    setSuccess(`${app.project.name} v${app.project.version} is published. The public app page and download link now use this release.`);
    setEditing(undefined); setInspection(null); setUploadId(""); setApk(null); setIcon(null); setError("");
    await load(); router.refresh();
  };

  const checkStatus = async () => {
    setPublishing(true); setChecking(true);
    try {
      const result = await checkPublication(draft.slug, uploadId, publishJobId || undefined);
      if (result.published && result.app) await published(result.app);
      else if (result.job?.state === "failed" || result.job?.delayed) setError(result.job.error);
      else if (result.job) setError("Your APK is still being published to GitHub. Keep this page open and check again shortly.");
      else setError("This release is not published yet. You can retry Publish with the uploaded APK.");
    } catch { setError("Publication status is temporarily unavailable. Keep this page open and check again; you do not need to choose the APK again."); }
    finally { setPublishing(false); setChecking(false); }
  };

  const selectApk = (file: File | undefined) => {
    setInspection(null); setUploadId(""); setPublishJobId(""); setProgress(0); setError("");
    if (!file) { setApk(null); return; }
    if (!file.name.toLowerCase().endsWith(".apk") || file.size > APK_MAX_BYTES || file.size < 100) { setApk(null); setError("Choose an .apk file up to 100 MB."); return; }
    setApk(file);
  };

  const upload = async () => {
    if (!apk) return;
    if (!draft.slug) { setError("Choose the app URL before uploading."); return; }
    setUploading(true); setProgress(0); setError(""); setInspection(null); setUploadId("");
    const abort = new AbortController(); controller.current = abort;
    try {
      const started = await api("/api/admin/apps/uploads", { ...json({ slug: draft.slug, filename: apk.name, size: apk.size, expectedRevision: editing?.revision || null }), signal: abort.signal });
      for (let part = 0; part < started.chunkCount; part += 2) {
        await Promise.all(Array.from({ length: Math.min(2, started.chunkCount - part) }, async (_, offset) => {
          const index = part + offset;
          const body = apk.slice(index * started.chunkBytes, Math.min(apk.size, (index + 1) * started.chunkBytes));
          for (let attempt = 0; attempt < 3; attempt++) {
            try { await api(`/api/admin/apps/uploads/${started.uploadId}/${index}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body, signal: abort.signal }); break; }
            catch (cause) { if (abort.signal.aborted || attempt === 2) throw cause; await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 500)); }
          }
        }));
        setProgress(Math.min(90, Math.round((part + 2) / started.chunkCount * 90)));
      }
      setProgress(95);
      const completed = await api(`/api/admin/apps/uploads/${started.uploadId}/complete`, { method: "POST", signal: abort.signal });
      setInspection(completed.inspection); setUploadId(started.uploadId); setProgress(100);
    } catch (cause) { if (!abort.signal.aborted) setError(cause instanceof Error ? cause.message : "The upload failed. Please try again."); }
    finally { setUploading(false); }
  };

  const publish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!inspection || !uploadId) { setError("Upload and inspect your APK before publishing."); return; }
    setPublishing(true); setError("");
    try {
      let iconData: string | undefined;
      if (icon) {
        iconData = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1]); reader.onerror = () => reject(new Error("Could not read the selected icon.")); reader.readAsDataURL(icon); });
      }
      const result = await publishWithConfirmation({ ...draft, uploadId, iconData }, jobId => { setChecking(true); if (jobId) setPublishJobId(jobId); });
      await published(result.app);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Publication could not be confirmed. Check publish status before retrying."); }
    finally { setPublishing(false); setChecking(false); }
  };

  if (editing !== undefined) return <section className={styles.editor}>
    <div className={styles.editorHeading}><div><button type="button" onClick={closeEditor} disabled={publishing} className={styles.back}><ArrowLeft size={15} /> All applications</button><h2>{editing ? `Update ${editing.project.name}` : "Add a new application"}</h2><p>{editing ? `Currently live: v${editing.project.version} · Android version code ${editing.project.versionCode}` : "Upload your APK, add its details, and publish it to your portfolio."}</p></div><button type="button" aria-label="Close app editor" disabled={publishing} className={styles.iconButton} onClick={closeEditor}><X size={18} /></button></div>
    {error && <div role="alert" className={styles.error}><span>{error}</span>{uploadId && inspection && <button type="button" onClick={() => void checkStatus()} disabled={busy}>{checking ? "Checking…" : "Check publish status"}</button>}</div>}
    <form onSubmit={publish}>
      <div className={styles.editorGrid}>
        <div className={styles.formPanel}>
          <span className={styles.step}>01 / App details</span>
          <div className={styles.fieldGrid}><Field label="App name" required value={draft.name} maxLength={80} disabled={busy} onChange={value => { update("name", value); if (!editing && !uploadId) update("slug", value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} /><Field label="App URL" required value={draft.slug} maxLength={60} disabled={busy || Boolean(editing) || Boolean(inspection)} onChange={value => update("slug", value.toLowerCase())} placeholder="my-new-app" /></div>
          <p className={styles.hint}>Public page: /apps/{draft.slug || "your-app"}</p>
          <Field label="Category" required value={draft.category} maxLength={100} disabled={busy} onChange={value => update("category", value)} placeholder="e.g. Productivity" />
          <Field label="Tagline" required value={draft.tagline} maxLength={160} disabled={busy} onChange={value => update("tagline", value)} placeholder="One sentence about what your app does." />
          <Field label="Short description" required multiline value={draft.shortDescription} maxLength={600} disabled={busy} onChange={value => update("shortDescription", value)} />
          <Field label="Full description" multiline value={draft.detailedDescription} maxLength={5000} disabled={busy} onChange={value => update("detailedDescription", value)} />
          <Field label="Features — one per line" required multiline value={draft.features} maxLength={2500} disabled={busy} onChange={value => update("features", value)} placeholder={"Simple expense tracking\nUseful spending insights"} />
          <Field label="Technologies — one per line" multiline value={draft.techStack} maxLength={1000} disabled={busy} onChange={value => update("techStack", value)} placeholder={"React Native\nFirebase"} />
        </div>
        <div className={styles.releaseColumn}>
          <div className={styles.formPanel}>
            <span className={styles.step}>02 / APK release</span>
            <p className={styles.hint}>{destination?.provider === "github" ? `Downloads: GitHub Releases (${destination.repository}). ${destination.configured ? "Publishing is configured." : "Add APK_GITHUB_TOKEN in Netlify and redeploy to enable publishing."}` : "Downloads: Netlify storage. Set APK_RELEASE_PROVIDER=github and configure APK_GITHUB_TOKEN in Netlify to use GitHub Releases."}</p>
            <div className={styles.uploadBox}><FileArchive size={28} /><strong>{apk ? apk.name : "Choose your Android APK"}</strong><span>{apk ? formatBytes(apk.size) : "APK files up to 100 MB"}</span><label className={styles.chooseFile}>Choose APK<input type="file" accept=".apk,application/vnd.android.package-archive" disabled={busy} onChange={event => selectApk(event.target.files?.[0])} /></label></div>
            <p className={styles.hint}>You can replace an APK with the same version name and version code. Keep the same package ID and signing key. Lower version codes are not accepted; increase the code for a new release.</p>
            <button type="button" disabled={!apk || busy || Boolean(inspection)} onClick={() => void upload()} className={styles.primaryButton}>{uploading ? <Loader2 size={16} className={styles.spin} /> : inspection ? <CheckCircle2 size={16} /> : <Upload size={16} />}{uploading ? progress >= 95 ? "Inspecting APK…" : `Uploading… ${progress}%` : inspection ? "APK ready to publish" : "Upload & inspect APK"}</button>
            {(uploading || inspection) && <div className={styles.progress} role="progressbar" aria-label="APK upload progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>}
            {inspection && <dl className={styles.inspection}><div><dt>Version</dt><dd>{inspection.version} <small>Code {inspection.versionCode}</small></dd></div><div><dt>Package ID</dt><dd>{inspection.packageName}</dd></div><div><dt>Android SDK</dt><dd>API {inspection.minSdk}–{inspection.targetSdk}</dd></div><div><dt>File size</dt><dd>{formatBytes(inspection.size)}</dd></div><div className={styles.hash}><dt>SHA-256</dt><dd>{inspection.sha256}</dd></div></dl>}
          </div>
          <div className={styles.formPanel}><span className={styles.step}>03 / Finishing touches</span><label className={styles.field}><span>App icon <small>Optional · PNG/JPEG · Up to 512 KB</small></span><input type="file" accept="image/png,image/jpeg" disabled={busy} onChange={event => { const file = event.target.files?.[0]; if (file && (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 512 * 1024)) { setError("Choose a PNG or JPEG icon up to 512 KB."); setIcon(null); event.target.value = ""; } else { setIcon(file || null); setError(""); } }} /></label><Field label="What’s new in this release?" multiline value={draft.releaseNotes} maxLength={2000} disabled={busy} onChange={value => update("releaseNotes", value)} placeholder="Bug fixes, new features, and improvements…" /><p className={styles.hint}>Your current app stays live until you publish. Version, package ID, size, and checksum are read from the APK.</p><button type="submit" disabled={!inspection || busy} className={styles.primaryButton}>{publishing ? <Loader2 size={16} className={styles.spin} /> : <ArrowUpRight size={17} />}{publishing ? (checking ? "Checking publication..." : "Publishing...") : editing ? "Publish update" : "Publish new app"}</button></div>
        </div>
      </div>
    </form>
  </section>;

  return <section className={styles.manager}>
    <div className={styles.managerHeading}><div><h2>Your apps, always up to date.</h2><p>Add applications and publish APK updates right from your studio.</p></div><button type="button" className={styles.primaryButton} onClick={() => openEditor(null)}><Plus size={16} /> Add application</button></div>
    {success && <div role="status" className={styles.success}><CheckCircle2 size={18} /><span>{success}</span></div>}
    {error && <div role="alert" className={styles.error}>{error}<button type="button" onClick={() => void load()}>Try again</button></div>}
    {!apps ? <div className={styles.loading}><Loader2 size={24} className={styles.spin} /><p>Loading your applications…</p></div> : <div className={styles.apps}>{apps.map(app => <article className={styles.appCard} key={app.project.slug}>
      <div className={styles.appHeading}><Image src={app.project.icon} alt="" width={53} height={53} /><div><h3>{app.project.name}</h3><p>{app.project.category}</p></div><span className={styles.live}>Published</span></div>
      <p className={styles.description}>{app.project.shortDescription}</p>
      <dl className={styles.appMetadata}><div><dt>Version</dt><dd>v{app.project.version}</dd></div><div><dt>Android code</dt><dd>{app.project.versionCode}</dd></div><div><dt>APK size</dt><dd>{formatBytes(app.project.fileSizeBytes)}</dd></div></dl>
      <p className={styles.packageName}><Package size={13} />{app.project.packageName}</p>
      {app.updatedAt && <p className={styles.updated}>Updated {new Date(app.updatedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p>}
      {app.releases.length > 0 && <details className={styles.history}><summary>Release history ({app.releases.length})</summary>{app.releases.slice(0, 5).map(release => <div key={release.id}><span>v{release.version} · Code {release.versionCode}<small>{new Date(release.publishedAt).toLocaleDateString()}</small></span><a href={release.github?.url || `/downloads/${app.project.slug}/${release.id}.apk`} download={release.filename}>APK <ArrowUpRight size={12} /></a>{release.notes && <p>{release.notes}</p>}</div>)}</details>}
      <div className={styles.appActions}><button type="button" onClick={() => openEditor(app)}><RefreshCw size={14} /> Upload new version</button><Link href={`/apps/${app.project.slug}`} target="_blank" rel="noopener noreferrer">View app <ArrowUpRight size={14} /></Link></div>
    </article>)}</div>}
  </section>;
}

function Field({ label, value, onChange, multiline, ...props }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; required?: boolean; disabled?: boolean; maxLength?: number; placeholder?: string }) {
  return <label className={styles.field}><span>{label}{props.required && <b aria-hidden="true"> *</b>}</span>{multiline ? <textarea {...props} rows={4} value={value} onChange={event => onChange(event.target.value)} /> : <input {...props} value={value} onChange={event => onChange(event.target.value)} />}</label>;
}
