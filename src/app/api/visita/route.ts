import { NextResponse } from "next/server";
import { bancoConfigurado, salvarVisita } from "@/lib/db";
import { criarRateLimit, erro, ipDaRequisicao, lerJson, textoOpcional, textoObrigatorio } from "@/lib/seguranca";
import { lerConfiguracoes } from "@/lib/configuracoes";

const LIMITE_CORPO_BYTES = 4_096;
const rateLimit = criarRateLimit(5, 10 * 60 * 1_000);

function normalizarWhatsAppBr(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  let digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("55") && digitos.length >= 12) digitos = digitos.slice(2);
  if (digitos.length !== 10 && digitos.length !== 11) return null;
  const ddd = Number(digitos.slice(0, 2));
  if (ddd < 11 || ddd > 99) return null;
  const numero = digitos.slice(2);
  if (numero.length === 9 && !numero.startsWith("9")) return null;
  return `55${digitos}`;
}

export async function POST(request: Request) {
  const leitura = await lerJson(request, LIMITE_CORPO_BYTES, "Mensagem muito grande. Tente resumir.");
  if (leitura.tipo === "erro") return leitura.resposta;
  if (leitura.tipo === "honeypot") return NextResponse.json({ ok: true }, { status: 201 });
  const dados = leitura.corpo;
  const nome = textoObrigatorio(dados.nome, 2, 80);
  const whatsapp = normalizarWhatsAppBr(dados.whatsapp);
  const mensagem = textoOpcional(dados.mensagem, 500);
  const config = await lerConfiguracoes();
  const cultoValido =
    typeof dados.culto === "string" &&
    (dados.culto === "ainda-nao-sei" ||
      config.cultos.some((c) => c.id === dados.culto));
  if (nome === undefined || mensagem === undefined || !cultoValido) {
    return erro("Confira o seu nome e o culto escolhido.", 422);
  }
  if (!whatsapp) return erro("Confira o WhatsApp: informe DDD + número, ex.: (21) 99999-9999.", 422);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Você já enviou há pouco. Aguarde alguns minutos e tente novamente.", 429);
  }
  console.log("[quero-visitar] recebido", JSON.stringify({
    recebidoEm: new Date().toISOString(),
    culto: dados.culto,
    temMensagem: mensagem !== null,
    bancoConfigurado: bancoConfigurado(),
  }));
  try {
    const salvou = await salvarVisita({ nome, whatsapp, culto: dados.culto as string, mensagem });
    if (!salvou) console.log("[quero-visitar] DATABASE_URL não configurada; visita não salva no banco.");
  } catch {
    console.error("[quero-visitar] Erro ao salvar no banco de dados (detalhes omitidos por privacidade).");
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
