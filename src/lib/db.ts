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
        CREATE TABLE IF NOT EXISTS events (
          id BIGSERIAL PRIMARY KEY,
          titulo TEXT NOT NULL,
          descricao TEXT NOT NULL DEFAULT '',
          data DATE NOT NULL,
          hora_inicio TEXT NOT NULL,
          hora_fim TEXT,
          local TEXT,
          recorrencia TEXT NOT NULL DEFAULT 'nenhuma'
            CHECK (recorrencia IN ('nenhuma', 'semanal', 'mensal')),
          dia_semana INTEGER,
          semana_mes INTEGER,
          ativo BOOLEAN NOT NULL DEFAULT TRUE,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
          atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS gallery_photos (
          id BIGSERIAL PRIMARY KEY,
          url TEXT NOT NULL,
          pathname TEXT NOT NULL,
          legenda TEXT NOT NULL DEFAULT '',
          ordem INTEGER NOT NULL DEFAULT 0,
          ativa BOOLEAN NOT NULL DEFAULT TRUE,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS settings (
          chave TEXT PRIMARY KEY,
          valor JSONB NOT NULL,
          atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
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

export type RecorrenciaEvento = "nenhuma" | "semanal" | "mensal";

export type EventoPainel = {
  id: number;
  titulo: string;
  descricao: string;
  data: string;
  horaInicio: string;
  horaFim: string | null;
  local: string | null;
  recorrencia: RecorrenciaEvento;
  diaSemana: number | null;
  semanaMes: number | null;
  ativo: boolean;
};

export type EventoEntrada = Omit<EventoPainel, "id">;

function mapearEvento(l: Record<string, unknown>): EventoPainel {
  return {
    id: Number(l.id),
    titulo: String(l.titulo),
    descricao: String(l.descricao ?? ""),
    data: String(l.data).slice(0, 10),
    horaInicio: String(l.hora_inicio).slice(0, 5),
    horaFim: l.hora_fim ? String(l.hora_fim).slice(0, 5) : null,
    local: textoOuNull(l.local),
    recorrencia: (["nenhuma", "semanal", "mensal"].includes(String(l.recorrencia))
      ? String(l.recorrencia)
      : "nenhuma") as RecorrenciaEvento,
    diaSemana: l.dia_semana === null ? null : Number(l.dia_semana),
    semanaMes: l.semana_mes === null ? null : Number(l.semana_mes),
    ativo: l.ativo === true,
  };
}

const COLUNAS_EVENTO =
  "id, titulo, descricao, data::text AS data, hora_inicio, hora_fim, local, recorrencia, dia_semana, semana_mes, ativo";

export async function listarEventosPublicos(): Promise<EventoPainel[]> {
  const sql = conectar();
  if (!sql) return [];
  try {
    await garantirTabelas(sql);
    const linhas = await sql.query(
      `SELECT ${COLUNAS_EVENTO} FROM events WHERE ativo = TRUE ORDER BY data ASC, hora_inicio ASC LIMIT 50`,
    );
    return linhas.map(mapearEvento);
  } catch {
    return [];
  }
}

export async function listarEventosLideranca(): Promise<EventoPainel[]> {
  const sql = conectar();
  if (!sql) return [];
  await garantirTabelas(sql);
  const linhas = await sql.query(
    `SELECT ${COLUNAS_EVENTO} FROM events ORDER BY data ASC, hora_inicio ASC LIMIT 200`,
  );
  return linhas.map(mapearEvento);
}

export async function criarEvento(
  evento: EventoEntrada,
): Promise<EventoPainel | null> {
  const sql = conectar();
  if (!sql) return null;
  await garantirTabelas(sql);
  const linhas = await sql.query(
    `INSERT INTO events (titulo, descricao, data, hora_inicio, hora_fim, local, recorrencia, dia_semana, semana_mes, ativo)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING ${COLUNAS_EVENTO}`,
    [
      evento.titulo,
      evento.descricao,
      evento.data,
      evento.horaInicio,
      evento.horaFim,
      evento.local,
      evento.recorrencia,
      evento.diaSemana,
      evento.semanaMes,
      evento.ativo,
    ],
  );
  return linhas[0] ? mapearEvento(linhas[0]) : null;
}

export async function atualizarEvento(
  id: number,
  evento: EventoEntrada,
): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  const linhas = await sql.query(
    `UPDATE events SET titulo=$1, descricao=$2, data=$3, hora_inicio=$4,
       hora_fim=$5, local=$6, recorrencia=$7, dia_semana=$8, semana_mes=$9,
       ativo=$10, atualizado_em=now()
     WHERE id=$11 RETURNING id`,
    [
      evento.titulo,
      evento.descricao,
      evento.data,
      evento.horaInicio,
      evento.horaFim,
      evento.local,
      evento.recorrencia,
      evento.diaSemana,
      evento.semanaMes,
      evento.ativo,
      id,
    ],
  );
  return linhas.length > 0;
}

export async function excluirEvento(id: number): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  const linhas = await sql`DELETE FROM events WHERE id = ${id} RETURNING id`;
  return linhas.length > 0;
}

export type FotoPainel = {
  id: number;
  url: string;
  pathname: string;
  legenda: string;
  ordem: number;
  ativa: boolean;
  criadoEm: string;
};

function mapearFoto(l: Record<string, unknown>): FotoPainel {
  return {
    id: Number(l.id),
    url: String(l.url),
    pathname: String(l.pathname),
    legenda: String(l.legenda ?? ""),
    ordem: Number(l.ordem ?? 0),
    ativa: l.ativa === true,
    criadoEm: dataIso(l.criado_em),
  };
}

export async function listarFotosPublicas(): Promise<FotoPainel[]> {
  const sql = conectar();
  if (!sql) return [];
  try {
    await garantirTabelas(sql);
    const linhas = await sql`
      SELECT id, url, pathname, legenda, ordem, ativa, criado_em
      FROM gallery_photos WHERE ativa = TRUE
      ORDER BY ordem ASC, criado_em DESC LIMIT 60
    `;
    return linhas.map(mapearFoto);
  } catch {
    return [];
  }
}

export async function listarFotosLideranca(): Promise<FotoPainel[]> {
  const sql = conectar();
  if (!sql) return [];
  await garantirTabelas(sql);
  const linhas = await sql`
    SELECT id, url, pathname, legenda, ordem, ativa, criado_em
    FROM gallery_photos ORDER BY ordem ASC, criado_em DESC LIMIT 200
  `;
  return linhas.map(mapearFoto);
}

export async function criarFoto(foto: {
  url: string;
  pathname: string;
  legenda: string;
  ordem: number;
}): Promise<FotoPainel | null> {
  const sql = conectar();
  if (!sql) return null;
  await garantirTabelas(sql);
  const linhas = await sql`
    INSERT INTO gallery_photos (url, pathname, legenda, ordem, ativa)
    VALUES (${foto.url}, ${foto.pathname}, ${foto.legenda}, ${foto.ordem}, TRUE)
    RETURNING id, url, pathname, legenda, ordem, ativa, criado_em
  `;
  return linhas[0] ? mapearFoto(linhas[0]) : null;
}

export async function atualizarFoto(
  id: number,
  dados: { legenda: string; ordem: number; ativa: boolean },
): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  const linhas = await sql`
    UPDATE gallery_photos
    SET legenda = ${dados.legenda}, ordem = ${dados.ordem}, ativa = ${dados.ativa}
    WHERE id = ${id} RETURNING id
  `;
  return linhas.length > 0;
}

export async function excluirFoto(id: number): Promise<string | null> {
  const sql = conectar();
  if (!sql) return null;
  await garantirTabelas(sql);
  const linhas = await sql`
    DELETE FROM gallery_photos WHERE id = ${id} RETURNING pathname
  `;
  return linhas[0] ? String(linhas[0].pathname) : null;
}

export async function lerConfiguracoesSalvas(): Promise<unknown> {
  const sql = conectar();
  if (!sql) return null;
  try {
    await garantirTabelas(sql);
    const linhas = await sql`
      SELECT valor FROM settings WHERE chave = 'site' LIMIT 1
    `;
    return linhas[0]?.valor ?? null;
  } catch {
    return null;
  }
}

export async function salvarConfiguracoes(
  valor: Record<string, unknown>,
): Promise<boolean> {
  const sql = conectar();
  if (!sql) return false;
  await garantirTabelas(sql);
  await sql`
    INSERT INTO settings (chave, valor, atualizado_em)
    VALUES ('site', ${JSON.stringify(valor)}::jsonb, now())
    ON CONFLICT (chave) DO UPDATE
      SET valor = EXCLUDED.valor, atualizado_em = now()
  `;
  return true;
}
