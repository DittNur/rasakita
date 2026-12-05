import { OrderStatus, PaymentMethod } from "@prisma/client";
import { db } from "../src/lib/db";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";


const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const categories = ["Nasi Box", "Paket Catering", "Snack Box", "Aneka Lauk", "Minuman"];
const products: [string, string, number, number, string, string][] = [
  ["Nasi Box Ayam Bakar Madu", "Nasi Box", 32000, 150, "1680674814945-7945d913319c", "Nasi pulen, ayam bakar madu, sambal terasi, lalapan, tahu, dan tempe."],
  ["Nasi Box Rendang Sapi", "Nasi Box", 42000, 120, "1562607635-4608ff48a859", "Rendang sapi empuk dengan santan dan rempah, sayur daun singkong, dan sambal ijo."],
  ["Nasi Goreng Kampung Box", "Nasi Box", 28000, 100, "1512058564366-18510be2db19", "Nasi goreng bumbu kampung dengan telur, ayam suwir, kerupuk, dan acar."],
  ["Paket Prasmanan Nusantara", "Paket Catering", 65000, 500, "1539755530862-00f623c00f52", "Harga per porsi: nasi, dua lauk utama, sayur, sambal, kerupuk, buah, dan air mineral."],
  ["Tumpeng Syukuran", "Paket Catering", 550000, 15, "1767429013111-494a1e03f70f", "Tumpeng nasi kuning untuk 15 orang lengkap dengan lauk pelengkap."],
  ["Paket Liwetan Keluarga", "Paket Catering", 350000, 25, "1680169590313-9a14f3cd8148", "Nasi liwet untuk 8 orang dengan ayam goreng, ikan asin, tahu, tempe, dan sambal."],
  ["Snack Box Jajanan Pasar", "Snack Box", 18000, 200, "1763647818427-326fa8e6699f", "Tiga macam jajanan pasar pilihan dan air mineral."],
  ["Snack Box Rapat Premium", "Snack Box", 27000, 150, "1707886114166-e4030473a8fb", "Kudapan gurih dan manis untuk rapat atau seminar, lengkap dengan minuman."],
  ["Sate Ayam Bumbu Kacang", "Aneka Lauk", 35000, 80, "1529563021893-cc83c992d75d", "Sepuluh tusuk sate ayam dengan bumbu kacang dan bawang goreng."],
  ["Daging Sapi Bumbu Rempah", "Aneka Lauk", 95000, 40, "1584455486010-760bd0b28fc2", "Daging sapi dimasak perlahan dengan rempah, porsi 500 gram."],
  ["Es Teh Melati", "Minuman", 8000, 300, "1556679343-c7306c1976bc", "Teh melati seduh segar dengan gula asli."],
  ["Es Lemon Segar", "Minuman", 15000, 200, "1656936637945-571e3f0893f9", "Perasan lemon segar dengan es batu."],
];

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) throw new Error("Isi ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 8 karakter) di .env");

  // Menjalankan seed lagi dengan ADMIN_PASSWORD baru = mengganti password admin.
  const passwordHash = await bcrypt.hash(password, 12);
  await db.user.upsert({ where: { email }, update: { passwordHash, role: "ADMIN" }, create: { name: "Admin RasaKita", email, passwordHash, role: "ADMIN" } });

  await db.businessSetting.upsert({
    where: { id: 1 }, update: {},
    create: { businessName: "RasaKita", description: "Catering rumahan bercita rasa Nusantara untuk acara keluarga, kantor, dan komunitas.", phone: "0812-0000-0000", email: "halo@rasakita.id", address: "Pamulang, Tangerang Selatan", instagram: "@rasakita.catering", openHours: "Senin - Sabtu, 07.00 - 19.00 WIB", bankAccount: "Bank Contoh 000-000-000 a.n. RasaKita (simulasi)" },
  });

  if ((await db.product.count()) === 0) {
    for (const name of categories) await db.category.upsert({ where: { slug: slug(name) }, update: {}, create: { name, slug: slug(name) } });
    let i = 0;
    for (const [name, cat, price, stock, photo, description] of products) {
      const category = await db.category.findUniqueOrThrow({ where: { slug: slug(cat) } });
      await db.product.create({ data: { name, slug: slug(name), description, price, stock, imageUrl: img(photo), categoryId: category.id, createdAt: new Date(Date.now() - (products.length - i++) * 3600_000) } });
    }
  }

  if ((await db.testimonial.count()) === 0) {
    await db.testimonial.createMany({ data: [
      { name: "Dewi (contoh)", role: "Acara keluarga", message: "Rasanya pas seperti masakan rumah, tamu banyak yang tambah.", rating: 5 },
      { name: "Budi (contoh)", role: "Rapat kantor", message: "Snack box datang tepat waktu dan kemasannya rapi.", rating: 5 },
      { name: "Sari (contoh)", role: "Syukuran", message: "Tumpengnya cantik dan porsinya mengenyangkan.", rating: 4 },
    ] });
  }

  if ((await db.order.count()) === 0) {
    const names = ["Andi Contoh", "Rina Contoh", "Joko Contoh"];
    const buyers = [];
    for (const [i, name] of names.entries()) {
      const hash = await bcrypt.hash(randomBytes(24).toString("hex"), 10); // akun contoh, tidak untuk login
      buyers.push(await db.user.upsert({ where: { email: `contoh${i + 1}@example.com` }, update: {}, create: { name, email: `contoh${i + 1}@example.com`, passwordHash: hash, phone: "0800000000" } }));
    }
    const list = await db.product.findMany({ orderBy: { createdAt: "asc" } });
    const statuses: OrderStatus[] = ["COMPLETED", "COMPLETED", "COMPLETED", "PROCESSING", "PENDING", "READY", "CANCELLED"];
    for (let n = 0; n < 24; n++) {
      const status = n < 5 ? statuses[n + 2] : statuses[n % statuses.length];
      const created = new Date(Date.now() - n * 5 * 86400_000);
      const chosen = [list[n % list.length], list[(n + 5) % list.length]];
      const items = chosen.map((p, k) => ({ productId: p.id, productName: p.name, price: p.price, quantity: k === 0 ? 5 + (n % 6) : 3 }));
      const total = items.reduce((s, x) => s + x.price * x.quantity, 0);
      const buyer = buyers[n % buyers.length];
      await db.order.create({ data: {
        code: `RK-DEMO-${String(n + 1).padStart(3, "0")}`, userId: buyer.id, status, recipientName: buyer.name, phone: "0800000000", address: "Alamat contoh, Tangerang Selatan",
        deliveryDate: new Date(created.getTime() + 2 * 86400_000), total, createdAt: created, items: { create: items },
        payment: { create: { method: n % 2 ? PaymentMethod.COD : PaymentMethod.BANK_TRANSFER, amount: total, status: status === "COMPLETED" ? "PAID" : status === "CANCELLED" ? "VOID" : "UNPAID", paidAt: status === "COMPLETED" ? created : null } },
      } });
    }
  }
  console.log("Seed selesai. Admin:", email);
}

main().catch((e) => { console.error(e.message); process.exit(1); }).finally(() => db.$disconnect());
