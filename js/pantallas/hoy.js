/* Box-E · Hoy, las sesiones de cada disciplina, el detalle y la sesión libre. */
import * as M from "../motor/linea.js";
import { MANDOS, sesionLibre, mover } from "../motor/plantillas.js";
import { titulo, objetivo } from "../motor/guion.js";
import { TRABAJOS } from "../motor/ordenes.js";
import { DISCIPLINAS, semana } from "../datos/estado.js";
import { lunesDe } from "../datos/fechas.js";
import { consejo } from "../datos/suite.js";
import { reloj, gestosDe } from "./cuadro.js";
import { muestra } from "./figura.js";
import { A, esc, hoy, fechaLarga, minutos, cuantos, conRaton, guardarEstado, pantalla } from "../comun.js";

const DETALLE = { sombra: "Técnica y combinaciones, sin material", pies: "Pasos, cambio de guardia, pivotes y giros", saco: "Asaltos con campana y ritmo" };
const asaltosDe = s => s.tramos.filter(t => t.tipo === "asalto");
export const buscar = id => (id === "libre" ? sesionLibre(A.estado.libre) : A.cat.sesiones.find(s => s.id === id));

const resumenDe = s => `${cuantos(asaltosDe(s).length, "asalto")} · ${minutos(M.segundosDe(s))}`;
const botonTele = () => (conRaton() ? `<button class="btn" data-acc="tele">Abrir pantalla grande</button>` : `<a class="btn texto" href="#tele">Verlo en la tele</a>`);

export function vHoy() {
  const ultima = A.sesiones[0], s = (ultima && A.cat.sesiones.find(x => x.id === ultima.plan)) || A.cat.sesiones[0], w = semana(A.sesiones, lunesDe(hoy())), plato = consejo(A.semana, hoy());
  return `<header class="cab"><p class="fecha">${esc(fechaLarga(hoy()))}</p><h1>¿Qué <em>entrenamos?</em></h1></header>
    ${plato ? `<section class="tarjeta" id="plato"><p class="cad">De Plato</p><p>${esc(plato)}</p></section>` : ""}
    ${A.borrador ? `<section class="tarjeta"><p class="cad">A medias</p><h2>${esc(A.borrador.sesion.nombre)}</h2><p class="sub">¿Seguimos donde lo dejaste?</p>
        <button class="btn principal" data-acc="retomar">Seguir</button><button class="btn texto" data-acc="cerrar-medias">Terminarla así</button></section>`
    : `<section class="tarjeta"><p class="cad">${ultima ? "Como la última vez" : "Para empezar"}</p><h2>${esc(s.nombre)}</h2><p class="sub">${resumenDe(s)}</p>
        <button class="btn principal" data-acc="empezar" data-id="${s.id}">Empezar</button><a class="btn texto" href="#sesion/${s.id}">Ver los asaltos</a></section>`}
    <section class="accesos">${Object.entries(DISCIPLINAS).map(([id, n]) => `<a href="#lista/${id}"><span><b>${n}</b><small>${DETALLE[id]}</small></span><i aria-hidden="true">›</i></a>`).join("")}<a href="#tecnica"><span><b>Cómo se hace</b><small>Cada paso y cada golpe, animados</small></span><i aria-hidden="true">›</i></a></section>
    ${w.sesiones ? `<h2>Esta semana</h2><ul class="cifras"><li><strong>${w.sesiones}</strong><span>${w.sesiones === 1 ? "sesión" : "sesiones"}</span></li><li><strong>${w.asaltos}</strong><span>${w.asaltos === 1 ? "asalto" : "asaltos"}</span></li><li><strong>${w.minutos}</strong><span>min de asalto</span></li></ul>` : ""}
    ${botonTele()}`;
}

export function vLista(id) {
  if (!Object.hasOwn(DISCIPLINAS, id)) return vHoy();
  return `<header class="cab"><p class="fecha"><a href="#hoy">← Hoy</a></p><h1>${DISCIPLINAS[id]}</h1><p class="sub">${DETALLE[id]}</p></header>
    <section class="accesos">${A.cat.sesiones.filter(s => s.disciplina === id).map(s => `<a href="#sesion/${s.id}"><span><b>${esc(s.nombre)}</b><small>${resumenDe(s)}</small></span><i aria-hidden="true">›</i></a>`).join("")}
      <a href="#libre/${id}"><span><b>Sesión libre</b><small>Tú eliges asaltos, tiempos y descanso</small></span><i aria-hidden="true">›</i></a></section>`;
}

