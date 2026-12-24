/* Box-E · uso sin conexión. Adaptado de sw.js de Dominada. Al cambiar cualquier archivo, sube VERSION aquí y en js/comun.js.
   Las apps hermanas comparten dominio: solo se tocan las cachés que empiezan por "boxe-". */
const VERSION = 4, CACHE = `boxe-${VERSION}`;
const SHELL = [
  "./", "index.html", "pantalla.html", "manifest.webmanifest", "css/letras.css", "css/app.css", "css/cuadro.css",
  "fonts/geist.woff2", "fonts/instrument-serif-italica.woff2", "data/sesiones.json",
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

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hay = await c.match(e.request, { ignoreSearch: true });
    if (hay) return hay;
    try { return await fetch(e.request); }
    catch (err) { if (e.request.mode === "navigate") { if (e.request.url.includes("/landing/")) return Response.redirect(self.registration.scope); const i = await c.match("index.html"); if (i) return i; } throw err; }
  })());
});
