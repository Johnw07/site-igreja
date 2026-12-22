import { NextResponse } from "next/server";
import { marcarPedidoAtendido } from "@/lib/db";
import { criarRateLimit, erro, ipDaRequisicao, lerJson } from "@/lib/seguranca";

const LIMITE_CORPO_BYTES = 1_024;
const rateLimit = criarRateLimit(10, 10 * 60 * 1_000);

export async function POST(request: Request) {
  const leitura = await lerJson(request, LIMITE_CORPO_BYTES, "Envio muito grande.");
  if (leitura.tipo === "erro") return leitura.resposta;
  if (leitura.tipo === "honeypot") return NextResponse.json({ ok: true });
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitas tentativas. Aguarde alguns minutos e tente novamente.", 429);
  }
  const codigo =
    typeof leitura.corpo.codigo === "string"
      ? leitura.corpo.codigo.trim().toUpperCase().replace(/[^A-Z0-9]/g, "")
      : "";
  if (codigo.length === 6) {
    try {
      await marcarPedidoAtendido(codigo);
    } catch {
      console.error("[acompanhamento] Erro ao registrar (detalhes omitidos por privacidade).");
    }
  }
  return NextResponse.json({
    ok: true,
    mensagem: "Obrigado por compartilhar! Se o código estiver correto, registramos que o seu pedido foi atendido. Deus seja louvado! 🙏",
  });
}
