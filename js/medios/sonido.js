/* Box-E · campana, avisos y vibración. Todo se genera en el móvil: no hay archivos de audio.
   El navegador solo deja sonar después de un toque, por eso se prepara en el primer clic. */
let audio = null;
export function prepararSonido() {
  try { audio ||= new AudioContext(); if (audio.state !== "running") audio.resume(); } catch { /* sin sonido */ }
}

function golpe(t, freq, vol, dura, tipo = "sine") {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dura + 0.02);
}
/* Una campana de ring: varios tonos que no son múltiplos exactos y se apagan a distinto ritmo. */
const campanada = (t, dura) => { for (const [f, v, d] of [[620, .3, 1], [1245, .2, .7], [1870, .16, .5], [2690, .1, .35], [3560, .06, .2]]) golpe(t, f, v, dura * d); };

const SONIDOS = {
  campana1: { dura: 1200, vibra: [500], toca: t => campanada(t, 2.2) },
  campana3: { dura: 1400, vibra: [250, 150, 250, 150, 250], toca: t => [0, .38, .76].forEach(d => campanada(t + d, 1.6)) },
  aviso: { dura: 500, vibra: [120, 80, 120], toca: t => [0, .16].forEach(d => { golpe(t + d, 900, .35, .07, "square"); golpe(t + d, 1700, .2, .04, "square"); }) },
  pitido: { dura: 200, vibra: [80], toca: t => golpe(t, 780, .3, .18) }
};
/** Falso si el navegador aún espera un toque en esta ventana. */
export const sonidoListo = () => audio?.state === "running";
/** Suena y devuelve los ms que la voz debe esperar para no pisarlo. */
export function sonar(nombre, activo = true) {
  const s = SONIDOS[nombre];
  if (!s) return 0;
  navigator.vibrate?.(s.vibra);
  if (!activo || audio?.state !== "running") return 0;
  s.toca(audio.currentTime + 0.02);
  return s.dura;
}
