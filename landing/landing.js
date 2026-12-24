/* Página de presentación: movimientos de la app en movimiento, pestañas de instalación y botón de instalar. Adaptada de Dominada. */
import { pies } from "../js/pantallas/iconos.js";
import { figura, animar } from "../js/pantallas/figura.js";

// La muestra del móvil y de la tele: los mismos dibujos que usa la app
const PASOS = [["izquierda", "Paso a la izquierda", 0], ["cambia", "Cambia. Derecha delante", 1], ["pivota-d", "Pivota a la derecha", 1], ["entra-sal", "Entra y sal", 1], ["cambia", "Cambia. Izquierda delante", 0], ["circulo-i", "Rodea hacia la izquierda", 0]];
const orden = n => { const [id, texto, derecha] = PASOS[n % PASOS.length];
  document.querySelectorAll(".orden").forEach(el => { el.innerHTML = `${figura(id, (id === "cambia") !== !!derecha ? "derecha" : "izquierda")}<span>${texto}</span>`; el.style.animation = "none"; el.offsetWidth; el.style.animation = ""; });
  document.querySelector(".guardia").innerHTML = `${pies(derecha ? "derecha" : "izquierda")}<span>${derecha ? "Derecha" : "Izquierda"} delante</span>`; animar(); };
let queda = 134;
orden(0);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
  if (document.hidden) return;
  queda = queda > 20 ? queda - 1 : 134;
  document.querySelectorAll(".reloj").forEach(el => { el.textContent = `${Math.floor(queda / 60)}:${String(queda % 60).padStart(2, "0")}`; });
  if ((134 - queda) % 4 === 0) orden((134 - queda) / 4);
}, 1000);
document.body.classList.remove("no-js");

const apariciones = document.querySelectorAll(".rv");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  apariciones.forEach(e => io.observe(e));
} else apariciones.forEach(e => e.classList.add("in"));

// Pestañas: empieza por el dispositivo de quien la mira
const tabs = [...document.querySelectorAll('[role="tab"]')];
const elegir = t => tabs.forEach(x => {
  x.setAttribute("aria-selected", x === t); x.tabIndex = x === t ? 0 : -1;
  document.getElementById(x.getAttribute("aria-controls")).hidden = x !== t;
});
tabs.forEach((t, i) => {
  t.addEventListener("click", () => elegir(t));
  t.addEventListener("keydown", e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; elegir(n); n.focus(); }
  });
});
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
elegir(document.getElementById(ios ? "t-iphone" : /Android/.test(navigator.userAgent) ? "t-android" : "t-pc"));

// Instalar: con el service worker y el manifiesto de la app, el navegador deja instalarla desde aquí
const btn = document.getElementById("installBtn"), abrir = document.getElementById("openBtn");
const listo = () => { btn.hidden = true; abrir.classList.remove("ghost"); };
let oferta = null;
navigator.serviceWorker?.register("../sw.js", { scope: "../" }).catch(() => {});
addEventListener("beforeinstallprompt", e => { e.preventDefault(); oferta = e; btn.hidden = false; abrir.classList.add("ghost"); });
btn.addEventListener("click", async () => {
  if (!oferta) return;
  oferta.prompt();
  await oferta.userChoice.catch(() => null);
  oferta = null;
  listo();
});
addEventListener("appinstalled", () => { listo(); document.getElementById("installed").hidden = false; });
