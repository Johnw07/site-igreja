"use client";

import { useState, type FormEvent } from "react";
import Honeypot from "@/components/Honeypot";

type Estado = "idle" | "enviando" | "sucesso" | "erro";

export default function TestimonyForm() {
  const [nome, setNome] = useState("");
  const [texto, setTexto] = useState("");
  const [website, setWebsite] = useState("");
  const [estado, setEstado] = useState<Estado>("idle");
  const [erroTexto, setErroTexto] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (texto.trim().length < 10) {
      setErroTexto("Conte um pouquinho mais do seu testemunho.");
      return;
    }
    setErroTexto("");
    setEstado("enviando");
    try {
      const resposta = await fetch("/api/testemunho", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nome.trim() || null, texto: texto.trim(), website }),
      });
      if (!resposta.ok) throw new Error("Falha no envio");
      setEstado("sucesso");
    } catch {
      setEstado("erro");
    }
  }

  if (estado === "sucesso") {
    return (
      <div role="status" className="rounded-3xl bg-sky-50 p-8 text-center ring-1 ring-sky-100">
        <p className="text-2xl font-extrabold text-sky-950">Obrigado por compartilhar! 🙏</p>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
          Recebemos o seu testemunho. Ele passará pela leitura da nossa liderança e, sendo aprovado, aparecerá aqui no mural para edificar outras vidas.
        </p>
      </div>
    );
  }

  const campoClasse = "w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sky-950 placeholder:text-slate-400 focus:border-sky-500";
  return (
    <form onSubmit={enviar} noValidate className="relative space-y-5">
      <Honeypot id="website-testemunho" valor={website} aoMudar={setWebsite} />
      <div>
        <label htmlFor="testemunho-nome" className="mb-1.5 block font-bold text-sky-950">Seu nome <span className="font-medium text-slate-500">(opcional)</span></label>
        <input id="testemunho-nome" type="text" autoComplete="name" maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como podemos te chamar? (ou deixe em branco)" className={campoClasse} />
      </div>
      <div>
        <label htmlFor="testemunho-texto" className="mb-1.5 block font-bold text-sky-950">Seu testemunho <span aria-hidden="true" className="text-sky-600">*</span></label>
        <textarea id="testemunho-texto" required rows={5} maxLength={2000} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Conte o que Deus fez na sua vida..." className={`${campoClasse} resize-y`} />
      </div>
      {erroTexto && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800 ring-1 ring-red-100">{erroTexto}</p>}
      {estado === "erro" && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800 ring-1 ring-red-100">Não conseguimos enviar agora. Confira sua conexão e tente novamente em instantes.</p>}
      <button type="submit" disabled={estado === "enviando"} className="w-full rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-8 py-4 text-lg font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 sm:w-auto">
        {estado === "enviando" ? "Enviando..." : "Enviar meu testemunho"}
      </button>
    </form>
  );
}
