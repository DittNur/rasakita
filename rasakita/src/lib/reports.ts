import { db } from "./db";
import { rentang } from "./utils";

/** Penjualan = semua pesanan yang tidak dibatalkan. Pendapatan = pesanan berstatus Selesai. */
export async function laporan(from?: string, to?: string) {
  const orders = await db.order.findMany({ where: { createdAt: rentang(from, to) }, include: { items: true, user: true, payment: true }, orderBy: { createdAt: "desc" } });
  const valid = orders.filter((o) => o.status !== "CANCELLED");
  const done = orders.filter((o) => o.status === "COMPLETED");
  const map = new Map<string, { name: string; qty: number; total: number }>();
  for (const o of valid) for (const i of o.items) {
    const x = map.get(i.productName) ?? { name: i.productName, qty: 0, total: 0 };
    x.qty += i.quantity; x.total += i.quantity * i.price; map.set(i.productName, x);
  }
  return {
    orders, jumlah: valid.length,
    penjualan: valid.reduce((s, o) => s + o.total, 0), pendapatan: done.reduce((s, o) => s + o.total, 0),
    terlaris: [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
  };
}
