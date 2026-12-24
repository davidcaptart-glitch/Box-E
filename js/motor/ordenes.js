/* Box-E · órdenes de pies: pasos, cambios de guardia y giros, cada pocos segundos.
   Con la misma semilla salen las mismas. Reglas: no se repite la anterior, no te alejas más de un paso
   de donde empezaste y no se gira siempre hacia el mismo lado. */
export const CADA = { suave: 9, media: 7, dura: 5 };   // segundos entre órdenes
export const TRABAJOS = { pasos: "Pasos y distancia", guardia: "Cambio de guardia", giros: "Pivotes y giros", mezcla: "Todo mezclado" };

/** Generador de números con semilla (mulberry32). */
export function dados(semilla) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Las órdenes de un asalto: [{ s, orden }], con s en segundos desde que empieza. */
export function repartir(lista, segundos, intensidad, dado) {
  const cada = CADA[intensidad] ?? CADA.media, res = [];
  let x = 0, y = 0, giro = 0, previa = null;
  for (let s = 5; s <= segundos - 5; s += cada + Math.floor(dado() * 3) - 1) {
    if (segundos >= 30 && Math.abs(segundos - 10 - s) < 3) continue;   // ahí suena el aviso de los 10 segundos
    const caben = lista.filter(o => o.id !== previa?.id && !(o.cambia && previa?.cambia) &&
      Math.abs(x + (o.x || 0)) <= 1 && Math.abs(y + (o.y || 0)) <= 1 && Math.abs(giro + (o.giro || 0)) <= 2);
    if (!caben.length) continue;
    const peso = caben.reduce((a, o) => a + (o.peso || 1), 0);
    let k = dado() * peso; const o = caben.find(c => (k -= c.peso || 1) < 0) ?? caben.at(-1);
    x += o.x || 0; y += o.y || 0; giro += o.giro || 0; previa = o;
    res.push({ s, orden: o });
  }
  return res;
}
