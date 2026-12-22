import type { NextConfig } from "next";

/**
 * ============================================================
 *  HEADERS DE SEGURANÇA
 * ============================================================
 *  Aplicados a todas as rotas do site:
 *  - Content-Security-Policy: só carrega recursos do próprio
 *    site (scripts, estilos, fontes e imagens). O 'unsafe-inline'
 *    em script-src/style-src é necessário para o Next.js
 *    funcionar sem nonce; mesmo assim a política bloqueia
 *    recursos de domínios externos e plugins.
 *  - frame-ancestors 'none' + X-Frame-Options DENY: ninguém
 *    pode embutir o site num iframe (proteção anti-clickjacking).
 *  - X-Content-Type-Options nosniff: navegador não "adivinha"
 *    o tipo dos arquivos.
 *  - Referrer-Policy: não vaza a URL completa para outros sites.
 *  - Permissions-Policy: desliga câmera, microfone, localização
 *    e outros recursos que o site não usa.
 *  - Strict-Transport-Security: força HTTPS (a Vercel já serve
 *    em HTTPS; este header reforça no navegador).
 * ============================================================
 */
const headersSeguranca = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "frame-src https://www.google.com",
      "upgrade-insecure-requests",
    ].join("; "),
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: headersSeguranca,
      },
    ];
  },
};

export default nextConfig;
