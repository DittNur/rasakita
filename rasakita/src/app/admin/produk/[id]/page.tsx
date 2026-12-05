import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/product-form";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const p = await db.product.findUnique({ where: { id: (await params).id } });
  if (!p) notFound();
  return <><h1 className="h2">Edit Produk</h1><ProductForm categories={await db.category.findMany()} p={p} /></>;
}
