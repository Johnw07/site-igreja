import Header from "@/components/Header";
import Cultos from "@/components/Cultos";
import PrayerForm from "@/components/PrayerForm";
import VisitForm from "@/components/VisitForm";
import TestimonyForm from "@/components/TestimonyForm";
import Acompanhamento from "@/components/Acompanhamento";
import Agenda from "@/components/Agenda";
import Galeria from "@/components/Galeria";
import VersiculoDoDia from "@/components/VersiculoDoDia";
import CompartilharWhatsApp from "@/components/CompartilharWhatsApp";
import {
  listarEventosPublicos,
  listarFotosPublicas,
  listarTestemunhosAprovados,
} from "@/lib/db";
import { formatarTelefone, lerConfiguracoes } from "@/lib/configuracoes";
import { navegacao, primeiraVez, site, testemunhosExemplo } from "@/data/site";

export const revalidate = 60;

const sobreCards = [
  { titulo: "Comunhão de Perto", texto: "Aqui você não é apenas um número. Somos uma pequena família de fé que se conhece pelo nome e caminha junto.", icone: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> },
  { titulo: "Palavra e Oração", texto: "Encontros simples e sinceros, centrados na Bíblia, no louvor e na oração constante uns pelos outros.", icone: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /> },
  { titulo: "Para Toda a Família", texto: "Um ambiente tranquilo e acolhedor no coração do bairro, pronto para receber você e os seus como estão.", icone: <path d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5M9 21v-6h6v6" /> },
];

function TituloSecao({ selo, titulo, texto }: { selo: string; titulo: string; texto?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center">
      <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-sky-600">{selo}</p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-sky-950 sm:text-4xl">{titulo}</h2>
      {texto && <p className="mt-4 text-lg leading-relaxed text-slate-600">{texto}</p>}
    </div>
  );
}

export default async function Home() {
  const [config, aprovados, eventosBanco, fotosBanco] = await Promise.all([
    lerConfiguracoes(),
    listarTestemunhosAprovados(),
    listarEventosPublicos(),
    listarFotosPublicas(),
  ]);
  const testemunhos = aprovados.length > 0 ? aprovados : testemunhosExemplo;
  const endereco = config.endereco;
  const mapsUrl = endereco
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`
    : null;
  const mapaEmbedUrl = endereco
    ? `https://www.google.com/maps?q=${encodeURIComponent(endereco)}&output=embed`
    : null;
  const rotaUrl = (modo: string) =>
    endereco
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(endereco)}&travelmode=${modo}`
      : null;
  const whatsappUrl = config.whatsappContato
    ? `https://wa.me/${config.whatsappContato}`
    : null;
  const telefoneExibicao =
    config.telefoneExibicao ??
    (config.whatsappContato ? formatarTelefone(config.whatsappContato) : null);

  return (
    <>
      <Header nome={config.nome} subtitulo={config.subtitulo} />
      <main>
        <section id="inicio" className="relative overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-white px-4 pb-20 pt-32 sm:px-6 sm:pt-40">
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-sky-200/50 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-40 h-80 w-80 rounded-full bg-cyan-100/70 blur-3xl" />
          <div className="animate-fade-up relative mx-auto max-w-4xl text-center">
            <p className="mx-auto w-fit rounded-full bg-white px-5 py-2 text-sm font-bold text-sky-700 shadow-sm ring-1 ring-sky-100">{config.nome} • Portas Abertas</p>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-sky-950 sm:text-6xl">
              Bem-vindo ao <span className="bg-gradient-to-r from-sky-500 to-sky-700 bg-clip-text text-transparent">{config.nome}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">{site.descricao}</p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#cultos" className="w-full rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-8 py-4 text-lg font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 sm:w-auto">Ver Horários dos Cultos</a>
              <a href="#oracao" className="w-full rounded-full border-2 border-sky-600 bg-white px-8 py-[14px] text-lg font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white sm:w-auto">❤️ Pedido de Oração</a>
            </div>
            <figure className="mx-auto mt-12 max-w-2xl rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
              <blockquote className="text-lg italic leading-relaxed text-sky-950">“{site.versiculo.texto}”</blockquote>
              <figcaption className="mt-3 text-sm font-extrabold uppercase tracking-[0.2em] text-sky-600">{site.versiculo.referencia}</figcaption>
            </figure>
            <VersiculoDoDia />
            <div className="mt-8"><CompartilharWhatsApp rotulo="Convidar alguém pelo WhatsApp" cultos={config.cultos} nomeIgreja={config.nome} /></div>
          </div>
        </section>

        <section id="cultos" className="scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Encontros Semanais" titulo="Horários dos Cultos" texto="Será uma alegria receber você e sua família em qualquer um de nossos encontros." />
            <Cultos cultos={config.cultos} />
            <div className="mt-10 text-center"><CompartilharWhatsApp rotulo="Convidar para o próximo culto" cultos={config.cultos} nomeIgreja={config.nome} /></div>
          </div>
        </section>

        <section id="sobre" className="scroll-mt-24 bg-sky-50 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Sobre Nós" titulo="Pequena no tamanho, grande no cuidado uns com os outros" texto="Acreditamos na beleza de uma igreja de bairro, familiar e acolhedora, onde cada pessoa é conhecida pelo nome, o abraço é sincero e cada encontro fortalece a nossa caminhada com Deus." />
            <div className="grid gap-6 md:grid-cols-3">
              {sobreCards.map((card) => (
                <article key={card.titulo} className="rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-200">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-700 text-white shadow-md shadow-sky-200">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">{card.icone}</svg>
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-sky-950">{card.titulo}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{card.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="primeira-vez" className="scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Primeira Vez Aqui?" titulo="Seja muito bem-vindo(a), sem medo e sem pressão" texto="Sabemos que chegar a um lugar novo pode dar um friozinho na barriga. Aqui vai o que esperar — e venha como você é." />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {primeiraVez.map((item) => (
                <article key={item.titulo} className="rounded-3xl bg-sky-50 p-7 ring-1 ring-sky-100 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-sky-100">
                  <h3 className="text-lg font-extrabold text-sky-950">{item.titulo}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{item.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="agenda" className="scroll-mt-24 bg-sky-50 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Agenda" titulo="Próximos Encontros Especiais" texto="Guarde as datas: toque em “Adicionar ao calendário” para não perder nenhum encontro." />
            <Agenda eventosBanco={eventosBanco} nomeIgreja={config.nome} />
          </div>
        </section>

        <section id="testemunhos" className="scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Testemunhos" titulo="O que Deus tem feito entre nós" texto="Histórias de fé e gratidão da nossa comunidade. Envie a sua também — ela aparece aqui depois da leitura da nossa liderança." />
            <div className="grid gap-6 md:grid-cols-3">
              {testemunhos.map((testemunho, indice) => (
                <figure key={`${testemunho.nome}-${indice}`} className="flex flex-col rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
                  <span aria-hidden="true" className="text-4xl leading-none text-sky-300">“</span>
                  <blockquote className="mt-1 flex-1 leading-relaxed text-slate-700">{testemunho.texto}</blockquote>
                  <figcaption className="mt-4 border-t border-sky-100 pt-4 font-extrabold text-sky-800">{testemunho.nome}</figcaption>
                </figure>
              ))}
            </div>
            <div className="mx-auto mt-10 max-w-3xl rounded-3xl bg-white p-6 shadow-xl shadow-sky-100 ring-1 ring-sky-100 sm:p-9">
              <h3 className="mb-5 text-2xl font-extrabold text-sky-950">Enviar meu testemunho</h3>
              <TestimonyForm />
            </div>
          </div>
        </section>

        <section id="galeria" className="scroll-mt-24 bg-sky-50 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Galeria" titulo="Um pouquinho da nossa família" texto="Em breve, fotos reais dos nossos cultos e encontros. Por enquanto, sinta o clima: portas abertas e coração acolhedor." />
            <Galeria fotosBanco={fotosBanco} />
          </div>
        </section>

        <section id="oracao" className="scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <TituloSecao selo="Pedidos de Oração" titulo="Podemos orar por você?" texto="Compartilhe conosco o que está em seu coração. Você pode informar seu nome ou enviar de forma anônima — nossa igreja terá alegria em interceder por você." />
            <div className="rounded-3xl bg-white p-6 shadow-xl shadow-sky-100 ring-1 ring-sky-100 sm:p-9"><PrayerForm whatsappTia={config.whatsappTia} whatsappTio={config.whatsappTio} rotuloTia={config.rotuloTia} rotuloTio={config.rotuloTio} nomeIgreja={config.nome} /></div>
            <Acompanhamento />
          </div>
        </section>

        <section id="visitar" className="scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <TituloSecao selo="Quero Visitar" titulo="Avise que você vem, a gente te recebe pelo nome" texto="Deixe seu nome e WhatsApp e conte qual culto pretende visitar. Nossa liderança entra em contato só para te dar as boas-vindas — sem spam, prometido." />
            <div className="rounded-3xl bg-white p-6 shadow-xl shadow-sky-100 ring-1 ring-sky-100 sm:p-9"><VisitForm cultos={config.cultos} whatsappTia={config.whatsappTia} whatsappTio={config.whatsappTio} rotuloTia={config.rotuloTia} rotuloTio={config.rotuloTio} nomeIgreja={config.nome} /></div>
          </div>
        </section>

        <section id="contato" className="scroll-mt-24 bg-sky-50 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <TituloSecao selo="Localização e Contato" titulo="Venha nos Visitar" texto="Será um prazer conhecer você pessoalmente. Em breve atualizaremos esta seção com o endereço completo e nossos canais de atendimento." />
            <div className="grid gap-6 md:grid-cols-3">
              <article className="rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
                <h3 className="text-lg font-bold text-sky-950">📍 Endereço</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{endereco ?? <><strong className="text-sky-800">Endereço em breve</strong><br />Espaço reservado para rua, número e bairro.</>}</p>
              </article>
              <article className="rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
                <h3 className="text-lg font-bold text-sky-950">💬 WhatsApp / Telefone</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{whatsappUrl && telefoneExibicao ? <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-sky-700 underline-offset-4 hover:underline">{telefoneExibicao}</a> : <><strong className="text-sky-800">Contato em breve</strong><br />Canal direto para informações e acolhimento.</>}</p>
              </article>
              <article className="rounded-3xl bg-white p-7 shadow-lg shadow-sky-100 ring-1 ring-sky-100">
                <h3 className="text-lg font-bold text-sky-950">📱 Redes Sociais</h3>
                {config.instagram || config.facebook ? (
                  <p className="mt-2 flex gap-4 font-bold text-sky-700">
                    {config.instagram && <a href={config.instagram} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">Instagram</a>}
                    {config.facebook && <a href={config.facebook} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">Facebook</a>}
                  </p>
                ) : <p className="mt-2 leading-relaxed text-slate-600"><strong className="text-sky-800">Instagram e Facebook em breve</strong><br />Acompanhe avisos, palavras e fotos dos cultos.</p>}
              </article>
            </div>
            <div className="mt-6 rounded-3xl bg-white p-7 text-center shadow-lg shadow-sky-100 ring-1 ring-sky-100 sm:p-9">
              <h3 className="text-xl font-bold text-sky-950">Como Chegar</h3>
              <p className="mx-auto mt-2 max-w-xl leading-relaxed text-slate-600">{endereco ? `Estamos em ${endereco}. Toque no botão para traçar a rota até nós.` : "Endereço em breve. O mapa interativo e a rota serão ativados assim que a localização for confirmada."}</p>
              {mapaEmbedUrl && (
                <div className="mx-auto mt-6 max-w-3xl overflow-hidden rounded-3xl ring-1 ring-sky-100">
                  <iframe title={`Mapa: ${endereco}`} src={mapaEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0" />
                </div>
              )}
              {mapsUrl ? (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-gradient-to-r from-sky-500 to-sky-700 px-8 py-3.5 font-extrabold text-white shadow-lg shadow-sky-200 transition hover:brightness-110">Abrir no Google Maps</a>
                  <a href={rotaUrl("walking") ?? mapsUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-sky-600 px-6 py-3 font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white">🚶 Rota a pé</a>
                  <a href={rotaUrl("transit") ?? mapsUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-sky-600 px-6 py-3 font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white">🚌 Rota de ônibus</a>
                  <a href={rotaUrl("driving") ?? mapsUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-sky-600 px-6 py-3 font-extrabold text-sky-700 transition hover:bg-sky-600 hover:text-white">🚗 Rota de carro</a>
                </div>
              ) : <button type="button" disabled aria-disabled="true" className="mt-6 cursor-not-allowed rounded-full bg-slate-200 px-8 py-3.5 font-extrabold text-slate-500">Abrir no Google Maps (em breve)</button>}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-sky-950 px-4 py-12 text-sky-100 sm:px-6">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-xl font-extrabold text-white">{config.nome}</p>
          <p className="mt-1 text-sm text-sky-300">{config.subtitulo}</p>
          <nav aria-label="Links do rodapé" className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {navegacao.map((item) => <a key={item.href} href={item.href} className="font-semibold transition hover:text-white">{item.rotulo}</a>)}
          </nav>
          <p className="mt-8 border-t border-sky-900 pt-6 text-sm text-sky-400">© 2026 {config.nome}. Todos os direitos reservados.</p>
          <p className="mt-3 text-xs text-sky-500"><a href="/lideranca" className="transition hover:text-sky-200">Área da liderança</a></p>
        </div>
      </footer>
    </>
  );
}
