import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/utils";
import { deleteProduct } from "@/actions/admin";
import { Submit } from "@/components/form";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; kategori?: string; status?: string }> }) {
  await requireAdmin();
  const { q = "", kategori = "", status = "" } = await searchParams;
  const [categories, products] = await Promise.all([db.category.findMany(), db.product.findMany({ where: { ...(q && { name: { contains: q, mode: "insensitive" } }), ...(kategori && { categoryId: kategori }), ...(status && { isAvailable: status === "ya" }) }, include: { category: true }, orderBy: { createdAt: "desc" } })]);
  return (<>
    <div className="flex flex-wrap justify-between gap-3"><h1 className="h2">Produk</h1><Link href="/admin/produk/baru" className="btn"><Plus size={16} /> Tambah produk</Link></div>
    <form className="card grid gap-3 md:grid-cols-[1fr_200px_180px_auto]"><input name="q" defaultValue={q} placeholder="Cari produk" className="input" />
      <select name="kategori" defaultValue={kategori} className="input"><option value="">Semua kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <select name="status" defaultValue={status} className="input"><option value="">Semua status</option><option value="ya">Tersedia</option><option value="tidak">Nonaktif</option></select><button className="btn">Filter</button></form>
    <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
      {products.map((p) => <tr key={p.id}><td><div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.imageUrl} alt="" className="size-12 rounded-xl object-cover" /><b>{p.name}</b></div></td><td>{p.category.name}</td><td>{rupiah(p.price)}</td><td>{p.stock}</td><td>{p.isAvailable && p.stock > 0 ? "Tersedia" : "Habis/Nonaktif"}</td>
        <td><div className="flex gap-2"><Link className="btn-alt" href={`/admin/produk/${p.id}`}>Edit</Link><form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><Submit className="btn-alt !text-rose-600" confirmText={`Hapus ${p.name}?`}>Hapus</Submit></form></div></td></tr>)}
    </tbody></table>{!products.length && <p className="py-4">Tidak ada produk.</p>}</div>
  </>);
}
