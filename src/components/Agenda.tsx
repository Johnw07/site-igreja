"use client";

import { useSyncExternalStore } from "react";
import { eventos, site, urlSite, type EventoAgenda } from "@/data/site";

function dataNoMes(evento: EventoAgenda, ano: number, mes: number): Date {
  if (evento.semanaDoMes === -1) {
    const ultimoDia = new Date(ano, mes + 1, 0);
    const voltar = (ultimoDia.getDay() - evento.diaSemana + 7) % 7;
    return new Date(ano, mes, ultimoDia.getDate() - voltar, evento.hora, evento.minuto);
  }
  const primeiroDia = new Date(ano, mes, 1);
  const avancar = (evento.diaSemana - primeiroDia.getDay() + 7) % 7;
  const dia = 1 + avancar + (evento.semanaDoMes - 1) * 7;
  return new Date(ano, mes, dia, evento.hora, evento.minuto);
}

function proximaData(evento: EventoAgenda, agora: Date): Date {
  let data = dataNoMes(evento, agora.getFullYear(), agora.getMonth());
  if (data.getTime() <= agora.getTime()) {
    const proximoMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
    data = dataNoMes(evento, proximoMes.getFullYear(), proximoMes.getMonth());
  }
  return data;
}

function formatarData(data: Date): string {
  return data.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}

function formatarHora(data: Date): string {
  return `${String(data.getHours()).padStart(2, "0")}h${String(data.getMinutes()).padStart(2, "0")}`;
}

function baixarIcs(evento: EventoAgenda, inicio: Date) {
  const fim = new Date(inicio.getTime() + evento.duracaoMinutos * 60_000);
  const carimbo = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const escapar = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ministerio Boas Novas//Agenda//PT-BR",
    "BEGIN:VEVENT",
    `UID:${evento.id}-${inicio.getTime()}@site-igreja`,
    `DTSTAMP:${carimbo(new Date())}`,
    `DTSTART:${carimbo(inicio)}`,
    `DTEND:${carimbo(fim)}`,
    `SUMMARY:${escapar(`${evento.titulo} — ${site.nome}`)}`,
    `DESCRIPTION:${escapar(`${evento.descricao}\n${urlSite}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${evento.id}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

let cacheDia = "";
let cacheValor = "";

function lerDatas(): string {
  const agora = new Date();
  const dia = agora.toDateString();
  if (dia === cacheDia) return cacheValor;
  cacheDia = dia;
  cacheValor = eventos.map((evento) => `${evento.id}:${proximaData(evento, agora).getTime()}`).join("|");
  return cacheValor;
}

function assinar(avisar: () => void): () => void {
  const intervalo = setInterval(avisar, 60 * 60 * 1_000);
  return () => clearInterval(intervalo);
}

export default function Agenda() {
  const datas = useSyncExternalStore(assinar, lerDatas, () => "");
  const mapa = new Map(
    datas ? datas.split("|").map((parte) => {
      const [id, tempo] = parte.split(":");
      return [id, new Date(Number(tempo))] as const;
    }) : [],
  );
  const ordenados = [...eventos].sort((a, b) => {
    const da = mapa.get(a.id)?.getTime() ?? Infinity;
    const db = mapa.get(b.id)?.getTime() ?? Infinity;
    return da - db;
  });
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {ordenados.map((evento) => {
        const data = mapa.get(evento.id);
        return (
          <article key={evento.id} className="flex flex-col rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-200">
            <p className="text-sm font-bold uppercase tracking-widest text-sky-600">📅 {data ? formatarData(data) : "Calculando a próxima data..."}</p>
            <h3 className="mt-2 text-xl font-extrabold text-sky-950">{evento.titulo}</h3>
            {data && <p className="mt-1 font-bold text-sky-700">às {formatarHora(data)}</p>}
            <p className="mt-2 flex-1 leading-relaxed text-slate-600">{evento.descricao}</p>
            <button type="button" disabled={!data} onClick={() => data && baixarIcs(evento, data)} className="mt-5 rounded-full border-2 border-sky-600 px-5 py-2.5 font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white disabled:cursor-wait disabled:opacity-60">
              Adicionar ao calendário
            </button>
          </article>
        );
      })}
    </div>
  );
}
