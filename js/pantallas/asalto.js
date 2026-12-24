/* Box-E · el entreno en marcha: mueve la línea de tiempo, hace sonar la campana y la voz, y atiende los botones.
   También manda lo que se ve a la pantalla grande y obedece lo que se pulse en ella. */
import * as M from "../motor/linea.js";
import { suena, oportunos } from "../motor/guion.js";
import { nuevaSesion } from "../datos/estado.js";
import * as DB from "../datos/db.js";
import { prepararSonido, sonar, sonidoListo } from "../medios/sonido.js";
import { prepararVoz, decir, callar } from "../medios/voz.js";
import { pantallaEncendida, soltarPantalla } from "../medios/pantalla.js";
import { abrirCanal } from "../medios/canal.js";
import { foto, pintarCuadro } from "./cuadro.js";
import { buscar } from "./hoy.js";
import { A, hoy, ir, aviso, pantalla } from "../comun.js";

const TIC = 100, CORTE = 3000, GUARDAR = 5000, SIN_PULSO = 2500;
/* G: { linea, marcha, corre, motivo, ultimo, guardado }. Solo hay un entreno a la vez. */
let G = null, tic = null, pulso = -Infinity;

const compilar = b => M.compilar(b.sesion, { ...A.cat, prepara: b.prepara, semilla: b.semilla });
const conTele = () => performance.now() - pulso < SIN_PULSO;
const verFoto = () => foto(G.linea, G.marcha, { base: A.estado.config.guardia, pausa: !G.corre, motivo: G.motivo, nombre: A.borrador.sesion.nombre });

/* ---------- Empezar, pausar y terminar ---------- */
export async function empezar(id) {
  const s = buscar(id);
  if (!s || M.problema(s)) return;
  prepararSonido(); prepararVoz();
  const b = { id: crypto.randomUUID(), fecha: hoy(), inicio: new Date().toISOString(), sesion: s, prepara: A.estado.config.prepara, semilla: crypto.getRandomValues(new Uint32Array(1))[0] };
  const linea = compilar(b);
  A.borrador = { ...b, marcha: M.nueva(linea) };
  G = { linea, marcha: A.borrador.marcha, corre: false, motivo: "", guardado: 0 };
  await guardar(); correr(); ir("asalto");
}
export function retomar() {
  if (!A.borrador) return ir("hoy");
  prepararSonido(); prepararVoz();
  if (!G) montar();
  correr(); ir("asalto");
}
function montar() { const linea = compilar(A.borrador); G = { linea, marcha: A.borrador.marcha, corre: false, motivo: "", guardado: 0 }; }

function correr() {
  if (!manda) tomarMando(true);
  G.corre = true; G.motivo = ""; G.ultimo = performance.now();
  clearInterval(tic); tic = setInterval(paso, TIC);
  pantallaEncendida(); paso(); pintarControles();
}
function pausar(motivo = "") {
  if (!G?.corre) return;
  G.corre = false; G.motivo = motivo;
  clearInterval(tic); callar(); soltarPantalla(); guardar(); enseñar(); pintarControles();
}
function guardar() {
  A.borrador.marcha = G.marcha; G.guardado = performance.now();
  return DB.guardar("borrador", A.borrador).catch(() => aviso("No se puede guardar el entreno en este móvil."));
}

function paso() {
  if (!G?.corre) return;
  if (document.visibilityState !== "visible" && !conTele()) return pausar("Se ha perdido la pantalla grande.");
  const ahora = performance.now(), ms = ahora - G.ultimo;
  G.ultimo = ahora;
  if (ms > CORTE) return pausar("El móvil se ha parado un momento. Ese rato no cuenta.");
  const [marcha, hitos] = M.avanzar(G.linea, G.marcha, ms);
  seguir(marcha, hitos);
}
function seguir(marcha, hitos) {
  G.marcha = marcha;
  for (const h of oportunos(hitos)) {
    const s = suena(G.linea, h, A.estado.config.voz, A.estado.config.guardia);
    const espera = sonar(s.sonido, A.estado.config.campana);
    decir(s.voz, { urgente: s.urgente, espera });
  }
  if (M.acabada(G.linea, marcha)) return terminar();
  if (hitos.some(h => h.tipo === "empieza") || performance.now() - G.guardado > GUARDAR) guardar();
  enseñar();
}
function saltar() { G.ultimo = performance.now(); const [m, hs] = M.saltar(G.linea, G.marcha); seguir(m, hs); if (G && !G.corre) callar(); }

