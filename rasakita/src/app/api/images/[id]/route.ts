import { db } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const img = await db.productImage.findUnique({ where: { productId: (await params).id } });
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(img.data), { headers: { "Content-Type": img.mimeType, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600" } });
}
