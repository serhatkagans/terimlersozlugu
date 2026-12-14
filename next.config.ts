import type { NextConfig } from "next";

// Alt adreste yayın için (ör. aiotechs.cloud/turkdili) derlemeden önce BASE_PATH=/turkdili verilir; boşsa kök adres kullanılır.
const basePath = process.env.BASE_PATH?.replace(/\/+$/, "") || "";

// İçerik Güvenlik Politikası (CSP): her şey yalnızca kendi sitemizden; tek dış kaynak Google Fonts.
// Next.js sayfaya satır içi script gömdüğü için 'unsafe-inline' gerekir; geliştirme sunucusu ayrıca eval kullanır.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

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
          // Clickjacking koruması: sayfa yalnızca aynı sitenin içinde çerçevelenebilir (eski tarayıcılar için).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
