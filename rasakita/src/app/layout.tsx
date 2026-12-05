import type { Metadata } from "next";
import "./globals.css";

export const dynamic = "force-dynamic"; // data selalu terbaru dari database
export const metadata: Metadata = { title: "RasaKita — Catering Nusantara", description: "Pesan nasi box, paket catering, snack box, lauk, dan minuman dari RasaKita." };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
