"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Activity, ArrowDownToLine, ArrowLeft, ArrowUpRight, BarChart3, Check, Clock3, Download, Eye, EyeOff, FileText, Globe2, LayoutDashboard, Loader2, LockKeyhole, LogOut, MonitorSmartphone, RefreshCw, Search, ShieldCheck, Users } from "lucide-react";
import { useMobileApps } from "@/components/app-catalog-provider";
import { AdminAppManager } from "@/components/admin-app-manager";
import type { AnalyticsReport } from "@/lib/analytics-types";
import { csvCell, summarizeAnalytics } from "@/lib/analytics-summary";
import styles from "./admin-dashboard.module.css";

type Tab = "overview" | "visitors" | "downloads" | "pages" | "apps";
const tabs: { id: Tab; label: string; icon: typeof Users }[] = [{ id: "overview", label: "Overview", icon: LayoutDashboard }, { id: "visitors", label: "Visitors", icon: Users }, { id: "downloads", label: "Downloads", icon: Download }, { id: "pages", label: "Pages & sources", icon: Globe2 }, { id: "apps", label: "Applications", icon: MonitorSmartphone }];
const number = (value: number) => new Intl.NumberFormat("en").format(value);
const time = (seconds: number) => seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`;
const dateTime = (value: string) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function AdminDashboard({ configured, authenticated }: { configured: boolean; authenticated: boolean }) {
  const mobileApps = useMobileApps();
  const [tab, setTab] = useState<Tab>("overview");
  const [days, setDays] = useState(7);
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [showIPs, setShowIPs] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const refresh = useCallback((signal?: AbortSignal) => {
    if (!authenticated) return Promise.resolve();
    return fetch(`/api/admin/analytics?days=${days}`, { cache: "no-store", signal })
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Could not load analytics.");
        return body as AnalyticsReport;
      })
      .then(body => { if (!signal?.aborted) { setReport(body); setError(""); } })
      .catch(cause => { if (!(cause instanceof DOMException && cause.name === "AbortError")) setError(cause instanceof Error ? cause.message : "Could not load analytics."); })
      .finally(() => { if (!signal?.aborted) setLoading(false); });
  }, [authenticated, days]);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const interval = window.setInterval(() => { if (document.visibilityState === "visible") void refresh(controller.signal); }, 60000);
    return () => { controller.abort(); window.clearInterval(interval); };
  }, [refresh]);

  const summary = useMemo(() => summarizeAnalytics(report?.events || [], days, report ? new Date(report.generatedAt).getTime() : 0), [report, days]);
  const filteredVisitors = summary.visitors.filter(visitor => [visitor.id, visitor.latest.ip, visitor.latest.country, visitor.latest.city, visitor.latest.device, visitor.latest.browser, visitor.latest.os].join(" ").toLowerCase().includes(search.toLowerCase()));
  const pageCount = Math.max(1, Math.ceil(filteredVisitors.length / 20));
  const currentPage = Math.min(page, pageCount - 1);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSigningIn(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign-in failed."); setSigningIn(false); }
  };

  const logout = async () => {
    setLoggingOut(true);
    try { const response = await fetch("/api/admin/logout", { method: "POST" }); if (!response.ok) throw new Error(); window.location.reload(); }
    catch { setError("Could not sign out. Please try again."); setLoggingOut(false); }
  };

  const exportCSV = () => {
    if (!report) return;
    const columns = ["timestamp", "type", "visitorId", "sessionId", "path", "appSlug", "destination", "referrer", "campaign", "ip", "country", "region", "city", "device", "browser", "os", "screen", "language", "timezone", "activeSeconds", "scrollDepth"] as const;
    const csv = [columns.join(","), ...report.events.map(event => columns.map(column => csvCell(event[column])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `studio-analytics-${days}days-${report.generatedAt.slice(0, 10)}.csv`; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!authenticated) return <main className={styles.loginPage}>
    <Link href="/" className={styles.backLink}><ArrowLeft size={15} /> Back to the portfolio</Link>
    <div className={styles.loginCard}>
      <span className={styles.loginIcon}><LockKeyhole size={25} /></span>
      <span className={styles.eyebrow}>KARTHIKEYAN STUDIO / PRIVATE</span>
      <h1>Your studio.<br /><span>At a glance.</span></h1>
      <p>Understand the people behind the visits and the products they come back for.</p>
      {!configured ? <div className={styles.setup}><strong>Set up your admin access</strong><p>Run <code>npm run admin:setup</code> locally. Your password and Netlify environment values will be saved in <code>.data/admin-access.txt</code>. Add the two environment variables in Netlify, then redeploy.</p></div> : <form onSubmit={signIn}>
        <label htmlFor="admin-password">Admin password</label>
        <div className={styles.passwordField}><input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} maxLength={256} placeholder="Enter your password" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <button type="submit" disabled={signingIn} className={styles.primaryButton}>{signingIn ? <Loader2 size={16} className={styles.spin} /> : <ArrowUpRight size={17} />} {signingIn ? "Signing in…" : "Enter your dashboard"}</button>
      </form>}
      <div className={styles.loginFoot}><ShieldCheck size={14} /> Owner access · Secure, time-limited session</div>
    </div>
  </main>;

  return <main className={styles.shell}>
    <aside className={styles.sidebar}>
      <Link href="/admin" className={styles.brand}><span>k.</span><div>Karthikeyan<small>STUDIO ADMIN</small></div></Link>
      <span className={styles.navLabel}>WORKSPACE</span>
      <nav aria-label="Admin dashboard">{tabs.map(item => <button key={item.id} type="button" aria-current={tab === item.id ? "page" : undefined} onClick={() => setTab(item.id)} className={tab === item.id ? styles.navActive : ""}><item.icon size={17} />{item.label}{item.id === "visitors" && report && <span>{number(summary.uniqueVisitors)}</span>}</button>)}</nav>
      <div className={styles.sidebarBottom}><div className={styles.privateBadge}><ShieldCheck size={15} /><span>Private dashboard<small>Only you can see this data.</small></span></div><Link href="/"><ArrowUpRight size={16} /> View website</Link><button type="button" disabled={loggingOut} onClick={logout}><LogOut size={16} />{loggingOut ? "Signing out…" : "Sign out"}</button></div>
    </aside>
    <div className={styles.workspace}>
      <header className={styles.header}>
        <div><div className={styles.breadcrumb}>Your workspace <span>/</span> {tab === "apps" ? "Publishing" : "Analytics"}</div><h1>{tabs.find(item => item.id === tab)?.label}</h1><p>{tab === "apps" ? "Manage your applications and publish new releases." : "A closer look at how your work reaches people."}</p></div>
        <div className={styles.headerActions}>{tab !== "apps" && <><span className={styles.livePill}><span />{summary.liveVisitors} active in 5 min</span><button type="button" onClick={() => { setLoading(true); void refresh(); }} disabled={loading} aria-label="Refresh analytics" className={styles.iconButton}><RefreshCw size={16} className={loading ? styles.spin : ""} /></button><button type="button" onClick={exportCSV} disabled={!report || loading} className={styles.secondaryButton}><ArrowDownToLine size={15} /> Export CSV</button></>}<button type="button" className={`${styles.iconButton} ${styles.mobileLogout}`} onClick={logout} aria-label="Sign out"><LogOut size={16} /></button></div>
      </header>
      {tab === "apps" ? <AdminAppManager /> : <>
      <div className={styles.toolbar}><div className={styles.rangePicker} role="group" aria-label="Report date range">{[1, 7, 30, 90].map(value => <button key={value} type="button" aria-pressed={days === value} onClick={() => { if (value === days) return; setLoading(true); setReport(null); setDays(value); setPage(0); }}>{value === 1 ? "Today" : `${value} days`}</button>)}</div><span className={styles.updateNote}>{report ? `${report.storage} · Updated ${new Date(report.generatedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : "Connecting to your analytics…"}</span></div>
      {error && <div role="alert" className={styles.errorBox}>{error}<button type="button" onClick={() => void refresh()}>Try again</button></div>}
      {report?.truncated && <div role="status" className={styles.notice}>This range exceeds 5,000 events. Figures and exports cover a subset of the most recent days, not the complete range. Select a shorter range for complete totals.</div>}
      {!report && loading ? <div className={styles.loading}><Loader2 size={25} className={styles.spin} /><p>Loading your studio activity…</p></div> : !report ? <div className={styles.empty}><Activity size={30} /><h2>Analytics could not be loaded.</h2><p>Check the message above, then try again.</p></div> : <>
        <div className={styles.metrics}>
          <Metric label="Unique visitors" value={number(summary.uniqueVisitors)} detail="Anonymous visitor identifiers" icon={<Users size={17} />} />
          <Metric label="Page views" value={number(summary.pageViews)} detail={`${number(summary.sessions)} browsing sessions`} icon={<Eye size={17} />} />
          <Metric label="Download clicks" value={number(summary.downloadClicks)} detail="Clicks on the final APK link" icon={<Download size={17} />} />
          <Metric label="Download conversion" value={`${summary.conversion.toFixed(1)}%`} detail="Visitors who clicked download" icon={<ArrowUpRight size={17} />} />
          <Metric label="Engaged time" value={time(summary.avgEngagement)} detail="Estimated per session" icon={<Clock3 size={17} />} />
          <Metric label="External link clicks" value={number(summary.outboundClicks)} detail="Websites and resume" icon={<Globe2 size={17} />} />
        </div>
        {report.events.length === 0 && <div className={styles.welcome}><span><BarChart3 size={22} /></span><div><h2>Your next visitor starts the story.</h2><p>No recorded activity in this date range. Events appear after a visitor allows analytics. Your signed-in admin visits are excluded.</p></div></div>}
        {tab === "overview" && <>
          <div className={styles.overviewGrid}><Panel title="A little momentum" subtitle="Page views by day · UTC"><TrafficChart daily={summary.daily} /></Panel><Panel title="Your most downloaded" subtitle="Final APK download clicks"><DownloadList downloads={summary.downloads} /></Panel></div>
          <div className={styles.breakdownGrid}><Breakdown title="Where they’re visiting from" subtitle="Approximate country · Sessions" rows={summary.countries} icon={<Globe2 size={16} />} /><Breakdown title="On their screens" subtitle="Device type · Sessions" rows={summary.devices} icon={<MonitorSmartphone size={16} />} /><Breakdown title="How they found you" subtitle="First referrer per session" rows={summary.referrers} icon={<ArrowUpRight size={16} />} /></div>
        </>}
        {tab === "visitors" && <Panel title="The people behind the visits" subtitle="Anonymous activity, with the context you need.">
          <div className={styles.tableToolbar}><label className={styles.searchField}><Search size={15} /><input aria-label="Search visitors" placeholder="Search IP, country, device, browser…" value={search} onChange={event => { setSearch(event.target.value); setPage(0); }} /></label><button type="button" className={styles.secondaryButton} onClick={() => setShowIPs(value => !value)}>{showIPs ? <EyeOff size={14} /> : <Eye size={14} />}{showIPs ? "Hide IPs" : "Show IPs"}</button></div>
          <div className={styles.tableScroll}><table><thead><tr><th>Visitor / IP address</th><th>Location</th><th>Device & browser</th><th>Views</th><th>Downloads</th><th>Last active</th></tr></thead><tbody>{filteredVisitors.slice(currentPage * 20, currentPage * 20 + 20).map(visitor => <tr key={visitor.id}><td><strong className={styles.mono}>{showIPs ? visitor.latest.ip : "•••.•••.•••.•••"}</strong><small title={visitor.id}>Visitor {visitor.id.slice(0, 8)} · {visitor.sessions.size} session{visitor.sessions.size === 1 ? "" : "s"}</small></td><td><strong>{visitor.latest.country}</strong><small>{[visitor.latest.city !== "Unknown" && visitor.latest.city, visitor.latest.region].filter(Boolean).join(", ") || "Location unavailable"}</small></td><td><strong>{visitor.latest.device} · {visitor.latest.os}</strong><small>{visitor.latest.browser} · {visitor.latest.screen}</small></td><td>{visitor.pageViews}</td><td><span className={visitor.downloads ? styles.countBadge : ""}>{visitor.downloads}</span></td><td><strong>{dateTime(visitor.latest.timestamp)}</strong><small>{visitor.latest.path}</small></td></tr>)}</tbody></table></div>
          {filteredVisitors.length === 0 && <p className={styles.emptyRows}>No visitors match this view.</p>}
          <div className={styles.pagination}><span>{number(filteredVisitors.length)} visitors · Page {currentPage + 1} of {pageCount}</span><div><button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</button><button type="button" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)}>Next</button></div></div>
        </Panel>}
        {tab === "downloads" && <>
          <Panel title="From curiosity to a click" subtitle="Download activity across your Android applications"><div className={styles.tableScroll}><table><thead><tr><th>Application</th><th>Download clicks</th><th>Unique downloaders</th><th>Last download click</th><th>Version</th></tr></thead><tbody>{mobileApps.map(app => { const entry = summary.downloads.find(item => item.slug === app.slug); return <tr key={app.slug}><td><div className={styles.appName}><Image src={app.icon} alt="" width={36} height={36} /><strong>{app.name}</strong></div></td><td><span className={styles.countBadge}>{number(entry?.clicks || 0)}</span></td><td>{number(entry?.visitors.size || 0)}</td><td>{entry ? dateTime(entry.last) : "No clicks yet"}</td><td>v{app.version}</td></tr>; })}</tbody></table></div></Panel>
          <div className={styles.breakdownGrid}><Breakdown title="Download devices" subtitle="Click events by device" rows={countDownloadDevices(report)} icon={<MonitorSmartphone size={16} />} /><Breakdown title="Visitor browsers" subtitle="All sessions" rows={summary.browsers} icon={<Globe2 size={16} />} /><Breakdown title="Operating systems" subtitle="All sessions" rows={summary.operatingSystems} icon={<MonitorSmartphone size={16} />} /></div>
          <div className="mt-5"><Panel title="Recent download activity" subtitle="The latest 50 recorded clicks, with visitor and device details."><div className={styles.tableScroll}><table><thead><tr><th>Application</th><th>Visitor / IP</th><th>Location</th><th>Device & browser</th><th>Clicked at</th></tr></thead><tbody>{report.events.filter(event => event.type === "download_click").slice(0, 50).map(event => <tr key={event.id}><td><strong>{mobileApps.find(app => app.slug === event.appSlug)?.name || event.appSlug}</strong><small>{event.path}</small></td><td><strong className={styles.mono}>{event.ip}</strong><small>Visitor {event.visitorId.slice(0, 8)}</small></td><td><strong>{event.country}</strong><small>{event.city}</small></td><td><strong>{event.device} · {event.os}</strong><small>{event.browser}</small></td><td>{dateTime(event.timestamp)}</td></tr>)}</tbody></table></div>{summary.downloadClicks === 0 && <p className={styles.emptyRows}>Recorded download clicks will appear here.</p>}</Panel></div>
        </>}
        {tab === "pages" && <>
          <Panel title="Where attention lands" subtitle="Page performance across your portfolio"><div className={styles.tableScroll}><table><thead><tr><th>Page</th><th>Page views</th><th>Unique visitors</th><th>Download clicks</th><th>Deepest scroll</th></tr></thead><tbody>{summary.pages.map(item => <tr key={item.name}><td><Link href={item.name} target="_blank" rel="noopener noreferrer" className={styles.pageLink}><FileText size={14} />{item.name}<ArrowUpRight size={13} /></Link></td><td>{number(item.views)}</td><td>{number(item.visitors.size)}</td><td>{number(item.downloads)}</td><td>{item.scrollDepth}%</td></tr>)}</tbody></table></div>{summary.pages.length === 0 && <p className={styles.emptyRows}>Page activity will appear here.</p>}</Panel>
          <div className={styles.overviewGrid}><Breakdown title="Traffic sources" subtitle="Referrer hostnames · Sessions" rows={summary.referrers} icon={<Globe2 size={16} />} /><Breakdown title="Campaigns" subtitle="UTM source / medium / campaign · Sessions" rows={summary.campaigns} icon={<ArrowUpRight size={16} />} /></div>
        </>}
        <footer className={styles.reportFoot}><ShieldCheck size={14} /><p>Opted-in activity only · Visitor and device estimates · Download clicks do not confirm file transfers or installs · 90-day event retention · Dates use your browser timezone; daily charts use UTC.</p><Link href="/privacy">Privacy details <ArrowUpRight size={12} /></Link></footer>
      </>}
      </>}
    </div>
  </main>;
}

