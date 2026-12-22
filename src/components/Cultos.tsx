"use client";

import { useSyncExternalStore } from "react";
import { cultos, type Culto } from "@/data/site";

/** Calcula a próxima ocorrência de um culto a partir de agora. */
function proximaOcorrencia(culto: Culto, agora: Date): Date {
  const data = new Date(agora);
  data.setHours(culto.hora, culto.minuto, 0, 0);
  let dias = (culto.diaSemana - agora.getDay() + 7) % 7;
  if (dias === 0 && data.getTime() <= agora.getTime()) dias = 7;
  data.setDate(data.getDate() + dias);
  return data;
}

function formatarHorario(culto: Culto): string {
  const h = String(culto.hora).padStart(2, "0");
  const m = String(culto.minuto).padStart(2, "0");
  return `${h}h${m}`;
}

/**
 * O próximo culto depende do relógio de quem visita, então é lido
 * no cliente (useSyncExternalStore): no servidor retorna vazio e,
 * ao hidratar, mostra o destaque correto, atualizando a cada minuto.
 */
let cacheMinuto = -1;
let cacheValor = "";
let cacheChave = "";

function lerProximoCulto(cultosAtuais: Culto[]): string {
  const agora = new Date();
  const minuto = Math.floor(agora.getTime() / 60000);
  const chave = cultosAtuais.map((culto) => culto.id).join(",");
  if (minuto === cacheMinuto && chave === cacheChave) return cacheValor;
  cacheMinuto = minuto;
  cacheChave = chave;

  const ordenados = cultosAtuais
    .map((culto) => ({ culto, data: proximaOcorrencia(culto, agora) }))
    .sort((a, b) => a.data.getTime() - b.data.getTime());
  const proximo = ordenados[0];
  if (!proximo) {
    cacheValor = "";
    return cacheValor;
  }
  const hoje = proximo.data.toDateString() === agora.toDateString();
  const rotulo = hoje
    ? `Hoje, ${proximo.culto.dia.toLowerCase()}, às ${formatarHorario(proximo.culto)}`
    : `${proximo.culto.dia}, às ${formatarHorario(proximo.culto)}`;
  cacheValor = `${proximo.culto.id}|${rotulo}`;
  return cacheValor;
}

function assinarRelogio(avisar: () => void): () => void {
  const intervalo = setInterval(avisar, 60000);
  return () => clearInterval(intervalo);
}

export default function Cultos({ cultos: listaCultos = cultos }: { cultos?: Culto[] }) {
  const proximo = useSyncExternalStore(
    assinarRelogio,
    () => lerProximoCulto(listaCultos),
    () => "",
  );
  const [proximoId, rotuloProximo] = proximo ? proximo.split("|") : [null, ""];

  return (
    <div>
      {rotuloProximo && (
        <p className="mx-auto mb-10 w-fit rounded-full bg-sky-100 px-5 py-2 text-sm font-bold text-sky-800">
          Próximo culto: {rotuloProximo}
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-3">
        {listaCultos.map((culto) => {
          const ehProximo = culto.id === proximoId;
          return (
            <article
              key={culto.id}
              className={`relative rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-200 ${
                ehProximo ? "ring-2 ring-sky-500" : "ring-sky-100"
              }`}
            >
              {ehProximo && (
                <span className="absolute -top-3 right-6 rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white shadow">
                  Próximo Culto
                </span>
              )}
              <p className="text-sm font-bold uppercase tracking-widest text-sky-600">
                {culto.dia}
              </p>
              <p className="mt-2 text-4xl font-extrabold tracking-tight text-sky-950">
                {formatarHorario(culto)}
              </p>
              <h3 className="mt-3 text-xl font-bold text-sky-900">{culto.titulo}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{culto.descricao}</p>
              <p className="mt-4 border-t border-sky-100 pt-4 text-sm font-semibold text-sky-700">
                {culto.detalhe}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
