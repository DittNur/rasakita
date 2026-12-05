import { About } from "@/components/about";
import { db } from "@/lib/db";
export default async function Page() {
  const s = await db.businessSetting.findUnique({ where: { id: 1 } });
  return <div className="wrap py-12"><About /><div className="card mt-8"><h2 className="font-bold">Profil Usaha</h2><p className="mt-2">{s?.description}</p></div></div>;
}
