import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { estaLogado } from "@/lib/auth";
import { bancoConfigurado, criarEvento } from "@/lib/db";
import { criarRateLimit, erro, ipDaRequisicao, lerJson } from "@/lib/seguranca";
import { validarEvento } from "@/lib/validacao-painel";

const rateLimit = criarRateLimit(60, 10 * 60 * 1_000);

export async function POST(request: Request) {
  if (!(await estaLogado())) return erro("Não autorizado.", 401);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitas alterações seguidas. Aguarde um pouco.", 429);
  }
  if (!bancoConfigurado()) {
    return erro("Banco de dados não configurado. Veja o README.", 503);
  }
  const leitura = await lerJson(request, 8_192, "Envio muito grande.");
  if (leitura.tipo !== "ok") {
    return erro("Não conseguimos processar. Tente novamente.", 400);
  }
  const validacao = validarEvento(leitura.corpo);
  if (!validacao.ok) return erro(validacao.erro, 422);
  try {
    const evento = await criarEvento(validacao.valor);
    if (!evento) return erro("Banco de dados não configurado.", 503);
    revalidatePath("/");
    return NextResponse.json({ ok: true, evento }, { status: 201 });
  } catch {
    console.error("[painel] Erro ao criar evento (detalhes omitidos).");
    return erro("Não conseguimos salvar o evento. Tente novamente.", 500);
  }
}
