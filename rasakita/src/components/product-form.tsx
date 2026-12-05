import type { Category, Product } from "@prisma/client";
import { saveProduct } from "@/actions/admin";
import { ActionForm, Field, Submit } from "./form";

export function ProductForm({ categories, p }: { categories: Category[]; p?: Product }) {
  return <ActionForm action={saveProduct} className="card max-w-2xl space-y-4">
    <input type="hidden" name="id" value={p?.id ?? ""} />
    <Field label="Nama produk" name="name" defaultValue={p?.name} required />
    <label className="block"><span className="label">Kategori</span><select name="categoryId" className="input" defaultValue={p?.categoryId ?? ""} required><option value="">Pilih kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <Field label="Deskripsi" name="description" area defaultValue={p?.description} required />
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Harga (Rp)" name="price" type="number" min={500} defaultValue={p?.price} required /><Field label="Stok" name="stock" type="number" min={0} defaultValue={p?.stock ?? 0} required /></div>
    <Field label="Upload gambar (JPG/PNG/WEBP, maks. 1 MB)" name="image" type="file" accept="image/jpeg,image/png,image/webp" />
    <Field label="atau URL gambar (https://...)" name="imageUrl" defaultValue={p?.imageUrl.startsWith("https") ? p.imageUrl : ""} />
    <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="isAvailable" defaultChecked={p?.isAvailable ?? true} /> Tersedia untuk dipesan</label>
    <Submit>Simpan produk</Submit>
  </ActionForm>;
}
