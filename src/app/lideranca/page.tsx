import type { Metadata } from "next";
import Link from "next/link";
import { estaLogado, liderancaAtiva } from "@/lib/auth";
import {
  bancoConfigurado,
  listarEventosLideranca,
  listarFotosLideranca,
  listarPedidosLideranca,
  listarTestemunhosPendentes,
  listarVisitasLideranca,
} from "@/lib/db";
import { lerConfiguracoes } from "@/lib/configuracoes";
import { blobConfigurado } from "@/lib/fotos";
import { site } from "@/data/site";
import { LoginLideranca, SairLideranca } from "./LiderancaClient";
import PainelClient from "./PainelClient";
import InstalarLideranca from "@/components/InstalarLideranca";

export const metadata: Metadata = {
  title: "Área da Liderança",
  robots: { index: false, follow: false },
  // Aplicativo instalável SÓ do painel (PWA da liderança):
  // manifesto próprio, abrindo direto em /lideranca. O
  // manifesto do site público continua valendo nas outras
  // páginas.
  manifest: "/lideranca/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Liderança",
    statusBarStyle: "default",
  },
};

export const dynamic = "force-dynamic";

export default async function Lideranca() {
  const ativa = liderancaAtiva();
  const logado = ativa && (await estaLogado());
  const config = await lerConfiguracoes();

  return (
    <main className="min-h-screen bg-sky-50 px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-sky-600">
          {config.nome || site.nome}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-sky-950 sm:text-4xl">
            Painel da Liderança
          </h1>
          {logado && <SairLideranca />}
        </div>

        {!ativa && (
          <div className="mt-8 rounded-3xl bg-white p-8 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
            <p className="text-lg font-bold text-sky-950">Área desativada no momento.</p>
            <p className="mt-2 leading-relaxed text-slate-600">
              Para ativar, cadastre a variável de ambiente{" "}
              <code className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-sm font-bold text-sky-800">
                ADMIN_PASSWORD
              </code>{" "}
              na Vercel (Settings → Environment Variables) com uma senha forte
              de pelo menos 8 caracteres e faça um novo deploy. Veja o passo a
              passo no README. Nunca compartilhe essa senha.
            </p>
          </div>
        )}

        {ativa && !logado && (
          <div className="mx-auto mt-8 max-w-md rounded-3xl bg-white p-8 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
            <p className="leading-relaxed text-slate-600">
              Esta área é só para a liderança da igreja. Informe a senha para
              ver pedidos e visitas, cadastrar eventos e fotos e ajustar as
              configurações do site.
            </p>
            <LoginLideranca />
          </div>
        )}

        {ativa && <InstalarLideranca />}

        {logado && <ConteudoPainel />}
        <p className="mt-10 text-center">
          <Link href="/" className="font-bold text-sky-700 underline-offset-4 hover:underline">
            ← Voltar ao site
          </Link>
        </p>
      </div>
    </main>
  );
}

async function ConteudoPainel() {
  if (!bancoConfigurado()) {
    return (
      <section className="mt-8 rounded-3xl bg-white p-8 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
        <h2 className="text-2xl font-extrabold text-sky-950">
          Banco de dados não configurado
        </h2>
        <p className="mt-3 leading-relaxed text-slate-600">
          A variável <code className="font-mono font-bold text-sky-800">DATABASE_URL</code>{" "}
          ainda não foi cadastrada, então pedidos, visitas, eventos, fotos e
          configurações não podem ser salvos. Veja o passo a passo no README.
        </p>
      </section>
    );
  }
  const [pedidos, visitas, pendentes, eventos, fotos, config] = await Promise.all([
    listarPedidosLideranca(),
    listarVisitasLideranca(),
    listarTestemunhosPendentes(),
    listarEventosLideranca(),
    listarFotosLideranca(),
    lerConfiguracoes(),
  ]);
  return (
    <PainelClient
      pedidos={pedidos}
      visitas={visitas}
      pendentes={pendentes}
      eventos={eventos}
      fotos={fotos}
      config={config}
      blobConfigurado={blobConfigurado()}
    />
  );
}
