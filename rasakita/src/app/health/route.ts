import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const started = Date.now();
  const base = { app: "RasaKita", student: "Aditya Nurrohmat", nim: "241011701296", timestamp: new Date().toISOString() };
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected", latencyMs: Date.now() - started, ...base });
  } catch (e) {
    console.error(e); // detail error hanya di log server
    return Response.json({ status: "error", database: "disconnected", ...base }, { status: 503 });
  }
}
