import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Logo } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { AtSign, Mail, MapPin, Phone, Clock } from "lucide-react";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const [count, s] = await Promise.all([
    user ? db.cartItem.aggregate({ where: { cart: { userId: user.id } }, _sum: { quantity: true } }).then((r) => r._sum.quantity ?? 0) : 0,
    db.businessSetting.findUnique({ where: { id: 1 } }),
  ]);
  return (
    <>
      <Navbar logo={<Logo name={s?.businessName} />} user={user} count={count} />
      <main className="min-h-[65vh]">{children}</main>
      <footer className="mt-20 bg-ink text-cream">
        <div className="wrap grid gap-8 py-12 md:grid-cols-3">
          <div><p className="text-xl font-extrabold">{s?.businessName ?? "RasaKita"}</p><p className="mt-2 text-sm text-cream/70">{s?.description}</p></div>
          <div className="space-y-2 text-sm"><p className="font-bold">Kontak</p>
            <p className="flex gap-2"><Phone size={16} />{s?.phone}</p><p className="flex gap-2"><Mail size={16} />{s?.email}</p><p className="flex gap-2"><MapPin size={16} />{s?.address}</p></div>
          <div className="space-y-2 text-sm"><p className="font-bold">Media Sosial & Jam Buka</p>
            <p className="flex gap-2"><AtSign size={16} />{s?.instagram.replace(/^@/, "")} (Instagram)</p><p className="flex gap-2"><Clock size={16} />{s?.openHours}</p>
            <Link href="/katalog" className="underline">Lihat katalog</Link></div>
        </div>
        <div className="border-t border-white/10"><div className="wrap flex flex-col justify-between gap-3 py-5 text-sm text-cream/80 sm:flex-row">
          <p>Dibuat oleh: <b>Aditya Nurrohmat</b><br />NIM: <b>241011701296</b><br />Mata Kuliah: Cloud Computing</p>
          <p>© {new Date().getFullYear()} {s?.businessName ?? "RasaKita"}. Tugas Cloud Computing, di-deploy di Vercel.</p>
        </div></div>
      </footer>
    </>
  );
}
