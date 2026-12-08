import type { Config } from "@netlify/functions";
// .mts keeps this native ESM: jose v6 cannot be required by older Lambda runtimes.
import { runPublicationJob } from "../../lib/app-publish-jobs";
import { readPublishInvocation } from "../../lib/app-publish-invocation";

export default async function handler(request: Request) {
  console.info("[apk-publish] Worker invoked.");
  const jobId = await readPublishInvocation(request);
  if (jobId instanceof Response) return jobId;
  console.info(`[apk-publish] Authorized job ${jobId}; loading queued job.`);
  await runPublicationJob(jobId);
}

export const config: Config = { background: true };
