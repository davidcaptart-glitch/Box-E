/* Box-E · lo que se ve durante el entreno. foto() lo resume en datos y cuadro() lo dibuja,
   así la pantalla grande enseña exactamente lo mismo sin repetir la lógica. */
import * as M from "../motor/linea.js";
import { titulo, objetivo, textoOrden } from "../motor/guion.js";
import { icono, pies } from "./iconos.js";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const reloj = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const AYUDA = { preparacion: "Deja la pantalla a la vista y ponte en guardia.", calentamiento: "Suelta hombros, cadera y tobillos, sin prisa.", descanso: "Camina y respira hondo.", vuelta_calma: "Baja el ritmo y estira suave." };

export function foto(linea, marcha, { base = "izquierda", pausa = false, motivo = "", nombre = "" } = {}) {
  const t = Math.max(0, marcha.t), tr = M.tramoEn(linea, t), sig = linea.tramos[tr.i + 1], guiado = !!tr.ordenes;
  const guardia = guiado ? M.guardiaEn(linea, t, base) : null, orden = guiado ? M.ordenEn(linea, t) : null;
  const consejo = linea.hitos.findLast(h => h.i === tr.i && h.tipo === "consejo" && h.en <= t)?.texto ?? AYUDA[tr.tipo] ?? "";
  return {
    nombre, pausa, motivo, tipo: tr.tipo, titulo: titulo(linea, tr), objetivo: objetivo(tr), guardia, consejo,
    orden: orden && { icono: orden.icono, texto: textoOrden(orden, guardia), id: linea.hitos.findLast(h => h.i === tr.i && h.tipo === "orden" && h.en <= t).en },
    segundos: M.quedan(linea, marcha), avance: (t - tr.inicio) / (tr.fin - tr.inicio),
    asaltos: linea.tramos.filter(x => x.n).map(x => (x.fin <= t ? "hecho" : x === tr ? "actual" : "")),
    siguiente: sig ? `${titulo(linea, sig)}${objetivo(sig) ? ` · ${objetivo(sig)}` : ""}` : "Fin"
  };
}

/** Lo que obliga a dibujar otra vez. El reloj cambia sin redibujar. */
export const clave = f => JSON.stringify({ ...f, segundos: 0, avance: 0 });

export const cuadro = f => `
  <div class="cu-arriba"><h1 aria-live="polite">${esc(f.titulo)}</h1>
    <ol class="cu-asaltos" aria-label="${f.asaltos.filter(a => a === "hecho").length} de ${f.asaltos.length} asaltos hechos">${f.asaltos.map(a => `<li class="${a}"></li>`).join("")}</ol></div>
  <div class="cu-reloj" role="timer">${reloj(f.segundos)}</div>
  <div class="cu-barra"><i></i></div>
  <div class="cu-centro">${f.pausa ? `<p class="cu-grande">En pausa</p>${f.motivo ? `<p class="cu-nota">${esc(f.motivo)}</p>` : ""}`
    : f.orden ? `<div class="cu-orden">${icono(f.orden.icono)}<p class="cu-grande">${esc(f.orden.texto)}</p></div>`
    : `${f.objetivo ? `<p class="cu-grande">${esc(f.objetivo)}</p>` : ""}${f.consejo ? `<p class="cu-nota">${esc(f.consejo)}</p>` : ""}`}</div>
  <div class="cu-abajo">${f.guardia ? `${pies(f.guardia)}<p>${f.guardia === "izquierda" ? "Izquierda" : "Derecha"} delante</p>` : `<p><small>Después</small>${esc(f.siguiente)}</p>`}</div>`;

/** Dibuja la foto en el elemento. Solo rehace lo que ha cambiado. */
export function pintarCuadro(el, f) {
  const k = clave(f);
  if (el.dataset.clave !== k) { el.dataset.clave = k; el.dataset.tipo = f.tipo; el.classList.toggle("pausado", f.pausa); el.innerHTML = cuadro(f); }
  const r = el.querySelector(".cu-reloj"), txt = reloj(f.segundos);
  if (r.textContent !== txt) r.textContent = txt;
  r.classList.toggle("ultimos", f.segundos <= 10 && f.tipo === "asalto");
  el.querySelector(".cu-barra i").style.transform = `scaleX(${Math.min(1, f.avance)})`;
}
