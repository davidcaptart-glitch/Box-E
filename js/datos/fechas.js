/* Box-E · fechas en AAAA-MM-DD, siempre con la hora del móvil. */
export const hoyISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const deISO = iso => { const [a, m, d] = iso.split("-").map(Number); return new Date(a, m - 1, d, 12); };
export const esFecha = f => typeof f === "string" && /^\d{4}-\d{2}-\d{2}$/.test(f) && hoyISO(deISO(f)) === f;
export const lunesDe = iso => { const d = deISO(iso); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return hoyISO(d); };
