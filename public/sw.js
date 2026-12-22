const CACHE = "boas-novas-v1";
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
  return url.pathname.startsWith("/lideranca") || url.pathname.startsWith("/api/");
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || ehPrivado(url)) return;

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
          caches.match(PAGINA_RESERVA).then((reserva) => reserva || Response.error()),
        ),
    );
    return;
  }

  const ehEstatico =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest" ||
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
