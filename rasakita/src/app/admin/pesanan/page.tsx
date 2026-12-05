import Link from "next/link";
import { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { rentang, rupiah, STATUS, tanggal } from "@/lib/utils";
import { Badge } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; dari?: string; sampai?: string }> }) {
  await requireAdmin();
  const { status = "", dari, sampai } = await searchParams;
  const orders = await db.order.findMany({ where: { createdAt: rentang(dari, sampai), ...(status in STATUS && { status: status as OrderStatus }) }, include: { user: true }, orderBy: { createdAt: "desc" } });
  return (<><h1 className="h2">Pesanan</h1>
    <form className="card grid items-end gap-3 sm:grid-cols-4"><label><span className="label">Status</span><select name="status" defaultValue={status} className="input"><option value="">Semua</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label><span className="label">Dari tanggal pesan</span><input type="date" name="dari" defaultValue={dari} className="input" /></label><label><span className="label">Sampai</span><input type="date" name="sampai" defaultValue={sampai} className="input" /></label><button className="btn">Filter</button></form>
    <div className="card overflow-x-auto"><p className="mb-3 text-sm">{orders.length} pesanan · Total transaksi (tanpa yang dibatalkan) <b>{rupiah(orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.total, 0))}</b></p>
      <table className="table"><thead><tr><th>Kode</th><th>Pelanggan</th><th>Dipesan</th><th>Kirim</th><th>Status</th><th>Total</th></tr></thead><tbody>{orders.map((o) => <tr key={o.id}><td><Link className="font-bold text-terra" href={`/admin/pesanan/${o.id}`}>{o.code}</Link></td><td>{o.user.name}</td><td>{tanggal(o.createdAt)}</td><td>{tanggal(o.deliveryDate)}</td><td><Badge status={o.status} /></td><td>{rupiah(o.total)}</td></tr>)}</tbody></table></div>
  </>);
}
