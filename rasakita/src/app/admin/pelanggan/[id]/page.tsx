import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { rupiah, tanggal } from "@/lib/utils";
import { Badge } from "@/components/ui";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const u = await db.user.findFirst({ where: { id: (await params).id, role: "USER" }, include: { orders: { orderBy: { createdAt: "desc" } } } });
  if (!u) notFound();
  return (<><div className="card"><h1 className="h2">{u.name}</h1><p>{u.email}</p><p>{u.phone || "Telepon belum diisi"}</p><p>{u.address || "Alamat belum diisi"}</p><p className="text-sm text-ink/50">Bergabung {tanggal(u.createdAt)}</p></div>
    <div className="card overflow-x-auto"><h2 className="mb-3 font-bold">Riwayat Pemesanan ({u.orders.length})</h2><table className="table"><thead><tr><th>Kode</th><th>Tanggal</th><th>Status</th><th>Total</th></tr></thead><tbody>{u.orders.map((o) => <tr key={o.id}><td><Link className="font-bold text-terra" href={`/admin/pesanan/${o.id}`}>{o.code}</Link></td><td>{tanggal(o.createdAt)}</td><td><Badge status={o.status} /></td><td>{rupiah(o.total)}</td></tr>)}</tbody></table></div></>);
}
