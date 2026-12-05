import Link from "next/link";
import { ExternalLink, UtensilsCrossed } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { Breadcrumb, Sidebar } from "@/components/admin-nav";
import { LogoutButton } from "@/components/auth";
import { tanggal } from "@/lib/utils";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-stone-100 p-3 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-terra to-orange-500 px-5 py-4 text-white shadow-lg">
        <Link href="/admin" className="flex items-center gap-2 text-xl font-extrabold"><UtensilsCrossed />RasaKita Admin</Link>
        <div className="flex gap-2"><Link href="/" className="btn-alt !text-ink"><ExternalLink size={16} /> Website</Link><LogoutButton className="btn-alt !text-ink" /></div>
      </header>
      <div className="mt-4 grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="min-w-0"><div className="mb-4 hidden px-3 lg:block"><p className="text-sm">Halo,</p><p className="text-xl font-extrabold">{admin.name}</p><p className="text-xs text-ink/50">{tanggal(new Date())}</p></div><Sidebar /></aside>
        <div className="min-w-0 space-y-4"><Breadcrumb />{children}
          <p className="py-3 text-center text-xs text-ink/50">Dibuat oleh: Aditya Nurrohmat · NIM: 241011701296 · Cloud Computing</p></div>
      </div>
    </div>
  );
}
