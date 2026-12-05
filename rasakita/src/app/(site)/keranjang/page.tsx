import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/utils";
import { updateCart } from "@/actions/customer";
import { Submit } from "@/components/form";

export default async function Cart() {
  const user = await requireUser("/keranjang");
  const items = await db.cartItem.findMany({ where: { cart: { userId: user.id } }, include: { product: true }, orderBy: { createdAt: "asc" } });
  const total = items.reduce((s, i) => s + i.quantity * i.product.price, 0);
  const Step = ({ id, q, children, label }: { id: string; q: number; children: React.ReactNode; label: string }) => (
    <form action={updateCart} aria-label={label}><input type="hidden" name="id" value={id} /><input type="hidden" name="quantity" value={q} /><Submit className="grid size-9 cursor-pointer place-items-center rounded-full bg-cream hover:bg-orange-100">{children}</Submit></form>);
  return (
    <div className="wrap py-10"><h1 className="h1">Keranjang</h1>
      {!items.length ? <p className="card mt-6">Keranjang kosong. <Link href="/katalog" className="font-bold text-terra">Pilih menu</Link></p> :
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">{items.map((i) => <li key={i.id} className="card flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i.product.imageUrl} alt="" className="size-20 rounded-2xl object-cover" />
            <div className="min-w-40 flex-1"><p className="font-bold">{i.product.name}</p><p className="text-sm text-ink/60">{rupiah(i.product.price)}</p></div>
            <div className="flex items-center gap-2"><Step id={i.id} q={i.quantity - 1} label="Kurangi"><Minus size={14} /></Step>
              <form action={updateCart}><input type="hidden" name="id" value={i.id} /><input key={i.quantity} name="quantity" type="number" min={0} max={i.product.stock} defaultValue={i.quantity} aria-label="Jumlah, tekan Enter" className="input !w-20 text-center" /></form>
              <Step id={i.id} q={i.quantity + 1} label="Tambah"><Plus size={14} /></Step><Step id={i.id} q={0} label="Hapus"><Trash2 size={14} className="text-rose-600" /></Step></div>
            <p className="w-28 text-right font-extrabold">{rupiah(i.quantity * i.product.price)}</p></li>)}</ul>
          <aside className="card h-fit"><p className="text-sm">Total</p><p className="text-3xl font-extrabold">{rupiah(total)}</p><Link href="/checkout" className="btn mt-4 w-full">Checkout</Link></aside>
        </div>}
    </div>
  );
}
