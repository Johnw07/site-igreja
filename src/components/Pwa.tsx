"use client";

import { useCallback, useEffect, useState } from "react";

const CHAVE_DISPENSA = "boas-novas-instalar-dispensado";

type EventoInstalacao = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function jaInstalado() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function ehIphoneOuIpad() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export default function Pwa() {
  const [evento, setEvento] = useState<EventoInstalacao | null>(null);
  const [mostrarIphone, setMostrarIphone] = useState(false);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    if (jaInstalado() || window.localStorage.getItem(CHAVE_DISPENSA) === "1") {
      return;
    }

    const aoOferecer = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalacao);
      setVisivel(true);
    };
    window.addEventListener("beforeinstallprompt", aoOferecer);

    let temporizador: number | undefined;
    if (ehIphoneOuIpad()) {
      temporizador = window.setTimeout(() => {
        setMostrarIphone(true);
        setVisivel(true);
      }, 4000);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", aoOferecer);
      if (temporizador) window.clearTimeout(temporizador);
    };
  }, []);

  const dispensar = useCallback(() => {
    window.localStorage.setItem(CHAVE_DISPENSA, "1");
    setVisivel(false);
  }, []);

  const instalar = useCallback(async () => {
    if (!evento) return;
    await evento.prompt();
    const escolha = await evento.userChoice;
    setEvento(null);
    setVisivel(false);
    if (escolha.outcome === "dismissed") {
      window.localStorage.setItem(CHAVE_DISPENSA, "1");
    }
  }, [evento]);

  if (!visivel || (!evento && !mostrarIphone)) return null;

  return (
    <div
      role="dialog"
      aria-label="Instalar aplicativo da igreja"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-md rounded-3xl border border-sky-100 bg-white p-4 shadow-2xl shadow-sky-950/20 sm:inset-x-auto sm:right-4 sm:mx-0"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-700 text-white shadow-md shadow-sky-200"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
            <path d="M13.5 2h-3v6.5H4v3h6.5V22h3V11.5H20v-3h-6.5z" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-sky-950">Instalar o aplicativo da igreja</p>
          {mostrarIphone ? (
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Toque em <strong>Compartilhar</strong> e depois em{" "}
              <strong>Adicionar à Tela de Início</strong>. O ícone fica no celular,
              igual a um aplicativo.
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Deixe o ícone na tela do celular para abrir o site e o painel com um
              toque, sem digitar o endereço.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {evento && (
              <button
                type="button"
                onClick={instalar}
                className="rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-200 transition hover:brightness-110"
              >
                Instalar aplicativo
              </button>
            )}
            <button
              type="button"
              onClick={dispensar}
              className="rounded-full border border-sky-200 px-5 py-2.5 text-sm font-bold text-sky-800 transition hover:bg-sky-50"
            >
              Agora não
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dispensar}
          aria-label="Fechar convite de instalação"
          className="shrink-0 rounded-full p-1 text-slate-400 transition hover:bg-sky-50 hover:text-sky-800"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
