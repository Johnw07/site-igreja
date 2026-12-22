"use client";

import { useState, type FormEvent } from "react";
import { site, type Culto } from "@/data/site";
import Honeypot from "@/components/Honeypot";

type Estado = "idle" | "enviando" | "sucesso" | "erro";

function rotuloCulto(cultos: Culto[], id: string): string {
  if (id === "ainda-nao-sei") return "Ainda não sei qual culto";
  const culto = cultos.find((c) => c.id === id);
  if (!culto) return id;
  const h = String(culto.hora).padStart(2, "0");
  const m = String(culto.minuto).padStart(2, "0");
  return `${culto.dia} às ${h}h${m} — ${culto.titulo}`;
}

export default function VisitForm({
  cultos,
  whatsappTia,
  whatsappTio,
  rotuloTia,
  rotuloTio,
  nomeIgreja = site.nome,
}: {
  cultos: Culto[];
  whatsappTia: string | null;
  whatsappTio: string | null;
  rotuloTia: string;
  rotuloTio: string;
  nomeIgreja?: string;
}) {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [culto, setCulto] = useState(cultos[0]?.id ?? "ainda-nao-sei");
  const [mensagem, setMensagem] = useState("");
  const [website, setWebsite] = useState("");
  const [estado, setEstado] = useState<Estado>("idle");
  const [erroTexto, setErroTexto] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (nome.trim().length < 2) {
      setErroTexto("Conte pra gente o seu nome para recebermos você pelo nome.");
      return;
    }
    if (whatsapp.replace(/\D/g, "").length < 10) {
      setErroTexto("Confira o WhatsApp: informe DDD + número, ex.: (21) 99999-9999.");
      return;
    }
    setErroTexto("");
    setEstado("enviando");
    try {
      const resposta = await fetch("/api/visita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nome.trim(), whatsapp: whatsapp.trim(), culto, mensagem: mensagem.trim() || null, website }),
      });
      if (!resposta.ok) {
        const dados = (await resposta.json().catch(() => null)) as { erro?: string } | null;
        setErroTexto(dados?.erro ?? "Não conseguimos enviar agora. Tente novamente.");
        setEstado("idle");
        return;
      }
      setEstado("sucesso");
    } catch {
      setEstado("erro");
    }
  }

  if (estado === "sucesso") {
    const textoWhatsApp = encodeURIComponent([
      `Olá! Meu nome é ${nome.trim()} e quero visitar o ${nomeIgreja}. 🙏`,
      `Pretendo ir: ${rotuloCulto(cultos, culto)}.`,
      ...(mensagem.trim() ? ["", mensagem.trim()] : []),
    ].join("\n"));
    const botoes = [
      { numero: whatsappTia, rotulo: rotuloTia },
      { numero: whatsappTio, rotulo: rotuloTio },
    ].filter((b): b is { numero: string; rotulo: string } =>
      typeof b.numero === "string" && b.numero.trim() !== "",
    );
    return (
      <div role="status" className="rounded-3xl bg-sky-50 p-8 text-center ring-1 ring-sky-100">
        <p className="text-2xl font-extrabold text-sky-950">Que alegria, {nome.trim().split(" ")[0]}! 🎉</p>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
          Recebemos o seu aviso de visita ({rotuloCulto(cultos, culto)}). Será uma alegria receber você pelo nome. Venha como você é!
        </p>
        {botoes.length > 0 && (
          <div className="mt-6">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">
              Se quiser, avise também pelo WhatsApp — a mensagem já vai pronta, é só apertar enviar.
            </p>
            <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {botoes.map((botao) => (
                <a key={botao.numero} href={`https://wa.me/${botao.numero}?text=${textoWhatsApp}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-emerald-600 px-6 py-3 font-bold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700">
                  {botao.rotulo}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const campoClasse = "w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sky-950 placeholder:text-slate-400 focus:border-sky-500";
  return (
    <form onSubmit={enviar} noValidate className="relative space-y-5">
      <Honeypot id="website-visita" valor={website} aoMudar={setWebsite} />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="visita-nome" className="mb-1.5 block font-bold text-sky-950">Seu nome <span aria-hidden="true" className="text-sky-600">*</span></label>
          <input id="visita-nome" type="text" autoComplete="name" maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como podemos te chamar?" className={campoClasse} />
        </div>
        <div>
          <label htmlFor="visita-whatsapp" className="mb-1.5 block font-bold text-sky-950">Seu WhatsApp <span aria-hidden="true" className="text-sky-600">*</span></label>
          <input id="visita-whatsapp" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(21) 99999-9999" className={campoClasse} />
        </div>
      </div>
      <div>
        <label htmlFor="visita-culto" className="mb-1.5 block font-bold text-sky-950">Qual culto você pretende visitar?</label>
        <select id="visita-culto" value={culto} onChange={(e) => setCulto(e.target.value)} className={campoClasse}>
          {cultos.map((c) => <option key={c.id} value={c.id}>{rotuloCulto(cultos, c.id)}</option>)}
          <option value="ainda-nao-sei">Ainda não sei</option>
        </select>
      </div>
      <div>
        <label htmlFor="visita-mensagem" className="mb-1.5 block font-bold text-sky-950">Mensagem <span className="font-medium text-slate-500">(opcional)</span></label>
        <textarea id="visita-mensagem" rows={3} maxLength={500} value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Quer contar algo pra gente? Vai com a família? Precisa de alguma ajuda para chegar?" className={`${campoClasse} resize-y`} />
      </div>
      {erroTexto && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800 ring-1 ring-red-100">{erroTexto}</p>}
      {estado === "erro" && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800 ring-1 ring-red-100">Não conseguimos enviar agora. Confira sua conexão e tente novamente em instantes.</p>}
      <button type="submit" disabled={estado === "enviando"} className="w-full rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-8 py-4 text-lg font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 sm:w-auto">
        {estado === "enviando" ? "Enviando..." : "Quero Visitar 🙌"}
      </button>
      <p className="text-sm text-slate-500">Seus dados ficam só com a liderança da igreja, para te receber bem. Nada de spam.</p>
    </form>
  );
}
