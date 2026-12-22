import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { estaLogado } from "@/lib/auth";
import { atualizarFoto, bancoConfigurado, excluirFoto } from "@/lib/db";
import { blobConfigurado } from "@/lib/fotos";
import {
  criarRateLimit,
  erro,
  ipDaRequisicao,
  lerJson,
  textoOpcional,
} from "@/lib/seguranca";

const rateLimit = criarRateLimit(60, 10 * 60 * 1_000);

function idValido(valor: string): number | null {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await estaLogado())) return erro("Não autorizado.", 401);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitas alterações seguidas. Aguarde um pouco.", 429);
  }
  if (!bancoConfigurado()) {
    return erro("Banco de dados não configurado. Veja o README.", 503);
  }
  const id = idValido((await params).id);
  if (id === null) return erro("Foto não encontrada.", 404);
  const leitura = await lerJson(request, 2_048, "Envio muito grande.");
  if (leitura.tipo !== "ok") {
    return erro("Não conseguimos processar. Tente novamente.", 400);
  }
  const legenda = textoOpcional(leitura.corpo.legenda, 200);
  const ordem = Number(leitura.corpo.ordem ?? 0);
  if (
    legenda === undefined ||
    !Number.isInteger(ordem) ||
    ordem < 0 ||
    ordem > 999 ||
    typeof leitura.corpo.ativa !== "boolean"
  ) {
    return erro("Confira legenda, ordem e visibilidade da foto.", 422);
  }
  try {
    const feito = await atualizarFoto(id, {
      legenda: legenda ?? "",
      ordem,
      ativa: leitura.corpo.ativa,
    });
    if (!feito) return erro("Foto não encontrada.", 404);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[painel] Erro ao editar foto (detalhes omitidos).");
    return erro("Não conseguimos salvar a foto. Tente novamente.", 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await estaLogado())) return erro("Não autorizado.", 401);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitas alterações seguidas. Aguarde um pouco.", 429);
  }
  if (!bancoConfigurado()) {
    return erro("Banco de dados não configurado. Veja o README.", 503);
  }
  const id = idValido((await params).id);
  if (id === null) return erro("Foto não encontrada.", 404);
  try {
    const pathname = await excluirFoto(id);
    if (pathname === null) return erro("Foto não encontrada.", 404);
    if (blobConfigurado()) await del(pathname).catch(() => undefined);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[painel] Erro ao excluir foto (detalhes omitidos).");
    return erro("Não conseguimos excluir a foto. Tente novamente.", 500);
  }
}
