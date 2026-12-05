export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
export const tanggal = (d: Date) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Tanggal (YYYY-MM-DD) menurut WIB, digeser sekian hari. */
export const hariWIB = (offset = 0) => new Date(Date.now() + 7 * 3600_000 + offset * 86400_000).toISOString().slice(0, 10);
export const isDate = (s?: string): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
/** Rentang filter createdAt berdasarkan hari WIB. */
export const rentang = (from?: string, to?: string) => ({
  ...(isDate(from) && { gte: new Date(`${from}T00:00:00+07:00`) }),
  ...(isDate(to) && { lte: new Date(`${to}T23:59:59.999+07:00`) }),
});
export const STATUS = { PENDING: "Menunggu", PROCESSING: "Diproses", READY: "Siap Dikirim", COMPLETED: "Selesai", CANCELLED: "Dibatalkan" } as const;
export const STATUS_COLOR = { PENDING: "bg-amber-100 text-amber-800", PROCESSING: "bg-sky-100 text-sky-800", READY: "bg-violet-100 text-violet-800", COMPLETED: "bg-emerald-100 text-emerald-800", CANCELLED: "bg-rose-100 text-rose-800" } as const;
export const METODE = { BANK_TRANSFER: "Transfer Bank", COD: "Bayar di Tempat (COD)" } as const;
export const BAYAR = { UNPAID: "Belum dibayar", PAID: "Lunas", VOID: "Batal" } as const;
