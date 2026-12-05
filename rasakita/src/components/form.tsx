"use client";
import { startTransition, useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/validation";

export function Submit({ children, className = "btn", confirmText }: { children: React.ReactNode; className?: string; confirmText?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} onClick={(e) => { if (confirmText && !confirm(confirmText)) e.preventDefault(); }}>{pending ? "Memproses..." : children}</button>;
}

/** Form yang memanggil server action dan menampilkan pesan error/sukses. Isian tidak hilang saat validasi gagal. */
export function ActionForm({ action, children, className }: { action: (s: FormState, fd: FormData) => Promise<FormState>; children: React.ReactNode; className?: string }) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form className={className} onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      startTransition(() => run(fd));
    }}>
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      {pending && <p className="text-sm text-ink/60">Memproses...</p>}
      {state.error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>}
      {state.ok && !pending && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.ok}</p>}
    </form>
  );
}

export function Field({ label, area, ...p }: { label: string; area?: boolean } & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <label className="block"><span className="label">{label}</span>{area ? <textarea rows={3} className="input" {...p} /> : <input className="input" {...p} />}</label>;
}
