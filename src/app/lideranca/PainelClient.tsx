"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { ConfiguracoesSite } from "@/lib/configuracoes";
import { DIAS_SEMANA, type Culto } from "@/data/site";
import type {
  EventoPainel,
  FotoPainel,
  PedidoLideranca,
  TestemunhoPendente,
  VisitaLideranca,
} from "@/lib/db";
import { ModerarTestemunho } from "./LiderancaClient";

type Aba =
  | "pedidos"
  | "visitas"
  | "testemunhos"
  | "eventos"
  | "fotos"
  | "configuracoes";

const campo =
  "w-full rounded-2xl border border-sky-200 bg-white px-4 py-3 text-sky-950 placeholder:text-slate-400 focus:border-sky-500";
const botao =
  "rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-5 py-2.5 font-extrabold text-white shadow-md shadow-sky-200 disabled:opacity-60";

async function chamarApi(
  url: string,
  metodo: string,
  corpo?: unknown,
): Promise<{ ok: boolean; erro?: string }> {
  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: corpo ? { "Content-Type": "application/json" } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    const dados = (await resposta.json().catch(() => null)) as
      | { erro?: string }
      | null;
    return resposta.ok
      ? { ok: true }
      : { ok: false, erro: dados?.erro ?? "Não conseguimos salvar. Tente novamente." };
  } catch {
    return { ok: false, erro: "Sem conexão agora. Tente novamente." };
  }
}

function Cartao({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-3xl bg-white p-6 shadow-lg shadow-sky-100 ring-1 ring-sky-100 sm:p-8">
      <h2 className="text-2xl font-extrabold text-sky-950">{titulo}</h2>
      {children}
    </section>
  );
}

function dataExibicao(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime())
    ? iso
    : data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

export default function PainelClient({
  pedidos,
  visitas,
  pendentes,
  eventos,
  fotos,
  config,
  blobConfigurado,
}: {
  pedidos: PedidoLideranca[];
  visitas: VisitaLideranca[];
  pendentes: TestemunhoPendente[];
  eventos: EventoPainel[];
  fotos: FotoPainel[];
  config: ConfiguracoesSite;
  blobConfigurado: boolean;
}) {
  const [aba, setAba] = useState<Aba>("pedidos");
  const abas: { id: Aba; titulo: string }[] = [
    { id: "pedidos", titulo: `🙏 Pedidos (${pedidos.length})` },
    { id: "visitas", titulo: `🙌 Visitas (${visitas.length})` },
    { id: "testemunhos", titulo: `💬 Testemunhos (${pendentes.length})` },
    { id: "eventos", titulo: "📅 Eventos" },
    { id: "fotos", titulo: "📷 Fotos" },
    { id: "configuracoes", titulo: "⚙️ Configurações" },
  ];
  return (
    <div className="mt-8">
      <nav aria-label="Seções do painel" className="flex gap-2 overflow-x-auto pb-2">
        {abas.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setAba(item.id)}
            aria-pressed={aba === item.id}
            className={`whitespace-nowrap rounded-full px-4 py-2.5 font-extrabold ${
              aba === item.id
                ? "bg-sky-600 text-white"
                : "bg-white text-sky-800 ring-1 ring-sky-200"
            }`}
          >
            {item.titulo}
          </button>
        ))}
      </nav>
      {aba === "pedidos" && <Pedidos pedidos={pedidos} />}
      {aba === "visitas" && <Visitas visitas={visitas} cultos={config.cultos} />}
      {aba === "testemunhos" && <Testemunhos pendentes={pendentes} />}
      {aba === "eventos" && <Eventos eventos={eventos} />}
      {aba === "fotos" && <Fotos fotos={fotos} blobConfigurado={blobConfigurado} />}
      {aba === "configuracoes" && <Configuracoes config={config} />}
    </div>
  );
}

