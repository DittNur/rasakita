# RasaKita — Platform Pemesanan Catering

Dibuat oleh **Aditya Nurrohmat** · NIM **241011701296** · Mata Kuliah **Cloud Computing**

Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL (Neon) · Prisma · NextAuth · Lucide · Recharts

## Struktur
```
prisma/            schema, migrasi, seed
src/app/(site)/    website publik dan halaman pelanggan
src/app/admin/     dashboard admin
src/app/health/    cek status aplikasi + database
src/actions/       server actions (validasi + otorisasi di server)
src/lib/           koneksi database, auth, validasi, laporan
src/components/    komponen tampilan
```

## Menjalankan di komputer
Butuh Node.js 20.9 atau lebih baru, dan database PostgreSQL (paling mudah: database Neon dari langkah deploy).

1. `npm install`
2. Salin `.env.example` menjadi `.env`, isi semua nilainya.
3. `npm run db:migrate` (membuat tabel)
4. `npm run db:seed` (data contoh + akun admin)
5. `npm run dev`, lalu buka http://localhost:3000

Login admin memakai `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang kamu isi di `.env`.

## Mengganti password admin
- Lewat web: Dashboard → Pengaturan → Ganti Password Admin, **atau**
- Ubah `ADMIN_PASSWORD` di `.env`, lalu jalankan `npm run db:seed` lagi (data lain tidak dihapus).

## Deploy ke Vercel
1. Buat repository kosong di GitHub, lalu di folder proyek:
   ```
   git init
   git add .
   git commit -m "Versi awal RasaKita"
   git branch -M main
   git remote add origin https://github.com/USERNAME/rasakita.git
   git push -u origin main
   ```
   Pastikan `.env` TIDAK ikut (sudah ada di `.gitignore`). Commit juga `package-lock.json`.
2. vercel.com → **Add New → Project** → impor repository. Deploy pertama boleh gagal karena database belum ada.
3. Di proyek: **Storage / Marketplace → Neon** → buat database → hubungkan ke proyek (Production dan Preview). Pastikan muncul `DATABASE_URL` dan `DATABASE_URL_UNPOOLED`, tanpa awalan tambahan.
4. **Settings → Environment Variables**: tambahkan `NEXTAUTH_SECRET` (Production dan Preview). `NEXTAUTH_URL` tidak perlu di Vercel.
5. **Deployments → Redeploy**. Tabel dibuat otomatis saat build.
6. Isi data awal sekali dari komputer: salin kedua URL database Neon ke `.env`, lalu `npm run db:seed`.
7. Cek `https://NAMA-PROYEK.vercel.app/health` → harus berisi `"database":"connected"`.

## Preview deployment
```
git checkout -b fitur-promo
# ubah sesuatu, misalnya teks headline di src/app/(site)/page.tsx
git add . && git commit -m "Ubah headline"
git push -u origin fitur-promo
```
Vercel membuat URL preview. Screenshot, lalu buat Pull Request di GitHub, **Merge** ke `main`, dan cek perubahan tampil di produksi.

Catatan: preview memakai database yang sama dengan produksi (kecuali kamu mengaktifkan branching di Neon).

## Aturan bisnis
- Katalog bisa dilihat tanpa login; keranjang, checkout, dan akun wajib login.
- Stok berkurang saat checkout dan kembali bila pesanan dibatalkan.
- Pendapatan dihitung dari pesanan berstatus **Selesai** (pembayaran simulasi).
- Gambar unggahan (maks. 1 MB) disimpan di PostgreSQL.
