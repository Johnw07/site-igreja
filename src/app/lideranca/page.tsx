import type { Metadata } from "next";
import Link from "next/link";
import { estaLogado, liderancaAtiva } from "@/lib/auth";
import { bancoConfigurado, listarPedidosLideranca, listarTestemunhosPendentes, listarVisitasLideranca } from "@/lib/db";
import { cultos, site } from "@/data/site";
import { LoginLideranca, ModerarTestemunho, SairLideranca } from "./LiderancaClient";

export const metadata: Metadata = {
  title: "Área da Liderança",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function formatarData(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function rotuloCulto(id: string): string {
  if (id === "ainda-nao-sei") return "Ainda não sabe qual culto";
  const culto = cultos.find((c) => c.id === id);
  return culto ? `${culto.dia} — ${culto.titulo}` : id;
}

function Cartao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 rounded-3xl bg-white p-6 shadow-lg shadow-sky-100 ring-1 ring-sky-100 sm:p-8">
      <h2 className="text-2xl font-extrabold text-sky-950">{titulo}</h2>
      {children}
    </section>
  );
}

export default async function Lideranca() {
  const ativa = liderancaAtiva();
  const logado = ativa && (await estaLogado());
  return (
    <main className="min-h-screen bg-sky-50 px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-sky-600">{site.nome}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-sky-950 sm:text-4xl">Área da Liderança</h1>
          {logado && <SairLideranca />}
        </div>
        {!ativa && (
          <div className="mt-8 rounded-3xl bg-white p-8 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
            <p className="text-lg font-bold text-sky-950">Área desativada no momento.</p>
            <p className="mt-2 leading-relaxed text-slate-600">
              Para ativar, cadastre a variável de ambiente <code className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-sm font-bold text-sky-800">ADMIN_PASSWORD</code> na Vercel com uma senha forte de pelo menos 8 caracteres.
            </p>
          </div>
        )}
        {ativa && !logado && (
          <div className="mx-auto mt-8 max-w-md rounded-3xl bg-white p-8 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
            <p className="leading-relaxed text-slate-600">Esta área é só para a liderança da igreja. Informe a senha para ver pedidos de oração, visitas e testemunhos pendentes.</p>
            <LoginLideranca />
          </div>
        )}
        {logado && <ConteudoLideranca />}
        <p className="mt-10 text-center"><Link href="/" className="font-bold text-sky-700 underline-offset-4 hover:underline">← Voltar ao site</Link></p>
      </div>
    </main>
  );
}

async function ConteudoLideranca() {
  if (!bancoConfigurado()) {
    return (
      <Cartao titulo="Banco de dados não configurado">
        <p className="mt-3 leading-relaxed text-slate-600">A variável <code className="font-mono font-bold text-sky-800">DATABASE_URL</code> ainda não foi cadastrada.</p>
      </Cartao>
    );
  }
  const [pedidos, visitas, pendentes] = await Promise.all([
    listarPedidosLideranca(),
    listarVisitasLideranca(),
    listarTestemunhosPendentes(),
  ]);
  return (
    <>
      <Cartao titulo={`🙏 Pedidos de oração (${pedidos.length})`}>
        {pedidos.length === 0 ? <p className="mt-3 text-slate-600">Nenhum pedido recebido ainda.</p> : (
          <ul className="mt-5 space-y-4">
            {pedidos.map((pedido) => (
              <li key={pedido.id} className="rounded-2xl bg-sky-50 p-5 ring-1 ring-sky-100">
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-sky-800">
                  <span>{pedido.nome ?? "Anônimo"}</span><span>•</span><span>{formatarData(pedido.criadoEm)}</span>
                  {pedido.codigo && <><span>•</span><span>Código {pedido.codigo}</span></>}
                  {pedido.contatoPastoral && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">Quer contato pastoral</span>}
                  {pedido.atendidoEm && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">✅ Atendido em {formatarData(pedido.atendidoEm)}</span>}
                </p>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-700">{pedido.mensagem}</p>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
      <Cartao titulo={`🙌 Quero visitar (${visitas.length})`}>
        {visitas.length === 0 ? <p className="mt-3 text-slate-600">Nenhum aviso de visita ainda.</p> : (
          <ul className="mt-5 space-y-4">
            {visitas.map((visita) => (
              <li key={visita.id} className="rounded-2xl bg-sky-50 p-5 ring-1 ring-sky-100">
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-sky-800">
                  <span>{visita.nome}</span><span>•</span><span>{formatarData(visita.criadoEm)}</span><span>•</span><span>{rotuloCulto(visita.culto)}</span>
                </p>
                <p className="mt-2"><a href={`https://wa.me/${visita.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-extrabold text-emerald-700 underline-offset-4 hover:underline">Chamar no WhatsApp: +{visita.whatsapp}</a></p>
                {visita.mensagem && <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-700">{visita.mensagem}</p>}
              </li>
            ))}
          </ul>
        )}
      </Cartao>
      <Cartao titulo={`💬 Testemunhos pendentes (${pendentes.length})`}>
        {pendentes.length === 0 ? <p className="mt-3 text-slate-600">Nenhum testemunho aguardando aprovação.</p> : (
          <ul className="mt-5 space-y-4">
            {pendentes.map((testemunho) => (
              <li key={testemunho.id} className="rounded-2xl bg-sky-50 p-5 ring-1 ring-sky-100">
                <p className="text-sm font-semibold text-sky-800">{testemunho.nome ?? "Anônimo"} • {formatarData(testemunho.criadoEm)}</p>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-700">{testemunho.texto}</p>
                <ModerarTestemunho id={testemunho.id} />
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </>
  );
}
