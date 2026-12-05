import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { STATUS } from "@/lib/utils";
import { updateOrder } from "@/actions/admin";
import { ActionForm, Field, Submit } from "@/components/form";
import { OrderDetail } from "@/components/order-detail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true, payment: true, user: true } });
  if (!o) notFound();
  return (<div className="grid gap-4 xl:grid-cols-[2fr_1fr]"><OrderDetail o={o} />
    <div className="space-y-4"><div className="card"><h2 className="font-bold">Pelanggan</h2><p>{o.user.name}</p><p className="text-sm">{o.user.email}</p><Link className="text-sm font-bold text-terra" href={`/admin/pelanggan/${o.userId}`}>Lihat riwayat</Link></div>
      <div className="card">{o.status === "CANCELLED" ? <p>Pesanan dibatalkan. Stok sudah dikembalikan.</p> :
        <ActionForm key={o.updatedAt.toISOString()} action={updateOrder} className="space-y-3"><input type="hidden" name="id" value={o.id} />
          <label className="block"><span className="label">Status</span><select name="status" defaultValue={o.status} className="input">{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <Field label="Tanggal pengiriman" type="date" name="deliveryDate" defaultValue={o.deliveryDate.toISOString().slice(0, 10)} /><Submit>Simpan perubahan</Submit></ActionForm>}</div></div>
  </div>);
}
