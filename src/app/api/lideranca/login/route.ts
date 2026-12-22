import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_SESSAO, criarTokenSessao, liderancaAtiva, opcoesCookieSessao, senhaCorreta } from "@/lib/auth";
import { criarRateLimit, erro, ipDaRequisicao, lerJson } from "@/lib/seguranca";

const rateLimit = criarRateLimit(5, 10 * 60 * 1_000);

export async function POST(request: Request) {
  if (!liderancaAtiva()) return erro("Área da liderança desativada.", 404);
  const leitura = await lerJson(request, 1_024, "Envio muito grande.");
  if (leitura.tipo === "erro") return leitura.resposta;
  if (leitura.tipo === "honeypot") return erro("Senha incorreta.", 401);
  if (rateLimit.excedeu(ipDaRequisicao(request))) {
    return erro("Muitas tentativas. Aguarde alguns minutos e tente novamente.", 429);
  }
  const senha = typeof leitura.corpo.senha === "string" ? leitura.corpo.senha : "";
  if (!senhaCorreta(senha)) return erro("Senha incorreta.", 401);
  const token = criarTokenSessao();
  if (!token) return erro("Área da liderança desativada.", 404);
  const jar = await cookies();
  jar.set(COOKIE_SESSAO, token, opcoesCookieSessao);
  return NextResponse.json({ ok: true });
}
