/* Box-E · los movimientos, como posturas en 3D. Sin dibujo: figura.js los pinta.
   Unidades: centímetros aproximados. x a tu derecha, y arriba, z hacia el rival. Ángulos en grados, positivos hacia tu derecha.
   Una postura son números sueltos: pies (l/r + x z a t: sitio, giro y talón), rb (hacia dónde miras), hi y sh (giro de cadera
   y hombros respecto a rb), y (altura de cadera), manos (lm/rm + x y z, y c: codo levantado) respecto al cuerpo. */
const rad = g => g * Math.PI / 180;
const BASE = { lx: -13, lz: 22, la: 15, lt: 0, rx: 15, rz: -22, ra: 48, rt: 5, rb: 0, hi: 36, sh: 38, y: 84, dx: 0, dz: 0,
  lmx: -9, lmy: 11, lmz: 33, lmc: 0, rmx: 9, rmy: 13, rmz: 19, rmc: 0 };
const GIRAN = /a$|x$|^(rb|hi|sh)$/;   // lo que cambia de signo en el espejo

/** La misma postura en la guardia contraria. */
export const espejo = p => Object.fromEntries(Object.entries(p).map(([k, v]) => {
  const otro = /^[lr](x|z|a|t|m.)$/.test(k) ? (k[0] === "l" ? "r" : "l") + k.slice(1) : k;
  return [otro, GIRAN.test(k) ? -v || 0 : v];
}));
export const enGuardia = g => (g === "izquierda" ? { ...BASE } : espejo(BASE));

const girado = (x, z, g) => [x * Math.cos(rad(g)) + z * Math.sin(rad(g)), -x * Math.sin(rad(g)) + z * Math.cos(rad(g))];
/** Gira un pie, los dos o la postura entera alrededor de un punto. */
function rotar(p, cx, cz, g, que = "lrc") {
  const n = { ...p };
  for (const s of "lr") if (que.includes(s)) { const [x, z] = girado(p[s + "x"] - cx, p[s + "z"] - cz, g); n[s + "x"] = cx + x; n[s + "z"] = cz + z; n[s + "a"] = p[s + "a"] + g; }
  if (que.includes("c")) n.rb = p.rb + g;
  return n;
}
const mueve = (p, s, x, z) => ({ [s + "x"]: p[s + "x"] + x, [s + "z"]: p[s + "z"] + z });
const otro = s => (s === "l" ? "r" : "l");
export const RIVAL = { x: 0, z: 95 };

/** Va sumando momentos: k(segundos, cambios). recto: sin acelerar ni frenar, para trazar arcos. */
function guion(inicio) {
  const claves = [{ t: 0, p: inicio }];
  const k = (seg, cambios = {}, recto = false) => { const u = claves.at(-1); claves.push({ t: u.t + seg, p: { ...u.p, ...cambios }, recto }); return k; };
  k.ultima = () => claves.at(-1).p; k.claves = claves;
  return k;
}
/** Un paso: primero un pie y luego el otro, la misma distancia. */
const paso = (k, primero, x, z) => { k(.32, mueve(k.ultima(), primero, x, z)); k(.32, mueve(k.ultima(), otro(primero), x, z)); };

