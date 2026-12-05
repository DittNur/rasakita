import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/utils";
import { addToCart } from "@/actions/customer";
import { ActionForm, Submit } from "@/components/form";

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const p = await db.product.findUnique({ where: { slug: (await params).slug }, include: { category: true } });
  if (!p) notFound();
  const ready = p.isAvailable && p.stock > 0;
  return (
    <div className="wrap py-10"><Link href="/katalog" className="text-sm font-semibold text-terra">← Kembali ke katalog</Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.imageUrl} alt={p.name} className="aspect-square w-full rounded-3xl bg-orange-100 object-cover shadow-xl" />
        <div><p className="text-sm font-bold uppercase tracking-wider text-terra">{p.category.name}</p><h1 className="h1 mt-2">{p.name}</h1>
          <p className="mt-4 text-3xl font-extrabold">{rupiah(p.price)}</p><p className="mt-4 text-ink/70">{p.description}</p>
          <p className={`mt-4 font-bold ${ready ? "text-leaf" : "text-rose-600"}`}>{ready ? `Tersedia · stok ${p.stock}` : "Sedang tidak tersedia"}</p>
          {ready && <ActionForm action={addToCart} className="mt-6 flex flex-wrap items-end gap-3"><input type="hidden" name="productId" value={p.id} />
            <label><span className="label">Jumlah</span><input name="quantity" type="number" min={1} max={p.stock} defaultValue={1} className="input !w-28" /></label><Submit>Tambah ke Keranjang</Submit></ActionForm>}
          <p className="mt-4 text-sm text-ink/50">Pemesanan memerlukan login.</p>
        </div>
      </div>
    </div>
  );
}
