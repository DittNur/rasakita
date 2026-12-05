import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { tanggal } from "@/lib/utils";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const { q = "" } = await searchParams;
  const users = await db.user.findMany({ where: { role: "USER", ...(q && { OR: ["name", "email", "phone"].map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) }) }, select: { id: true, name: true, email: true, phone: true, createdAt: true, _count: { select: { orders: true } } }, orderBy: { createdAt: "desc" } });
  return (<><h1 className="h2">Pelanggan</h1><form className="card flex gap-3"><input name="q" defaultValue={q} placeholder="Cari nama, email, atau telepon" className="input" /><button className="btn">Cari</button></form>
    <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Nama</th><th>Email</th><th>Telepon</th><th>Pesanan</th><th>Bergabung</th></tr></thead><tbody>{users.map((u) => <tr key={u.id}><td><Link className="font-bold text-terra" href={`/admin/pelanggan/${u.id}`}>{u.name}</Link></td><td>{u.email}</td><td>{u.phone || "-"}</td><td>{u._count.orders}</td><td>{tanggal(u.createdAt)}</td></tr>)}</tbody></table>{!users.length && <p className="py-3">Tidak ditemukan.</p>}</div></>);
}
