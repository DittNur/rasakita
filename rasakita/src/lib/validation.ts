import { z } from "zod";

const teks = (label: string, min: number, max: number) => z.string().trim().min(min, `${label} minimal ${min} karakter`).max(max, `${label} maksimal ${max} karakter`);
const phone = z.string().trim().regex(/^[0-9+\- ]{8,20}$/, "Nomor telepon tidak valid");
const password = z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter");
const email = z.string().trim().toLowerCase().pipe(z.email("Email tidak valid"));

export const registerSchema = z.object({ name: teks("Nama", 3, 80), email, password, confirm: z.string() }).refine((d) => d.password === d.confirm, { message: "Konfirmasi password tidak sama" });
export const profileSchema = z.object({ name: teks("Nama", 3, 80), phone: z.union([z.literal(""), phone]), address: z.string().trim().max(300) });
export const passwordSchema = z.object({ current: z.string().min(1, "Isi password lama"), password });
export const checkoutSchema = z.object({
  recipientName: teks("Nama penerima", 3, 80), phone, address: teks("Alamat", 10, 300), notes: z.string().trim().max(300),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal pengiriman"), method: z.enum(["BANK_TRANSFER", "COD"], "Pilih metode pembayaran"),
});
export const productSchema = z.object({
  name: teks("Nama produk", 3, 100), categoryId: z.string().min(1, "Pilih kategori"), description: teks("Deskripsi", 10, 600),
  price: z.coerce.number().int().min(500, "Harga minimal Rp500").max(100_000_000), stock: z.coerce.number().int().min(0, "Stok tidak boleh negatif").max(100_000),
  imageUrl: z.union([z.literal(""), z.string().trim().max(500).regex(/^(https:\/\/|\/)/, "URL gambar harus diawali https://")]),
});
export const categorySchema = z.object({ name: teks("Nama kategori", 3, 50), description: z.string().trim().max(200) });
export const settingSchema = z.object({
  businessName: teks("Nama usaha", 3, 60), description: teks("Deskripsi", 10, 500), phone, email, address: teks("Alamat", 5, 300),
  instagram: z.string().trim().max(60), openHours: z.string().trim().max(100), bankAccount: z.string().trim().max(150),
});
export type FormState = { error?: string; ok?: string };
