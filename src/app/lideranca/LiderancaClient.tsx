"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function LoginLideranca() {
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [estado, setEstado] = useState<"idle" | "enviando" | "erro">("idle");
  const [erroTexto, setErroTexto] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEstado("enviando");
    setErroTexto("");
    try {
      const resposta = await fetch("/api/lideranca/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (!resposta.ok) {
        const dados = (await resposta.json().catch(() => null)) as { erro?: string } | null;
        setErroTexto(dados?.erro ?? "Senha incorreta.");
        setEstado("erro");
        return;
      }
      router.refresh();
    } catch {
      setErroTexto("Não conseguimos entrar agora. Tente novamente.");
      setEstado("erro");
    }
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-4">
      <div>
        <label htmlFor="senha-lideranca" className="mb-1.5 block font-bold text-sky-950">Senha da liderança</label>
        <input id="senha-lideranca" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} className="w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sky-950 focus:border-sky-500" />
      </div>
      {erroTexto && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800 ring-1 ring-red-100">{erroTexto}</p>}
      <button type="submit" disabled={estado === "enviando" || senha.length === 0} className="w-full rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-8 py-3.5 font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
        {estado === "enviando" ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

export function SairLideranca() {
  const router = useRouter();
  return (
    <button type="button" onClick={async () => { await fetch("/api/lideranca/logout", { method: "POST" }); router.refresh(); }} className="rounded-full border-2 border-sky-600 px-5 py-2 font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white">
      Sair
    </button>
  );
}

export function ModerarTestemunho({ id }: { id: number }) {
  const router = useRouter();
  const [estado, setEstado] = useState<"idle" | "enviando" | "erro">("idle");
  async function moderar(aprovar: boolean) {
    setEstado("enviando");
    try {
      const resposta = await fetch("/api/lideranca/moderar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, aprovar }),
      });
      if (!resposta.ok) throw new Error("Falha");
      router.refresh();
    } catch {
      setEstado("erro");
    }
  }
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" disabled={estado === "enviando"} onClick={() => moderar(true)} className="rounded-full bg-emerald-600 px-5 py-2 font-extrabold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700 disabled:opacity-60">✅ Aprovar e publicar</button>
      <button type="button" disabled={estado === "enviando"} onClick={() => moderar(false)} className="rounded-full border-2 border-red-300 px-5 py-2 font-extrabold text-red-700 transition hover:bg-red-50 disabled:opacity-60">Rejeitar</button>
      {estado === "erro" && <span role="alert" className="font-semibold text-red-700">Não conseguimos moderar agora. Tente novamente.</span>}
    </div>
  );
}
