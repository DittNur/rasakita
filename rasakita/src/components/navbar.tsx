"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag, User } from "lucide-react";

const links = [["/", "Beranda"], ["/katalog", "Katalog Menu"], ["/tentang", "Tentang Kami"], ["/kontak", "Kontak"]];

export function Navbar({ logo, user, count }: { logo: React.ReactNode; user: { name: string; role: string } | null; count: number }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const auth = user ? (
    <>
      {user.role === "ADMIN" && <Link href="/admin" className="btn-alt">Dashboard</Link>}
      <Link href="/akun" className="btn"><User size={16} /> {user.name.split(" ")[0]}</Link>
    </>
  ) : (<><Link href="/login" className="btn-alt">Login</Link><Link href="/register" className="btn">Daftar</Link></>);
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-cream/90 backdrop-blur">
      <nav className="wrap flex h-18 items-center justify-between gap-3">
        {logo}
        <ul className="hidden gap-7 text-sm font-semibold lg:flex">{links.map(([h, t]) => <li key={h}><Link href={h} className={`transition hover:text-terra ${path === h ? "text-terra" : ""}`}>{t}</Link></li>)}</ul>
        <div className="flex items-center gap-2">
          <Link href="/keranjang" aria-label={`Keranjang, ${count} item`} className="relative grid size-10 place-items-center rounded-full bg-white shadow-sm">
            <ShoppingBag size={18} />{count > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-terra px-1 text-xs font-bold text-white">{count}</span>}
          </Link>
          <div className="hidden gap-2 sm:flex">{auth}</div>
          <button className="grid size-10 place-items-center lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
      </nav>
      {open && <div className="wrap space-y-3 pb-4 lg:hidden" onClick={() => setOpen(false)}>{links.map(([h, t]) => <Link key={h} href={h} className="block font-semibold">{t}</Link>)}<div className="flex gap-2 sm:hidden">{auth}</div></div>}
    </header>
  );
}
