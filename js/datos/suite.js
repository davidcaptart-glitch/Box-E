/* Box-E · conexión con Plato, que coordina la suite. Adaptado de js/suite.js de Dominada.
   Box-E le cuenta lo entrenado y lee de él la semana. Con las demás apps no habla. Si Plato no está, todo funciona igual.
   Contrato: docs/06-integracion-plato.md. */
import { deISO, esFecha, hoyISO } from "./fechas.js";

export const CARGA = "boxe.carga.v1", SEMANA = "plato.semana.v1";
const ATRAS = 28;
const mover = (iso, n) => { const d = deISO(iso); d.setDate(d.getDate() + n); return hoyISO(d); };

/* ---------- Lo que se cuenta a Plato ---------- */
/** Manda cómo ha ido; si no se dice, la intensidad de los asaltos. */
export function intensidadDe(s) {
  if (s.sensacion === "duro") return "dura";
  if (s.sensacion === "facil") return "suave";
  const con = i => s.asaltos.filter(a => (a.intensidad ?? "media") === i).length;
  return con("dura") * 2 >= s.asaltos.length ? "dura" : con("suave") === s.asaltos.length ? "suave" : "media";
}
/** Las últimas cuatro semanas. Sin molestias ni sensaciones. Lo que dura menos de un minuto no cuenta. */
export const carga = (sesiones, hoy) => sesiones
  .filter(s => s.fecha <= hoy && s.fecha >= mover(hoy, -ATRAS) && s.segundosTotales >= 60)
  .map(s => ({ id: s.id, fecha: s.fecha, estado: "realizada", tipo: s.disciplina, minutos: Math.round(s.segundosTotales / 60), minutosTrabajo: Math.round(s.segundosTrabajo / 60), asaltos: s.asaltos.length, intensidad: intensidadDe(s) }))
  .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
export const sobre = (datos, version, hoy, generado) => ({ esquema: CARGA, origen: "boxe", versionApp: version, generado, desde: mover(hoy, -ATRAS), hasta: hoy, datos });

/* ---------- Lo que dice Plato ---------- */
/** { fecha: { carrera, evitaPierna, piernaDura } }, solo con lo que se entiende. */
export function leerSemana(v) {
  if (v?.esquema !== SEMANA || !Array.isArray(v.datos)) return {};
  return Object.fromEntries(v.datos.slice(0, 60).filter(d => d && esFecha(d.fecha))
    .map(d => [d.fecha, { carrera: ["suave", "dura", "larga"].includes(d.carrera) ? d.carrera : "no", evitaPierna: d.evita_pierna === true, piernaDura: d.pierna_dura === true }]));
}
/** Un consejo para hoy, o null. Solo informa: no cambia ningún entreno. */
export function consejo(semana, hoy) {
  const dia = semana[hoy], nombre = c => (c === "larga" ? "tirada larga" : "carrera dura"), exige = c => c === "larga" || c === "dura";
  if (exige(dia?.carrera)) return `Hoy tienes ${nombre(dia.carrera)}. Si boxeas, mejor técnica y sombra suave que trabajo de pies.`;
  const otro = semana[mover(hoy, 1)]?.carrera;
  if (dia?.evitaPierna && exige(otro)) return `Mañana tienes ${nombre(otro)}. Mejor técnica y sombra suave que trabajo de pies.`;
  if (dia?.piernaDura || semana[mover(hoy, -1)]?.piernaDura) return "Has entrenado pierna fuerte hace poco. Afloja el trabajo de pies.";
  return null;
}

/* ---------- Buzón: base «suite», almacén «buzon», una clave por mensaje ---------- */
function abrir() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open("suite");   // sin versión: la comparten todas las apps
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("buzon")) r.result.createObjectStore("buzon"); };
    r.onsuccess = () => ok(r.result);
    r.onerror = r.onblocked = () => mal(r.error);
  });
}
async function tx(modo, fn) {
  const db = await abrir();
  try {
    return await new Promise((ok, mal) => {
      const t = db.transaction("buzon", modo), r = fn(t.objectStore("buzon"));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => mal(t.error);
    });
  } finally { db.close(); }   // abierta bloquearía a las demás
}
/** La semana de Plato, o {} si no hay o no se puede leer. */
export const semana = () => tx("readonly", s => s.get(SEMANA)).then(leerSemana, () => ({}));

let ultimo = "";
/** Deja los entrenos en el buzón si han cambiado. Sin estado (datos borrados), los retira. */
export async function publicar(estado, sesiones, version, hoy) {
  const datos = estado ? carga(sesiones, hoy) : null, clave = JSON.stringify(datos);
  if (clave === ultimo) return;
  try {
    await tx("readwrite", s => (datos ? s.put(sobre(datos, version, hoy, new Date().toISOString()), CARGA) : s.delete(CARGA)));
    ultimo = clave;
  } catch { /* sin buzón, Box-E sigue igual */ }
}
