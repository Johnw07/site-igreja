"use client";

import { useSyncExternalStore } from "react";
import { cultos, site, urlSite, type Culto } from "@/data/site";

function proximaOcorrencia(culto: Culto, agora: Date): Date {
  const data = new Date(agora);
  data.setHours(culto.hora, culto.minuto, 0, 0);
  let dias = (culto.diaSemana - agora.getDay() + 7) % 7;
  if (dias === 0 && data.getTime() <= agora.getTime()) dias = 7;
  data.setDate(data.getDate() + dias);
  return data;
}

let cacheMinuto = -1;
let cacheValor = "";
let cacheChave = "";

function lerConvite(cultosAtuais: Culto[], igreja: string): string {
  const agora = new Date();
  const minuto = Math.floor(agora.getTime() / 60000);
  const chave = `${igreja}|${cultosAtuais.map((c) => c.id).join(",")}`;
  if (minuto === cacheMinuto && chave === cacheChave) return cacheValor;
  cacheMinuto = minuto;
  cacheChave = chave;
  const proximo = cultosAtuais.map((culto) => ({ culto, data: proximaOcorrencia(culto, agora) })).sort((a, b) => a.data.getTime() - b.data.getTime())[0];
  if (!proximo) { cacheValor = ""; return cacheValor; }
  const h = String(proximo.culto.hora).padStart(2, "0");
  const m = String(proximo.culto.minuto).padStart(2, "0");
  const quando = proximo.data.toDateString() === agora.toDateString()
    ? `hoje (${proximo.culto.dia.toLowerCase()}) às ${h}h${m}`
    : `${proximo.culto.dia.toLowerCase()} às ${h}h${m}`;
  cacheValor = [
    `Oi! Quero te convidar para conhecer o ${igreja} 🙏`,
    `O próximo culto é ${quando} (${proximo.culto.titulo}).`,
    `Dá uma olhada no site: ${urlSite}`,
    "Será uma alegria te receber!",
  ].join("\n");
  return cacheValor;
}

function assinarRelogio(avisar: () => void): () => void {
  const intervalo = setInterval(avisar, 60000);
  return () => clearInterval(intervalo);
}

export default function CompartilharWhatsApp({
  rotulo = "Compartilhar no WhatsApp",
  cultos: listaCultos = cultos,
  nomeIgreja = site.nome,
}: {
  rotulo?: string;
  cultos?: Culto[];
  nomeIgreja?: string;
}) {
  const convite = useSyncExternalStore(
    assinarRelogio,
    () => lerConvite(listaCultos, nomeIgreja),
    () => "",
  );
  const href = convite
    ? `https://wa.me/?text=${encodeURIComponent(convite)}`
    : `https://wa.me/?text=${encodeURIComponent(`Oi! Quero te convidar para conhecer o ${nomeIgreja} 🙏 Dá uma olhada: ${urlSite}`)}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 font-extrabold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700">
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35ZM12.04 2C6.56 2 2.1 6.45 2.1 11.93c0 1.75.46 3.47 1.33 4.98L2 22l5.22-1.37a9.9 9.9 0 0 0 4.82 1.23h.01c5.47 0 9.93-4.45 9.93-9.93C21.98 6.45 17.52 2 12.04 2Z" />
      </svg>
      {rotulo}
    </a>
  );
}
