"use server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { checkoutSchema, passwordSchema, profileSchema, registerSchema, type FormState } from "@/lib/validation";
import { hariWIB } from "@/lib/utils";

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const p = registerSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { name, email, password } = p.data;
  try {
    // role tidak pernah diambil dari form: akun baru selalu USER.
    await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "Email sudah terdaftar" };
    throw e;
  }
  redirect("/login?registered=1");
}

export async function addToCart(_: FormState, fd: FormData): Promise<FormState> {
  const productId = String(fd.get("productId"));
  const user = await requireUser("/katalog");
  const qty = Number(fd.get("quantity") ?? 1);
  if (!Number.isInteger(qty) || qty < 1) return { error: "Jumlah tidak valid" };
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product || !product.isAvailable) return { error: "Produk tidak tersedia" };
  const cart = await db.cart.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
  const key = { cartId_productId: { cartId: cart.id, productId } };
  const total = ((await db.cartItem.findUnique({ where: key }))?.quantity ?? 0) + qty;
  if (total > product.stock) return { error: `Stok hanya ${product.stock}` };
  await db.cartItem.upsert({ where: key, update: { quantity: total }, create: { cartId: cart.id, productId, quantity: qty } });
  revalidatePath("/", "layout");
  return { ok: "Ditambahkan ke keranjang" };
}

export async function updateCart(fd: FormData) {
  const user = await requireUser("/keranjang");
  const where = { id: String(fd.get("id")), cart: { userId: user.id } }; // hanya item milik sendiri
  const qty = Number(fd.get("quantity"));
  const item = await db.cartItem.findFirst({ where, include: { product: true } });
  if (!item || !Number.isInteger(qty)) return;
  if (qty <= 0 || item.product.stock === 0) await db.cartItem.deleteMany({ where });
  else await db.cartItem.updateMany({ where, data: { quantity: Math.min(qty, item.product.stock) } });
  revalidatePath("/", "layout");
}

class OrderError extends Error {}

export async function checkout(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/checkout");
  const p = checkoutSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const date = new Date(d.deliveryDate);
  if (isNaN(date.getTime()) || d.deliveryDate < hariWIB(1) || d.deliveryDate > hariWIB(90)) return { error: "Tanggal pengiriman harus antara besok dan 90 hari ke depan" };
  let orderId = "";
  try {
    orderId = await db.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({ where: { userId: user.id }, include: { items: { include: { product: true } } } });
      if (!cart || cart.items.length === 0) throw new OrderError("Keranjang masih kosong");
      // Menghapus item lebih dulu mencegah pesanan ganda bila tombol diklik dua kali.
      const removed = await tx.cartItem.deleteMany({ where: { id: { in: cart.items.map((i) => i.id) } } });
      if (removed.count !== cart.items.length) throw new OrderError("Keranjang berubah, silakan coba lagi");
      for (const i of cart.items) {
        const r = await tx.product.updateMany({ where: { id: i.productId, isAvailable: true, stock: { gte: i.quantity } }, data: { stock: { decrement: i.quantity } } });
        if (r.count === 0) throw new OrderError(`Stok "${i.product.name}" tidak mencukupi`);
      }
      // Harga selalu dihitung di server dari database.
      const total = cart.items.reduce((s, i) => s + i.product.price * i.quantity, 0);
      const order = await tx.order.create({ data: {
        code: `RK-${hariWIB().replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`,
        userId: user.id, recipientName: d.recipientName, phone: d.phone, address: d.address, notes: d.notes || null, deliveryDate: date, total,
        items: { create: cart.items.map((i) => ({ productId: i.productId, productName: i.product.name, price: i.product.price, quantity: i.quantity })) },
        payment: { create: { method: d.method, amount: total } },
      } });
      return order.id;
    });
  } catch (e) {
    if (e instanceof OrderError) return { error: e.message };
    console.error(e);
    return { error: "Pesanan gagal dibuat, silakan coba lagi" };
  }
  revalidatePath("/", "layout");
  redirect(`/akun/pesanan/${orderId}?baru=1`);
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const p = profileSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await db.user.update({ where: { id: user.id }, data: p.data });
  revalidatePath("/", "layout");
  return { ok: "Profil disimpan" };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const p = passwordSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(p.data.current, row.passwordHash))) return { error: "Password lama salah" };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(p.data.password, 12) } });
  return { ok: "Password berhasil diganti" };
}
