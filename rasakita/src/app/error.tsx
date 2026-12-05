"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <div className="wrap py-24 text-center"><h1 className="h2">Terjadi kesalahan</h1><p className="my-4">Periksa koneksi database, lalu coba lagi.</p><button className="btn" onClick={reset}>Coba lagi</button></div>;
}
