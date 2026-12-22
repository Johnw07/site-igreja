"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { navegacao } from "@/data/site";

function Cruz({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 2h-3v6.5H4v3h6.5V22h3V11.5H20v-3h-6.5z" />
    </svg>
  );
}

function lerFonteGrande(): boolean {
  return window.localStorage.getItem("fonte-grande") === "1";
}

function assinarFonte(avisar: () => void): () => void {
  window.addEventListener("fonte-grande-mudou", avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener("fonte-grande-mudou", avisar);
    window.removeEventListener("storage", avisar);
  };
}

export default function Header({
  nome,
  subtitulo,
}: {
  nome: string;
  subtitulo: string;
}) {
  const [aberto, setAberto] = useState(false);
  // Modo acessível: fonte maior, lembrada no navegador da pessoa
  // (localStorage é a fonte da verdade; a classe no <html> aplica).
  const fonteGrande = useSyncExternalStore(
    assinarFonte,
    lerFonteGrande,
    () => false,
  );

  useEffect(() => {
    document.documentElement.classList.toggle("fonte-grande", fonteGrande);
  }, [fonteGrande]);

  const alternarFonte = useCallback(() => {
    const novo = !lerFonteGrande();
    window.localStorage.setItem("fonte-grande", novo ? "1" : "0");
    window.dispatchEvent(new Event("fonte-grande-mudou"));
  }, []);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);
  const cabecalhoRef = useRef<HTMLElement>(null);
  // Altura real do cabeçalho: no celular o título quebra em duas linhas
  // (e a fonte maior aumenta tudo), então um valor fixo cortava o
  // primeiro item do menu atrás do header. Medimos e acompanhamos.
  const [alturaCabecalho, setAlturaCabecalho] = useState(69);

  useEffect(() => {
    const elemento = cabecalhoRef.current;
    if (!elemento) return;
    const medir = () => setAlturaCabecalho(elemento.getBoundingClientRect().height);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  const fechar = useCallback((devolverFoco = false) => {
    setAberto(false);
    if (devolverFoco) botaoRef.current?.focus();
  }, []);

  // Esc fecha o menu; trava a rolagem da página enquanto ele está aberto
  // e move o foco para dentro do painel ao abrir.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") fechar(true);
    };
    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    painelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [aberto, fechar]);

  // O backdrop e o drawer ficam FORA do <header>: o backdrop-blur do header
  // (backdrop-filter) cria um containing block para descendentes fixed, o que
  // prendia o drawer à caixa do header e o menu não aparecia.
  return (
    <>
      <header ref={cabecalhoRef} className="fixed inset-x-0 top-0 z-50 border-b border-sky-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#inicio" className="flex items-center gap-3" onClick={() => fechar()}>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-700 text-white shadow-md shadow-sky-200">
              <Cruz />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-sky-950 sm:text-lg">
                {nome}
              </span>
              <span className="block text-xs font-medium text-sky-700">
                {subtitulo}
              </span>
            </span>
          </a>

          {/* Menu horizontal (desktop) */}
          <nav aria-label="Navegação principal" className="hidden items-center gap-0.5 xl:flex">
            {navegacao.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold text-sky-900 transition hover:bg-sky-50 hover:text-sky-700"
              >
                {item.rotulo}
              </a>
            ))}
            <a
              href="#contato"
              className="ml-2 whitespace-nowrap rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-200 transition hover:brightness-110"
            >
              Venha nos visitar
            </a>
          </nav>

          <button
            type="button"
            onClick={alternarFonte}
            aria-pressed={fonteGrande}
            aria-label={fonteGrande ? "Voltar à fonte normal" : "Aumentar a fonte"}
            title={fonteGrande ? "Fonte normal" : "Fonte maior"}
            className="flex h-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white px-3 font-extrabold text-sky-800 transition hover:bg-sky-50"
          >
            <span aria-hidden="true" className="text-sm">A</span>
            <span aria-hidden="true" className="text-xl leading-none">A</span>
          </button>

          {/* Botão hambúrguer animado (mobile) — as três linhas viram um X */}
          <button
            ref={botaoRef}
            type="button"
            onClick={() => setAberto((v) => !v)}
            aria-expanded={aberto}
            aria-controls="menu-mobile"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white text-sky-800 transition hover:bg-sky-50 xl:hidden"
          >
            <span
              aria-hidden="true"
              className={`absolute h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${
                aberto ? "translate-y-0 rotate-45" : "-translate-y-2"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${
                aberto ? "scale-x-0 opacity-0" : "opacity-100"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${
                aberto ? "translate-y-0 -rotate-45" : "translate-y-2"
              }`}
            />
          </button>
        </div>
      </header>

      {/* Fundo escurecido atrás do drawer (mobile) */}
      <div
        aria-hidden="true"
        onClick={() => fechar()}
        style={{ top: alturaCabecalho }}
        className={`fixed inset-x-0 bottom-0 z-40 bg-sky-950/40 backdrop-blur-[2px] transition-opacity duration-300 xl:hidden ${
          aberto ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer deslizante (mobile) */}
      <div
        ref={painelRef}
        id="menu-mobile"
        inert={!aberto}
        style={{ top: alturaCabecalho }}
        className={`fixed bottom-0 right-0 z-[45] flex w-[85%] max-w-sm flex-col overflow-y-auto border-l border-sky-100 bg-white shadow-2xl shadow-sky-950/20 transition-transform duration-300 ease-out xl:hidden ${
          aberto ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <nav aria-label="Menu" className="flex flex-col gap-1 p-5">
          {navegacao.map((item, indice) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => fechar()}
              style={{ transitionDelay: aberto ? `${indice * 40}ms` : "0ms" }}
              className={`rounded-2xl px-4 py-3.5 text-lg font-bold text-sky-950 transition-all duration-300 hover:bg-sky-50 hover:text-sky-700 ${
                aberto ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"
              }`}
            >
              {item.rotulo}
            </a>
          ))}
          <a
            href="#contato"
            onClick={() => fechar()}
            className="mt-4 rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-5 py-4 text-center text-lg font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110"
          >
            Venha nos visitar
          </a>
          <p className="mt-6 px-4 text-center text-sm leading-relaxed text-slate-500">
            {nome}
            <br />
            {subtitulo} • Portas abertas para você
          </p>
        </nav>
      </div>
    </>
  );
}