function Metric({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: ReactNode }) { return <div className={styles.metric}><div><span>{label}</span>{icon}</div><strong>{value}</strong><small>{detail}</small></div>; }
function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) { return <section className={styles.panel}><div className={styles.panelHeading}><h2>{title}</h2><p>{subtitle}</p></div>{children}</section>; }
function Breakdown({ title, subtitle, rows, icon }: { title: string; subtitle: string; rows: { name: string; count: number }[]; icon: ReactNode }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return <Panel title={title} subtitle={subtitle}><div className={styles.breakdown}>{rows.slice(0, 6).map(row => <div key={row.name}><div><span>{icon}{row.name}</span><strong>{number(row.count)}<small>{total ? Math.round(row.count / total * 100) : 0}%</small></strong></div><div className={styles.bar}><span style={{ width: `${total ? row.count / total * 100 : 0}%` }} /></div></div>)}{rows.length === 0 && <p className={styles.emptyRows}>Waiting for your first visitors.</p>}</div></Panel>;
}
function DownloadList({ downloads }: { downloads: ReturnType<typeof summarizeAnalytics>["downloads"] }) {
  const mobileApps = useMobileApps();
  const max = Math.max(1, ...downloads.map(app => app.clicks));
  return <div className={styles.downloadList}>{mobileApps.map(app => { const entry = downloads.find(item => item.slug === app.slug); return <div key={app.slug}><Image src={app.icon} alt="" width={35} height={35} /><div><span>{app.name}<strong>{number(entry?.clicks || 0)}</strong></span><div className={styles.bar}><span style={{ width: `${(entry?.clicks || 0) / max * 100}%`, background: app.theme.accentHex }} /></div></div></div>; })}<p><Check size={12} /> Only final download link clicks are counted.</p></div>;
}
function TrafficChart({ daily }: { daily: ReturnType<typeof summarizeAnalytics>["daily"] }) {
  const max = Math.max(1, ...daily.map(day => day.views));
  const points = daily.map((day, index) => `${daily.length === 1 ? 300 : 35 + index / (daily.length - 1) * 530},${180 - day.views / max * 140}`);
  const line = points.join(" ");
  const first = points[0]?.split(",")[0] || "35";
  const last = points[points.length - 1]?.split(",")[0] || "565";
  const label = (value: string) => new Date(`${value}T12:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
  return <div className={styles.chart}><svg viewBox="0 0 600 220" role="img" aria-label={`Daily page views: ${daily.map(day => `${day.date}: ${day.views}`).join(", ")}`}><defs><linearGradient id="traffic-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity="0.2" /><stop offset="100%" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>{[0, 1, 2, 3].map(i => <g key={i}><line x1="35" x2="575" y1={40 + i * 140 / 3} y2={40 + i * 140 / 3} stroke="var(--border-subtle)" strokeDasharray="4 5" /><text x="10" y={44 + i * 140 / 3}>{Math.round(max * (1 - i / 3))}</text></g>)}<polygon points={`${first},180 ${line} ${last},180`} fill="url(#traffic-fill)" /><polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />{daily.length <= 7 && daily.map((day, i) => <circle key={day.date} cx={points[i].split(",")[0]} cy={points[i].split(",")[1]} r="4" fill="var(--accent)" stroke="var(--bg-secondary)" strokeWidth="2"><title>{label(day.date)}: {day.views} views, {day.visitors} visitors, {day.downloads} downloads</title></circle>)}<text x="35" y="211">{daily[0] && label(daily[0].date)}</text><text x="565" y="211" textAnchor="end">{daily.length > 1 && label(daily[daily.length - 1].date)}</text></svg><div className={styles.chartLegend}><span /> Page views <small>Hover points for daily detail</small></div></div>;
}
function countDownloadDevices(report: AnalyticsReport) {
  const counts = new Map<string, number>();
  report.events.filter(event => event.type === "download_click").forEach(event => counts.set(event.device, (counts.get(event.device) || 0) + 1));
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}
