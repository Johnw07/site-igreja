import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { estaLogado } from "@/lib/auth";
import { moderarTestemunho } from "@/lib/db";
import { erro, lerJson } from "@/lib/seguranca";

export async function POST(request: Request) {
  if (!(await estaLogado())) return erro("Não autorizado.", 401);
  const leitura = await lerJson(request, 1_024, "Envio muito grande.");
  if (leitura.tipo !== "ok") return erro("Não conseguimos processar. Tente novamente.", 400);
  const { id, aprovar } = leitura.corpo;
  if (
    typeof id !== "number" ||
    !Number.isInteger(id) ||
    id <= 0 ||
    typeof aprovar !== "boolean"
  ) {
    return erro("Não conseguimos processar. Tente novamente.", 422);
  }
  try {
    const feito = await moderarTestemunho(id, aprovar);
    if (!feito) return erro("Testemunho não encontrado ou já moderado.", 404);
  } catch {
    console.error("[lideranca] Erro ao moderar testemunho.");
    return erro("Erro ao moderar. Tente novamente.", 500);
  }
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
