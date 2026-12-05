import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/ui";

const SORT = { terbaru: { createdAt: "desc" }, termurah: { price: "asc" }, termahal: { price: "desc" } } as const;

export default async function Katalog({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { q = "", kategori = "", urut = "terbaru" } = await searchParams;
  const [categories, products] = await Promise.all([
    db.category.findMany({ orderBy: { createdAt: "asc" } }),
    db.product.findMany({
      where: { ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }), ...(kategori && { category: { slug: kategori } }) },
      orderBy: SORT[urut as keyof typeof SORT] ?? SORT.terbaru, include: { category: true },
    }),
  ]);
  return (
    <div className="wrap py-10">
      <h1 className="h1">Katalog Menu</h1><p className="mt-1 text-ink/60">{products.length} menu ditemukan</p>
      <form key={`${q}|${kategori}|${urut}`} className="card mt-6 grid gap-3 md:grid-cols-[1fr_200px_180px_auto]">
        <input name="q" defaultValue={q} placeholder="Cari makanan..." aria-label="Cari" className="input" />
        <select name="kategori" defaultValue={kategori} aria-label="Kategori" className="input"><option value="">Semua kategori</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
        <select name="urut" defaultValue={urut} aria-label="Urutkan" className="input"><option value="terbaru">Terbaru</option><option value="termurah">Harga terendah</option><option value="termahal">Harga tertinggi</option></select>
        <button className="btn">Terapkan</button>
      </form>
      {products.length ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <p className="card mt-8 text-center">Tidak ada menu yang cocok. <Link className="text-terra underline" href="/katalog">Reset filter</Link></p>}
    </div>
  );
}
