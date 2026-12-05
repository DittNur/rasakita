import Link from "next/link";
import { register } from "@/actions/customer";
import { ActionForm, Field, Submit } from "@/components/form";
export default function Page() {
  return <div className="wrap max-w-md py-14"><div className="card !p-8"><h1 className="h2">Buat Akun</h1><ActionForm action={register} className="mt-6 space-y-4">
    <Field label="Nama lengkap" name="name" required minLength={3} /><Field label="Email" name="email" type="email" required />
    <Field label="Password (min. 8 karakter)" name="password" type="password" required minLength={8} autoComplete="new-password" />
    <Field label="Ulangi password" name="confirm" type="password" required minLength={8} autoComplete="new-password" /><Submit className="btn w-full">Daftar</Submit>
  </ActionForm><p className="mt-5 text-center text-sm">Sudah punya akun? <Link href="/login" className="font-bold text-terra">Masuk</Link></p></div></div>;
}
