/* Box-E · línea de tiempo de una sesión. Vale para cualquier deporte por asaltos.
   Convierte una lista de tramos en instantes fijos (ms desde el principio) y dice qué pasa en cada uno.
   Sin pantalla, sin sonido y sin reloj: el tiempo entra por avanzar(). */

import { repartir, dados, TRABAJOS } from "./ordenes.js";

export const TIPOS = ["preparacion", "calentamiento", "asalto", "descanso", "vuelta_calma"];
export const INTENSIDADES = ["suave", "media", "dura"];
export const LIMITES = { minutos: 60, asaltos: 15, tramo: [10, 600] };

const PRIMER_CONSEJO = 20, CADA_CONSEJO = 40, SIN_CONSEJO_AL_FINAL = 15;   // segundos

/** Qué falla en una sesión, en palabras, o null si está bien. Se pasa a todas: del catálogo, propias o de una copia. */
export function problema(s) {
  if (!s || typeof s !== "object" || typeof s.nombre !== "string" || !Array.isArray(s.tramos)) return "La sesión no se entiende.";
  const [min, max] = LIMITES.tramo;
  for (const t of s.tramos) {
    if (!t || !TIPOS.includes(t.tipo) || t.tipo === "preparacion") return "Hay un tramo que no se entiende.";
    if (!Number.isInteger(t.segundos) || t.segundos < min || t.segundos > max) return `Cada tramo dura entre ${min} segundos y ${max / 60} minutos.`;
    if (t.intensidad !== undefined && !INTENSIDADES.includes(t.intensidad)) return "Hay una intensidad que no se entiende.";
    if (t.ordenes !== undefined && !Object.hasOwn(TRABAJOS, t.ordenes)) return "Hay unas órdenes que no se entienden.";
  }
  const asaltos = s.tramos.filter(t => t.tipo === "asalto");
  if (!asaltos.length) return "Falta al menos un asalto.";
  if (asaltos.length > LIMITES.asaltos) return `Como mucho, ${LIMITES.asaltos} asaltos.`;
  if (segundosDe(s) > LIMITES.minutos * 60) return `La sesión pasa de ${LIMITES.minutos} minutos.`;
  if (asaltos.some(t => t.intensidad === "dura") && s.tramos[0].tipo !== "calentamiento") return "Una sesión dura empieza con calentamiento.";
  return null;
}

export const segundosDe = s => s.tramos.reduce((a, t) => a + t.segundos, 0);

/**
 * { tramos, hitos, total, asaltos }. Cada tramo lleva inicio y fin en ms, y los asaltos su número.
 * hitos: empieza · orden · consejo · faltan (10 s) · cuenta (3, 2, 1) · termina, en orden.
 */
export function compilar(sesion, { prepara = 10, consejos = {}, ordenes = {}, semilla = 1 } = {}) {
  const mal = problema(sesion);
  if (mal) throw new Error(mal);
  const lista = prepara > 0 ? [{ tipo: "preparacion", segundos: prepara }, ...sesion.tramos] : sesion.tramos;
  const tramos = [], hitos = [], usados = {}, dado = dados(semilla);
  let t = 0, n = 0;
  lista.forEach((tr, i) => {
    const inicio = t, fin = t + tr.segundos * 1000, esAsalto = tr.tipo === "asalto";
    tramos.push({ ...tr, i, inicio, fin, ...(esAsalto && { n: ++n }) });
    hitos.push({ en: inicio, tipo: "empieza", i });
    if (esAsalto) {
      const guiadas = tr.ordenes ? repartir(ordenes[tr.ordenes] || [], tr.segundos, tr.intensidad, dado) : [];
      for (const { s, orden } of guiadas) hitos.push({ en: inicio + s * 1000, tipo: "orden", i, orden });
      const frases = guiadas.length ? [] : consejos[tr.objetivo] || [];
      for (let s = PRIMER_CONSEJO; frases.length && s <= tr.segundos - SIN_CONSEJO_AL_FINAL; s += CADA_CONSEJO) {
        const k = usados[tr.objetivo] = (usados[tr.objetivo] ?? -1) + 1;   // sigue donde lo dejó el asalto anterior
        const f = frases[k % frases.length];   // una frase suelta, o { texto, gestos } si tiene muestra
        hitos.push({ en: inicio + s * 1000, tipo: "consejo", i, ...(typeof f === "string" ? { texto: f } : f) });
      }
      if (tr.segundos >= 30) hitos.push({ en: fin - 10000, tipo: "faltan", i, s: 10 });
    } else if (lista[i + 1]?.tipo === "asalto") {
      for (const s of [3, 2, 1]) hitos.push({ en: fin - s * 1000, tipo: "cuenta", i, s });
    }
    t = fin;
  });
  hitos.push({ en: t, tipo: "termina", i: lista.length - 1 });
  hitos.sort((a, b) => a.en - b.en);
  return { tramos, hitos, total: t, asaltos: n };
}

