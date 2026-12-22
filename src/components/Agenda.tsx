"use client";

import { useSyncExternalStore } from "react";
import { eventos as eventosExemplo, urlSite } from "@/data/site";
import type { EventoPainel } from "@/lib/db";

type EventoExibicao = {
  id: string;
  titulo: string;
  descricao: string;
  local: string | null;
  proximaIso: string | null;
  duracaoMinutos: number;
  exemplo?: {
    diaSemana: number;
    semanaDoMes: number;
    hora: number;
    minuto: number;
  };
};

function dataNoMes(
  diaSemana: number,
  semanaDoMes: number,
  hora: number,
  minuto: number,
  ano: number,
  mes: number,
): Date {
  if (semanaDoMes === -1) {
    const ultimoDia = new Date(ano, mes + 1, 0);
    const voltar = (ultimoDia.getDay() - diaSemana + 7) % 7;
    return new Date(ano, mes, ultimoDia.getDate() - voltar, hora, minuto);
  }
  const primeiroDia = new Date(ano, mes, 1);
  const avancar = (diaSemana - primeiroDia.getDay() + 7) % 7;
  const dia = 1 + avancar + (semanaDoMes - 1) * 7;
  return new Date(ano, mes, dia, hora, minuto);
}

function proximaDoPainel(evento: EventoPainel, agora: Date): Date | null {
  const [hora, minuto] = evento.horaInicio.split(":").map(Number);
  const [ano, mes, dia] = evento.data.split("-").map(Number);
  const base = new Date(ano, mes - 1, dia, hora, minuto);
  if (evento.recorrencia === "nenhuma") {
    const fimDoDia = new Date(base);
    fimDoDia.setHours(23, 59, 59, 999);
    return fimDoDia >= agora ? base : null;
  }
  if (evento.recorrencia === "semanal") {
    const data = new Date(agora);
    data.setHours(hora, minuto, 0, 0);
    let dias = ((evento.diaSemana ?? base.getDay()) - agora.getDay() + 7) % 7;
    if (dias === 0 && data.getTime() <= agora.getTime()) dias = 7;
    data.setDate(data.getDate() + dias);
    if (data < base) {
      const semanas = Math.ceil((base.getTime() - data.getTime()) / (7 * 86_400_000));
      data.setDate(data.getDate() + semanas * 7);
    }
    return data;
  }
  const diaSemana = evento.diaSemana ?? base.getDay();
  const semanaMes = evento.semanaMes ?? 1;
  let data = dataNoMes(
    diaSemana,
    semanaMes,
    hora,
    minuto,
    agora.getFullYear(),
    agora.getMonth(),
  );
  if (data.getTime() <= agora.getTime() || data < base) {
    const proximoMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
    data = dataNoMes(
      diaSemana,
      semanaMes,
      hora,
      minuto,
      proximoMes.getFullYear(),
      proximoMes.getMonth(),
    );
    if (data < base) {
      const mesBase = new Date(base.getFullYear(), base.getMonth(), 1);
      data = dataNoMes(
        diaSemana,
        semanaMes,
        hora,
        minuto,
        mesBase.getFullYear(),
        mesBase.getMonth(),
      );
      if (data < base) {
        const seguinte = new Date(base.getFullYear(), base.getMonth() + 1, 1);
        data = dataNoMes(
          diaSemana,
          semanaMes,
          hora,
          minuto,
          seguinte.getFullYear(),
          seguinte.getMonth(),
        );
      }
    }
  }
  return data;
}

function duracaoDoPainel(evento: EventoPainel): number {
  if (!evento.horaFim) return 120;
  const [hi, mi] = evento.horaInicio.split(":").map(Number);
  const [hf, mf] = evento.horaFim.split(":").map(Number);
  const duracao = hf * 60 + mf - (hi * 60 + mi);
  return duracao > 0 ? duracao : 120;
}

