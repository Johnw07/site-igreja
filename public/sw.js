/**
 * ============================================================
 *  SERVICE WORKER — Ministério Boas Novas
 * ============================================================
 *  Serve para o site ser instalável como aplicativo e abrir
 *  rápido. Regras de segurança (NÃO mudar sem pensar):
 *
 *  - NUNCA guarda em cache o painel (/lideranca), as APIs
 *    (/api/...) nem qualquer dado privado — essas requisições
 *    vão sempre direto para a rede.
 *  - Só guarda arquivos estáticos do próprio site (JS, CSS,
 *    fontes, ícones) e, como reserva, a página inicial.
 *  - Navegação é "network-first": tenta a rede primeiro e só
 *    usa a cópia guardada se estiver sem internet.
 * ============================================================
 */

const CACHE = "boas-novas-v2";
const PAGINA_RESERVA = "/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(PAGINA_RESERVA))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) =>
        Promise.all(
          nomes.filter((nome) => nome !== CACHE).map((nome) => caches.delete(nome)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function ehPrivado(url) {
  // O manifesto do aplicativo da liderança é público (só nome,
  // ícone e cores) e pode ficar em cache; o painel em si e as
  // APIs, nunca.
  if (url.pathname === "/lideranca/manifest.webmanifest") return false;
  return (
    url.pathname.startsWith("/lideranca") ||
    url.pathname.startsWith("/api/")
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Painel e APIs: sempre rede, nunca cache.
  if (ehPrivado(url)) return;

  // Navegação (abrir páginas): rede primeiro, reserva offline depois.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((resposta) => {
          if (url.pathname === PAGINA_RESERVA && resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE).then((cache) => cache.put(PAGINA_RESERVA, copia));
          }
          return resposta;
        })
        .catch(() =>
          caches
            .match(PAGINA_RESERVA)
            .then((reserva) => reserva || Response.error()),
        ),
    );
    return;
  }

  // Arquivos estáticos do próprio site: cache primeiro, rede depois.
  const ehEstatico =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/lideranca/manifest.webmanifest" ||
    /\.(?:css|js|woff2?|png|jpg|jpeg|webp|svg|ico)$/.test(url.pathname);
  if (!ehEstatico) return;

  event.respondWith(
    caches.match(request).then((guardado) => {
      if (guardado) return guardado;
      return fetch(request).then((resposta) => {
        if (resposta.ok) {
          const copia = resposta.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copia));
        }
        return resposta;
      });
    }),
  );
});
