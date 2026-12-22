import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { del, put } from "@vercel/blob";
import { estaLogado } from "@/lib/auth";
import { bancoConfigurado, criarFoto } from "@/lib/db";
import {
  assinaturaDeFotoValida,
  blobConfigurado,
  TAMANHO_MAXIMO_FOTO,
  TIPOS_FOTO,
} from "@/lib/fotos";
import { criarRateLimit, erro, ipDaRequisicao } from "@/lib/seguranca";

const rateLimit = criarRateLimit(30, 10 * 60 * 1_000);

export async function POST(request: Request) {
  if (!(await estaLogado())) return erro("Não autorizado.", 401);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitos envios seguidos. Aguarde um pouco.", 429);
  }
  if (!bancoConfigurado()) {
    return erro("Banco de dados não configurado. Veja o README.", 503);
  }
  if (!blobConfigurado()) {
    return erro(
      "O armazenamento de fotos (Vercel Blob) ainda não foi ligado. Veja o passo a passo no README.",
      503,
    );
  }

  let formulario: FormData;
  try {
    formulario = await request.formData();
  } catch {
    return erro("Não conseguimos receber a foto. Tente novamente.", 400);
  }
  const arquivo = formulario.get("foto");
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return erro("Escolha uma foto para enviar.", 422);
  }
  const extensao = TIPOS_FOTO[arquivo.type];
  if (!extensao) {
    return erro("Formato não aceito. Envie foto JPG, PNG ou WebP.", 422);
  }
  if (arquivo.size > TAMANHO_MAXIMO_FOTO) {
    return erro("Foto muito grande (máximo 5 MB). Tente uma menor.", 413);
  }
  const legendaBruta = formulario.get("legenda");
  const legenda =
    typeof legendaBruta === "string" ? legendaBruta.trim().slice(0, 200) : "";
  const ordemBruta = Number(formulario.get("ordem") ?? 0);
  const ordem =
    Number.isInteger(ordemBruta) && ordemBruta >= 0 && ordemBruta <= 999
      ? ordemBruta
      : 0;
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  if (!assinaturaDeFotoValida(bytes, arquivo.type)) {
    return erro("Esse arquivo não parece ser uma foto válida.", 422);
  }

  let pathname: string | null = null;
  try {
    const blob = await put(`galeria/foto-${Date.now()}.${extensao}`, arquivo, {
      access: "public",
      addRandomSuffix: true,
      contentType: arquivo.type,
    });
    pathname = blob.pathname;
    const foto = await criarFoto({
      url: blob.url,
      pathname: blob.pathname,
      legenda,
      ordem,
    });
    if (!foto) throw new Error("Banco indisponível");
    revalidatePath("/");
    return NextResponse.json({ ok: true, foto }, { status: 201 });
  } catch {
    if (pathname) await del(pathname).catch(() => undefined);
    console.error("[painel] Erro ao enviar foto (detalhes omitidos).");
    return erro("Não conseguimos enviar a foto. Tente novamente.", 500);
  }
}
