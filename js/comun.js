/* Box-E · lo que comparten las pantallas. Adaptado de js/comun.js de Dominada. */
import * as DB from "./datos/db.js";
import { deISO, hoyISO } from "./datos/fechas.js";
export { esc } from "./pantallas/cuadro.js";

export const VERSION_APP = 5;   // súbela junto a VERSION en sw.js en cada cambio
export const A = { cat: null, estado: null, sesiones: [], borrador: null, informe: null, semana: {} };
export const hoy = () => hoyISO();
export const guardarEstado = () => DB.guardar("estado", A.estado);
export const fechaLarga = iso => deISO(iso).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
export const fechaCorta = iso => deISO(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
export const minutos = s => `${Math.round(s / 60)} min`;
export const cuantos = (n, uno, varios = uno + "s") => `${n} ${n === 1 ? uno : varios}`;
export function aviso(texto) {
  const t = document.createElement("div");
  t.className = "toast"; t.role = "status"; t.textContent = texto; document.body.append(t);
  setTimeout(() => t.remove(), Math.max(2600, texto.length * 60));
}
/** app.js pone aquí la función que dibuja: así las pantallas no dependen de app.js. */
export const pantalla = { pintar() {} };
export const ir = ruta => { if (location.hash !== "#" + ruta) location.hash = ruta; else pantalla.pintar(); };
export const conRaton = () => matchMedia("(pointer: fine) and (min-width: 700px)").matches;
