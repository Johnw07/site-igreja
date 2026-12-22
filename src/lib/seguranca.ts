import { NextResponse } from "next/server";

export function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

export function ipDaRequisicao(request: Request): string {
  const encaminhado = request.headers.get("x-forwarded-for");
  if (encaminhado) return encaminhado.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "desconhecido";
}

export function criarRateLimit(limite: number, janelaMs: number) {
  const enviosPorIp = new Map<string, number[]>();
  return {
    excedeu(ip: string): boolean {
      const agora = Date.now();
      const recentes = (enviosPorIp.get(ip) ?? []).filter(
        (t) => agora - t < janelaMs,
      );
      if (recentes.length >= limite) {
        enviosPorIp.set(ip, recentes);
        return true;
      }
      recentes.push(agora);
      enviosPorIp.set(ip, recentes);
      if (enviosPorIp.size > 1_000) {
        for (const [chave, tempos] of enviosPorIp) {
          if (tempos.every((t) => agora - t >= janelaMs)) enviosPorIp.delete(chave);
        }
      }
      return false;
    },
  };
}

type LeituraJson =
  | { tipo: "ok"; corpo: Record<string, unknown> }
  | { tipo: "honeypot" }
  | { tipo: "erro"; resposta: NextResponse };

export async function lerJson(
  request: Request,
  limiteBytes: number,
  mensagemGrande: string,
): Promise<LeituraJson> {
  const tamanhoDeclarado = Number(request.headers.get("content-length") ?? 0);
  if (tamanhoDeclarado > limiteBytes) {
    return { tipo: "erro", resposta: erro(mensagemGrande, 413) };
  }
  let texto: string;
  try {
    texto = await request.text();
  } catch {
    return { tipo: "erro", resposta: erro("Não conseguimos receber o envio. Tente novamente.", 400) };
  }
  if (new TextEncoder().encode(texto).length > limiteBytes) {
    return { tipo: "erro", resposta: erro(mensagemGrande, 413) };
  }
  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return { tipo: "erro", resposta: erro("Não conseguimos receber o envio. Tente novamente.", 400) };
  }
  if (typeof corpo !== "object" || corpo === null) {
    return { tipo: "erro", resposta: erro("Não conseguimos receber o envio. Tente novamente.", 400) };
  }
  const dados = corpo as Record<string, unknown>;
  if (typeof dados.website === "string" && dados.website.trim() !== "") {
    return { tipo: "honeypot" };
  }
  return { tipo: "ok", corpo: dados };
}

export function textoOpcional(
  valor: unknown,
  maximo: number,
): string | null | undefined {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== "string") return undefined;
  const limpo = valor.trim();
  if (limpo.length > maximo) return undefined;
  return limpo.length > 0 ? limpo : null;
}

export function textoObrigatorio(
  valor: unknown,
  minimo: number,
  maximo: number,
): string | undefined {
  if (typeof valor !== "string") return undefined;
  const limpo = valor.trim();
  if (limpo.length < minimo || limpo.length > maximo) return undefined;
  return limpo;
}
