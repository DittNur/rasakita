import Link from "next/link";
import { Package, Users, ClipboardList, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { laporan } from "@/lib/reports";
import { rupiah, STATUS, tanggal } from "@/lib/utils";
import { Bars, Donut } from "@/components/charts";
import { Stat } from "@/components/stat";
import { Badge } from "@/components/ui";

const COLORS = ["#f59e0b", "#0ea5e9", "#8b5cf6", "#10b981", "#f43f5e"];
const bulan = (d: Date) => d.toLocaleDateString("id-ID", { month: "short", year: "2-digit", timeZone: "Asia/Jakarta" });

export default async function Overview() {
  const [products, customers, all] = await Promise.all([db.product.count(), db.user.count({ where: { role: "USER" } }), laporan()]);
  const now = new Date(Date.now() + 7 * 3600_000);
  const months = Array.from({ length: 6 }, (_, i) => bulan(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 15))));
  const revenue = months.map((m) => ({ label: m, value: all.orders.filter((o) => o.status === "COMPLETED" && bulan(o.createdAt) === m).reduce((s, o) => s + o.total, 0) }));
  const count = months.map((m) => ({ label: m, value: all.orders.filter((o) => bulan(o.createdAt) === m).length }));
  const status = Object.entries(STATUS).map(([k, label], i) => ({ label, color: COLORS[i], value: all.orders.filter((o) => o.status === k).length }));
  return (<>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total Produk" value={products} icon={Package} /><Stat label="Total Pelanggan" value={customers} icon={Users} /><Stat label="Total Pesanan" value={all.orders.length} icon={ClipboardList} /><Stat label="Pendapatan (selesai)" value={rupiah(all.pendapatan)} icon={Wallet} /></div>
    <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
      <div className="space-y-4"><div className="card"><h2 className="mb-3 font-bold">Grafik Pendapatan (6 bulan)</h2><Bars data={revenue} color="#c4532d" money /></div><div className="card"><h2 className="mb-3 font-bold">Grafik Jumlah Pesanan</h2><Bars data={count} color="#231a16" /></div></div>
      <div className="space-y-4"><div className="card"><h2 className="font-bold">Status Pesanan</h2><Donut data={status} /></div>
        <div className="card"><h2 className="mb-2 font-bold">Produk Terlaris</h2><ol className="space-y-2 text-sm">{all.terlaris.map((t, i) => <li key={t.name} className="flex gap-2"><b className="text-terra">{i + 1}</b><span className="flex-1">{t.name}</span><b>{t.qty}</b></li>)}</ol></div></div>
    </div>
    <div className="card overflow-x-auto"><h2 className="mb-3 font-bold">Pesanan Terbaru</h2><table className="table"><thead><tr><th>Kode</th><th>Pelanggan</th><th>Tanggal</th><th>Status</th><th>Total</th></tr></thead><tbody>{all.orders.slice(0, 6).map((o) => <tr key={o.id}><td><Link className="font-bold text-terra" href={`/admin/pesanan/${o.id}`}>{o.code}</Link></td><td>{o.user.name}</td><td>{tanggal(o.createdAt)}</td><td><Badge status={o.status} /></td><td>{rupiah(o.total)}</td></tr>)}</tbody></table></div>
  </>);
}