/** Guarda lo entrenado. Si no ha dado tiempo a nada, no queda rastro. */
export async function terminar() {
  if (!A.borrador) return;
  if (!G) montar();
  const r = M.resumen(G.linea, G.marcha), b = A.borrador, linea = G.linea, entera = M.acabada(linea, G.marcha);
  clearInterval(tic); soltarPantalla();
  if (!entera) callar();
  G = null; A.borrador = null;
  if (!r.asaltos.length) { await DB.borrar("borrador"); canal.enviar(estadoLibre()); aviso("No se ha guardado: no llegaste a hacer ningún asalto."); return ir("hoy"); }
  const s = nuevaSesion(b, linea, r);
  try { await DB.terminarSesion(s); } catch { A.borrador = b; aviso("No se ha podido guardar. El entreno sigue a medias en Hoy."); return ir("hoy"); }
  A.sesiones = [s, ...A.sesiones]; A.informe = s.id;
  canal.enviar({ ...estadoLibre(), terminada: s.nombre });
  ir("informe");
}

/* ---------- Pantalla ---------- */
export const vAsalto = () => `<div class="asalto" id="asalto"><div class="cuadro" id="cuadro"></div><div class="controles" id="controles"></div></div>`;
export function alEntrar() {
  if (!A.borrador) return ir("hoy");
  if (!G) montar();   // se ha recargado la página: queda en pausa hasta que lo pidas
  enseñar(); pintarControles();
}
export function alSalir() { pausar(); }

function enseñar() {
  if (!G) return;
  const f = verFoto(), el = document.getElementById("cuadro");
  if (el) pintarCuadro(el, f);
  if (manda) canal.enviar({ foto: f, mudo: G.corre && A.estado.config.campana && !sonidoListo() });
}
function pintarControles() {
  const el = document.getElementById("controles");
  if (!el || !G) return;
  const algo = G.marcha.t > 0;
  el.innerHTML = G.corre ? `<button class="btn enorme" data-acc="pausa">Pausa</button>`
    : `<button class="btn principal enorme" data-acc="seguir">${algo ? "Seguir" : "Empezar"}</button>
       <div class="dos"><button class="btn" data-acc="saltar">Saltar este tramo</button><button class="btn" data-acc="terminar">Terminar</button></div>`;
  el.querySelector("button").focus({ preventScroll: true });
}

/* ---------- Órdenes: botones, teclado y pantalla grande ---------- */
export const accionesAsalto = {
  empezar: el => {
    if (A.borrador && !confirm("Tienes un entreno a medias y se perderá. ¿Empezar otro?")) return;
    return empezar(el.dataset.id);
  },
  retomar, pausa: () => pausar(), seguir: retomar, saltar: () => G && saltar(),
  terminar: () => { if (confirm("¿Terminar aquí? Se guarda lo que has hecho.")) return terminar(); },
  "cerrar-medias": () => terminar(),
  tele: () => { if (!window.open("pantalla.html", "boxe-pantalla", "popup,width=1280,height=720")) aviso("El navegador ha bloqueado la ventana. Permite las ventanas de Box-E."); }
};

document.addEventListener("keydown", e => {
  if (location.hash !== "#asalto" || !G || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " ") { e.preventDefault(); G.corre ? pausar() : retomar(); }
  else if (e.key === "ArrowRight") saltar();
});
/* Al ocultarse la app se pausa, salvo que la pantalla grande esté delante y marque el tiempo. */
document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible" && !conTele()) pausar("Se ha pausado al salir de la app."); });

const estadoLibre = () => ({ libre: true, aMedias: A.borrador?.sesion.nombre || "" });
/* Con Box-E abierto en dos pestañas, solo una habla con la pantalla grande: la última en la que se entrena. */
let manda = !navigator.locks, pedido = false, turno = 0;
function tomarMando(steal = false) {
  let mio = 0;   // si otra petición de esta misma pestaña ya lo tiene, perder la vieja no cambia nada
  navigator.locks?.request("boxe-mando", { steal }, () => { manda = true; mio = ++turno; return new Promise(() => {}); })
    .catch(() => { if (mio === turno) { manda = false; tomarMando(); } });
}
/** Se pone a la cola cuando ya hay ajustes: una pestaña sin configurar no puede entrenar. */
export function pedirMando() { if (!pedido) { pedido = true; tomarMando(); } }
const canal = abrirCanal(m => {
  if (!A.estado || !manda) return;
  if (m.pulso || m.hola) pulso = performance.now();
  if (m.pulso) return paso();   // una ventana tapada va a trompicones: el ritmo lo pone la que se ve
  if (m.hola) return G ? enseñar() : canal.enviar(estadoLibre());
  if (m.adios) { pulso = -Infinity; if (document.visibilityState !== "visible") pausar("Se ha cerrado la pantalla grande."); return; }
  if (m.haz === "pausa") return pausar();
  if (m.haz === "seguir" || m.haz === "retomar") return A.borrador && retomar();
  if (m.haz === "saltar") return G && saltar();
  if (m.haz === "empezar" && !A.borrador && A.cat.sesiones.some(s => s.id === m.id)) return empezar(m.id);
});
