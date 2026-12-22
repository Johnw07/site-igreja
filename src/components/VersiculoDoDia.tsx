"use client";

import { useSyncExternalStore } from "react";
import { versiculoDoDia } from "@/data/versiculos";

let cacheDia = "";
let cacheValor = "";

function lerVersiculo(): string {
  const agora = new Date();
  const dia = agora.toDateString();
  if (dia === cacheDia) return cacheValor;
  cacheDia = dia;
  const versiculo = versiculoDoDia(agora);
  cacheValor = `${versiculo.texto}|${versiculo.referencia}`;
  return cacheValor;
}

function assinar(avisar: () => void): () => void {
  const intervalo = setInterval(avisar, 60 * 60 * 1_000);
  return () => clearInterval(intervalo);
}

export default function VersiculoDoDia() {
  const valor = useSyncExternalStore(assinar, lerVersiculo, () => "");
  const [texto, referencia] = valor ? valor.split("|") : ["", ""];

  return (
    <figure className="mx-auto mt-6 max-w-2xl rounded-3xl bg-gradient-to-br from-sky-600 to-sky-800 p-7 text-white shadow-lg shadow-sky-200">
      <figcaption className="text-xs font-extrabold uppercase tracking-[0.25em] text-sky-200">
        📖 Versículo do dia
      </figcaption>
      <blockquote className="mt-3 min-h-[3.5rem] text-lg italic leading-relaxed">
        {texto ? `“${texto}”` : "Carregando a Palavra de hoje..."}
      </blockquote>
      {referencia && (
        <p className="mt-3 text-sm font-extrabold uppercase tracking-[0.2em] text-sky-200">
          {referencia}
        </p>
      )}
    </figure>
  );
}
