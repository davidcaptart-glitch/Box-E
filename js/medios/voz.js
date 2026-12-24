/* Box-E · la voz del entrenador. Lo urgente corta lo que se esté diciendo; un consejo espera su turno o se calla. */
const sintesis = globalThis.speechSynthesis;
let pendiente = 0;

/** La mejor voz en español: primero las del propio móvil, que no envían nada por internet. */
export function elegirVoz(voces) {
  const es = voces.filter(v => /^es([-_]|$)/i.test(v.lang)), deAqui = v => v.lang.replace("_", "-") === "es-ES", local = es.filter(v => v.localService);
  return local.find(deAqui) || local[0] || es.find(deAqui) || es[0] || null;
}
export const vozActual = () => (sintesis ? elegirVoz(sintesis.getVoices()) : null);
export const alCambiarVoces = fn => sintesis?.addEventListener?.("voiceschanged", fn);

/** Algunos navegadores solo dejan hablar si la primera frase sale de un toque: se dice una vacía. */
export function prepararVoz() {
  if (!sintesis) return;
  sintesis.resume(); sintesis.getVoices();
  const u = new SpeechSynthesisUtterance(" "); u.volume = 0; sintesis.speak(u);
}
export function decir(texto, { urgente = true, espera = 0 } = {}) {
  if (!sintesis || !texto) return;
  if (!urgente && (sintesis.speaking || sintesis.pending)) return;
  callar();
  pendiente = setTimeout(() => {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "es-ES"; u.rate = 1.1; u.voice = vozActual();
    sintesis.speak(u);
  }, espera);
}
export function callar() { clearTimeout(pendiente); if (sintesis?.speaking || sintesis?.pending) sintesis.cancel(); }
