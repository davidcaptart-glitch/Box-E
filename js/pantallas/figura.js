/* Box-E · dibuja los gestos: la figura vista desde detrás, para que su izquierda sea la tuya, y sus pies desde arriba.
   En el HTML: <canvas data-gesto="jab directo" data-guardia="izquierda">. Varios seguidos se encadenan.
   Con data-lista se repasan uno a uno y el elemento siguiente, si tiene data-rotulo, dice cuál es. */
import { gesto, postura, cuerpo, nombreGesto, GESTOS, RIVAL } from "../boxeo/gestos.js";

const CLARO = "#FFFFFF", LEJOS = "#A3ABB6", FONDO = "#14171C", AMBAR = "#FFC247", TENUE = "#4A515B";
/* Dos cámaras: los pies, desde detrás y algo por encima; los golpes, desde el lado del pecho, para ver el brazo entero. */
const G = Math.PI / 180, CAMARA = { pies: [-20 * G, 27 * G], golpe: [58 * G, 12 * G] }, PAUSA = .5, CUADRO = 1000 / 30;
/* Movimientos con vídeo real, grabados con la izquierda delante: [segundos, el instante que mejor lo explica]. El resto, solo animación. */
export const VIDEOS = { jab: [1.04, .62], directo: [1.52, .66], gancho: [1.24, .62], "uppercut-atras": [1, .6], quieto: [1.28, .6] };
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Qué gesto toca en el segundo t de una serie, y por dónde va. */
export function enSerie(ids, guardia, t, lista, video = false) {
  const g = ids.map(id => gesto(id, guardia)), base = lista && ids.length > 1 && ids.length < 7 ? 2 : 1,
    veces = g.map((x, i) => (lista && video && VIDEOS[ids[i]] ? Math.max(base, Math.ceil(2 * VIDEOS[ids[i]][0] / x.dura)) : base)),   // que el vídeo quepa dos veces
    total = g.reduce((a, x, i) => a + x.dura * veces[i], 0) + (lista || !g.at(-1).vuelve ? 0 : PAUSA);   // lo que no vuelve ya se desvanece: sin hueco en negro
  let r = t % total;
  for (let i = 0; i < g.length; i++) { if (r < g[i].dura * veces[i]) return { id: ids[i], g: g[i], t: r % g[i].dura }; r -= g[i].dura * veces[i]; }
  return { id: ids.at(-1), g: g.at(-1), t: g.at(-1).dura };
}
/** El momento que mejor lo explica, para la imagen fija: a mitad de recorrido o con el golpe estirado. */
function momento(g) {
  if (!g.mano) return g.dura * .55;
  return g.claves.reduce((a, c) => (c.p[g.mano + "mz"] > a.p[g.mano + "mz"] ? c : a)).t;
}

