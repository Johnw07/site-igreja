/**
 * ============================================================
 *  MANIFESTO DO APLICATIVO DA LIDERANÇA (PWA separado)
 * ============================================================
 *  Este é um SEGUNDO aplicativo instalável, só do painel:
 *  nome "Liderança Boas Novas", abre direto em /lideranca
 *  e fica restrito a essa área (scope). É o ícone que a
 *  tia e o tio instalam no celular deles.
 *
 *  O aplicativo do site público continua existindo em
 *  /manifest.webmanifest (src/app/manifest.ts) — os dois
 *  convivem sem conflito porque cada página aponta para
 *  o seu manifesto.
 *
 *  Os ícones são os mesmos gerados por código em
 *  src/app/icons/[tamanho]/route.tsx.
 * ============================================================
 */

export function GET() {
  const manifesto = {
    name: "Liderança — Ministério Boas Novas",
    short_name: "Liderança",
    description:
      "Painel da liderança: pedidos de oração, visitas, testemunhos, eventos, fotos e configurações do site.",
    lang: "pt-BR",
    id: "/lideranca",
    start_url: "/lideranca",
    scope: "/lideranca",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f0f9ff",
    theme_color: "#0284c7",
    icons: [
      {
        src: "/icons/192",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };

  return Response.json(manifesto, {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