/* ---------- Pies ---------- cada uno recibe la postura inicial y cuál es el pie de delante */
const PIES = {
  adelante: (k, d) => { k(.35); paso(k, d, 0, 24); k(.9); },
  atras: (k, d) => { k(.35); paso(k, otro(d), 0, -24); k(.9); },
  izquierda: k => { k(.35); paso(k, "l", -24, 0); k(.9); },
  derecha: k => { k(.35); paso(k, "r", 24, 0); k(.9); },
  "entra-sal": (k, d) => { k(.35); paso(k, d, 0, 24); k(.25); paso(k, otro(d), 0, -24); k(.7); },
  angulo: k => { k(.35); paso(k, "r", 19, 19); k(.4); paso(k, "l", -19, -19); k(.7); },
  quieto: k => { for (let i = 0; i < 3; i++) { k(.45, { y: 81 }); k(.45, { y: 84 }); } },
  cambia: k => { const ida = k.ultima(), vuelta = espejo(ida); k(.5); k(.12, { y: 80 }); k(.3, vuelta); k(1.1); k(.12, { y: 80 }); k(.3, ida); k(.6); },
  "pivota-i": (k, d) => pivote(k, d, -55), "pivota-d": (k, d) => pivote(k, d, 55),
  "circulo-i": k => rodeo(k, "l", 16), "circulo-d": k => rodeo(k, "r", -16),
  rota: (k, d) => {
    const p = k.ultima(), s = d === "l" ? 1 : -1, tr = otro(d);
    k(.35); for (let i = 0; i < 2; i++) { k(.4, { hi: -22 * s, sh: -30 * s, [tr + "a"]: 8 * s, [tr + "t"]: 11 }); k(.15); k(.4, { hi: p.hi, sh: p.sh, [tr + "a"]: p[tr + "a"], [tr + "t"]: p[tr + "t"] }); k(.15); }
    k(.4);
  }
};
function pivote(k, d, g) {
  const p = k.ultima(); k(.35);
  for (let i = 1; i <= 8; i++) k(.075, { ...rotar(p, p[d + "x"], p[d + "z"], g * i / 8), [d + "t"]: i < 8 ? 3 : 0 }, true);
  k(1);
}
function rodeo(k, primero, g) {
  k(.35);
  for (let i = 0; i < 2; i++) {
    const p = k.ultima();
    k(.32, { ...rotar(p, RIVAL.x, RIVAL.z, g, primero), rb: p.rb + g / 2 });
    k(.32, { ...rotar(k.ultima(), RIVAL.x, RIVAL.z, g, otro(primero)), rb: p.rb + g });
    k(.12);
  }
  k(.8);
}

/* ---------- Golpes ---------- escritos con la izquierda delante; la otra guardia es su espejo */
const vuelve = (k, seg, pausa) => { k(seg, BASE); k(pausa); };
const GOLPES = {
  jab: k => { k(.18); k(.17, { lmx: -1, lmy: 13, lmz: 77, sh: 54, hi: 42, dz: 3 }); k(.07); vuelve(k, .26, .35); },
  directo: k => { k(.18); k(.22, { rmx: 0, rmy: 13, rmz: 72, sh: -34, hi: -18, ra: 10, rt: 12, dz: 5 }); k(.08); vuelve(k, .32, .35); },
  gancho: k => { k(.15); k(.18, { lmx: -31, lmy: 9, lmz: 27, lmc: 1, sh: 22, hi: 24 }); k(.2, { lmx: 8, lmy: 12, lmz: 46, lmc: 1, sh: 78, hi: 68, la: 58, lt: 9 }); k(.08); vuelve(k, .34, .35); },
  "gancho-atras": k => { k(.15); k(.18, { rmx: 34, rmy: 9, rmz: 16, rmc: 1, sh: 50, hi: 42 }); k(.22, { rmx: -8, rmy: 12, rmz: 46, rmc: 1, sh: -48, hi: -30, ra: 2, rt: 13, dz: 4 }); k(.08); vuelve(k, .36, .35); },
  uppercut: k => { k(.15); k(.2, { lmx: -14, lmy: -24, lmz: 26, y: 76, sh: 24, hi: 26 }); k(.2, { lmx: -2, lmy: 16, lmz: 42, y: 87, sh: 56, hi: 50, la: 30, lt: 6 }); k(.08); vuelve(k, .32, .35); },
  "uppercut-atras": k => { k(.15); k(.2, { rmx: 17, rmy: -26, rmz: 16, y: 76, sh: 46, hi: 42 }); k(.22, { rmx: 1, rmy: 16, rmz: 45, y: 87, sh: -26, hi: -14, ra: 12, rt: 12, dz: 4 }); k(.08); vuelve(k, .34, .35); },
  "jab-cuerpo": k => { k(.15); k(.2, { y: 64 }); k(.17, { lmx: -1, lmy: -3, lmz: 79, sh: 54, hi: 42, dz: 4 }); k(.08); k(.24, { lmx: BASE.lmx, lmy: BASE.lmy, lmz: BASE.lmz, sh: BASE.sh, hi: BASE.hi }); vuelve(k, .2, .35); }
};

