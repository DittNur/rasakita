import Link from "next/link";
import { UtensilsCrossed, ShoppingBag } from "lucide-react";
import type { OrderStatus, Product, Category } from "@prisma/client";
import { rupiah, STATUS, STATUS_COLOR } from "@/lib/utils";
import { addToCart } from "@/actions/customer";
import { ActionForm, Submit } from "./form";

export const Logo = ({ name = "RasaKita" }: { name?: string }) => (
  <Link href="/" className="flex items-center gap-2 text-xl font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-terra text-white"><UtensilsCrossed size={18} /></span>{name}</Link>
);
export const Badge = ({ status }: { status: OrderStatus }) => <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_COLOR[status]}`}>{STATUS[status]}</span>;

export function ProductCard({ p }: { p: Product & { category: Category } }) {
  const ready = p.isAvailable && p.stock > 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/produk/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-orange-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.imageUrl} alt={p.name} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" />
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white ${ready ? "bg-leaf" : "bg-ink/70"}`}>{ready ? "Tersedia" : "Habis"}</span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-terra">{p.category.name}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug">{p.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink/60">{p.description}</p>
        <p className="mt-auto pt-3 text-xl font-extrabold">{rupiah(p.price)}</p>
        <div className="mt-3 flex flex-wrap items-start gap-2">
          <Link href={`/produk/${p.slug}`} className="btn-alt">Detail Produk</Link>
          {ready && <ActionForm action={addToCart}><input type="hidden" name="productId" value={p.id} /><Submit><ShoppingBag size={16} /> Tambah</Submit></ActionForm>}
        </div>
      </div>
    </article>
  );
}
