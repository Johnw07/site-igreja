"use client";

import { useState, type FormEvent } from "react";
import Honeypot from "@/components/Honeypot";

type Estado = "idle" | "enviando" | "sucesso" | "erro";

export default function Acompanhamento() {
  const [codigo, setCodigo] = useState("");
  const [website, setWebsite] = useState("");
  const [estado, setEstado] = useState<Estado>("idle");
  const [mensagem, setMensagem] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (codigo.trim().length < 6) {
      setMensagem("Informe o código de 6 caracteres que você recebeu.");
      return;
    }
    setMensagem("");
    setEstado("enviando");
    try {
      const resposta = await fetch("/api/acompanhamento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: codigo.trim(), website }),
      });
      const dados = (await resposta.json().catch(() => null)) as {
        mensagem?: string;
        erro?: string;
      } | null;
      if (!resposta.ok) {
        setMensagem(dados?.erro ?? "Não conseguimos registrar agora.");
        setEstado("idle");
        return;
      }
      setMensagem(dados?.mensagem ?? "Obrigado por compartilhar! 🙏");
      setEstado("sucesso");
    } catch {
      setEstado("erro");
    }
  }

  return (
    <div className="mt-8 rounded-3xl bg-sky-50 p-6 ring-1 ring-sky-100 sm:p-8">
      <h3 className="text-xl font-extrabold text-sky-950">
        Já fez um pedido e foi atendido(a)? 🎉
      </h3>
      <p className="mt-2 leading-relaxed text-slate-600">
        Informe o código de acompanhamento que você recebeu ao enviar o pedido e conte pra gente essa vitória.
      </p>
      {estado === "sucesso" ? (
        <p role="status" className="mt-5 rounded-2xl bg-white px-4 py-3 font-semibold text-sky-900 ring-1 ring-sky-100">
          {mensagem}
        </p>
      ) : (
        <form onSubmit={enviar} noValidate className="relative mt-5 flex flex-col gap-3 sm:flex-row">
          <Honeypot id="website-acompanhamento" valor={website} aoMudar={setWebsite} />
          <label htmlFor="codigo-acompanhamento" className="sr-only">Código de acompanhamento</label>
          <input
            id="codigo-acompanhamento"
            type="text"
            autoComplete="off"
            maxLength={10}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="Ex.: ABC234"
            className="w-full rounded-full border border-sky-200 bg-white px-5 py-3 text-center font-mono text-lg font-bold tracking-[0.3em] text-sky-950 placeholder:font-sans placeholder:text-base placeholder:font-medium placeholder:tracking-normal placeholder:text-slate-400 focus:border-sky-500 sm:max-w-[220px]"
          />
          <button type="submit" disabled={estado === "enviando"} className="rounded-full bg-emerald-600 px-6 py-3 font-extrabold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-70">
            {estado === "enviando" ? "Registrando..." : "Fui atendido(a) 🙌"}
          </button>
        </form>
      )}
      {mensagem && estado !== "sucesso" && <p role="alert" className="mt-3 font-semibold text-red-700">{mensagem}</p>}
      {estado === "erro" && <p role="alert" className="mt-3 font-semibold text-red-700">Não conseguimos registrar agora. Confira sua conexão e tente novamente.</p>}
    </div>
  );
}
