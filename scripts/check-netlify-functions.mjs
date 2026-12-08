import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const workspace = process.cwd();
const temporaryRoot = path.resolve(workspace, ".tmp");
await mkdir(temporaryRoot, { recursive: true });
const output = await mkdtemp(path.join(temporaryRoot, "netlify-functions-test-"));
try {
  const modules = [];
  for (const name of ["apk-publish", "apk-publish-check", "analytics-retention"]) {
    const entry = path.join(workspace, "netlify/functions", `${name}.mts`);
    const source = await readFile(entry, "utf8");
    if (name === "apk-publish") assert.match(source, /background:\s*true/);
    const emitted = path.join(output, `${name}.mjs`);
    // Match Netlify's .mts/esbuild ESM output with packages kept external, where
    // the original require("jose") startup error occurred in its .cjs output.
    await build({ entryPoints: [entry], outfile: emitted, bundle: true, platform: "node", target: "node22", format: "esm", packages: "external", logLevel: "silent" });
    modules.push(pathToFileURL(emitted).href);
  }
  // Local newer Node versions can silently require ESM from CommonJS, masking
  // the ERR_REQUIRE_ESM thrown by Lambda runtimes with that behavior disabled.
  const probe = spawnSync(process.execPath, ["--no-experimental-require-module", "--input-type=module", "--eval",
    `for (const url of ${JSON.stringify(modules)}) { const module = await import(url); if (typeof module.default !== "function") throw new Error("Missing function handler"); }`,
  ], { encoding: "utf8", windowsHide: true });
  assert.equal(probe.status, 0, probe.stderr || probe.error?.message);
  console.log("All 3 native Netlify entry points bundle and load as ESM with require(ESM) disabled; publishing remains a background function.");
} finally {
  const resolved = path.resolve(output);
  assert.ok(resolved.startsWith(temporaryRoot + path.sep), "Cleanup must stay inside the workspace temporary directory");
  await rm(resolved, { recursive: true, force: true });
}
