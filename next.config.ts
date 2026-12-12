import type { NextConfig } from "next";

// Alt adreste yayın için (ör. aiotechs.cloud/turkdili) derlemeden önce BASE_PATH=/turkdili verilir; boşsa kök adres kullanılır.
const basePath = process.env.BASE_PATH?.replace(/\/+$/, "") || "";

// NEXT_DIST_DIR: açık sunucunun derlemesini bozmadan ayrı klasöre deneme derlemesi almak için (ör. .next-test).
const nextConfig: NextConfig = {
  basePath,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Güvenlik: sürüm/çatı bilgisini sızdırma, tarayıcıya sıkı davranış başlıkları gönder.
  // HSTS (Strict-Transport-Security) sunucudaki Apache tarafından ekleniyor; burada tekrar eklenmez.
  poweredByHeader: false,
  headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
