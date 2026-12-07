import { appApiError, readChunk, requireAppAdmin } from "@/lib/app-api";
import { jsonResponse } from "@/lib/api-utils";
import { completeApkUpload, saveApkChunk } from "@/lib/app-releases";
import { APK_CHUNK_BYTES } from "@/lib/apps-types";

export const runtime = "nodejs";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string; part: string }> }) {
  const denied = await requireAppAdmin(request); if (denied) return denied;
  const { id, part } = await params;
  if (!/^\d+$/.test(part)) return jsonResponse({ error: "Invalid upload part." }, 400);
  try { await saveApkChunk(id, Number(part), await readChunk(request, APK_CHUNK_BYTES)); return jsonResponse({ ok: true }); }
  catch (error) { return appApiError(error); }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string; part: string }> }) {
  const denied = await requireAppAdmin(request); if (denied) return denied;
  const { id, part } = await params;
  if (part !== "complete") return jsonResponse({ error: "Invalid upload action." }, 400);
  try { return jsonResponse({ inspection: await completeApkUpload(id) }); }
  catch (error) { return appApiError(error); }
}
