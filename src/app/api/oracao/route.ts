import { NextResponse } from "next/server";

/**
 * ============================================================
 *  API — Pedidos de Oração (POST /api/oracao)
 * ============================================================
 *  TODO (Joao): por enquanto esta rota apenas VALIDA o pedido e
 *  o REGISTRA NO LOG do servidor (visível nos logs da Vercel).
 *  Ela NÃO salva em banco de dados ainda.
 *
 *  Para ligar a um destino real, escolha uma opção:
 *  1) Webhook (mais fácil): crie um formulário no Formspree
 *     (ou Make/Zapier/n8n) e cadastre a URL dele na variável
 *     de ambiente PRAYER_FORM_WEBHOOK_URL (veja .env.example).
 *     Esta rota já envia o pedido para lá automaticamente.
 *  2) E-mail: usar um serviço como Resend e enviar para o
 *     e-mail da igreja a partir daqui.
 *  3) Banco de dados: salvar numa tabela (ex.: Supabase/Neon)
 *     e criar uma área restrita para a igreja ver os pedidos.
 *  4) WhatsApp: integrar a API oficial do WhatsApp Business.
 * ============================================================
 */

type PedidoOracao = {
  nome: string | null;
  pedido: string;
  contatoPastoral: boolean;
};

function validar(corpo: unknown): PedidoOracao | null {
  if (typeof corpo !== "object" || corpo === null) return null;
  const dados = corpo as Record<string, unknown>;

  const pedido = typeof dados.pedido === "string" ? dados.pedido.trim() : "";
  if (pedido.length < 3 || pedido.length > 2000) return null;

  const nomeBruto = typeof dados.nome === "string" ? dados.nome.trim() : "";
  const nome = nomeBruto.length > 0 ? nomeBruto.slice(0, 80) : null;

  return {
    nome,
    pedido,
    contatoPastoral: dados.contatoPastoral === true,
  };
}

export async function POST(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return NextResponse.json(
      { erro: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  const pedido = validar(corpo);
  if (!pedido) {
    return NextResponse.json(
      { erro: "Escreva o seu pedido de oração (mínimo de 3 caracteres)." },
      { status: 422 },
    );
  }

  const registro = { ...pedido, recebidoEm: new Date().toISOString() };

  // Registro temporário no log do servidor (logs da Vercel).
  console.log("[pedido-de-oracao]", JSON.stringify(registro));

  // Se um webhook estiver configurado, encaminha o pedido para ele.
  const webhook = process.env.PRAYER_FORM_WEBHOOK_URL;
  if (webhook) {
    try {
      const resposta = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registro),
      });
      if (!resposta.ok) {
        console.error(
          "[pedido-de-oracao] Webhook respondeu com status",
          resposta.status,
        );
      }
    } catch (erro) {
      // Não falha o envio para o visitante por causa do webhook;
      // o pedido já ficou registrado no log acima.
      console.error("[pedido-de-oracao] Erro ao chamar o webhook:", erro);
    }
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
