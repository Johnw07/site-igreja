import { NextResponse } from "next/server";
import { bancoConfigurado, salvarTestemunho } from "@/lib/db";
import { criarRateLimit, erro, ipDaRequisicao, lerJson, textoOpcional, textoObrigatorio } from "@/lib/seguranca";

const LIMITE_CORPO_BYTES = 8_192;
const rateLimit = criarRateLimit(3, 10 * 60 * 1_000);

export async function POST(request: Request) {
  const leitura = await lerJson(request, LIMITE_CORPO_BYTES, "Testemunho muito grande. Tente resumir a mensagem.");
  if (leitura.tipo === "erro") return leitura.resposta;
  if (leitura.tipo === "honeypot") return NextResponse.json({ ok: true }, { status: 201 });
  const dados = leitura.corpo;
  const texto = textoObrigatorio(dados.texto, 10, 2_000);
  const nome = textoOpcional(dados.nome, 80);
  if (texto === undefined || nome === undefined) {
    return erro("Escreva o seu testemunho (mínimo de 10 caracteres).", 422);
  }
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Você já enviou há pouco. Aguarde alguns minutos e tente novamente.", 429);
  }
  console.log("[testemunho] recebido (pendente de aprovação)", JSON.stringify({
    recebidoEm: new Date().toISOString(),
    temNome: nome !== null,
    tamanhoMensagem: texto.length,
    bancoConfigurado: bancoConfigurado(),
  }));
  try {
    const salvou = await salvarTestemunho({ nome, texto });
    if (!salvou) console.log("[testemunho] DATABASE_URL não configurada; testemunho não salvo no banco.");
  } catch {
    console.error("[testemunho] Erro ao salvar no banco de dados (detalhes omitidos por privacidade).");
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
