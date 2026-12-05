import { ChefHat, Leaf, Truck } from "lucide-react";
export function About() {
  const items = [[Leaf, "Bahan Berkualitas", "Sayur, daging, dan bumbu dipilih segar sebelum dimasak."], [ChefHat, "Cita Rasa Rumahan", "Resep Nusantara dengan rempah yang pas untuk semua usia."], [Truck, "Pengiriman Terjadwal", "Tentukan tanggal kirim dan pantau status pesanan."]] as const;
  return (<><h2 className="h2">Tentang RasaKita</h2><p className="mt-3 max-w-2xl text-ink/60">RasaKita adalah UMKM catering yang membantu acara keluarga, kantor, dan komunitas tersaji hangat tanpa repot memasak.</p>
    <div className="mt-6 grid gap-5 md:grid-cols-3">{items.map(([I, t, d]) => <div key={t} className="card"><I className="mb-3 size-10 text-terra" /><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-ink/60">{d}</p></div>)}</div></>);
}
