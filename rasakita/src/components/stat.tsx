export const Stat = ({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon: React.ElementType }) => (
  <div className="card flex items-center justify-between gap-3 transition hover:-translate-y-0.5 hover:shadow-lg"><div className="min-w-0"><p className="break-words text-xl font-extrabold">{value}</p><p className="text-sm text-ink/60">{label}</p></div><span className="grid size-12 shrink-0 place-items-center rounded-full bg-orange-100 text-terra"><Icon size={22} /></span></div>
);