/** Nombre y en qué fijarse. */
export const GESTOS = {
  adelante: ["Paso adelante", "Sale primero el pie de delante y el otro lo sigue. Acabas con los pies igual de separados."],
  atras: ["Paso atrás", "Sale primero el pie de atrás. No juntes los pies ni te inclines."],
  izquierda: ["Paso a la izquierda", "Sale primero el pie izquierdo. Los pies no se cruzan nunca."],
  derecha: ["Paso a la derecha", "Sale primero el pie derecho. Los pies no se cruzan nunca."],
  "entra-sal": ["Entra y sal", "Entras con el pie de delante y sales con el de atrás, sin pararte."],
  angulo: ["Sal en diagonal y vuelve", "Un paso adelante y a la derecha a la vez, y vuelta a tu sitio."],
  quieto: ["Quieto, en guardia", "Rodillas sueltas, manos arriba y barbilla abajo."],
  cambia: ["Cambia de guardia", "Los dos pies a la vez, casi sin saltar. Las manos no bajan."],
  "pivota-i": ["Pivota a la izquierda", "La punta del pie de delante se queda en su sitio y el cuerpo gira a la izquierda sobre ella."],
  "pivota-d": ["Pivota a la derecha", "La punta del pie de delante se queda en su sitio y el cuerpo gira a la derecha sobre ella."],
  "circulo-i": ["Rodea hacia la izquierda", "Pasos cortos alrededor del rival, siempre mirándolo. Sale el pie izquierdo."],
  "circulo-d": ["Rodea hacia la derecha", "Pasos cortos alrededor del rival, siempre mirándolo. Sale el pie derecho."],
  rota: ["Rota cadera y hombros", "Gira todo junto, con el talón de atrás levantado. De aquí sale la fuerza."],
  jab: ["Jab", "La mano de delante sale recta y vuelve por el mismo camino. La otra no se mueve de la cara."],
  directo: ["Directo", "La mano de atrás sale recta mientras giran la cadera y el pie de atrás."],
  gancho: ["Gancho", "Con la mano de delante. Codo a la altura del puño y giro de cadera; el brazo no se estira."],
  "gancho-atras": ["Gancho de atrás", "Con la mano de atrás. Codo arriba y giro completo de cadera."],
  uppercut: ["Uppercut", "Con la mano de delante. Dobla un poco las rodillas y sube con las piernas."],
  "uppercut-atras": ["Uppercut de atrás", "Con la mano de atrás. El puño sube cerca del cuerpo, empujado por la cadera."],
  "jab-cuerpo": ["Jab al cuerpo", "Baja con las rodillas, no con la espalda, y pega a la altura del estómago."]
};
export const ORDENES = Object.keys(PIES), GOLPES_ID = Object.keys(GOLPES);
export const nombreGesto = id => GESTOS[id]?.[0] ?? "";

const hechos = new Map();
/** { claves, dura, mano, rival, vuelve }. mano: cuál pega. vuelve: acaba donde empezó. */
export function gesto(id, guardia) {
  const nombre = `${id}|${guardia}`;
  if (hechos.has(nombre)) return hechos.get(nombre);
  let claves, mano = null;
  if (GOLPES[id]) {
    const k = guion({ ...BASE }); GOLPES[id](k);
    claves = guardia === "izquierda" ? k.claves : k.claves.map(c => ({ ...c, p: espejo(c.p) }));
    mano = /atras|directo/.test(id) === (guardia === "izquierda") ? "r" : "l";
  } else if (PIES[id]) { const k = guion(enGuardia(guardia)); PIES[id](k, guardia === "izquierda" ? "l" : "r"); claves = k.claves; }
  else return null;
  const a = claves[0].p, b = claves.at(-1).p;
  const g = { claves, dura: claves.at(-1).t, mano, rival: id.startsWith("circulo"), vuelve: Object.keys(a).every(x => Math.abs(a[x] - b[x]) < .01) };
  hechos.set(nombre, g);
  return g;
}

