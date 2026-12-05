import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OrderDetail } from "@/components/order-detail";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ baru?: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/akun/pesanan/${id}`);
  const order = await db.order.findFirst({ where: { id, userId: user.id }, include: { items: true, payment: true } });
  if (!order) notFound();
  const s = await db.businessSetting.findUnique({ where: { id: 1 } });
  return <div className="wrap max-w-3xl py-10"><Link href="/akun" className="text-sm font-semibold text-terra">← Riwayat pesanan</Link>
    {(await searchParams).baru && <p className="my-4 rounded-2xl bg-emerald-100 p-4 font-semibold text-emerald-800">Pesanan berhasil dibuat!</p>}
    <div className="mt-4"><OrderDetail o={order} /></div>
    {order.payment?.method === "BANK_TRANSFER" && order.payment.status === "UNPAID" && <p className="card mt-4 text-sm">Simulasi transfer ke: <b>{s?.bankAccount}</b></p>}</div>;
}