/** El suelo que ocupa un gesto visto desde arriba: centro y tamaño, para encuadrarlo. */
const sitios = new WeakMap();
function sitio(g) {
  if (!sitios.has(g)) {
    const xs = g.claves.flatMap(c => [c.p.lx, c.p.rx]), zs = g.claves.flatMap(c => [c.p.lz, c.p.rz]); if (g.rival) { xs.push(RIVAL.x); zs.push(RIVAL.z); }
    const a = Math.min(...xs) - 15, b = Math.max(...xs) + 15, d = Math.min(...zs) - 15, u = Math.max(...zs) + 15;
    sitios.set(g, [(a + b) / 2, (d + u) / 2, b - a, u - d]);
  }
  return sitios.get(g);
}
function pintar(cv, serie) {
  const W = cv.clientWidth, h = cv.clientHeight, alto = h > W * 1.05, w = Math.min(W, h * 1.55), dpr = Math.min(2, devicePixelRatio || 1);
  if (!W || !h) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(h * dpr); }
  const x = cv.getContext("2d"), { g, t } = serie, { p, mueven } = postura(g, t), c = cuerpo(p), lado = cv.dataset.guardia === "derecha" ? -1 : 1;
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, h); x.translate((W - w) / 2, 0); x.lineCap = x.lineJoin = "round";
  // Si no acaba donde empezó, se desvanece y vuelve a empezar: nada de pasos hacia atrás que confundan
  cv.style.opacity = g.vuelve || quieto() ? 1 : Math.max(0, Math.min(1, t / .2, (g.dura - t) / .25));

  /* --- Figura --- */
  const [AZ, EL] = g.mano ? CAMARA.golpe : CAMARA.pies;
  // En un hueco más alto que ancho, los pies van debajo de la figura en vez de al lado
  const ancho = alto ? w : w * .66, hf = alto ? h * .64 : h, k = Math.min(hf / 206, ancho / 165), cx = ancho / 2, cy = hf * (g.mano ? .535 : .5), sa = Math.sin(AZ) * lado, ca = Math.cos(AZ), se = Math.sin(EL), ce = Math.cos(EL);
  const ver = q => { const a = q[0], b = q[1] - 82, z = q[2]; return [cx + (a * ca + z * sa) * k, cy - (-a * sa * se + b * ce + z * ca * se) * k, -a * sa * ce - b * se + z * ca * ce]; };
  x.strokeStyle = TENUE; x.lineWidth = 1.5; x.beginPath();   // el suelo
  for (let i = 0; i <= 40; i++) { const a = i * Math.PI / 20, s = ver([Math.cos(a) * 62, 0, Math.sin(a) * 62]); i ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); }
  x.stroke();
  if (g.rival) { const r = ver([RIVAL.x, 0, RIVAL.z]); x.fillStyle = LEJOS; x.beginPath(); x.ellipse(r[0], r[1], 11 * k, 5 * k, 0, 0, 7); x.fill(); }
  const disco = (A, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(A[0], A[1], r * k, 0, 7); x.fill(); };
  const piezas = [], tubo = (a, b, g1, color, final) => { const A = ver(a), B = ver(b); piezas.push([(A[2] + B[2]) / 2, () => { for (const [col, ex] of [[FONDO, 5], [color, 0]]) { x.strokeStyle = col; x.lineWidth = (g1 + ex) * k; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke(); } if (final) disco(B, final, color); }]); };
  const bola = (a, r, color) => { const A = ver(a); piezas.push([A[2], () => { disco(A, r + 2.5, FONDO); disco(A, r, color); }]); };
  const lejos = ["l", "r"].sort((a, b) => ver(c[b].hombro)[2] - ver(c[a].hombro)[2])[0];
  for (const s of "lr") {
    const m = c[s], col = s === lejos ? LEJOS : CLARO, pie = mueven.includes(s) ? AMBAR : col;
    tubo(m.ingle, m.rodilla, 15, col); tubo(m.rodilla, m.tobillo, 11, col); tubo(m.talon.map((v, i) => (i === 1 ? v + 3 : v)), m.punta.map((v, i) => (i === 1 ? v + 3 : v)), 9, pie);
    tubo(m.hombro, m.codo, 11, g.mano === s ? AMBAR : col); tubo(m.codo, m.mano, 9, g.mano === s ? AMBAR : col, 8.5);
  }
  { const pt = [c.l.hombro, c.r.hombro, c.r.ingle, c.l.ingle].map(ver), z = pt.reduce((a, q) => a + q[2], 0) / 4;
    const forma = () => { x.beginPath(); pt.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); };
    piezas.push([z, () => { x.strokeStyle = x.fillStyle = FONDO; x.lineWidth = 17 * k; forma(); x.stroke(); x.strokeStyle = x.fillStyle = "#DDE1E6"; x.lineWidth = 12 * k; forma(); x.stroke(); x.fill(); }]); }
  bola(c.cabeza, 11.5, CLARO);
  piezas.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());

  /* --- Pies desde arriba --- */
  const [mx, mz, bw, bh] = sitio(g), e = alto ? Math.min(w * .9 / bw, h * .3 / bh, h / 300) : Math.min(w * .32 / bw, h * .86 / bh, h / 125), px0 = alto ? w / 2 : w * .82, py0 = alto ? h * .82 : h * .5, en = (a, z) => [px0 + (a - mx) * e, py0 - (z - mz) * e];
  const huella = (px, pz, a, relleno, trazo) => { const [u, v] = en(px, pz); x.save(); x.translate(u, v); x.rotate(a * Math.PI / 180); x.beginPath(); x.roundRect(-6 * e, -14 * e, 12 * e, 28 * e, 6 * e); if (relleno) { x.fillStyle = relleno; x.fill(); } if (trazo) { x.strokeStyle = trazo; x.lineWidth = 1.5; x.setLineDash([3, 4]); x.stroke(); } x.restore(); };
  const ini = g.claves[0].p;
  for (const s of "lr") {
    huella(ini[s + "x"], ini[s + "z"], ini[s + "a"], null, "#7C8591");
    if (Math.hypot(p[s + "x"] - ini[s + "x"], p[s + "z"] - ini[s + "z"]) > 2) { x.strokeStyle = AMBAR; x.lineWidth = 2; x.setLineDash([]); x.beginPath(); for (let i = 0; i <= 24; i++) { const q = postura(g, t * i / 24).p, r = en(q[s + "x"], q[s + "z"]); i ? x.lineTo(...r) : x.moveTo(...r); } x.stroke(); }
  }
  for (const s of "lr") huella(p[s + "x"], p[s + "z"], p[s + "a"], mueven.includes(s) ? AMBAR : CLARO);
  if (g.rival) { x.fillStyle = LEJOS; x.beginPath(); x.arc(...en(RIVAL.x, RIVAL.z), 9 * e, 0, 7); x.fill(); }
}

