export default function Loading() {
  return (
    <div className="wrap flex flex-col items-center py-32">
      <div className="size-10 animate-spin rounded-full border-4 border-terra/20 border-t-terra" />
      <p className="mt-4 text-sm font-semibold">Memuat...</p>
    </div>
  );
}
