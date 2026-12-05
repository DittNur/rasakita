import { ShoppingCart, Wallet, ClipboardList } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { laporan } from "@/lib/reports";
import { isDate, rupiah, tanggal } from "@/lib/utils";
import { Stat } from "@/components/stat";
import { Badge } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const { dari, sampai } = await searchParams;
  const r = await laporan(dari, sampai);
  const qs = new URLSearchParams({ ...(isDate(dari) && { dari }), ...(isDate(sampai) && { sampai }) }).toString();
  return (<><h1 className="h2">Laporan</h1>
    <form className="card grid items-end gap-3 sm:grid-cols-4"><label><span className="label">Dari</span><input type="date" name="dari" defaultValue={dari} className="input" /></label><label><span className="label">Sampai</span><input type="date" name="sampai" defaultValue={sampai} className="input" /></label><button className="btn">Tampilkan</button><a className="btn-alt" href={`/admin/laporan/export?${qs}`}>Export CSV</a></form>
    <div className="grid gap-4 md:grid-cols-3"><Stat label="Pesanan (tanpa batal)" value={r.jumlah} icon={ClipboardList} /><Stat label="Penjualan" value={rupiah(r.penjualan)} icon={ShoppingCart} /><Stat label="Pendapatan (selesai)" value={rupiah(r.pendapatan)} icon={Wallet} /></div>
    <div className="card overflow-x-auto"><h2 className="mb-3 font-bold">Produk Terlaris</h2><table className="table"><thead><tr><th>Produk</th><th>Terjual</th><th>Nilai</th></tr></thead><tbody>{r.terlaris.map((t) => <tr key={t.name}><td>{t.name}</td><td>{t.qty}</td><td>{rupiah(t.total)}</td></tr>)}</tbody></table></div>
    <div className="card overflow-x-auto"><h2 className="mb-3 font-bold">Rincian Penjualan</h2><table className="table"><thead><tr><th>Kode</th><th>Tanggal</th><th>Pelanggan</th><th>Status</th><th>Total</th></tr></thead><tbody>{r.orders.map((o) => <tr key={o.id}><td>{o.code}</td><td>{tanggal(o.createdAt)}</td><td>{o.user.name}</td><td><Badge status={o.status} /></td><td>{rupiah(o.total)}</td></tr>)}</tbody></table></div></>);
}