const tramosHTML = s => {
  const linea = M.compilar(s, { prepara: 0 });
  return `<ol class="tramos">${linea.tramos.map(t => `<li class="${t.tipo}"><span>${esc(titulo(linea, t))}${t.objetivo ? `<small>${esc(objetivo(t))}</small>` : ""}</span><b>${reloj(t.segundos)}</b></li>`).join("")}</ol>`;
};

export function vSesion(id) {
  const s = buscar(id);
  if (!s || id === "libre") return vHoy();
  const guiada = s.tramos.some(t => t.ordenes);
  const linea = M.compilar(s, A.cat), gestos = [...new Set(linea.tramos.flatMap(t => gestosDe(linea, t.i)))];
  return `<header class="cab"><p class="fecha"><a href="#lista/${s.disciplina}">← ${DISCIPLINAS[s.disciplina]}</a></p><h1>${esc(s.nombre)}</h1><p class="sub">${resumenDe(s)}</p></header>
    <button class="btn principal" data-acc="empezar" data-id="${s.id}">Empezar</button>
    ${guiada ? `<p class="nota">En los asaltos de pies, guardia y giros, la voz y la pantalla te dicen qué hacer cada pocos segundos. Cambian cada vez. Empiezas con ${A.estado.config.guardia === "izquierda" ? "la izquierda" : "la derecha"} delante.</p>` : ""}
    ${gestos.length ? `<section class="ficha"><h2>Lo que vas a hacer</h2>${muestra(gestos, A.estado.config.guardia, { lista: true })}<p class="rotulo" data-rotulo></p><a class="btn texto" href="#tecnica">Ver cada movimiento</a></section>` : ""}
    <section class="tarjeta">${tramosHTML(s)}</section>${botonTele()}`;
}

const elegir = (campo, opciones, actual, nombre) => `<div class="campo"><span>${nombre}</span><div class="sens" role="group" aria-label="${nombre}">${Object.entries(opciones).map(([k, n]) => `<button type="button" data-acc="libre-elige" data-campo="${campo}" data-valor="${k}" class="${k === actual ? "on" : ""}" aria-pressed="${k === actual}">${n}</button>`).join("")}</div></div>`;

export function vLibre(id) {
  const l = A.estado.libre;
  if (Object.hasOwn(DISCIPLINAS, id)) l.disciplina = id;
  const s = sesionLibre(l), mal = M.problema(s);
  return `<header class="cab"><p class="fecha"><a href="#lista/${l.disciplina}">← ${DISCIPLINAS[l.disciplina]}</a></p><h1>Sesión libre</h1></header>
    <section class="tarjeta mandos">${Object.entries(MANDOS).map(([k, m]) => `<div class="mando"><span id="m-${k}">${m.nombre}</span>
      <button class="paso" data-acc="libre-mueve" data-campo="${k}" data-sentido="-1" aria-label="Menos: ${m.nombre}" ${l[k] <= m.min ? "disabled" : ""}>−</button>
      <output aria-labelledby="m-${k}">${m.tiempo ? (l[k] ? reloj(l[k]) : "No") : l[k]}</output>
      <button class="paso" data-acc="libre-mueve" data-campo="${k}" data-sentido="1" aria-label="Más: ${m.nombre}" ${l[k] >= m.max ? "disabled" : ""}>+</button></div>`).join("")}</section>
    ${l.disciplina === "pies" ? elegir("trabajo", TRABAJOS, l.trabajo, "Qué trabajas") : ""}
    ${elegir("intensidad", { suave: "Suave", media: "Media", dura: "Dura" }, l.intensidad, "Intensidad")}
    ${l.disciplina === "pies" ? `<p class="nota">Cuanta más intensidad, más seguidas van las órdenes.</p>` : ""}
    ${mal ? `<p class="problema" role="alert">${esc(mal)}</p>` : `<p class="nota">En total, ${minutos(M.segundosDe(s))}.</p>`}
    <button class="btn principal" data-acc="empezar" data-id="libre" ${mal ? "disabled" : ""}>Empezar</button>${botonTele()}`;
}

/** Vuelve a dibujar sin perder el sitio ni el botón pulsado. */
function repintar(sel) { const y = scrollY; pantalla.pintar(); scrollTo(0, y); document.querySelector(sel)?.focus(); }

export const accionesHoy = {
  "libre-mueve": el => { const { campo, sentido } = el.dataset; A.estado.libre = mover(A.estado.libre, campo, +sentido); guardarEstado(); repintar(`[data-campo="${campo}"][data-sentido="${sentido}"]`); },
  "libre-elige": el => { const { campo, valor } = el.dataset; A.estado.libre = { ...A.estado.libre, [campo]: valor }; guardarEstado(); repintar(`[data-campo="${campo}"][data-valor="${valor}"]`); }
};
