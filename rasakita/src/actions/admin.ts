"use server";
import { Prisma, OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, productSchema, settingSchema, type FormState } from "@/lib/validation";
import { isDate, slugify } from "@/lib/utils";

const isCode = (e: unknown, code: string) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;
const refresh = () => revalidatePath("/", "layout");
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Memeriksa isi file (magic bytes), bukan hanya nama atau tipe kiriman browser. */
function sniff(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8) return TYPES[0];
  if (b.subarray(0, 4).toString("hex") === "89504e47") return TYPES[1];
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return TYPES[2];
  return null;
}

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const p = productSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const id = String(fd.get("id") ?? "");
  const file = fd.get("image");
  let image: { data: Uint8Array<ArrayBuffer>; mimeType: string } | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > 1024 * 1024) return { error: "Ukuran gambar maksimal 1 MB" };
    const buf = Buffer.from(await file.arrayBuffer());
    const mimeType = sniff(buf);
    if (!mimeType) return { error: "Gambar harus JPG, PNG, atau WEBP" };
    image = { data: new Uint8Array(buf), mimeType };
  }
  const { imageUrl, ...rest } = p.data;
  const data = { ...rest, isAvailable: fd.get("isAvailable") === "on" };
  if (!id && !image && !imageUrl) return { error: "Unggah gambar atau isi URL gambar" };
  try {
    await db.$transaction(async (tx) => {
      const product = id
        ? await tx.product.update({ where: { id }, data: { ...data, ...(imageUrl && { imageUrl }) } })
        : await tx.product.create({ data: { ...data, imageUrl, slug: `${slugify(data.name)}-${Date.now().toString(36)}` } });
      if (image) {
        await tx.productImage.upsert({ where: { productId: product.id }, update: image, create: { productId: product.id, ...image } });
        await tx.product.update({ where: { id: product.id }, data: { imageUrl: `/api/images/${product.id}?v=${Date.now()}` } });
      }
    });
  } catch (e) {
    console.error(e);
    return { error: "Produk gagal disimpan" };
  }
  refresh();
  redirect("/admin/produk");
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  await db.product.deleteMany({ where: { id: String(fd.get("id")) } });
  refresh();
}

export async function saveCategory(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const p = categorySchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const id = String(fd.get("id") ?? "");
  const data = { name: p.data.name, description: p.data.description || null, slug: slugify(p.data.name) };
  try {
    if (id) await db.category.update({ where: { id }, data });
    else await db.category.create({ data });
  } catch (e) {
    if (isCode(e, "P2002")) return { error: "Nama kategori sudah dipakai" };
    throw e;
  }
  refresh();
  return { ok: "Kategori disimpan" };
}

export async function deleteCategory(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(fd.get("id"));
  if (await db.product.count({ where: { categoryId: id } })) return { error: "Masih ada produk di kategori ini" };
  await db.category.deleteMany({ where: { id } });
  refresh();
  return { ok: "Kategori dihapus" };
}

export async function updateOrder(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as OrderStatus;
  const date = String(fd.get("deliveryDate"));
  if (!Object.values(OrderStatus).includes(status) || !isDate(date)) return { error: "Data tidak valid" };
  const ok = await db.$transaction(async (tx) => {
    const old = await tx.order.findUnique({ where: { id }, include: { items: true, payment: true } });
    if (!old || old.status === "CANCELLED") return false;
    const r = await tx.order.updateMany({ where: { id, status: old.status }, data: { status, deliveryDate: new Date(date) } });
    if (r.count === 0) return false;
    if (status === "CANCELLED")
      for (const i of old.items) if (i.productId) await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
    const paid = status === "COMPLETED";
    await tx.payment.updateMany({ where: { orderId: id }, data: { status: paid ? "PAID" : status === "CANCELLED" ? "VOID" : "UNPAID", paidAt: paid ? (old.payment?.paidAt ?? new Date()) : null } });
    return true;
  });
  if (!ok) return { error: "Pesanan yang sudah dibatalkan tidak bisa diubah" };
  refresh();
  return { ok: "Pesanan diperbarui" };
}

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const p = settingSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await db.businessSetting.upsert({ where: { id: 1 }, update: p.data, create: { id: 1, ...p.data } });
  refresh();
  return { ok: "Pengaturan disimpan" };
}
