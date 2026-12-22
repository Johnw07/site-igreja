import type { ConfiguracoesSite } from "@/lib/configuracoes";
import { DIAS_SEMANA } from "@/data/site";
import type { EventoEntrada } from "@/lib/db";
import { textoObrigatorio, textoOpcional } from "@/lib/seguranca";

const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizarWhatsAppOpcional(
  valor: unknown,
): string | null | undefined {
  if (valor === null || valor === undefined || valor === "") return null;
  if (typeof valor !== "string") return undefined;
  let digitos = valor.replace(/\D/g, "");
  if (!digitos) return null;
  if (digitos.startsWith("55") && digitos.length >= 12) {
    digitos = digitos.slice(2);
  }
  if (digitos.length !== 10 && digitos.length !== 11) return undefined;
  const ddd = Number(digitos.slice(0, 2));
  if (ddd < 11 || ddd > 99) return undefined;
  const numero = digitos.slice(2);
  if (numero.length === 9 && !numero.startsWith("9")) return undefined;
  return `55${digitos}`;
}

function urlOpcional(valor: unknown): string | null | undefined {
  const texto = textoOpcional(valor, 300);
  if (texto === undefined || texto === null) return texto;
  try {
    const url = new URL(texto.startsWith("http") ? texto : `https://${texto}`);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export type Resultado<T> =
  | { ok: true; valor: T }
  | { ok: false; erro: string };

export function validarEvento(
  corpo: Record<string, unknown>,
): Resultado<EventoEntrada> {
  const titulo = textoObrigatorio(corpo.titulo, 2, 120);
  const descricao = textoOpcional(corpo.descricao, 1_000);
  const local = textoOpcional(corpo.local, 200);
  const data = typeof corpo.data === "string" ? corpo.data : "";
  const horaInicio = typeof corpo.horaInicio === "string" ? corpo.horaInicio : "";
  const horaFimBruta =
    corpo.horaFim === null || corpo.horaFim === undefined || corpo.horaFim === ""
      ? null
      : corpo.horaFim;
  const recorrencia = corpo.recorrencia ?? "nenhuma";

  if (titulo === undefined) return { ok: false, erro: "Informe o título do evento." };
  if (descricao === undefined || local === undefined) {
    return { ok: false, erro: "Descrição ou local muito longo. Tente resumir." };
  }
  if (!DATA_RE.test(data) || Number.isNaN(Date.parse(`${data}T12:00:00`))) {
    return { ok: false, erro: "Informe a data do evento." };
  }
  if (!HORA_RE.test(horaInicio)) {
    return { ok: false, erro: "Informe a hora de início (ex.: 19:00)." };
  }
  if (
    horaFimBruta !== null &&
    (typeof horaFimBruta !== "string" || !HORA_RE.test(horaFimBruta))
  ) {
    return { ok: false, erro: "Hora de término inválida (ex.: 21:00)." };
  }
  const horaFim = horaFimBruta as string | null;
  if (horaFim && horaFim <= horaInicio) {
    return { ok: false, erro: "A hora de término precisa ser depois do início." };
  }
  if (
    recorrencia !== "nenhuma" &&
    recorrencia !== "semanal" &&
    recorrencia !== "mensal"
  ) {
    return { ok: false, erro: "Tipo de repetição inválido." };
  }
  const diaSemana = new Date(`${data}T12:00:00`).getDay();
  let semanaMes: number | null = null;
  if (recorrencia === "mensal") {
    const semana = Number(corpo.semanaMes);
    if (![1, 2, 3, 4, -1].includes(semana)) {
      return { ok: false, erro: "Escolha qual semana do mês o evento se repete." };
    }
    semanaMes = semana;
  }
  return {
    ok: true,
    valor: {
      titulo,
      descricao: descricao ?? "",
      data,
      horaInicio,
      horaFim,
      local,
      recorrencia,
      diaSemana: recorrencia === "nenhuma" ? null : diaSemana,
      semanaMes,
      ativo: corpo.ativo !== false,
    },
  };
}

export function validarConfiguracoes(
  corpo: Record<string, unknown>,
): Resultado<ConfiguracoesSite> {
  const nome = textoObrigatorio(corpo.nome, 2, 80);
  const subtitulo = textoOpcional(corpo.subtitulo, 80);
  const endereco = textoOpcional(corpo.endereco, 300);
  const telefoneExibicao = textoOpcional(corpo.telefoneExibicao, 30);
  const rotuloTia = textoOpcional(corpo.rotuloTia, 60);
  const rotuloTio = textoOpcional(corpo.rotuloTio, 60);
  const whatsappContato = normalizarWhatsAppOpcional(corpo.whatsappContato);
  const whatsappTia = normalizarWhatsAppOpcional(corpo.whatsappTia);
  const whatsappTio = normalizarWhatsAppOpcional(corpo.whatsappTio);
  const instagram = urlOpcional(corpo.instagram);
  const facebook = urlOpcional(corpo.facebook);

  if (nome === undefined) return { ok: false, erro: "Informe o nome da igreja." };
  if (
    subtitulo === undefined ||
    endereco === undefined ||
    telefoneExibicao === undefined ||
    rotuloTia === undefined ||
    rotuloTio === undefined
  ) {
    return { ok: false, erro: "Algum campo ficou muito longo. Tente resumir." };
  }
  if (whatsappContato === undefined) {
    return { ok: false, erro: "Confira o WhatsApp de contato: DDD + número." };
  }
  if (whatsappTia === undefined) {
    return { ok: false, erro: "Confira o WhatsApp da tia: DDD + número." };
  }
  if (whatsappTio === undefined) {
    return { ok: false, erro: "Confira o WhatsApp do tio: DDD + número." };
  }
  if (instagram === undefined || facebook === undefined) {
    return { ok: false, erro: "Confira os links das redes sociais." };
  }
  if (!Array.isArray(corpo.cultos) || corpo.cultos.length === 0 || corpo.cultos.length > 14) {
    return { ok: false, erro: "Cadastre pelo menos um horário de culto." };
  }

  const cultos: ConfiguracoesSite["cultos"] = [];
  for (const item of corpo.cultos) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, erro: "Confira os horários dos cultos." };
    }
    const c = item as Record<string, unknown>;
    const diaSemana = Number(c.diaSemana);
    const horario = typeof c.horario === "string" ? c.horario : "";
    const titulo = textoObrigatorio(c.titulo, 2, 80);
    const descricao = textoOpcional(c.descricao, 500);
    const detalhe = textoOpcional(c.detalhe, 200);
    if (
      !Number.isInteger(diaSemana) ||
      diaSemana < 0 ||
      diaSemana > 6 ||
      !HORA_RE.test(horario) ||
      titulo === undefined ||
      descricao === undefined ||
      detalhe === undefined
    ) {
      return { ok: false, erro: "Confira dia, hora e título de cada culto." };
    }
    const [hora, minuto] = horario.split(":").map(Number);
    cultos.push({
      id: `culto-${diaSemana}-${hora}-${minuto}-${cultos.length}`,
      dia: DIAS_SEMANA[diaSemana],
      diaSemana,
      hora,
      minuto,
      titulo,
      descricao: descricao ?? "",
      detalhe: detalhe ?? "",
    });
  }

  return {
    ok: true,
    valor: {
      nome,
      subtitulo: subtitulo ?? "",
      endereco,
      whatsappContato,
      telefoneExibicao,
      instagram,
      facebook,
      whatsappTia,
      whatsappTio,
      rotuloTia: rotuloTia ?? "Enviar também pelo WhatsApp",
      rotuloTio: rotuloTio ?? "Enviar também pelo WhatsApp",
      cultos,
    },
  };
}