/* ---------- Un solo reloj para todas las figuras ---------- */
const vivas = new Map();   // canvas → desde cuándo
let marcha = 0, ultimo = 0;
function cuadroSiguiente(ahora) {
  marcha = 0;
  for (const cv of vivas.keys()) if (!cv.isConnected) vivas.delete(cv);
  if (!vivas.size) return;
  marcha = requestAnimationFrame(cuadroSiguiente);
  if (ahora - ultimo < CUADRO - 4) return;
  ultimo = ahora;
  for (const [cv, desde] of vivas) { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) dibujar(cv, Math.max(0, ahora - desde) / 1000); else filmar(cv, null); }
}
/** Enseña el vídeo de ese gesto y para los demás. Sin gesto, los para todos. */
function filmar(cv, id) {
  for (const v of cv.parentElement?.querySelectorAll(":scope > video") ?? []) {
    const toca = v.dataset.video === id;
    if (toca && v.hidden) { v.hidden = false; if (v.readyState) v.currentTime = 0; }
    if (toca && quieto()) { v.pause(); const m = VIDEOS[id][1]; if (v.readyState && Math.abs(v.currentTime - m) > .05 && !v.seeking) v.currentTime = m; }
    else if (toca && v.paused) v.play().catch(() => {});
    else if (!toca) { if (!v.paused) v.pause(); if (id) v.hidden = true; }
  }
}
function dibujar(cv, seg) {
  const ids = cv.dataset.gesto.split(" ").filter(id => GESTOS[id]), lista = cv.dataset.lista !== undefined;
  if (!ids.length) return;
  let s = enSerie(ids, cv.dataset.guardia, seg, lista, !!cv.closest(".muestra"));
  if (quieto()) { const id = lista ? ids[Math.floor(seg / 4) % ids.length] : ids[0], g = gesto(id, cv.dataset.guardia); s = { id, g, t: momento(g) }; }   // sin movimiento: una imagen por gesto
  filmar(cv, s.id);
  pintar(cv, s);
  const rot = (cv.closest(".muestra") ?? cv).nextElementSibling;
  if (lista && rot?.dataset.rotulo !== undefined && rot.textContent !== nombreGesto(s.id)) rot.textContent = nombreGesto(s.id);
}
/** Pone en marcha las figuras nuevas que haya dentro de un elemento. */
export function animar(raiz = document) {
  for (const cv of raiz.querySelectorAll("canvas[data-gesto]")) if (!vivas.has(cv)) {
    vivas.set(cv, performance.now());
    for (const v of cv.parentElement.querySelectorAll(":scope > video")) v.onerror = () => v.remove();   // sin vídeo queda la animación
  }
  if (!marcha && vivas.size) marcha = requestAnimationFrame(cuadroSiguiente);
}
export const figura = (ids, guardia, { lista = false, clase = "" } = {}) => { const n = [].concat(ids);
  return `<canvas class="figura ${clase}" data-gesto="${n.join(" ")}" data-guardia="${guardia}" ${lista ? "data-lista" : ""} role="img" aria-label="${n.length > 3 ? "Muestra de los movimientos" : `Muestra: ${n.map(nombreGesto).join(", ")}`}"></canvas>`; };
/** La figura y, si lo hay, el vídeo al lado. Para mirar con calma: antes de empezar y en los descansos. */
export const muestra = (ids, guardia, op) => { const n = [].concat(ids), con = n.filter(id => VIDEOS[id]);
  return con.length ? `<div class="muestra ${guardia}">${con.map(id => `<video data-video="${id}" src="videos/${id}.mp4" muted loop playsinline disablepictureinpicture preload="auto" tabindex="-1" aria-hidden="true" ${n[0] === id ? "" : "hidden"}></video>`).join("")}${figura(n, guardia, op)}</div>` : figura(n, guardia, op); };
export { pintar as pintarFijo, momento };
