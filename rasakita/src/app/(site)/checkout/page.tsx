import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hariWIB, rupiah } from "@/lib/utils";
import { checkout } from "@/actions/customer";
import { ActionForm, Field, Submit } from "@/components/form";

export default async function Page() {
  const user = await requireUser("/checkout");
  const [items, s] = await Promise.all([db.cartItem.findMany({ where: { cart: { userId: user.id } }, include: { product: true } }), db.businessSetting.findUnique({ where: { id: 1 } })]);
  if (!items.length) redirect("/keranjang");
  const total = items.reduce((t, i) => t + i.quantity * i.product.price, 0);
  return (
    <div className="wrap py-10"><h1 className="h1">Checkout</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card"><ActionForm action={checkout} className="space-y-4">
          <Field label="Nama penerima" name="recipientName" defaultValue={user.name} required />
          <Field label="Nomor telepon" name="phone" type="tel" defaultValue={user.phone ?? ""} required />
          <Field label="Alamat pengiriman" name="address" area defaultValue={user.address ?? ""} required />
          <Field label="Catatan pesanan (opsional)" name="notes" area />
          <Field label="Tanggal pengiriman" name="deliveryDate" type="date" min={hariWIB(1)} max={hariWIB(90)} required />
          <fieldset><legend className="label">Metode pembayaran (simulasi)</legend>
            <label className="flex gap-2 py-1"><input type="radio" name="method" value="BANK_TRANSFER" defaultChecked /> Transfer Bank — {s?.bankAccount}</label>
            <label className="flex gap-2 py-1"><input type="radio" name="method" value="COD" /> Bayar di Tempat (COD)</label></fieldset>
          <Submit className="btn w-full">Buat Pesanan</Submit>
        </ActionForm></div>
        <aside className="card h-fit"><h2 className="font-bold">Ringkasan</h2><ul className="my-3 space-y-2 text-sm">{items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.product.name} × {i.quantity}</span><span>{rupiah(i.quantity * i.product.price)}</span></li>)}</ul><p className="flex justify-between border-t pt-3 text-lg font-extrabold"><span>Total</span><span>{rupiah(total)}</span></p></aside>
      </div>
    </div>
  );
}
