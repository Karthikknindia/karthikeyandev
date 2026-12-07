import type { Metadata } from "next";
import Link from "next/link";
import { AnalyticsPreferencesButton } from "@/components/analytics-tracker";

export const metadata: Metadata = { title: "Privacy & Analytics", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return <main className="mx-auto max-w-3xl px-6 pt-36 pb-24">
    <span className="section-index">Your privacy</span>
    <h1 className="mt-5 text-4xl font-semibold tracking-tight">A clear view of what we collect.</h1>
    <div className="mt-8 space-y-7 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
      <section><h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Analytics is your choice</h2><p>Analytics starts only after you choose “Allow analytics.” Declining does not affect browsing or app downloads. Do Not Track and Global Privacy Control signals disable collection. You can change your choice using <AnalyticsPreferencesButton /> in the footer. Disabling analytics clears its visitor and session cookies; previously collected events remain until their retention period expires.</p></section>
      <section><h2 className="text-lg font-semibold text-zinc-950 dark:text-white">What is recorded</h2><p>With permission, this site records page paths, time of visit, download and external-link clicks, approximate active viewing time and scroll depth, referral hostname, UTM campaign labels, IP address, approximate country/region/city supplied by Netlify, browser, operating system, device type, viewport size, language, and timezone. Browser and device classification is approximate. Referrer paths and general URL query strings are not stored.</p></section>
      <section><h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Visitor identifiers</h2><p>A random visitor identifier helps estimate returning visitors; it lasts up to 180 days. A session expires after 30 minutes without renewal. These identifiers do not identify your name, email address, or account. Shared devices, cleared cookies, private browsing, VPNs, and blocked analytics can change the estimates.</p></section>
      <section><h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Storage and access</h2><p>Analytics events are stored privately using Netlify Blobs and visible only in the password-protected owner dashboard. A daily retention job removes events older than 90 days. Local development stores data locally instead. Hosting providers may separately maintain operational request logs under their own policies.</p></section>
      <section><h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Download measurements</h2><p>Download counts represent clicks on the final APK download link by visitors who allow analytics. They do not confirm that a file finished downloading or that an app was installed. Direct APK URLs and blocked analytics are not included.</p></section>
    </div>
    <Link href="/" className="studio-button mt-10">Back to the portfolio</Link>
  </main>;
}
