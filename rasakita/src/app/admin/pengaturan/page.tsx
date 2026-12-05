import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveSettings } from "@/actions/admin";
import { changePassword } from "@/actions/customer";
import { ActionForm, Field, Submit } from "@/components/form";

export default async function Page() {
  await requireAdmin();
  const s = await db.businessSetting.findUnique({ where: { id: 1 } });
  const f = [["businessName", "Nama usaha"], ["description", "Deskripsi usaha"], ["phone", "Nomor telepon"], ["email", "Email"], ["address", "Alamat"], ["instagram", "Instagram"], ["openHours", "Jam buka"], ["bankAccount", "Rekening (simulasi)"]] as const;
  return (<><h1 className="h2">Pengaturan</h1><ActionForm action={saveSettings} className="card max-w-2xl space-y-4">{f.map(([n, l]) => <Field key={n} name={n} label={l} area={n === "description" || n === "address"} defaultValue={s?.[n]} />)}<Submit>Simpan</Submit></ActionForm>
    <ActionForm action={changePassword} className="card max-w-2xl space-y-4"><h2 className="font-bold">Ganti Password Admin</h2><Field label="Password lama" name="current" type="password" /><Field label="Password baru" name="password" type="password" /><Submit>Ganti password</Submit></ActionForm></>);
}
