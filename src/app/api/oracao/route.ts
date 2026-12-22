import { NextResponse } from "next/server";
import { bancoConfigurado, salvarPedidoOracao } from "@/lib/db";
import {
  criarRateLimit,
  erro,
  ipDaRequisicao,
  lerJson,
  textoOpcional,
  textoObrigatorio,
} from "@/lib/seguranca";

const LIMITE_CORPO_BYTES = 8_192;
const rateLimit = criarRateLimit(5, 10 * 60 * 1_000);

export async function POST(request: Request) {
  const leitura = await lerJson(request, LIMITE_CORPO_BYTES, "Pedido muito grande. Tente resumir a mensagem.");
  if (leitura.tipo === "erro") return leitura.resposta;
  if (leitura.tipo === "honeypot") {
    return NextResponse.json({ ok: true, codigo: null }, { status: 201 });
  }
  const dados = leitura.corpo;
  const pedidoTexto = textoObrigatorio(dados.pedido, 3, 2_000);
  const nome = textoOpcional(dados.nome, 80);
  if (
    pedidoTexto === undefined ||
    nome === undefined ||
    (dados.contatoPastoral !== undefined && typeof dados.contatoPastoral !== "boolean")
  ) {
    return erro("Escreva o seu pedido de oração (mínimo de 3 caracteres).", 422);
  }
  const pedido = {
    nome,
    pedido: pedidoTexto,
    contatoPastoral: dados.contatoPastoral === true,
  };
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Você já enviou alguns pedidos há pouco. Aguarde alguns minutos e tente novamente.", 429);
  }
  const recebidoEm = new Date().toISOString();
  console.log("[pedido-de-oracao] recebido", JSON.stringify({
    recebidoEm,
    temNome: pedido.nome !== null,
    tamanhoMensagem: pedido.pedido.length,
    contatoPastoral: pedido.contatoPastoral,
    bancoConfigurado: bancoConfigurado(),
  }));
  let codigo: string | null = null;
  try {
    codigo = await salvarPedidoOracao(pedido);
    if (!codigo) console.log("[pedido-de-oracao] DATABASE_URL não configurada; pedido não salvo no banco.");
  } catch {
    console.error("[pedido-de-oracao] Erro ao salvar no banco de dados (detalhes omitidos por privacidade).");
  }
  const webhook = process.env.PRAYER_FORM_WEBHOOK_URL;
  if (webhook) {
    try {
      const resposta = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...pedido, recebidoEm }),
      });
      if (!resposta.ok) console.error("[pedido-de-oracao] Webhook respondeu com status", resposta.status);
    } catch {
      console.error("[pedido-de-oracao] Erro ao chamar o webhook.");
    }
  }
  return NextResponse.json({ ok: true, codigo }, { status: 201 });
}
