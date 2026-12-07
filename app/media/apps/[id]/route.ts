import { getAppBinary, getAppRecord } from "@/lib/app-storage";
import { validId } from "@/lib/apps-types";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validId(id)) return new Response("Not found", { status: 404 });
  try {
    const metadata = await getAppRecord<{ contentType: string; size: number }>(`icon-metadata/${id}`);
    if (!metadata || !["image/png", "image/jpeg"].includes(metadata.contentType)) return new Response("Not found", { status: 404 });
    const bytes = await getAppBinary(`icons/${id}`);
    if (!bytes) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": metadata.contentType, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch { return new Response("Image unavailable", { status: 503 }); }
}
