import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rupiah, tanggal } from "@/lib/utils";
import { changePassword, updateProfile } from "@/actions/customer";
import { ActionForm, Field, Submit } from "@/components/form";
import { LogoutButton } from "@/components/auth";
import { Badge } from "@/components/ui";

export default async function Akun() {
  const user = await requireUser();
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="wrap py-10"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="h1">Halo, {user.name}</h1><p className="text-ink/60">{user.email}</p></div><LogoutButton /></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="card h-fit"><h2 className="mb-3 text-lg font-bold">Riwayat Pesanan</h2>
          {!orders.length ? <p>Belum ada pesanan. <Link href="/katalog" className="text-terra underline">Lihat menu</Link></p> :
            <ul className="divide-y divide-black/5">{orders.map((o) => <li key={o.id}><Link href={`/akun/pesanan/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-terra"><div><p className="font-bold">{o.code}</p><p className="text-sm text-ink/60">Kirim {tanggal(o.deliveryDate)}</p></div><Badge status={o.status} /><b>{rupiah(o.total)}</b></Link></li>)}</ul>}
        </section>
        <div className="space-y-6">
          <div className="card"><h2 className="mb-3 font-bold">Profil</h2><ActionForm action={updateProfile} className="space-y-3"><Field label="Nama" name="name" defaultValue={user.name} /><Field label="Telepon" name="phone" defaultValue={user.phone ?? ""} /><Field label="Alamat" name="address" area defaultValue={user.address ?? ""} /><Submit>Simpan</Submit></ActionForm></div>
          <div className="card"><h2 className="mb-3 font-bold">Ganti Password</h2><ActionForm action={changePassword} className="space-y-3"><Field label="Password lama" name="current" type="password" /><Field label="Password baru" name="password" type="password" /><Submit>Ganti</Submit></ActionForm></div>
        </div>
      </div>
    </div>
  );
}
