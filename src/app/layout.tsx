import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import Pwa from "@/components/Pwa";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Boas Novas",
    statusBarStyle: "default",
  },
  icons: { apple: "/icons/180" },
  title: {
    default: `${site.nome} — ${site.subtitulo}`,
    template: `%s | ${site.nome}`,
  },
  description: site.descricao,
  keywords: [
    "Ministério Boas Novas",
    "igreja",
    "cultos",
    "pedidos de oração",
    "comunidade de bairro",
  ],
  openGraph: {
    title: `${site.nome} — ${site.subtitulo}`,
    description: site.descricao,
    type: "website",
    locale: "pt_BR",
    siteName: site.nome,
  },
  twitter: {
    card: "summary",
    title: `${site.nome} — ${site.subtitulo}`,
    description: site.descricao,
  },
};

export const viewport: Viewport = {
  themeColor: "#0284c7",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="font-sans antialiased">
        {children}
        <Pwa />
      </body>
    </html>
  );
}
