import { db } from "@/lib/db";
export default async function Page() {
  const s = await db.businessSetting.findUnique({ where: { id: 1 } });
  const rows = [["Telepon", s?.phone], ["Email", s?.email], ["Alamat", s?.address], ["Instagram", s?.instagram], ["Jam buka", s?.openHours]];
  return <div className="wrap max-w-2xl py-12"><h1 className="h1">Kontak</h1><dl className="card mt-6 space-y-4">{rows.map(([k, v]) => <div key={k}><dt className="text-sm font-bold text-terra">{k}</dt><dd>{v}</dd></div>)}</dl></div>;
}
