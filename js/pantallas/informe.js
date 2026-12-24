/* Box-E · el informe al acabar y el historial. */
import { DISCIPLINAS, SENSACIONES, semana } from "../datos/estado.js";
import { OBJETIVOS } from "../motor/guion.js";
import { lunesDe } from "../datos/fechas.js";
import * as DB from "../datos/db.js";
import { reloj } from "./cuadro.js";
import { A, esc, hoy, fechaCorta, minutos, cuantos, pantalla, ir, aviso } from "../comun.js";

const sensHTML = s => `<div class="sens" role="group" aria-label="Cómo ha ido">${Object.entries(SENSACIONES).map(([k, n]) => `<button type="button" class="${k}${s.sensacion === k ? " on" : ""}" aria-pressed="${s.sensacion === k}" data-acc="sensacion" data-id="${esc(s.id)}" data-k="${k}">${n}</button>`).join("")}</div>
  <label class="opcion"><input type="checkbox" data-molestias="${esc(s.id)}" ${s.molestias ? "checked" : ""}><span><b>He tenido molestias</b><small>Dolor, no cansancio</small></span></label>`;
const asaltosHTML = s => `<ol class="tramos">${s.asaltos.map(a => `<li class="asalto"><span>Asalto ${a.n}<small>${[OBJETIVOS[a.objetivo], a.completo ? "" : "a medias"].filter(Boolean).join(", ")}</small></span><b>${reloj(a.segundos)}</b></li>`).join("")}</ol>`;

export function vInforme() {
  const s = A.sesiones.find(x => x.id === A.informe);
  if (!s) return "";
  const todos = s.asaltos.length === s.previstos && s.asaltos.every(a => a.completo);
  return `<header class="cab"><p class="fecha">${esc(s.nombre)}</p><h1>${todos ? "Sesión <em>completa</em>" : "Sesión <em>guardada</em>"}</h1></header>
    <ul class="cifras"><li><strong>${s.asaltos.length}</strong><span>de ${cuantos(s.previstos, "asalto")}</span></li><li><strong>${reloj(s.segundosTrabajo)}</strong><span>de asalto</span></li><li><strong>${reloj(s.segundosTotales)}</strong><span>en total</span></li></ul>
    <section class="tarjeta"><h2>¿Cómo ha ido?</h2>${sensHTML(s)}</section>
    ${s.molestias ? `<p class="problema">Si el dolor es fuerte o no se va, no entrenes encima y consulta a un profesional. <a href="#salud">Avisos de salud</a></p>` : ""}
    <section class="tarjeta">${asaltosHTML(s)}</section><a class="btn principal" href="#hoy">Hecho</a>`;
}

export function vProgreso() {
  const w = semana(A.sesiones, lunesDe(hoy())), total = semana(A.sesiones, "");
  if (!A.sesiones.length) return `<header class="cab"><h1>Tu <em>progreso</em></h1></header><p>Aquí verás cada entreno que termines.</p><a class="btn principal" href="#hoy">Ir a entrenar</a>`;
  return `<header class="cab"><h1>Tu <em>progreso</em></h1><p class="sub">${cuantos(total.sesiones, "sesión", "sesiones")} y ${total.minutos} min de asalto desde que empezaste</p></header>
    <h2>Esta semana</h2><ul class="cifras"><li><strong>${w.sesiones}</strong><span>${w.sesiones === 1 ? "sesión" : "sesiones"}</span></li><li><strong>${w.asaltos}</strong><span>${w.asaltos === 1 ? "asalto" : "asaltos"}</span></li><li><strong>${w.minutos}</strong><span>min de asalto</span></li></ul>
    <h2>Historial</h2>${A.sesiones.map(s => `<details class="hist"><summary><span><b>${esc(s.nombre)}</b><small>${esc(fechaCorta(s.fecha))} · ${DISCIPLINAS[s.disciplina]}${s.sensacion ? ` · ${SENSACIONES[s.sensacion]}` : ""}${s.molestias ? " · con molestias" : ""}</small></span><b>${minutos(s.segundosTotales)}</b></summary>
      ${asaltosHTML(s)}${sensHTML(s)}<button class="btn texto peligro" data-acc="borrar-sesion" data-id="${esc(s.id)}">Borrar este entreno</button></details>`).join("")}`;
}

async function cambiar(id, cambio) {
  const i = A.sesiones.findIndex(s => s.id === id);
  if (i < 0) return;
  const s = { ...A.sesiones[i], ...cambio };
  try { await DB.guardarSesion(s); } catch { return aviso("No se ha podido guardar el cambio."); }
  A.sesiones[i] = s;
  const y = scrollY, abiertas = [...document.querySelectorAll("details")].map(d => d.open);
  pantalla.pintar(); document.querySelectorAll("details").forEach((d, k) => { d.open = abiertas[k]; }); scrollTo(0, y);
}
export const cambiarMolestias = el => cambiar(el.dataset.molestias, { molestias: el.checked });
export const accionesInforme = {
  sensacion: el => cambiar(el.dataset.id, { sensacion: el.dataset.k }),
  "borrar-sesion": async el => {
    if (!confirm("¿Borrar este entreno? No se puede deshacer.")) return;
    await DB.borrarSesion(el.dataset.id); A.sesiones = A.sesiones.filter(s => s.id !== el.dataset.id); ir("progreso");
  }
};
