/* Box-E · forma de los datos guardados y comprobación de las copias. Sin pantalla ni almacenamiento. */
import { problema, compilar, marchaValida, INTENSIDADES } from "../motor/linea.js";
import { NIVELES } from "../motor/guion.js";
import { TRABAJOS } from "../motor/ordenes.js";
import { LIBRE, MANDOS } from "../motor/plantillas.js";
import { esFecha } from "./fechas.js";

export const VERSION_ESTADO = 1, FORMATO_COPIA = 1;
export const DISCIPLINAS = { sombra: "Sombra", pies: "Pies", saco: "Saco" };
export const SENSACIONES = { facil: "Fácil", en_plan: "En plan", duro: "Duro" };
export const PREPARA = [5, 10, 20, 30];

export const estadoInicial = () => ({ version: VERSION_ESTADO, config: { voz: "todo", campana: true, prepara: 10, guardia: "izquierda" }, libre: { ...LIBRE } });

const esObjeto = x => !!x && typeof x === "object" && !Array.isArray(x);
const entero = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const es = (x, lista) => typeof x === "string" && Object.hasOwn(lista, x);

const PRUEBAS = {
  voz: v => NIVELES.includes(v), campana: v => typeof v === "boolean", prepara: v => PREPARA.includes(v), guardia: v => v === "izquierda" || v === "derecha"
};
const libreValida = (k, v) => k === "disciplina" ? es(v, DISCIPLINAS) : k === "intensidad" ? INTENSIDADES.includes(v) : k === "trabajo" ? es(v, TRABAJOS)
  : entero(v, MANDOS[k].min, MANDOS[k].max) && (v - MANDOS[k].min) % MANDOS[k].paso === 0;

/** Del estado guardado al que usa la app. Lo que falte o no cuadre vuelve a su valor inicial. */
export function abrirEstado(g) {
  if (!esObjeto(g)) return null;
  const e = estadoInicial();
  for (const k of Object.keys(e.config)) if (PRUEBAS[k](g.config?.[k])) e.config[k] = g.config[k];
  for (const k of Object.keys(e.libre)) if (g.libre?.[k] !== undefined && libreValida(k, g.libre[k])) e.libre[k] = g.libre[k];
  return e;
}

/** El entreno a medias, o null si ya no se puede seguir. */
export function abrirBorrador(b, cat) {
  if (!esObjeto(b) || typeof b.id !== "string" || !esFecha(b.fecha) || problema(b.sesion) || !entero(b.semilla, 0, 2 ** 32) || !PREPARA.includes(b.prepara) || !es(b.sesion.disciplina, DISCIPLINAS)) return null;
  return marchaValida(compilar(b.sesion, { ...cat, prepara: b.prepara, semilla: b.semilla }), b.marcha) ? b : null;
}

const asaltoValido = a => esObjeto(a) && entero(a.n, 1, 15) && entero(a.segundos, 0, 600) && typeof a.completo === "boolean" &&
  (a.objetivo === undefined || typeof a.objetivo === "string") && (a.intensidad === undefined || INTENSIDADES.includes(a.intensidad));
const sesionValida = s => esObjeto(s) && typeof s.id === "string" && !!s.id && s.version === 1 && esFecha(s.fecha) && Number.isFinite(Date.parse(s.inicio)) &&
  es(s.disciplina, DISCIPLINAS) && typeof s.plan === "string" && typeof s.nombre === "string" && entero(s.previstos, 1, 15) &&
  Array.isArray(s.asaltos) && s.asaltos.length > 0 && s.asaltos.every(asaltoValido) && entero(s.segundosTrabajo, 0, 3600) && entero(s.segundosTotales, 0, 3700) &&
  (s.sensacion === null || es(s.sensacion, SENSACIONES)) && typeof s.molestias === "boolean";

/** Lo que se guarda al acabar. */
export const nuevaSesion = (b, linea, r) => ({ id: b.id, version: 1, fecha: b.fecha, inicio: b.inicio, disciplina: b.sesion.disciplina, plan: b.sesion.id, nombre: b.sesion.nombre,
  previstos: linea.asaltos, ...r, sensacion: null, molestias: false });

export const copia = (estado, sesiones, versionApp, creada) => ({ esquema: "boxe.copia.v1", formato: FORMATO_COPIA, versionApp, generado: creada, estado, sesiones });

/** Comprueba una copia ENTERA antes de tocar nada. Devuelve { estado, sesiones } o lanza un error que dice qué falla. */
export function leerCopia(d) {
  const danada = que => new Error(`La copia está dañada (${que}). Tus datos no han cambiado.`);
  if (esObjeto(d) && typeof d.esquema === "string" && /^boxe\.copia\.v([2-9]|\d\d)/.test(d.esquema) || d?.formato > FORMATO_COPIA || d?.estado?.version > VERSION_ESTADO)
    throw new Error("Esta copia es de una versión más nueva. Actualiza Box-E y vuelve a intentarlo.");
  if (!esObjeto(d) || d.esquema !== "boxe.copia.v1" || !esObjeto(d.estado)) throw new Error("Este archivo no es una copia de Box-E.");
  if (!esObjeto(d.estado.config) || Object.entries(PRUEBAS).some(([k, ok]) => !ok(d.estado.config[k]))) throw danada("ajustes");
  if (!Array.isArray(d.sesiones)) throw danada("faltan las sesiones");
  const mala = d.sesiones.findIndex(s => !sesionValida(s));
  if (mala >= 0) throw danada(`sesión ${mala + 1} de ${d.sesiones.length}`);
  if (new Set(d.sesiones.map(s => s.id)).size !== d.sesiones.length) throw danada("sesiones repetidas");
  return { estado: abrirEstado(d.estado), sesiones: d.sesiones };
}

/** Lo hecho desde un lunes: sesiones, asaltos y minutos de asalto. */
export function semana(sesiones, lunes) {
  const s = sesiones.filter(x => x.fecha >= lunes);
  return { sesiones: s.length, asaltos: s.reduce((a, x) => a + x.asaltos.length, 0), minutos: Math.round(s.reduce((a, x) => a + x.segundosTrabajo, 0) / 60) };
}