/** La postura en el segundo t, y qué pies se están moviendo. */
export function postura(g, t) {
  const i = Math.max(1, g.claves.findIndex(c => c.t >= t)), b = g.claves[i] ?? g.claves.at(-1), a = g.claves[g.claves.indexOf(b) - 1];
  const u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), v = b.recto ? u : u * u * (3 - 2 * u), p = {}, mueven = [];
  for (const c in a.p) p[c] = a.p[c] + (b.p[c] - a.p[c]) * v;
  for (const s of "lr") {
    const lejos = Math.hypot(b.p[s + "x"] - a.p[s + "x"], b.p[s + "z"] - a.p[s + "z"]);
    p[s + "e"] = lejos > 3 && !b.recto ? 5 * Math.sin(Math.PI * u) : 0;   // el pie se levanta un poco al dar el paso
    if ((lejos > 1 || Math.abs(b.p[s + "a"] - a.p[s + "a"]) > 5) && u < 1) mueven.push(s);
  }
  return { p, mueven };
}

/* ---------- De la postura a los puntos del cuerpo ---------- */
const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const menos = (a, b) => mas(a, b, -1), punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], largo = a => Math.sqrt(punto(a, a));
const frente = g => [Math.sin(rad(g)), 0, Math.cos(rad(g))], derecha = g => [Math.cos(rad(g)), 0, -Math.sin(rad(g))];
export const HUESOS = { muslo: 44, pierna: 44, brazo: 29, antebrazo: 31 };
/** Codo o rodilla: el punto a esas distancias de los dos extremos, doblado hacia polo. */
function articulacion(a, b, la, lb, polo) {
  const ab = menos(b, a), d = Math.min(largo(ab), la + lb - .01), e = ab.map(x => x / largo(ab));
  const x = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - x * x));
  const q = mas(polo, e, -punto(polo, e)), n = largo(q) || 1;
  return mas(mas(a, e, x), q, h / n);
}
export function cuerpo(p) {
  const [ox, oz] = girado(p.dx, p.dz, p.rb), pelvis = [(p.lx + p.rx) / 2 + ox, p.y, (p.lz + p.rz) / 2 + oz];
  const cadera = p.rb + p.hi, hombros = p.rb + p.sh, pecho = mas(mas(pelvis, [0, 49, 0]), frente(p.rb), 7);
  const c = { pelvis, pecho, cabeza: mas(mas(pecho, [0, 24, 0]), frente(p.rb), 6), mira: p.rb };
  for (const [s, k] of [["l", -1], ["r", 1]]) {
    const f = frente(p[s + "a"]), suelo = [p[s + "x"], p[s + "e"] || 0, p[s + "z"]];
    const punta = mas(suelo, f, 12), talon = mas(mas(suelo, f, -11), [0, p[s + "t"], 0]), tobillo = mas(mas(talon, f, 5), [0, 9, 0]);
    const ingle = mas(pelvis, derecha(cadera), 10 * k), hombro = mas(pecho, derecha(hombros), 18 * k);
    const [mx, mz] = girado(p[s + "mx"], p[s + "mz"], p.rb), mano = [pelvis[0] + mx, pecho[1] + p[s + "my"], pelvis[2] + mz];
    const fuera = derecha(p.rb).map(x => x * k), codoC = p[s + "mc"];
    const polo = mas([0, -1 + codoC * 1.15, 0], fuera, .35 + codoC * .8);
    c[s] = { punta, talon, tobillo, ingle, hombro, mano, angulo: p[s + "a"], sitio: suelo,
      rodilla: articulacion(ingle, tobillo, HUESOS.muslo, HUESOS.pierna, mas(frente(p[s + "a"]), frente(cadera))),
      codo: articulacion(hombro, mano, HUESOS.brazo, HUESOS.antebrazo, polo) };
  }
  return c;
}
