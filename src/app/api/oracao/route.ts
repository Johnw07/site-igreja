import { NextResponse } from "next/server";
import { bancoConfigurado, salvarPedidoOracao, type PedidoOracao } from "@/lib/db";

/**
 * ============================================================
 *  API — Pedidos de Oração (POST /api/oracao)
 * ============================================================
 *  O que esta rota faz com cada pedido válido:
 *  1) Salva no banco Postgres (se DATABASE_URL estiver
 *     configurada — veja src/lib/db.ts e o README).
 *  2) Encaminha para um webhook (se PRAYER_FORM_WEBHOOK_URL
 *     estiver configurada — Formspree, Make, Zapier, n8n...).
 *  3) Registra no log do servidor APENAS metadados (horário,
 *     se tem nome, tamanho da mensagem) — nunca o conteúdo do
 *     pedido, para proteger a privacidade de quem pede oração.
 *
 *  Proteções contra abuso/spam:
 *  - Validação rigorosa de tipos e tamanhos.
 *  - Limite de tamanho do corpo da requisição.
 *  - Honeypot: campo invisível no formulário; robôs que o
 *    preenchem recebem "sucesso" sem nada ser processado.
 *  - Rate limit simples por IP em memória (veja abaixo).
 *
 *  WhatsApp: o redirecionamento para o WhatsApp da tia e do
 *  tio acontece no navegador do visitante (botões wa.me no
 *  formulário — veja src/data/site.ts e PrayerForm.tsx).
 *  Envio 100% automático, sem o visitante apertar "enviar",
 *  exigiria a WhatsApp Business API oficial (Meta/Twilio),
 *  com custo e aprovação — evolução futura, não implementada.
 * ============================================================
 */

const LIMITE_CORPO_BYTES = 8_192;
const NOME_MAX = 80;
const PEDIDO_MIN = 3;
const PEDIDO_MAX = 2_000;

/**
 * Rate limit simples por IP, em memória: no máximo 5 pedidos
 * a cada 10 minutos por IP.
 *
 * ⚠️ Limitação conhecida: em ambiente serverless (Vercel),
 * cada instância tem sua própria memória e instâncias são
 * recicladas — ou seja, o limite é uma barreira básica contra
 * spam, não uma garantia absoluta. Para algo mais forte no
 * futuro, usar um serviço como Upstash Redis / Vercel KV.
 */
const RATE_LIMITE = 5;
const RATE_JANELA_MS = 10 * 60 * 1_000;
const enviosPorIp = new Map<string, number[]>();

function excedeuRateLimit(ip: string): boolean {
  const agora = Date.now();
  const recentes = (enviosPorIp.get(ip) ?? []).filter(
    (t) => agora - t < RATE_JANELA_MS,
  );
  if (recentes.length >= RATE_LIMITE) {
    enviosPorIp.set(ip, recentes);
    return true;
  }
  recentes.push(agora);
  enviosPorIp.set(ip, recentes);
  if (enviosPorIp.size > 1_000) {
    for (const [chave, tempos] of enviosPorIp) {
      if (tempos.every((t) => agora - t >= RATE_JANELA_MS)) {
        enviosPorIp.delete(chave);
      }
    }
  }
  return false;
}

function ipDaRequisicao(request: Request): string {
  const encaminhado = request.headers.get("x-forwarded-for");
  if (encaminhado) return encaminhado.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "desconhecido";
}

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

type ResultadoValidacao =
  | { tipo: "ok"; pedido: PedidoOracao }
  | { tipo: "honeypot" }
  | { tipo: "invalido" };

function validar(corpo: unknown): ResultadoValidacao {
  if (typeof corpo !== "object" || corpo === null) return { tipo: "invalido" };
  const dados = corpo as Record<string, unknown>;

  if (typeof dados.website === "string" && dados.website.trim() !== "") {
    return { tipo: "honeypot" };
  }

  if (typeof dados.pedido !== "string") return { tipo: "invalido" };
  const pedido = dados.pedido.trim();
  if (pedido.length < PEDIDO_MIN || pedido.length > PEDIDO_MAX) {
    return { tipo: "invalido" };
  }

  let nome: string | null = null;
  if (dados.nome !== undefined && dados.nome !== null) {
    if (typeof dados.nome !== "string") return { tipo: "invalido" };
    const nomeLimpo = dados.nome.trim();
    if (nomeLimpo.length > NOME_MAX) return { tipo: "invalido" };
    nome = nomeLimpo.length > 0 ? nomeLimpo : null;
  }

  if (
    dados.contatoPastoral !== undefined &&
    typeof dados.contatoPastoral !== "boolean"
  ) {
    return { tipo: "invalido" };
  }

  return {
    tipo: "ok",
    pedido: { nome, pedido, contatoPastoral: dados.contatoPastoral === true },
  };
}

export async function POST(request: Request) {
  const tamanhoDeclarado = Number(request.headers.get("content-length") ?? 0);
  if (tamanhoDeclarado > LIMITE_CORPO_BYTES) {
    return erro("Pedido muito grande. Tente resumir a mensagem.", 413);
  }

  let texto: string;
  try {
    texto = await request.text();
  } catch {
    return erro("Não conseguimos receber o seu pedido. Tente novamente.", 400);
  }
  if (new TextEncoder().encode(texto).length > LIMITE_CORPO_BYTES) {
    return erro("Pedido muito grande. Tente resumir a mensagem.", 413);
  }

  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return erro("Não conseguimos receber o seu pedido. Tente novamente.", 400);
  }

  const resultado = validar(corpo);

  if (resultado.tipo === "honeypot") {
    return NextResponse.json({ ok: true }, { status: 201 });
  }
  if (resultado.tipo === "invalido") {
    return erro(
      "Escreva o seu pedido de oração (mínimo de 3 caracteres).",
      422,
    );
  }
  const pedido = resultado.pedido;

  if (excedeuRateLimit(ipDaRequisicao(request))) {
    return erro(
      "Você já enviou alguns pedidos há pouco. Aguarde alguns minutos e tente novamente.",
      429,
    );
  }

  const recebidoEm = new Date().toISOString();

  console.log(
    "[pedido-de-oracao] recebido",
    JSON.stringify({
      recebidoEm,
      temNome: pedido.nome !== null,
      tamanhoMensagem: pedido.pedido.length,
      contatoPastoral: pedido.contatoPastoral,
      bancoConfigurado: bancoConfigurado(),
    }),
  );

  try {
    const salvou = await salvarPedidoOracao(pedido);
    if (!salvou) {
      console.log(
        "[pedido-de-oracao] DATABASE_URL não configurada; pedido não salvo no banco.",
      );
    }
  } catch {
    console.error(
      "[pedido-de-oracao] Erro ao salvar no banco de dados (detalhes omitidos por privacidade).",
    );
  }

  const webhook = process.env.PRAYER_FORM_WEBHOOK_URL;
  if (webhook) {
    try {
      const resposta = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...pedido, recebidoEm }),
      });
      if (!resposta.ok) {
        console.error(
          "[pedido-de-oracao] Webhook respondeu com status",
          resposta.status,
        );
      }
    } catch {
      console.error("[pedido-de-oracao] Erro ao chamar o webhook.");
    }
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
