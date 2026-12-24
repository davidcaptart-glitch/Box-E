/* Box-E · arranque, rutas y eventos. Cada pantalla está en su archivo. */
import * as DB from "./datos/db.js";
import { abrirEstado, abrirBorrador } from "./datos/estado.js";
import { publicar, semana } from "./datos/suite.js";
import { A, VERSION_APP, hoy, pantalla } from "./comun.js";
import { vHoy, vLista, vSesion, vLibre, accionesHoy } from "./pantallas/hoy.js";
import { vAsalto, alEntrar, alSalir, pedirMando, accionesAsalto } from "./pantallas/asalto.js";
import { vTecnica } from "./pantallas/tecnica.js";
import { animar } from "./pantallas/figura.js";
import { vInforme, vProgreso, accionesInforme, cambiarMolestias } from "./pantallas/informe.js";
import { vAjustes, vAlta, vSalud, vPrivacidad, vTele, alEntrarAjustes, accionesAjustes, importar } from "./pantallas/ajustes.js";

const $app = document.getElementById("app"), $nav = document.getElementById("nav");
const VISTAS = { alta: vAlta, hoy: vHoy, lista: vLista, sesion: vSesion, libre: vLibre, tecnica: vTecnica, asalto: vAsalto, informe: vInforme, progreso: vProgreso, ajustes: vAjustes, salud: vSalud, privacidad: vPrivacidad, tele: vTele };
const PESTANA = { lista: "hoy", sesion: "hoy", libre: "hoy", tecnica: "hoy", informe: "progreso", salud: "ajustes", privacidad: "ajustes", tele: "ajustes" };
const ACCIONES = { ...accionesHoy, ...accionesAsalto, ...accionesInforme, ...accionesAjustes, recargar: () => location.reload() };
let anterior = "", hash = null;

function pintar() {
  let [ruta, param] = (location.hash.slice(1) || "hoy").split("/");
  if (!A.estado) { if (!["salud", "privacidad"].includes(ruta)) ruta = "alta"; }
  else if (!Object.hasOwn(VISTAS, ruta) || ruta === "alta" || (ruta === "asalto" && !A.borrador) || (ruta === "informe" && !A.informe)) ruta = "hoy";
  if (A.estado) pedirMando();
  if (anterior === "asalto" && ruta !== "asalto") alSalir();
  anterior = ruta;
  $nav.hidden = !A.estado || ruta === "asalto";
  $nav.querySelectorAll("a").forEach(a => { const on = a.hash === "#" + (PESTANA[ruta] || ruta); a.classList.toggle("activo", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  $app.innerHTML = VISTAS[ruta](param);
  animar($app);
  $app.classList.toggle("entra", ruta !== "asalto" && location.hash !== hash);
  if (location.hash !== hash) scrollTo(0, 0);
  hash = location.hash;
  if (ruta === "asalto") alEntrar();
  if (ruta === "ajustes") alEntrarAjustes();
  if (ruta !== "asalto") publicar(A.estado, A.sesiones, VERSION_APP, hoy());
}
pantalla.pintar = pintar;

document.addEventListener("click", ev => { const el = ev.target.closest("[data-acc]"); if (el && !el.disabled) ACCIONES[el.dataset.acc]?.(el); });
document.addEventListener("change", ev => {
  if (ev.target.dataset.importar !== undefined) importar(ev.target);
  if (ev.target.dataset.molestias) cambiarMolestias(ev.target);
});
addEventListener("hashchange", pintar);
// Al volver de Plato puede haber otra semana. Solo se redibuja Hoy: lo demás no la usa.
async function mirarPlato() {
  const nueva = await semana();
  if (JSON.stringify(nueva) === JSON.stringify(A.semana)) return;
  A.semana = nueva;
  if ((location.hash.slice(1) || "hoy") === "hoy" && A.estado) { const y = scrollY; pintar(); scrollTo(0, y); }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") mirarPlato(); });

try {
  A.cat = await (await fetch("data/sesiones.json")).json();
  A.estado = abrirEstado(await DB.leer("estado"));
  A.borrador = A.estado ? abrirBorrador(await DB.leer("borrador"), A.cat) : null;
  A.sesiones = (await DB.sesiones()).sort((a, b) => (a.inicio < b.inicio ? 1 : -1));
  pintar();
  mirarPlato();
} catch (e) {
  console.error(e);
  $app.innerHTML = `<p class="centro">No se han podido abrir tus datos. Si navegas en modo privado, prueba en una ventana normal.</p><button class="btn" data-acc="recargar">Reintentar</button>`;
}
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.ready.then(r => r.active?.postMessage("revisar")).catch(() => {});
}
