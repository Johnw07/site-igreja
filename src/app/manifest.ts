import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ministério Boas Novas",
    short_name: "Boas Novas",
    description:
      "Comunidade de bairro: horários dos cultos, pedidos de oração, agenda, fotos e como chegar.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#0284c7",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/maskable-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Painel da liderança",
        short_name: "Liderança",
        description: "Pedidos, visitas, eventos, fotos e configurações",
        url: "/lideranca",
        icons: [{ src: "/icons/192", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Horários dos cultos",
        short_name: "Cultos",
        description: "Dias e horários dos encontros",
        url: "/#cultos",
        icons: [{ src: "/icons/192", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
