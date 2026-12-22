import { ImageResponse } from "next/og";

const TAMANHOS: Record<string, { lado: number; margem: number }> = {
  "192": { lado: 192, margem: 0 },
  "512": { lado: 512, margem: 0 },
  "180": { lado: 180, margem: 0 },
  "maskable-512": { lado: 512, margem: 0.18 },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tamanho: string }> },
) {
  const { tamanho } = await params;
  const config = TAMANHOS[tamanho];
  if (!config) return new Response("Ícone não encontrado", { status: 404 });

  const { lado, margem } = config;
  const cruz = lado * (1 - margem * 2) * 0.62;
  const raio = margem > 0 ? 0 : lado * 0.22;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)",
        borderRadius: raio,
      }}
    >
      <svg
        width={cruz}
        height={cruz}
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M36 6h-8v16H12v8h16v28h8V30h16v-8H36z" fill="#ffffff" />
      </svg>
    </div>,
    {
      width: lado,
      height: lado,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
