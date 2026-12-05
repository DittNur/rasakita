import type { NextConfig } from "next";

const config: NextConfig = {
  // Batas ukuran form (untuk upload gambar produk, maksimal 1 MB per gambar).
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
};
export default config;
