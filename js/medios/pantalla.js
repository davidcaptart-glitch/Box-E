/* Box-E · pantalla encendida durante el asalto: con el móvil bloqueado no sonaría la campana. Adaptado de Dominada. */
let bloqueo = null, quiero = false;
export async function pantallaEncendida() {
  quiero = true;
  if (bloqueo || !navigator.wakeLock || document.visibilityState !== "visible") return;
  try {
    const b = await navigator.wakeLock.request("screen");
    if (!quiero || bloqueo) return b.release();
    bloqueo = b; b.addEventListener("release", () => { if (bloqueo === b) bloqueo = null; });
  } catch { /* sin permiso o sin batería: sigue igual */ }
}
export function soltarPantalla() { quiero = false; bloqueo?.release().catch(() => {}); bloqueo = null; }
document.addEventListener("visibilitychange", () => { if (quiero && document.visibilityState === "visible") pantallaEncendida(); });