function Pedidos({ pedidos }: { pedidos: PedidoLideranca[] }) {
  return (
    <Cartao titulo={`🙏 Pedidos de oração (${pedidos.length})`}>
      {pedidos.length ? (
        <ul className="mt-5 space-y-4">
          {pedidos.map((pedido) => (
            <li key={pedido.id} className="rounded-2xl bg-sky-50 p-5">
              <p className="text-sm font-bold text-sky-800">
                {pedido.nome ?? "Anônimo"} • {dataExibicao(pedido.criadoEm)}
                {pedido.codigo && ` • Código ${pedido.codigo}`}
                {pedido.contatoPastoral && " • Quer contato pastoral"}
                {pedido.atendidoEm && ` • Atendido ${dataExibicao(pedido.atendidoEm)}`}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-slate-700">{pedido.mensagem}</p>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-slate-600">Nenhum pedido recebido ainda.</p>}
    </Cartao>
  );
}

function Visitas({
  visitas,
  cultos,
}: {
  visitas: VisitaLideranca[];
  cultos: Culto[];
}) {
  const rotuloCulto = (id: string) => {
    const culto = cultos.find((item) => item.id === id);
    return culto ? `${culto.dia} — ${culto.titulo}` : id;
  };
  return (
    <Cartao titulo={`🙌 Quero visitar (${visitas.length})`}>
      {visitas.length ? (
        <ul className="mt-5 space-y-4">
          {visitas.map((visita) => (
            <li key={visita.id} className="rounded-2xl bg-sky-50 p-5">
              <p className="font-bold text-sky-800">
                {visita.nome} • {dataExibicao(visita.criadoEm)} • {rotuloCulto(visita.culto)}
              </p>
              <a
                href={`https://wa.me/${visita.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block font-bold text-emerald-700"
              >
                Chamar no WhatsApp: +{visita.whatsapp}
              </a>
              {visita.mensagem && <p className="mt-2 whitespace-pre-wrap">{visita.mensagem}</p>}
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-slate-600">Nenhum aviso de visita ainda.</p>}
    </Cartao>
  );
}

function Testemunhos({ pendentes }: { pendentes: TestemunhoPendente[] }) {
  return (
    <Cartao titulo={`💬 Testemunhos pendentes (${pendentes.length})`}>
      {pendentes.length ? (
        <ul className="mt-5 space-y-4">
          {pendentes.map((item) => (
            <li key={item.id} className="rounded-2xl bg-sky-50 p-5">
              <p className="font-bold text-sky-800">
                {item.nome ?? "Anônimo"} • {dataExibicao(item.criadoEm)}
              </p>
              <p className="mt-2 whitespace-pre-wrap">{item.texto}</p>
              <ModerarTestemunho id={item.id} />
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-slate-600">Nenhum testemunho aguardando aprovação.</p>}
    </Cartao>
  );
}

function Eventos({ eventos }: { eventos: EventoPainel[] }) {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [data, setData] = useState("");
  const [horaInicio, setHoraInicio] = useState("19:00");
  const [horaFim, setHoraFim] = useState("");
  const [local, setLocal] = useState("");
  const [recorrencia, setRecorrencia] = useState<EventoPainel["recorrencia"]>("nenhuma");
  const [semanaMes, setSemanaMes] = useState(1);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [ativo, setAtivo] = useState(true);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setEnviando(true);
    const resultado = await chamarApi(
      editandoId
        ? `/api/lideranca/eventos/${editandoId}`
        : "/api/lideranca/eventos",
      editandoId ? "PATCH" : "POST",
      {
      titulo,
      descricao,
      data,
      horaInicio,
      horaFim: horaFim || null,
      local: local || null,
      recorrencia,
      semanaMes: recorrencia === "mensal" ? semanaMes : null,
      ativo,
    });
    setEnviando(false);
    if (!resultado.ok) {
      setErro(resultado.erro ?? "Não foi possível salvar o evento.");
      return;
    }
    setTitulo("");
    setDescricao("");
    setData("");
    setHoraFim("");
    setLocal("");
    setEditandoId(null);
    setAtivo(true);
    router.refresh();
  }

  function editar(evento: EventoPainel) {
    setEditandoId(evento.id);
    setTitulo(evento.titulo);
    setDescricao(evento.descricao);
    setData(evento.data);
    setHoraInicio(evento.horaInicio);
    setHoraFim(evento.horaFim ?? "");
    setLocal(evento.local ?? "");
    setRecorrencia(evento.recorrencia);
    setSemanaMes(evento.semanaMes ?? 1);
    setAtivo(evento.ativo);
    setErro("");
  }

  async function excluir(id: number, nome: string) {
    if (!window.confirm(`Excluir o evento "${nome}"?`)) return;
    const resultado = await chamarApi(`/api/lideranca/eventos/${id}`, "DELETE");
    if (!resultado.ok) {
      setErro(resultado.erro ?? "Não foi possível excluir o evento.");
      return;
    }
    router.refresh();
  }

  async function alternar(evento: EventoPainel) {
    const resultado = await chamarApi(`/api/lideranca/eventos/${evento.id}`, "PATCH", {
      ...evento,
      horaInicio: evento.horaInicio,
      ativo: !evento.ativo,
    });
    if (!resultado.ok) {
      setErro(resultado.erro ?? "Não foi possível atualizar o evento.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <Cartao titulo="📅 Cadastrar evento">
        <form onSubmit={salvar} className="mt-5 space-y-4">
          <label className="block font-bold">Título<input required minLength={2} maxLength={120} className={campo} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="font-bold">Data<input required type="date" className={campo} value={data} onChange={(e) => setData(e.target.value)} /></label>
            <label className="font-bold">Início<input required type="time" className={campo} value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} /></label>
            <label className="font-bold">Término<input type="time" className={campo} value={horaFim} onChange={(e) => setHoraFim(e.target.value)} /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="font-bold">Repetição<select className={campo} value={recorrencia} onChange={(e) => setRecorrencia(e.target.value as EventoPainel["recorrencia"])}><option value="nenhuma">Só nesta data</option><option value="semanal">Toda semana</option><option value="mensal">Todo mês</option></select></label>
            {recorrencia === "mensal" && <label className="font-bold">Semana do mês<select className={campo} value={semanaMes} onChange={(e) => setSemanaMes(Number(e.target.value))}><option value={1}>Primeira</option><option value={2}>Segunda</option><option value={3}>Terceira</option><option value={4}>Quarta</option><option value={-1}>Última</option></select></label>}
          </div>
          <label className="block font-bold">Local<input maxLength={200} className={campo} value={local} onChange={(e) => setLocal(e.target.value)} /></label>
          <label className="block font-bold">Descrição<textarea maxLength={1000} rows={3} className={campo} value={descricao} onChange={(e) => setDescricao(e.target.value)} /></label>
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} /> Mostrar no site</label>
          {erro && <p role="alert" className="text-red-700">{erro}</p>}
          <div className="flex gap-3">
            <button disabled={enviando} className={botao}>{enviando ? "Salvando..." : editandoId ? "Salvar alterações" : "Cadastrar evento"}</button>
            {editandoId && <button type="button" className="rounded-full border border-sky-500 px-4 py-2 font-bold text-sky-700" onClick={() => { setEditandoId(null); setTitulo(""); setDescricao(""); setData(""); setHoraFim(""); setLocal(""); setAtivo(true); }}>Cancelar edição</button>}
          </div>
        </form>
      </Cartao>
      <Cartao titulo={`Eventos cadastrados (${eventos.length})`}>
        {eventos.length ? <ul className="mt-5 space-y-3">{eventos.map((evento) => (
          <li key={evento.id} className="rounded-2xl bg-sky-50 p-4">
            <p className="font-bold text-sky-950">{evento.titulo} {!evento.ativo && "(oculto)"}</p>
            <p className="mt-1 text-sm text-sky-800">{evento.data} • {evento.horaInicio} {evento.recorrencia !== "nenhuma" ? `• ${evento.recorrencia}` : ""}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className={botao} onClick={() => editar(evento)}>Editar</button>
              <button type="button" className={botao} onClick={() => void alternar(evento)}>{evento.ativo ? "Ocultar" : "Mostrar"}</button>
              <button type="button" className="rounded-full border border-red-300 px-4 py-2 font-bold text-red-700" onClick={() => void excluir(evento.id, evento.titulo)}>Excluir</button>
            </div>
          </li>
        ))}</ul> : <p className="mt-3 text-slate-600">Nenhum evento cadastrado.</p>}
      </Cartao>
    </>
  );
}

function Fotos({
  fotos,
  blobConfigurado,
}: {
  fotos: FotoPainel[];
  blobConfigurado: boolean;
}) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch("/api/lideranca/fotos", {
        method: "POST",
        body: new FormData(formEl),
      });
      const dados = (await resposta.json().catch(() => null)) as { erro?: string } | null;
      if (!resposta.ok) {
        setErro(dados?.erro ?? "Não conseguimos enviar a foto.");
        return;
      }
      formEl.reset();
      router.refresh();
    } catch {
      setErro("Sem conexão agora. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }
  async function excluir(foto: FotoPainel) {
    if (!window.confirm("Excluir esta foto da galeria?")) return;
    const resultado = await chamarApi(`/api/lideranca/fotos/${foto.id}`, "DELETE");
    if (!resultado.ok) setErro(resultado.erro ?? "Não conseguimos excluir.");
    else router.refresh();
  }
  return (
    <>
      <Cartao titulo="📷 Fotos da galeria">
        {!blobConfigurado ? (
          <p className="mt-3 text-amber-800">Ligue o Vercel Blob para ativar o envio de fotos (consulte o README).</p>
        ) : (
          <form onSubmit={enviar} className="mt-5 space-y-4">
            <label className="block font-bold">Foto (JPG, PNG ou WebP, até 5 MB)<input required type="file" name="foto" accept="image/jpeg,image/png,image/webp" className={campo} /></label>
            <label className="block font-bold">Legenda<input name="legenda" maxLength={200} className={campo} /></label>
            <label className="block font-bold">Ordem<input name="ordem" type="number" min={0} max={999} defaultValue={0} className={campo} /></label>
            {erro && <p role="alert" className="text-red-700">{erro}</p>}
            <button disabled={enviando} className={botao}>{enviando ? "Enviando..." : "Enviar foto"}</button>
          </form>
        )}
      </Cartao>
      <Cartao titulo={`Fotos cadastradas (${fotos.length})`}>
        {fotos.length ? <ul className="mt-5 grid gap-4 sm:grid-cols-2">{fotos.map((foto) => <FotoItem key={foto.id} foto={foto} aoExcluir={() => void excluir(foto)} />)}</ul> : <p className="mt-3 text-slate-600">Nenhuma foto enviada ainda.</p>}
      </Cartao>
    </>
  );
}

function FotoItem({
  foto,
  aoExcluir,
}: {
  foto: FotoPainel;
  aoExcluir: () => void;
}) {
  const router = useRouter();
  const [legenda, setLegenda] = useState(foto.legenda);
  const [ordem, setOrdem] = useState(String(foto.ordem));
  const [ativa, setAtiva] = useState(foto.ativa);
  const [erro, setErro] = useState("");
  async function salvar() {
    const resultado = await chamarApi(`/api/lideranca/fotos/${foto.id}`, "PATCH", {
      legenda,
      ordem: Number(ordem) || 0,
      ativa,
    });
    if (!resultado.ok) setErro(resultado.erro ?? "Não conseguimos salvar.");
    else router.refresh();
  }
  return (
    <li className="rounded-2xl bg-sky-50 p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Image src={foto.url} alt={foto.legenda || "Foto da galeria"} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
      </div>
      <label className="mt-2 block font-bold">Legenda<input className={campo} maxLength={200} value={legenda} onChange={(e) => setLegenda(e.target.value)} /></label>
      <label className="mt-2 block font-bold">Ordem<input className={campo} type="number" min={0} max={999} value={ordem} onChange={(e) => setOrdem(e.target.value)} /></label>
      <label className="mt-2 flex items-center gap-2 font-bold"><input type="checkbox" checked={ativa} onChange={(e) => setAtiva(e.target.checked)} /> Mostrar no site</label>
      {erro && <p role="alert" className="mt-2 text-red-700">{erro}</p>}
      <div className="mt-3 flex gap-2">
        <button className={botao} type="button" onClick={() => void salvar()}>Salvar</button>
        <button className="rounded-full border border-red-300 px-4 py-2 font-bold text-red-700" type="button" onClick={aoExcluir}>Excluir</button>
      </div>
    </li>
  );
}

function Configuracoes({ config }: { config: ConfiguracoesSite }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [cultos, setCultos] = useState(config.cultos);
  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setSalvando(true);
    const dados = new FormData(event.currentTarget);
    const resultado = await chamarApi("/api/lideranca/configuracoes", "POST", {
      nome: dados.get("nome"),
      subtitulo: dados.get("subtitulo"),
      endereco: dados.get("endereco"),
      whatsappContato: dados.get("whatsappContato"),
      telefoneExibicao: dados.get("telefoneExibicao"),
      instagram: dados.get("instagram"),
      facebook: dados.get("facebook"),
      whatsappTia: dados.get("whatsappTia"),
      whatsappTio: dados.get("whatsappTio"),
      rotuloTia: dados.get("rotuloTia"),
      rotuloTio: dados.get("rotuloTio"),
      cultos: cultos.map((culto) => ({
        diaSemana: culto.diaSemana,
        horario: `${String(culto.hora).padStart(2, "0")}:${String(culto.minuto).padStart(2, "0")}`,
        titulo: culto.titulo,
        descricao: culto.descricao,
        detalhe: culto.detalhe,
      })),
    });
    setSalvando(false);
    if (!resultado.ok) {
      setErro(resultado.erro ?? "Não conseguimos salvar as configurações.");
      return;
    }
    router.refresh();
  }
  const updateCulto = (i: number, patch: Partial<Culto>) =>
    setCultos((current) => current.map((culto, index) => index === i ? { ...culto, ...patch } : culto));
  return (
    <Cartao titulo="⚙️ Configurações do site">
      <form onSubmit={salvar} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {([
            ["nome", "Nome da igreja", config.nome],
            ["subtitulo", "Subtítulo", config.subtitulo],
            ["endereco", "Endereço", config.endereco ?? ""],
            ["whatsappContato", "WhatsApp de contato", config.whatsappContato ?? ""],
            ["telefoneExibicao", "Telefone exibido", config.telefoneExibicao ?? ""],
            ["instagram", "Instagram", config.instagram ?? ""],
            ["facebook", "Facebook", config.facebook ?? ""],
            ["whatsappTia", "WhatsApp da tia", config.whatsappTia ?? ""],
            ["whatsappTio", "WhatsApp do tio", config.whatsappTio ?? ""],
            ["rotuloTia", "Rótulo do WhatsApp da tia", config.rotuloTia],
            ["rotuloTio", "Rótulo do WhatsApp do tio", config.rotuloTio],
          ] as const).map(([name, label, value]) => (
            <label key={name} className="font-bold">{label}<input name={name} defaultValue={value} className={campo} /></label>
          ))}
        </div>
        <h3 className="pt-4 text-lg font-extrabold text-sky-950">Horários dos cultos</h3>
        {cultos.map((culto, i) => (
          <fieldset key={i} className="grid gap-3 rounded-xl bg-sky-50 p-4 sm:grid-cols-3">
            <label className="font-bold">Dia<select className={campo} value={culto.diaSemana} onChange={(e) => updateCulto(i, { diaSemana: Number(e.target.value), dia: DIAS_SEMANA[Number(e.target.value)] })}>{DIAS_SEMANA.map((dia, n) => <option key={dia} value={n}>{dia}</option>)}</select></label>
            <label className="font-bold">Hora<input type="time" className={campo} value={`${String(culto.hora).padStart(2, "0")}:${String(culto.minuto).padStart(2, "0")}`} onChange={(e) => { const [hora, minuto] = e.target.value.split(":").map(Number); updateCulto(i, { hora, minuto }); }} /></label>
            <label className="font-bold">Título<input className={campo} value={culto.titulo} onChange={(e) => updateCulto(i, { titulo: e.target.value })} /></label>
            <label className="font-bold sm:col-span-2">Descrição<input className={campo} value={culto.descricao} onChange={(e) => updateCulto(i, { descricao: e.target.value })} /></label>
            <label className="font-bold">Detalhe<input className={campo} value={culto.detalhe} onChange={(e) => updateCulto(i, { detalhe: e.target.value })} /></label>
            {cultos.length > 1 && <button type="button" className="text-left font-bold text-red-700" onClick={() => setCultos((all) => all.filter((_, n) => i !== n))}>Remover culto</button>}
          </fieldset>
        ))}
        <button type="button" className="rounded-full border border-sky-500 px-4 py-2 font-bold text-sky-700" onClick={() => setCultos((all) => [...all, { id: `culto-${all.length}`, dia: "Domingo", diaSemana: 0, hora: 18, minuto: 0, titulo: "", descricao: "", detalhe: "" }])}>+ Adicionar culto</button>
        {erro && <p role="alert" className="text-red-700">{erro}</p>}
        <button disabled={salvando} className={botao}>{salvando ? "Salvando..." : "Salvar configurações"}</button>
      </form>
    </Cartao>
  );
}
