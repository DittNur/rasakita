import Link from "next/link";
import { ArrowRight, Leaf, Truck, ChefHat, Star, Package, PartyPopper, Cookie, Drumstick, CupSoda } from "lucide-react";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/ui";
import { About } from "@/components/about";

const icons: Record<string, typeof Package> = { "nasi-box": Package, "paket-catering": PartyPopper, "snack-box": Cookie, "aneka-lauk": Drumstick, minuman: CupSoda };

export default async function Home() {
  const [categories, products, testimonials] = await Promise.all([
    db.category.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { products: true } } } }),
    db.product.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { category: true } }),
    db.testimonial.findMany({ take: 3, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <svg aria-hidden className="absolute right-0 top-0 hidden h-full w-[52%] lg:block" viewBox="0 0 500 600" preserveAspectRatio="none"><path fill="#c4532d" d="M500 0V600H90C40 470 190 420 150 300S10 150 200 90C330 50 390 110 500 0Z" /></svg>
        <div className="wrap relative grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-terra">Catering Nusantara</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">Hidangan Lezat, Momen Lebih Berkesan</h1>
            <p className="mt-5 max-w-md text-ink/60">Nasi box, prasmanan, tumpeng, dan snack box dengan bumbu rumahan untuk acara keluarga maupun kantor.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/katalog" className="btn !bg-ink !px-7 !py-3.5">Jelajahi Menu <ArrowRight size={16} /></Link><Link href="/kontak" className="btn-alt">Hubungi Kami</Link></div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&h=900&q=80" alt="Sajian nasi goreng" className="aspect-square w-full rounded-full border-[12px] border-cream bg-orange-100 object-cover shadow-2xl transition duration-700 hover:rotate-3" />
            <Leaf aria-hidden className="absolute -left-2 top-6 size-16 -rotate-45 fill-leaf text-leaf drop-shadow-lg" />
            <Leaf aria-hidden className="absolute bottom-2 right-0 size-12 rotate-90 fill-leaf text-leaf drop-shadow-lg" />
            <div className="absolute -bottom-3 left-0 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm font-bold shadow-xl"><ChefHat className="text-terra" />Dimasak sesuai pesanan</div>
          </div>
        </div>
      </section>
      <section className="wrap mt-16"><h2 className="h2">Kategori Menu</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{categories.map((c) => { const Icon = icons[c.slug] ?? Package; return (
          <Link key={c.id} href={`/katalog?kategori=${c.slug}`} className="card group text-center transition hover:-translate-y-1 hover:bg-terra hover:text-white"><Icon className="mx-auto mb-3 size-9 text-terra group-hover:text-white" /><p className="font-bold">{c.name}</p><p className="text-xs opacity-60">{c._count.products} menu</p></Link>); })}</div>
      </section>
      <section className="wrap mt-16"><div className="flex items-end justify-between gap-3"><h2 className="h2">Menu Terbaru</h2><Link href="/katalog" className="btn-alt">Semua Menu</Link></div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
      <section className="wrap mt-20"><About /></section>
      <section className="wrap mt-20"><h2 className="h2">Cerita Pelanggan</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">{testimonials.map((t) => <figure key={t.id} className="card"><div className="flex gap-1 text-amber-500">{Array.from({ length: t.rating }, (_, i) => <Star key={i} size={16} fill="currentColor" />)}</div><blockquote className="my-4">“{t.message}”</blockquote><figcaption className="text-sm"><b>{t.name}</b> · {t.role}</figcaption></figure>)}</div>
      </section>
      <section className="wrap mt-16"><div className="flex flex-col items-center gap-4 rounded-3xl bg-leaf p-10 text-center text-white"><Truck size={36} /><h2 className="h2">Ada acara dalam waktu dekat?</h2><p>Pilih menu, tentukan tanggal kirim, dan pantau status pesananmu.</p><Link href="/katalog" className="btn !bg-white !text-ink">Pesan Sekarang</Link></div></section>
    </>
  );
}
