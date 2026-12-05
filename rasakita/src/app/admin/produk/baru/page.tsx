import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/product-form";
export default async function Page() { await requireAdmin(); return <><h1 className="h2">Tambah Produk</h1><ProductForm categories={await db.category.findMany()} /></>; }
