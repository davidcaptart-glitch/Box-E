/* Box-E · uso sin conexión. Adaptado de sw.js de Dominada. Al cambiar cualquier archivo, sube VERSION aquí y en js/comun.js.
   Las apps hermanas comparten dominio: solo se tocan las cachés que empiezan por "boxe-". */
const VERSION = 5, CACHE = `boxe-${VERSION}`;
const SHELL = [
  "./", "index.html", "pantalla.html", "manifest.webmanifest", "css/letras.css", "css/app.css", "css/cuadro.css",
  "fonts/geist.woff2", "fonts/instrument-serif-italica.woff2", "data/sesiones.json",
  "videos/jab.mp4", "videos/directo.mp4", "videos/gancho.mp4", "videos/uppercut-atras.mp4", "videos/quieto.mp4",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "js/app.js", "js/comun.js", "js/grande.js", "js/motor/linea.js", "js/motor/ordenes.js", "js/motor/plantillas.js", "js/motor/guion.js",
  "js/boxeo/gestos.js", "js/datos/db.js", "js/datos/estado.js", "js/datos/fechas.js", "js/datos/suite.js", "js/medios/sonido.js", "js/medios/voz.js", "js/medios/pantalla.js", "js/medios/canal.js",
  "js/pantallas/hoy.js", "js/pantallas/asalto.js", "js/pantallas/cuadro.js", "js/pantallas/iconos.js", "js/pantallas/figura.js", "js/pantallas/tecnica.js", "js/pantallas/informe.js", "js/pantallas/ajustes.js"
];
const pedir = r => new Request(r, { cache: "reload" });

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(pedir))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("boxe-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

/** Otra app del dominio puede haber borrado la caché: se repone lo que falte. */
async function rellenar() {
  const c = await caches.open(CACHE);
  await Promise.all(SHELL.map(async r => { if (!(await c.match(r))) await c.add(pedir(r)).catch(() => {}); }));
}
self.addEventListener("message", e => { if (e.data === "revisar") e.waitUntil(rellenar()); });

/** Safari pide los vídeos por trozos: de la copia entera se responde el trozo pedido. Adaptado de sw.js de Dominada. */
async function trozo(req, res) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!m || (!m[1] && !m[2])) return res;
  const todo = await res.arrayBuffer(), n = todo.byteLength, a = m[1] ? +m[1] : Math.max(0, n - m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a > b) return new Response(null, { status: 416, headers: { "content-range": `bytes */${n}` } });
  return new Response(todo.slice(a, b + 1), { status: 206, headers: { "content-type": "video/mp4", "accept-ranges": "bytes", "content-range": `bytes ${a}-${b}/${n}`, "content-length": String(b - a + 1) } });
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hay = await c.match(e.request, { ignoreSearch: true });
    if (hay) return trozo(e.request, hay);
    try { return await fetch(e.request); }
    catch (err) { if (e.request.mode === "navigate") { if (e.request.url.includes("/landing/")) return Response.redirect(self.registration.scope); const i = await c.match("index.html"); if (i) return i; } throw err; }
  })());
});
