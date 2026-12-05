"use client";
import { getSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Field } from "./form";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const fd = new FormData(e.currentTarget);
    const r = await signIn("credentials", { email: fd.get("email"), password: fd.get("password"), redirect: false });
    if (!r?.ok) { setError("Email atau password salah"); setBusy(false); return; }
    await getSession();
    // Halaman login (server) mengarahkan ADMIN ke /admin dan pelanggan ke tujuan semula.
    window.location.assign(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return (
    <form onSubmit={submit} method="post" className="space-y-4">
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Memeriksa..." : "Masuk"}</button>
    </form>
  );
}
export function LogoutButton({ className = "btn-alt" }: { className?: string }) {
  return <button className={className} onClick={() => signOut({ callbackUrl: "/" })}><LogOut size={16} /> Keluar</button>;
}