function formatarData(data: Date): string {
  return data.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function formatarHora(data: Date): string {
  return `${String(data.getHours()).padStart(2, "0")}h${String(data.getMinutes()).padStart(2, "0")}`;
}

function baixarIcs(evento: EventoExibicao, inicio: Date, nomeIgreja: string) {
  const fim = new Date(inicio.getTime() + evento.duracaoMinutos * 60_000);
  const carimbo = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const escapar = (texto: string) =>
    texto
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\n/g, "\\n");
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ministerio Boas Novas//Agenda//PT-BR",
    "BEGIN:VEVENT",
    `UID:${evento.id}-${inicio.getTime()}@site-igreja`,
    `DTSTAMP:${carimbo(new Date())}`,
    `DTSTART:${carimbo(inicio)}`,
    `DTEND:${carimbo(fim)}`,
    `SUMMARY:${escapar(`${evento.titulo} — ${nomeIgreja}`)}`,
    `DESCRIPTION:${escapar(`${evento.descricao}\n${urlSite}`)}`,
  ];
  if (evento.local) linhas.push(`LOCATION:${escapar(evento.local)}`);
  linhas.push("END:VEVENT", "END:VCALENDAR");
  const blob = new Blob([linhas.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${evento.id}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

let cacheDia = "";
let cacheValor = "";
let cacheChave = "";

function lerDatas(eventos: EventoExibicao[]): string {
  const agora = new Date();
  const dia = agora.toDateString();
  const chave = eventos.map((evento) => evento.id).join(",");
  if (dia === cacheDia && chave === cacheChave) return cacheValor;
  cacheDia = dia;
  cacheChave = chave;
  cacheValor = eventos
    .map((evento) => {
      if (evento.proximaIso) {
        return `${evento.id}:${new Date(evento.proximaIso).getTime()}`;
      }
      if (evento.exemplo) {
        const { diaSemana, semanaDoMes, hora, minuto } = evento.exemplo;
        let data = dataNoMes(
          diaSemana,
          semanaDoMes,
          hora,
          minuto,
          agora.getFullYear(),
          agora.getMonth(),
        );
        if (data.getTime() <= agora.getTime()) {
          const proximoMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
          data = dataNoMes(
            diaSemana,
            semanaDoMes,
            hora,
            minuto,
            proximoMes.getFullYear(),
            proximoMes.getMonth(),
          );
        }
        return `${evento.id}:${data.getTime()}`;
      }
      return `${evento.id}:0`;
    })
    .join("|");
  return cacheValor;
}

function assinar(avisar: () => void): () => void {
  const intervalo = setInterval(avisar, 60 * 60 * 1_000);
  return () => clearInterval(intervalo);
}

export default function Agenda({
  eventosBanco,
  nomeIgreja,
}: {
  eventosBanco: EventoPainel[];
  nomeIgreja: string;
}) {
  const agora = new Date();
  const doBanco: EventoExibicao[] = eventosBanco
    .map((evento): EventoExibicao | null => {
      const proxima = proximaDoPainel(evento, agora);
      return proxima
        ? {
            id: `evento-${evento.id}`,
            titulo: evento.titulo,
            descricao: evento.descricao,
            local: evento.local,
            proximaIso: proxima.toISOString(),
            duracaoMinutos: duracaoDoPainel(evento),
          }
        : null;
    })
    .filter((evento): evento is EventoExibicao => evento !== null);
  const exibicao: EventoExibicao[] =
    doBanco.length > 0
      ? doBanco
      : eventosExemplo.map((evento) => ({
          id: evento.id,
          titulo: evento.titulo,
          descricao: evento.descricao,
          local: null,
          proximaIso: null,
          duracaoMinutos: evento.duracaoMinutos,
          exemplo: {
            diaSemana: evento.diaSemana,
            semanaDoMes: evento.semanaDoMes,
            hora: evento.hora,
            minuto: evento.minuto,
          },
        }));
  const datas = useSyncExternalStore(assinar, () => lerDatas(exibicao), () => "");
  const mapa = new Map(
    datas
      ? datas.split("|").map((parte) => {
          const [id, tempo] = parte.split(":");
          return [id, new Date(Number(tempo))] as const;
        })
      : [],
  );
  const ordenados = [...exibicao]
    .sort((a, b) => (mapa.get(a.id)?.getTime() ?? Infinity) - (mapa.get(b.id)?.getTime() ?? Infinity))
    .slice(0, 9);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {ordenados.map((evento) => {
        const data = mapa.get(evento.id);
        const dataValida = data && data.getTime() > 0 ? data : null;
        return (
          <article
            key={evento.id}
            className="flex flex-col rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-200"
          >
            <p className="text-sm font-bold uppercase tracking-widest text-sky-600">
              📅 {dataValida ? formatarData(dataValida) : "Calculando a próxima data..."}
            </p>
            <h3 className="mt-2 text-xl font-extrabold text-sky-950">{evento.titulo}</h3>
            {dataValida && (
              <p className="mt-1 font-bold text-sky-700">
                às {formatarHora(dataValida)}
                {evento.local ? ` • ${evento.local}` : ""}
              </p>
            )}
            <p className="mt-2 flex-1 leading-relaxed text-slate-600">{evento.descricao}</p>
            <button
              type="button"
              disabled={!dataValida}
              onClick={() => dataValida && baixarIcs(evento, dataValida, nomeIgreja)}
              className="mt-5 rounded-full border-2 border-sky-600 px-5 py-2.5 font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white disabled:cursor-wait disabled:opacity-60"
            >
              Adicionar ao calendário
            </button>
          </article>
        );
      })}
    </div>
  );
}
