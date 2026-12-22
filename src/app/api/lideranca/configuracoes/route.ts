import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { estaLogado } from "@/lib/auth";
import { bancoConfigurado, salvarConfiguracoes } from "@/lib/db";
import { criarRateLimit, erro, ipDaRequisicao, lerJson } from "@/lib/seguranca";
import { validarConfiguracoes } from "@/lib/validacao-painel";

const rateLimit = criarRateLimit(30, 10 * 60 * 1_000);

export async function POST(request: Request) {
  if (!(await estaLogado())) return erro("Não autorizado.", 401);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitas alterações seguidas. Aguarde um pouco.", 429);
  }
  if (!bancoConfigurado()) {
    return erro("Banco de dados não configurado. Veja o README.", 503);
  }
  const leitura = await lerJson(request, 16_384, "Envio muito grande.");
  if (leitura.tipo !== "ok") {
    return erro("Não conseguimos processar. Tente novamente.", 400);
  }
  const validacao = validarConfiguracoes(leitura.corpo);
  if (!validacao.ok) return erro(validacao.erro, 422);
  try {
    const salvou = await salvarConfiguracoes(validacao.valor);
    if (!salvou) return erro("Banco de dados não configurado.", 503);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[painel] Erro ao salvar configurações (detalhes omitidos).");
    return erro("Não conseguimos salvar. Tente novamente.", 500);
  }
}
