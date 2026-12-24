/* Box-E · dibujos de las órdenes. Se ven desde tu sitio: la flecha a la izquierda es tu izquierda. */
const flecha = giro => `<g transform="rotate(${giro} 50 50)"><path d="M50 86V18M24 44l26-26 26 26"/></g>`;
const espejo = (si, d) => `<g ${si ? 'transform="matrix(-1 0 0 1 100 0)"' : ""}>${d}</g>`;
/* Girar: tú, desde arriba. A la izquierda, la punta va hacia la izquierda por delante. Rodear: el punto es el rival, que tienes enfrente. */
const giro = derecha => espejo(derecha, `<path d="M50 24a30 30 0 1 1-30 30M64 9L49 24l15 15"/>`);
const rodea = derecha => espejo(!derecha, `<path d="M16 42a34 34 0 0 0 68 2M70 55l14-13 10 16"/><circle cx="50" cy="34" r="9" class="lleno"/>`);
export const ICONOS = {
  arriba: flecha(0), abajo: flecha(180), izquierda: flecha(-90), derecha: flecha(90), diagonal: flecha(45),
  vaiven: `<path d="M50 14v72M28 34l22-20 22 20M28 66l22 20 22-20"/>`,
  quieto: `<rect x="26" y="26" width="48" height="48" rx="8"/>`,
  cambio: `<path d="M16 34h64M62 16l18 18-18 18M84 68H20M38 50L20 68l18 18"/>`,
  "giro-i": giro(false), "giro-d": giro(true), "circulo-i": rodea(false), "circulo-d": rodea(true),
  rota: `<path d="M22 30c18-14 38-14 56 0M22 70c18 14 38 14 56 0M64 18l14 12-16 8M36 82L22 70l16-8"/>`
};
export const icono = id => `<svg class="icono" viewBox="0 0 100 100" aria-hidden="true">${ICONOS[id] || ""}</svg>`;

/** Tus pies vistos desde arriba: el de delante, relleno. */
export const pies = guardia => `<svg class="pies" viewBox="0 0 100 110" role="img" aria-label="${guardia === "izquierda" ? "Pie izquierdo" : "Pie derecho"} delante">
  <rect class="${guardia === "izquierda" ? "delante" : ""}" x="16" y="${guardia === "izquierda" ? 8 : 58}" width="24" height="46" rx="12" transform="rotate(${guardia === "izquierda" ? 8 : -38} 28 ${guardia === "izquierda" ? 31 : 81})"/>
  <rect class="${guardia === "derecha" ? "delante" : ""}" x="60" y="${guardia === "derecha" ? 8 : 58}" width="24" height="46" rx="12" transform="rotate(${guardia === "derecha" ? -8 : 38} 72 ${guardia === "derecha" ? 31 : 81})"/></svg>`;
