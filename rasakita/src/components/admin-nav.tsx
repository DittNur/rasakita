"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Package, Tags, ClipboardList, Users, FileBarChart, Settings, ChevronRight } from "lucide-react";

const nav = [["/admin", "Overview", LayoutGrid], ["/admin/produk", "Produk", Package], ["/admin/kategori", "Kategori", Tags], ["/admin/pesanan", "Pesanan", ClipboardList], ["/admin/pelanggan", "Pelanggan", Users], ["/admin/laporan", "Laporan", FileBarChart], ["/admin/pengaturan", "Pengaturan", Settings]] as const;
const active = (path: string, href: string) => (href === "/admin" ? path === href : path.startsWith(href));

export function Sidebar() {
  const path = usePathname();
  return <nav className="flex gap-1 overflow-x-auto lg:flex-col">{nav.map(([h, t, I]) => <Link key={h} href={h} className={`flex items-center gap-3 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-semibold transition ${active(path, h) ? "bg-white text-terra shadow-md" : "text-ink/70 hover:bg-white/70"}`}><I size={18} />{t}</Link>)}</nav>;
}
export function Breadcrumb() {
  const path = usePathname();
  const current = nav.find(([h]) => active(path, h));
  const sub = current && path !== current[0] ? (path.endsWith("/baru") ? "Tambah" : "Detail") : null;
  return <p className="flex flex-wrap items-center gap-1 text-sm text-ink/50"><Link href="/admin">Admin</Link><ChevronRight size={14} /><Link href={current?.[0] ?? "/admin"} className="font-bold text-ink">{current?.[1]}</Link>{sub && <><ChevronRight size={14} />{sub}</>}</p>;
}
