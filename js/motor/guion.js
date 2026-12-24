/* Box-E · qué suena y qué se dice en cada hito. Sin sonido ni pantalla: solo decide.
   Niveles de voz: todo · poco (cambios de tramo y órdenes de pies, sin consejos) · nada. */
import { guardiaEn } from "./linea.js";

export const NIVELES = ["todo", "poco", "nada"];
export const OBJETIVOS = { tecnica: "Técnica", combinaciones: "Combinaciones", pies: "Trabajo de pies", guardia: "Cambio de guardia", giros: "Pivotes y giros", velocidad: "Velocidad", defensa: "Defensa", ritmo: "Ritmo constante", potencia: "Golpes fuertes" };
export const NOMBRES = { preparacion: "Prepárate", calentamiento: "Calentamiento", descanso: "Descanso", vuelta_calma: "Vuelta a la calma" };

export const titulo = (linea, tr) => tr.tipo === "asalto" ? `Asalto ${tr.n} de ${linea.asaltos}` : NOMBRES[tr.tipo];
export const objetivo = tr => OBJETIVOS[tr?.objetivo] || "";

/** 90 → "1 minuto y 30 segundos" */
export function duracion(s) {
  const m = Math.floor(s / 60), r = s % 60;
  const uno = (n, u) => `${n === 1 ? (u === "minuto" ? "un" : "1") : n} ${u}${n === 1 ? "" : "s"}`;
  return [m && uno(m, "minuto"), r && uno(r, "segundo")].filter(Boolean).join(" y ");
}

/** Lo que se dice y se enseña de una orden. Al cambiar de guardia, qué pie queda delante. */
export const textoOrden = (o, guardia) => (o.cambia ? `Cambia. ${guardia === "izquierda" ? "Izquierda" : "Derecha"} delante` : o.texto);

/** { sonido: campana1 · campana3 · aviso · pitido · null, voz: texto o "", urgente } */
export function suena(linea, h, nivel = "todo", base = "izquierda") {
  const tr = linea.tramos[h.i], antes = linea.tramos[h.i - 1], sig = linea.tramos[h.i + 1];
  const di = (sonido, voz, urgente = true) => ({ sonido, voz: nivel === "nada" ? "" : voz, urgente });
  const mas = texto => (nivel === "todo" ? texto : "");
  switch (h.tipo) {
    case "empieza": {
      const sonido = tr.tipo === "asalto" ? "campana1" : antes?.tipo === "asalto" ? "campana3" : tr.tipo === "preparacion" ? null : "aviso";
      if (tr.tipo === "asalto") return di(sonido, `${titulo(linea, tr)}.${objetivo(tr) ? ` ${objetivo(tr)}.` : ""}`);
      if (tr.tipo === "descanso") return di(sonido, `Descansa ${duracion(tr.segundos)}.${mas(objetivo(sig) ? ` Después, ${objetivo(sig).toLowerCase()}.` : "")}`);
      if (tr.tipo === "calentamiento") return di(sonido, `Calentamiento, ${duracion(tr.segundos)}.${mas(" Suelta hombros, cadera y tobillos, sin prisa.")}`);
      if (tr.tipo === "vuelta_calma") return di(sonido, `Vuelta a la calma, ${duracion(tr.segundos)}.${mas(" Baja el ritmo y respira hondo.")}`);
      return di(sonido, "Prepárate.");
    }
    case "orden": return di(null, `${textoOrden(h.orden, guardiaEn(linea, h.en, base))}.`);
    case "consejo": return di(null, mas(h.texto), false);
    case "faltan": return di("aviso", mas("Diez segundos."));
    case "cuenta": return di("pitido", "");
    case "termina": return di(tr.tipo === "asalto" ? "campana3" : "campana1", "Sesión terminada. Buen trabajo.");
  }
}

/** Si el móvil se ha retrasado y llegan varios hitos juntos, solo importa el último cambio de tramo. */
export function oportunos(hitos) {
  const i = hitos.findLastIndex(h => h.tipo === "empieza" || h.tipo === "termina");
  return i < 0 ? hitos.slice(-1) : hitos.slice(i, i + 1);
}
