import { currentUser } from "@/lib/auth";
import { laporan } from "@/lib/reports";
import { BAYAR, METODE, STATUS, tanggal } from "@/lib/utils";

// Awalan ' mencegah teks dijalankan sebagai rumus di Excel (CSV injection).
const cell = (v: string | number) => `"${String(v).replace(/^([=+\-@\t\r])/, "'$1").replaceAll('"', '""')}"`;

export async function GET(req: Request) {
  const user = await currentUser();
  if (user?.role !== "ADMIN") return Response.json({ error: "Akses ditolak" }, { status: user ? 403 : 401 });
  const q = new URL(req.url).searchParams;
  const { orders } = await laporan(q.get("dari") ?? undefined, q.get("sampai") ?? undefined);
  const rows = [["Kode", "Tanggal", "Pelanggan", "Produk", "Status", "Metode", "Pembayaran", "Total"],
    ...orders.map((o) => [o.code, tanggal(o.createdAt), o.user.name, o.items.map((i) => `${i.productName} x${i.quantity}`).join("; "), STATUS[o.status], o.payment ? METODE[o.payment.method] : "", o.payment ? BAYAR[o.payment.status] : "", o.total])];
  return new Response("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="laporan-rasakita.csv"' } });
}
