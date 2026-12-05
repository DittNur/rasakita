import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-24 text-center"><h1 className="h1">404</h1><p className="my-4">Halaman tidak ditemukan.</p><Link className="btn" href="/">Ke beranda</Link></div>;
}
