import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mobileApps } from "../data/portfolio.ts";
import { NEW_RELEASE_DAYS, projectWithReleaseInfo, recentRelease } from "../lib/app-release-notice.ts";
import type { ApkRelease, ManagedApp } from "../lib/apps-types";

const publishedAt = "2026-12-07T12:00:00.000Z";
const base = mobileApps[0];
const release = (version: string): ApkRelease => ({ id: "00000000-0000-0000-0000-000000000001", version, versionCode: Number(version), filename: "app.apk", notes: "Improved reminders and fixed bugs.", publishedAt, packageName: base.packageName, minSdk: 24, targetSdk: 36, size: 1000, sha256: "ABC", permissions: [] });
const record = (releases: ApkRelease[]): ManagedApp => ({ revision: "revision", project: { ...base, version: releases[0].version }, releases, updatedAt: publishedAt });

test("a brand-new app has a launch notice rather than an update notice", () => {
  const app = projectWithReleaseInfo(record([release("2.0")]));
  assert.equal(app.releaseInfo?.kind, "new");
  assert.equal(app.releaseInfo?.previousVersion, null);
});

test("the first managed update of a bundled app shows its previous version", () => {
  const app = projectWithReleaseInfo(record([release("2.0")]), base);
  assert.equal(app.releaseInfo?.kind, "update");
  assert.equal(app.releaseInfo?.previousVersion, base.version);
  assert.equal(app.releaseInfo?.notes, "Improved reminders and fixed bugs.");
});

test("later updates refer to the previous published release instead of the bundled original", () => {
  const app = projectWithReleaseInfo(record([release("3.0"), release("2.0")]), base);
  assert.equal(app.releaseInfo?.previousVersion, "2.0");
  assert.equal(app.version, "3.0");
});

test("new-release badges expire after 30 days and reject invalid/future dates", () => {
  const app = projectWithReleaseInfo(record([release("2.0")]), base);
  assert.ok(recentRelease(app, "2026-12-08T12:00:00.000Z"));
  const expired = new Date(Date.parse(publishedAt) + NEW_RELEASE_DAYS * 86400000).toISOString();
  assert.equal(recentRelease(app, expired), null);
  assert.equal(recentRelease(app, "2026-12-06T12:00:00.000Z"), null);
  assert.equal(recentRelease(app, "invalid-date"), null);
  assert.equal(recentRelease(base, publishedAt), null);
});
