import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE_SESSAO = "lideranca_sessao";
const VALIDADE_MS = 7 * 24 * 60 * 60 * 1_000;

function senhaConfigurada(): string | null {
  const senha = process.env.ADMIN_PASSWORD;
  return senha && senha.length >= 8 ? senha : null;
}

export function liderancaAtiva(): boolean {
  return senhaConfigurada() !== null;
}

export function senhaCorreta(tentativa: string): boolean {
  const senha = senhaConfigurada();
  if (!senha) return false;
  const a = Buffer.from(tentativa);
  const b = Buffer.from(senha);
  if (a.length !== b.length) {
    timingSafeEqual(b, b);
    return false;
  }
  return timingSafeEqual(a, b);
}

function assinar(payload: string, senha: string): string {
  return createHmac("sha256", senha).update(payload).digest("base64url");
}

export function criarTokenSessao(): string | null {
  const senha = senhaConfigurada();
  if (!senha) return null;
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + VALIDADE_MS }),
  ).toString("base64url");
  return `${payload}.${assinar(payload, senha)}`;
}

function tokenValido(token: string | undefined): boolean {
  const senha = senhaConfigurada();
  if (!senha || !token) return false;
  const [payload, assinatura] = token.split(".");
  if (!payload || !assinatura) return false;
  const esperada = assinar(payload, senha);
  const a = Buffer.from(assinatura);
  const b = Buffer.from(esperada);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const dados = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: unknown };
    return typeof dados.exp === "number" && dados.exp > Date.now();
  } catch {
    return false;
  }
}

export async function estaLogado(): Promise<boolean> {
  const jar = await cookies();
  return tokenValido(jar.get(COOKIE_SESSAO)?.value);
}

export const opcoesCookieSessao = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: Math.floor(VALIDADE_MS / 1_000),
};
