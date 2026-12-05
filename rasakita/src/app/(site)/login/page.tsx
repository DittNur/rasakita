import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth";
import { currentUser } from "@/lib/auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; registered?: string }> }) {
  const { callbackUrl, registered } = await searchParams;
  // Hanya izinkan alamat internal (mencegah open redirect).
  const safe = callbackUrl && /^\/(?![/\\])[\w\-/?=&.]*$/.test(callbackUrl) ? callbackUrl : "/akun";
  const user = await currentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : safe);
  return <div className="wrap max-w-md py-14"><div className="card !p-8"><h1 className="h2">Masuk ke RasaKita</h1><p className="mb-6 mt-1 text-sm text-ink/60">Login untuk memesan dan melihat riwayat.</p>
    {registered && <p className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Registrasi berhasil, silakan masuk.</p>}
    <LoginForm callbackUrl={safe} /><p className="mt-5 text-center text-sm">Belum punya akun? <Link href="/register" className="font-bold text-terra">Daftar</Link></p></div></div>;
}
