import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { estaLogado } from "@/lib/auth";
import {
  atualizarEvento,
  bancoConfigurado,
  excluirEvento,
} from "@/lib/db";
import { criarRateLimit, erro, ipDaRequisicao, lerJson } from "@/lib/seguranca";
import { validarEvento } from "@/lib/validacao-painel";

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
  if (id === null) return erro("Evento não encontrado.", 404);
  const leitura = await lerJson(request, 8_192, "Envio muito grande.");
  if (leitura.tipo !== "ok") {
    return erro("Não conseguimos processar. Tente novamente.", 400);
  }
  const validacao = validarEvento(leitura.corpo);
  if (!validacao.ok) return erro(validacao.erro, 422);
  try {
    const feito = await atualizarEvento(id, validacao.valor);
    if (!feito) return erro("Evento não encontrado.", 404);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[painel] Erro ao editar evento (detalhes omitidos).");
    return erro("Não conseguimos salvar o evento. Tente novamente.", 500);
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
  if (id === null) return erro("Evento não encontrado.", 404);
  try {
    const feito = await excluirEvento(id);
    if (!feito) return erro("Evento não encontrado.", 404);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[painel] Erro ao excluir evento (detalhes omitidos).");
    return erro("Não conseguimos excluir o evento. Tente novamente.", 500);
  }
}
