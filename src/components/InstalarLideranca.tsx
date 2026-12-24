"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * ============================================================
 *  BOTÃO "INSTALAR O APLICATIVO DA LIDERANÇA"
 * ============================================================
 *  Aparece só dentro do painel (/lideranca), para a tia e
 *  o tio instalarem o aplicativo do painel no celular:
 *
 *  - Android/Chrome: botão que abre a instalação de verdade
 *    (beforeinstallprompt, ligado ao manifesto da liderança
 *    que esta página declara).
 *  - iPhone/iPad: instrução curta (Compartilhar → Adicionar
 *    à Tela de Início), porque o Safari não tem esse botão.
 *  - Quem já instalou (abriu pelo ícone) não vê nada.
 *  - Quem dispensar não é incomodado de novo neste aparelho.
 * ============================================================
 */

const CHAVE_DISPENSA = "boas-novas-lideranca-instalar-dispensado";

type EventoInstalacao = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function jaInstalado() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // Safari no iPhone usa esta propriedade própria.
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function ehIphoneOuIpad() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export default function InstalarLideranca() {
  const [evento, setEvento] = useState<EventoInstalacao | null>(null);
  const [ehIphone, setEhIphone] = useState(false);
  const [dispensado, setDispensado] = useState(true);

  useEffect(() => {
    if (jaInstalado()) return;
    if (window.localStorage.getItem(CHAVE_DISPENSA) === "1") return;
    setDispensado(false);
    setEhIphone(ehIphoneOuIpad());

    const aoOferecer = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalacao);
    };
    window.addEventListener("beforeinstallprompt", aoOferecer);
    return () => window.removeEventListener("beforeinstallprompt", aoOferecer);
  }, []);

  const dispensar = useCallback(() => {
    window.localStorage.setItem(CHAVE_DISPENSA, "1");
    setDispensado(true);
  }, []);

  const instalar = useCallback(async () => {
    if (!evento) return;
    await evento.prompt();
    const escolha = await evento.userChoice;
    setEvento(null);
    if (escolha.outcome === "accepted") {
      setDispensado(true);
    } else {
      window.localStorage.setItem(CHAVE_DISPENSA, "1");
      setDispensado(true);
    }
  }, [evento]);

  if (dispensado || (!evento && !ehIphone)) return null;

  return (
    <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-sky-700 p-6 text-white shadow-lg shadow-sky-200 sm:flex-row sm:items-center">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
          <path d="M13.5 2h-3v6.5H4v3h6.5V22h3V11.5H20v-3h-6.5z" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-extrabold">
          Instale o aplicativo da liderança
        </p>
        {ehIphone ? (
          <p className="mt-1 leading-relaxed text-sky-100">
            Toque em <strong>Compartilhar</strong> e depois em{" "}
            <strong>Adicionar à Tela de Início</strong>. O ícone{" "}
            <strong>Liderança</strong> fica no celular e abre direto neste
            painel.
          </p>
        ) : (
          <p className="mt-1 leading-relaxed text-sky-100">
            Deixe o ícone <strong>Liderança</strong> na tela do celular para
            abrir este painel com um toque, sem digitar o endereço.
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {evento && (
          <button
            type="button"
            onClick={instalar}
            className="rounded-full bg-white px-5 py-2.5 font-bold text-sky-800 shadow-md transition hover:bg-sky-50"
          >
            Instalar aplicativo
          </button>
        )}
        <button
          type="button"
          onClick={dispensar}
          className="rounded-full border border-white/50 px-5 py-2.5 font-bold text-white transition hover:bg-white/10"
        >
          Agora não
        </button>
      </div>
    </div>
  );
}
