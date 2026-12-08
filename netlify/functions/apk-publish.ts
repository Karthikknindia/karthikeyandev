import type { Config } from "@netlify/functions";
import { runPublicationJob } from "../../lib/app-publish-jobs";
import { authorizePublishJob } from "../../lib/app-publish-job-token";

export default async function handler(request: Request) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const text = await request.text();
  if (text.length > 200) return new Response(null, { status: 413 });
  let jobId: string;
  try { jobId = JSON.parse(text).jobId; } catch { return new Response(null, { status: 400 }); }
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!await authorizePublishJob(token, jobId)) return new Response(null, { status: 401 });
  await runPublicationJob(jobId);
}

export const config: Config = { background: true };
