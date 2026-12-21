"use client";

import { useState, type FormEvent } from "react";

type Estado = "idle" | "enviando" | "sucesso" | "erro";

export default function PrayerForm() {
  const [nome, setNome] = useState("");
  const [pedido, setPedido] = useState("");
  const [contatoPastoral, setContatoPastoral] = useState(false);
  const [estado, setEstado] = useState<Estado>("idle");
  const [erroPedido, setErroPedido] = useState<string>("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (pedido.trim().length < 3) {
      setErroPedido("Escreva o seu pedido de oração para podermos interceder por você.");
      return;
    }
    setErroPedido("");
    setEstado("enviando");
    try {
      const resposta = await fetch("/api/oracao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim() || null,
          pedido: pedido.trim(),
          contatoPastoral,
        }),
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
        <p className="text-2xl font-extrabold text-sky-950">Recebemos o seu pedido 🙏</p>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
          Obrigado por compartilhar conosco. Nossa igreja terá alegria em
          interceder por você. Que Deus abençoe a sua vida e a sua família.
        </p>
        <button
          type="button"
          onClick={() => {
            setNome("");
            setPedido("");
            setContatoPastoral(false);
            setEstado("idle");
          }}
          className="mt-6 rounded-full border-2 border-sky-600 px-6 py-2.5 font-bold text-sky-700 transition hover:bg-sky-600 hover:text-white"
        >
          Enviar outro pedido
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <div>
        <label htmlFor="nome" className="mb-1.5 block font-bold text-sky-950">
          Seu nome <span className="font-medium text-slate-500">(opcional)</span>
        </label>
        <input
          id="nome"
          name="nome"
          type="text"
          autoComplete="name"
          maxLength={80}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Como podemos te chamar?"
          className="w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sky-950 placeholder:text-slate-400 focus:border-sky-500"
        />
      </div>

      <div>
        <label htmlFor="pedido" className="mb-1.5 block font-bold text-sky-950">
          Pedido de oração <span aria-hidden="true" className="text-sky-600">*</span>
        </label>
        <textarea
          id="pedido"
          name="pedido"
          required
          rows={5}
          maxLength={2000}
          value={pedido}
          onChange={(e) => setPedido(e.target.value)}
          placeholder="Escreva aqui o seu pedido, agradecimento ou motivo de oração..."
          aria-invalid={erroPedido ? true : undefined}
          aria-describedby={erroPedido ? "erro-pedido" : undefined}
          className="w-full resize-y rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sky-950 placeholder:text-slate-400 focus:border-sky-500"
        />
        {erroPedido && (
          <p id="erro-pedido" role="alert" className="mt-1.5 text-sm font-semibold text-red-700">
            {erroPedido}
          </p>
        )}
      </div>

      <label htmlFor="contato-pastoral" className="flex cursor-pointer items-start gap-3 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
        <input
          id="contato-pastoral"
          name="contatoPastoral"
          type="checkbox"
          checked={contatoPastoral}
          onChange={(e) => setContatoPastoral(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-sky-600"
        />
        <span>
          <span className="block font-bold text-sky-950">
            Gostaria de receber uma visita ou contato pastoral
          </span>
          <span className="mt-0.5 block text-sm leading-relaxed text-slate-600">
            Marque esta opção se desejar que alguém da nossa igreja converse e
            ore com você.
          </span>
        </span>
      </label>

      {estado === "erro" && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800 ring-1 ring-red-100">
          Não conseguimos enviar agora. Confira sua conexão e tente novamente em instantes.
        </p>
      )}

      <button
        type="submit"
        disabled={estado === "enviando"}
        className="w-full rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-8 py-4 text-lg font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        {estado === "enviando" ? "Enviando..." : "Enviar Pedido de Oração"}
      </button>
    </form>
  );
}
