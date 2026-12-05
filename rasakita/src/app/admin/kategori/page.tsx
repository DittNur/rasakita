import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { deleteCategory, saveCategory } from "@/actions/admin";
import { ActionForm, Submit } from "@/components/form";

export default async function Page() {
  await requireAdmin();
  const list = await db.category.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { products: true } } } });
  return (<><h1 className="h2">Kategori</h1>
    <ActionForm key={list.length} action={saveCategory} className="card grid gap-3 md:grid-cols-[1fr_2fr_auto]"><input name="name" placeholder="Nama kategori baru" className="input" required /><input name="description" placeholder="Deskripsi (opsional)" className="input" /><Submit>Tambah</Submit></ActionForm>
    {list.map((c) => <div key={c.id} className="card space-y-2"><p className="text-sm text-ink/50">{c._count.products} produk</p>
      <ActionForm action={saveCategory} className="grid gap-3 md:grid-cols-[1fr_2fr_auto]"><input type="hidden" name="id" value={c.id} /><input name="name" defaultValue={c.name} className="input" /><input name="description" defaultValue={c.description ?? ""} className="input" /><Submit>Simpan</Submit></ActionForm>
      <ActionForm action={deleteCategory} className="space-y-2"><input type="hidden" name="id" value={c.id} /><Submit className="btn-alt !text-rose-600" confirmText={`Hapus kategori ${c.name}?`}>Hapus</Submit></ActionForm></div>)}
  </>);
}
