import {
  contato,
  cultos,
  DIAS_SEMANA,
  site,
  whatsappOracao,
  type Culto,
} from "@/data/site";
import { lerConfiguracoesSalvas } from "@/lib/db";

export type ConfiguracoesSite = {
  nome: string;
  subtitulo: string;
  endereco: string | null;
  whatsappContato: string | null;
  telefoneExibicao: string | null;
  instagram: string | null;
  facebook: string | null;
  whatsappTia: string | null;
  whatsappTio: string | null;
  rotuloTia: string;
  rotuloTio: string;
  cultos: Culto[];
};

export function configuracoesPadrao(): ConfiguracoesSite {
  return {
    nome: site.nome,
    subtitulo: site.subtitulo,
    endereco: contato.endereco,
    whatsappContato: contato.whatsapp
      ? `55${contato.whatsapp.replace(/\D/g, "").replace(/^55/, "")}`
      : null,
    telefoneExibicao: contato.telefoneExibicao,
    instagram: contato.instagram,
    facebook: contato.facebook,
    whatsappTia: whatsappOracao.whatsappTia,
    whatsappTio: whatsappOracao.whatsappTio,
    rotuloTia: whatsappOracao.rotuloTia,
    rotuloTio: whatsappOracao.rotuloTio,
    cultos: cultos.map((c) => ({ ...c })),
  };
}

function texto(valor: unknown, padrao: string): string {
  return typeof valor === "string" && valor.trim() ? valor.trim() : padrao;
}

function textoNulo(valor: unknown): string | null {
  return typeof valor === "string" && valor.trim() ? valor.trim() : null;
}

function cultoValido(valor: unknown): Culto | null {
  if (typeof valor !== "object" || valor === null) return null;
  const c = valor as Record<string, unknown>;
  const diaSemana = Number(c.diaSemana);
  const hora = Number(c.hora);
  const minuto = Number(c.minuto);
  if (
    !Number.isInteger(diaSemana) ||
    diaSemana < 0 ||
    diaSemana > 6 ||
    !Number.isInteger(hora) ||
    hora < 0 ||
    hora > 23 ||
    !Number.isInteger(minuto) ||
    minuto < 0 ||
    minuto > 59 ||
    typeof c.titulo !== "string" ||
    !c.titulo.trim()
  ) {
    return null;
  }
  return {
    id:
      typeof c.id === "string" && c.id.trim()
        ? c.id.trim()
        : `culto-${diaSemana}-${hora}-${minuto}`,
    dia: DIAS_SEMANA[diaSemana],
    diaSemana,
    hora,
    minuto,
    titulo: c.titulo.trim(),
    descricao: typeof c.descricao === "string" ? c.descricao.trim() : "",
    detalhe: typeof c.detalhe === "string" ? c.detalhe.trim() : "",
  };
}

export async function lerConfiguracoes(): Promise<ConfiguracoesSite> {
  const padrao = configuracoesPadrao();
  const salvo = await lerConfiguracoesSalvas();
  if (typeof salvo !== "object" || salvo === null) return padrao;
  const s = salvo as Record<string, unknown>;
  const cultosSalvos = Array.isArray(s.cultos)
    ? s.cultos.map(cultoValido).filter((c): c is Culto => c !== null)
    : [];

  return {
    nome: texto(s.nome, padrao.nome),
    subtitulo: texto(s.subtitulo, padrao.subtitulo),
    endereco: textoNulo(s.endereco),
    whatsappContato: textoNulo(s.whatsappContato),
    telefoneExibicao: textoNulo(s.telefoneExibicao),
    instagram: textoNulo(s.instagram),
    facebook: textoNulo(s.facebook),
    whatsappTia: textoNulo(s.whatsappTia),
    whatsappTio: textoNulo(s.whatsappTio),
    rotuloTia: texto(s.rotuloTia, padrao.rotuloTia),
    rotuloTio: texto(s.rotuloTio, padrao.rotuloTio),
    cultos: cultosSalvos.length > 0 ? cultosSalvos : padrao.cultos,
  };
}

export function formatarTelefone(digitos: string): string {
  const d = digitos.replace(/\D/g, "").replace(/^55/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return digitos;
}
