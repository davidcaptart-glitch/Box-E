/* Box-E · conversación entre la app y la pantalla grande: dos ventanas del mismo navegador, sin internet.
   App → pantalla: { foto } mientras se entrena; { libre, aMedias } cuando no.
   Pantalla → app: { hola }, { pulso } diez veces por segundo, { haz: "pausa" | "seguir" | "saltar" | "retomar" | "empezar", id }, { adios }. */
export function abrirCanal(alLlegar) {
  if (typeof BroadcastChannel === "undefined") return { enviar() {} };
  const c = new BroadcastChannel("boxe-pantalla");
  c.onmessage = e => { if (e.data && typeof e.data === "object") alLlegar(e.data); };
  return { enviar: m => c.postMessage(m) };
}