/** Qué pie va delante en ese instante. Cada asalto empieza en tu guardia. */
export function guardiaEn(linea, t, base) {
  const tr = tramoEn(linea, t);
  const cambios = linea.hitos.filter(h => h.i === tr.i && h.orden?.cambia && h.en <= t).length;
  return cambios % 2 ? contraria(base) : base;
}
export const contraria = g => (g === "izquierda" ? "derecha" : "izquierda");

/** La última orden dada en este tramo, o null. */
export function ordenEn(linea, t) {
  const tr = tramoEn(linea, t);
  return linea.hitos.findLast(h => h.i === tr.i && h.tipo === "orden" && h.en <= t)?.orden ?? null;
}

/* ---------- Marcha ----------
   t: ms recorridos de la línea (-1 si no ha empezado). hechos: ms entrenados de verdad en cada tramo.
   Pausar es, sencillamente, dejar de llamar a avanzar(). */
export const nueva = linea => ({ t: -1, hechos: linea.tramos.map(() => 0) });

export const acabada = (linea, e) => e.t >= linea.total;

/** El tramo en el que está; al terminar, el último. */
export const tramoEn = (linea, t) => linea.tramos.find(tr => t < tr.fin) ?? linea.tramos.at(-1);

/** Deja pasar ms. Devuelve [marcha nueva, hitos cruzados]: cada hito sale una vez y en orden. */
export function avanzar(linea, e, ms) {
  const desde = Math.max(0, e.t), hasta = Math.min(linea.total, desde + Math.max(0, ms));
  const hechos = linea.tramos.map((tr, i) => e.hechos[i] + Math.max(0, Math.min(hasta, tr.fin) - Math.max(desde, tr.inicio)));
  return [{ t: hasta, hechos }, linea.hitos.filter(h => h.en > e.t && h.en <= hasta)];
}

/** Pasa al tramo siguiente. Lo que no se ha entrenado no cuenta. */
export function saltar(linea, e) {
  if (acabada(linea, e)) return [e, []];
  const { fin } = tramoEn(linea, Math.max(0, e.t));
  return [{ t: fin, hechos: e.hechos }, linea.hitos.filter(h => h.en === fin)];
}

/** Segundos que quedan del tramo, como los enseña el reloj: 3:00 al empezar y 0:01 en el último. */
export const quedan = (linea, e) => acabada(linea, e) ? 0 : Math.ceil((tramoEn(linea, Math.max(0, e.t)).fin - Math.max(0, e.t)) / 1000);

/** Lo entrenado de verdad. Un asalto de menos de 5 s no se cuenta. La preparación tampoco. */
export function resumen(linea, e) {
  const seg = i => Math.round(e.hechos[i] / 1000);
  const asaltos = linea.tramos.filter(t => t.tipo === "asalto" && e.hechos[t.i] >= 5000)
    .map(t => ({ n: t.n, segundos: seg(t.i), completo: e.hechos[t.i] >= t.fin - t.inicio, ...(t.objetivo && { objetivo: t.objetivo }), ...(t.intensidad && { intensidad: t.intensidad }) }));
  return {
    asaltos,
    segundosTrabajo: asaltos.reduce((a, x) => a + x.segundos, 0),
    segundosTotales: linea.tramos.reduce((a, t) => a + (t.tipo === "preparacion" ? 0 : seg(t.i)), 0)
  };
}

/** Comprueba una marcha guardada antes de retomarla. */
export const marchaValida = (linea, e) => !!e && Number.isFinite(e.t) && e.t >= -1 && e.t < linea.total && Array.isArray(e.hechos) &&
  e.hechos.length === linea.tramos.length && e.hechos.every((h, i) => Number.isFinite(h) && h >= 0 && h <= linea.tramos[i].fin - linea.tramos[i].inicio);
