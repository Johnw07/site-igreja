import { randomInt } from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export type PedidoOracao = {
  nome: string | null;
  pedido: string;
  contatoPastoral: boolean;
};

export type Visita = {
  nome: string;
  whatsapp: string;
  culto: string;
  mensagem: string | null;
};

export type TestemunhoEnvio = {
  nome: string | null;
  texto: string;
};

export function bancoConfigurado(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

type Sql = NeonQueryFunction<false, false>;

function conectar(): Sql | null {
  const url = process.env.DATABASE_URL;
  return url ? neon(url) : null;
}

let tabelasProntas: Promise<void> | null = null;

function garantirTabelas(sql: Sql): Promise<void> {
  if (!tabelasProntas) {
    tabelasProntas = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS prayer_requests (
          id BIGSERIAL PRIMARY KEY,
          nome TEXT,
          mensagem TEXT NOT NULL,
          contato_pastoral BOOLEAN NOT NULL DEFAULT FALSE,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`ALTER TABLE prayer_requests ADD COLUMN IF NOT EXISTS codigo TEXT`;
      await sql`ALTER TABLE prayer_requests ADD COLUMN IF NOT EXISTS atendido_em TIMESTAMPTZ`;
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS prayer_requests_codigo_idx
        ON prayer_requests (codigo) WHERE codigo IS NOT NULL
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS visits (
          id BIGSERIAL PRIMARY KEY,
          nome TEXT NOT NULL,
          whatsapp TEXT NOT NULL,
          culto TEXT NOT NULL,
          mensagem TEXT,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS testimonies (
          id BIGSERIAL PRIMARY KEY,
          nome TEXT,
          texto TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pendente'
            CHECK (status IN ('pendente', 'aprovado', 'rejeitado')),
          criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
          moderado_em TIMESTAMPTZ
        )
      `;
    })().catch((erro) => {
      tabelasProntas = null;
      throw erro;
    });
  }
  return tabelasProntas;
}

const ALFABETO_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function gerarCodigo(): string {
  let codigo = "";
  for (let i = 0; i < 6; i++) {
    codigo += ALFABETO_CODIGO[randomInt(ALFABETO_CODIGO.length)];
  }
  return codigo;
}

export async function salvarPedidoOracao(
  pedido: PedidoOracao,
): Promise<string | null> {
  const sql = conectar();
  if (!sql) return null;
  await garantirTabelas(sql);

  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = gerarCodigo();
    try {
      await sql`
        INSERT INTO prayer_requests (nome, mensagem, contato_pastoral, codigo)
        VALUES (${pedido.nome}, ${pedido.pedido}, ${pedido.contatoPastoral}, ${codigo})
      `;
      return codigo;
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : "";
      if (!mensagem.includes("prayer_requests_codigo_idx")) throw erro;
    }
  }
  throw new Error("Não foi possível gerar o código de acompanhamento.");
}

export async function marcarPedidoAtendido(codigo: string): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  const linhas = await sql`
    UPDATE prayer_requests
    SET atendido_em = COALESCE(atendido_em, now())
    WHERE codigo = ${codigo}
    RETURNING id
  `;
  return linhas.length > 0;
}

export async function salvarVisita(visita: Visita): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  await sql`
    INSERT INTO visits (nome, whatsapp, culto, mensagem)
    VALUES (${visita.nome}, ${visita.whatsapp}, ${visita.culto}, ${visita.mensagem})
  `;
  return true;
}

export async function salvarTestemunho(
  testemunho: TestemunhoEnvio,
): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  await sql`
    INSERT INTO testimonies (nome, texto, status)
    VALUES (${testemunho.nome}, ${testemunho.texto}, 'pendente')
  `;
  return true;
}

export type TestemunhoPublico = { nome: string; texto: string };

export async function listarTestemunhosAprovados(): Promise<TestemunhoPublico[]> {
  const sql = conectar();
  if (!sql) return [];
  try {
    await garantirTabelas(sql);
    const linhas = await sql`
      SELECT nome, texto FROM testimonies
      WHERE status = 'aprovado'
      ORDER BY moderado_em DESC NULLS LAST, criado_em DESC
      LIMIT 12
    `;
    return linhas.map((l) => ({
      nome: typeof l.nome === "string" && l.nome ? l.nome : "Anônimo",
      texto: String(l.texto),
    }));
  } catch {
    return [];
  }
}

export type PedidoLideranca = {
  id: number;
  nome: string | null;
  mensagem: string;
  contatoPastoral: boolean;
  codigo: string | null;
  atendidoEm: string | null;
  criadoEm: string;
};

export type VisitaLideranca = {
  id: number;
  nome: string;
  whatsapp: string;
  culto: string;
  mensagem: string | null;
  criadoEm: string;
};

export type TestemunhoPendente = {
  id: number;
  nome: string | null;
  texto: string;
  criadoEm: string;
};

function textoOuNull(valor: unknown): string | null {
  return typeof valor === "string" && valor ? valor : null;
}

function dataIso(valor: unknown): string {
  return valor instanceof Date ? valor.toISOString() : String(valor ?? "");
}

export async function listarPedidosLideranca(): Promise<PedidoLideranca[]> {
  const sql = conectar();
  if (!sql) return [];
  await garantirTabelas(sql);
  const linhas = await sql`
    SELECT id, nome, mensagem, contato_pastoral, codigo, atendido_em, criado_em
    FROM prayer_requests ORDER BY criado_em DESC LIMIT 100
  `;
  return linhas.map((l) => ({
    id: Number(l.id),
    nome: textoOuNull(l.nome),
    mensagem: String(l.mensagem),
    contatoPastoral: l.contato_pastoral === true,
    codigo: textoOuNull(l.codigo),
    atendidoEm: l.atendido_em ? dataIso(l.atendido_em) : null,
    criadoEm: dataIso(l.criado_em),
  }));
}

export async function listarVisitasLideranca(): Promise<VisitaLideranca[]> {
  const sql = conectar();
  if (!sql) return [];
  await garantirTabelas(sql);
  const linhas = await sql`
    SELECT id, nome, whatsapp, culto, mensagem, criado_em
    FROM visits ORDER BY criado_em DESC LIMIT 100
  `;
  return linhas.map((l) => ({
    id: Number(l.id),
    nome: String(l.nome),
    whatsapp: String(l.whatsapp),
    culto: String(l.culto),
    mensagem: textoOuNull(l.mensagem),
    criadoEm: dataIso(l.criado_em),
  }));
}

export async function listarTestemunhosPendentes(): Promise<TestemunhoPendente[]> {
  const sql = conectar();
  if (!sql) return [];
  await garantirTabelas(sql);
  const linhas = await sql`
    SELECT id, nome, texto, criado_em FROM testimonies
    WHERE status = 'pendente' ORDER BY criado_em ASC LIMIT 100
  `;
  return linhas.map((l) => ({
    id: Number(l.id),
    nome: textoOuNull(l.nome),
    texto: String(l.texto),
    criadoEm: dataIso(l.criado_em),
  }));
}

export async function moderarTestemunho(
  id: number,
  aprovar: boolean,
): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  const linhas = await sql`
    UPDATE testimonies
    SET status = ${aprovar ? "aprovado" : "rejeitado"}, moderado_em = now()
    WHERE id = ${id} AND status = 'pendente'
    RETURNING id
  `;
  return linhas.length > 0;
}
