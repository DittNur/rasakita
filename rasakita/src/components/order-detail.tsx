import type { Order, OrderItem, Payment } from "@prisma/client";
import { BAYAR, METODE, rupiah, tanggal } from "@/lib/utils";
import { Badge } from "./ui";

export function OrderDetail({ o }: { o: Order & { items: OrderItem[]; payment: Payment | null } }) {
  const rows = [["Penerima", o.recipientName], ["Telepon", o.phone], ["Alamat", o.address], ["Catatan", o.notes ?? "-"], ["Dipesan", tanggal(o.createdAt)], ["Tanggal kirim", tanggal(o.deliveryDate)], ["Pembayaran", o.payment ? `${METODE[o.payment.method]} · ${BAYAR[o.payment.status]}` : "-"]];
  return (
    <div className="card"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-extrabold">{o.code}</h2><Badge status={o.status} /></div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-ink/50">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      <div className="mt-5 overflow-x-auto"><table className="table"><thead><tr><th>Produk</th><th>Harga</th><th>Jumlah</th><th>Subtotal</th></tr></thead><tbody>{o.items.map((i) => <tr key={i.id}><td>{i.productName}</td><td>{rupiah(i.price)}</td><td>{i.quantity}</td><td>{rupiah(i.price * i.quantity)}</td></tr>)}</tbody></table></div>
      <p className="mt-3 text-right text-xl font-extrabold">Total {rupiah(o.total)}</p></div>
  );
}
