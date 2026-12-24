// Pruebas de Box-E: node tests/run.js  (Node 18+, sin instalar nada)
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as M from "../js/motor/linea.js";
import * as P from "../js/motor/plantillas.js";
import * as G from "../js/motor/guion.js";
import { ICONOS } from "../js/pantallas/iconos.js";
import * as O from "../js/motor/ordenes.js";

export const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const cat = JSON.parse(readFileSync(join(raiz, "data/sesiones.json"), "utf8"));
let ok = 0, ko = 0;
export const t = (nombre, cond, detalle = "") => { if (cond) ok++; else { ko++; console.log(`✗ ${nombre} ${detalle}`); } };
export const falla = (nombre, fn, texto) => { try { fn(); t(nombre, false, "no ha fallado"); } catch (e) { t(nombre, e.message.includes(texto), e.message); } };
let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const as = (segundos, x = {}) => ({ tipo: "asalto", segundos, ...x });

/* --- Catálogo --- */
t("ids únicos", new Set(cat.sesiones.map(s => s.id)).size === cat.sesiones.length);
for (const s of cat.sesiones) {
  t(`${s.id}: válida`, M.problema(s) === null, M.problema(s));
  t(`${s.id}: objetivos con nombre y consejos`, s.tramos.filter(x => x.objetivo).every(x => G.OBJETIVOS[x.objetivo] && cat.consejos[x.objetivo]?.length));
}
for (const d of ["sombra", "pies", "saco"]) t(`hay sesión de ${d}`, cat.sesiones.some(s => s.disciplina === d));
t("la de 20 minutos dura 20 minutos", M.segundosDe(cat.sesiones[0]) === 1200);
t("los consejos caben en un aliento", Object.values(cat.consejos).flat().every(c => (c.texto ?? c).length <= 50));

/* --- Validador --- */
const s1 = tramos => ({ nombre: "x", tramos });
t("no se entiende", [null, {}, { nombre: "x" }, s1([null]), s1([{ tipo: "sprint", segundos: 60 }]), s1([{ tipo: "preparacion", segundos: 10 }, as(60)]), s1([as(60, { intensidad: "bestia" })])].every(x => /entiende/.test(M.problema(x))));
t("duraciones", [9, 601, 60.5, "60", NaN, -30].every(n => M.problema(s1([as(n)]))) && [10, 600].every(n => !M.problema(s1([as(n)]))));
t("sin asaltos", !!M.problema(s1([{ tipo: "calentamiento", segundos: 60 }])) && !!M.problema(s1([])));
t("15 asaltos sí, 16 no", !M.problema(s1(Array(15).fill(as(60)))) && !!M.problema(s1(Array(16).fill(as(60)))));
t("60 minutos sí, más no", !M.problema(s1(Array(6).fill(as(600)))) && !!M.problema(s1([...Array(6).fill(as(600)), { tipo: "descanso", segundos: 10 }])));
t("dura pide calentamiento", !!M.problema(s1([as(60, { intensidad: "dura" })])) && !M.problema(s1([{ tipo: "calentamiento", segundos: 60 }, as(60, { intensidad: "dura" })])));
falla("compilar rechaza lo inválido", () => M.compilar(s1([])), "Falta");

/* --- Línea de tiempo --- */
const L = M.compilar(cat.sesiones[0], { prepara: 10, consejos: cat.consejos, ordenes: cat.ordenes, semilla: 3 });
t("total con preparación", L.total === 1210000);
t("tramos seguidos", L.tramos.every((x, i) => x.inicio === (i ? L.tramos[i - 1].fin : 0)));
t("4 asaltos numerados", L.asaltos === 4 && L.tramos.filter(x => x.n).map(x => x.n).join() === "1,2,3,4");
t("hitos en orden", L.hitos.every((h, i) => !i || h.en >= L.hitos[i - 1].en));
t("cuenta atrás solo antes de un asalto", L.hitos.filter(h => h.tipo === "cuenta").every(h => L.tramos[h.i + 1].tipo === "asalto"));
t("consejos lejos del final y del principio", L.hitos.filter(h => h.tipo === "consejo").every(h => h.en - L.tramos[h.i].inicio >= 20000 && L.tramos[h.i].fin - h.en >= 15000));
t("sin preparación", M.compilar(cat.sesiones[0], { prepara: 0 }).total === 1200000);
t("asalto corto sin aviso de 10 s", !M.compilar(s1([as(20)])).hitos.some(h => h.tipo === "faltan"));

/* --- Marcha: con cualquier ritmo de reloj, todo pasa una vez y la sesión dura lo mismo --- */
for (const [nombre, paso] of [["100 ms", () => 100], ["irregular", () => azar() * 900], ["a saltos", () => azar() * 90000], ["16 ms", () => 16.67]]) {
  let e = M.nueva(L), suma = 0; const vistos = [];
  while (!M.acabada(L, e)) { const ms = paso(); let hs; [e, hs] = M.avanzar(L, e, ms); suma += ms; vistos.push(...hs); }
  t(`${nombre}: cada hito una vez y en orden`, vistos.length === L.hitos.length && vistos.every((h, i) => h === L.hitos[i]));
  t(`${nombre}: dura lo previsto`, suma >= L.total && Math.abs(e.hechos.reduce((a, b) => a + b, 0) - L.total) < 0.01);
  const r = M.resumen(L, e);
  t(`${nombre}: resumen`, r.asaltos.length === 4 && r.asaltos.every(a => a.completo && a.segundos === 180) && r.segundosTrabajo === 720 && r.segundosTotales === 1200, JSON.stringify(r));
}
{ let [e, hs] = M.avanzar(L, M.nueva(L), 0);
  t("al empezar suena el primer hito", hs.length === 1 && hs[0].tipo === "empieza" && e.t === 0);
  [e, hs] = M.avanzar(L, e, 0); t("y no se repite", hs.length === 0);
  [e, hs] = M.avanzar(L, e, -500); t("el tiempo no va hacia atrás", e.t === 0 && !hs.length);
  t("reloj al empezar", M.quedan(L, e) === 10);
  [e] = M.avanzar(L, e, 9001); t("reloj en el último segundo", M.quedan(L, e) === 1);
  [e] = M.avanzar(L, e, 999); t("cambia de tramo justo a tiempo", M.tramoEn(L, e.t).tipo === "calentamiento" && M.quedan(L, e) === 180);
  [e, hs] = M.saltar(L, e); t("saltar lleva al asalto 1", M.tramoEn(L, e.t).n === 1 && hs.length === 1 && hs[0].tipo === "empieza");
  t("lo saltado no cuenta", M.resumen(L, e).segundosTotales === 0);
  [e] = M.avanzar(L, e, 60000); [e] = M.saltar(L, e);
  let r = M.resumen(L, e); t("asalto a medias", r.asaltos.length === 1 && r.asaltos[0].segundos === 60 && !r.asaltos[0].completo && r.segundosTrabajo === 60);
  for (let i = 0; i < 40; i++) [e, hs] = M.saltar(L, e);
  t("saltar hasta el final acaba", M.acabada(L, e) && M.quedan(L, e) === 0 && hs.length === 0);
}
{ const [e] = M.avanzar(L, M.nueva(L), 5e5), g = JSON.parse(JSON.stringify(e));
  t("una marcha guardada se retoma", M.marchaValida(L, g));
  t("una dañada no", [null, {}, { t: "5", hechos: g.hechos }, { ...g, hechos: [1] }, { ...g, hechos: g.hechos.map(() => 1e9) }, { ...g, t: 1e12 }].every(x => !M.marchaValida(L, x)));
}

/* --- Sesión libre: todas las combinaciones de los mandos dan una sesión válida o un motivo --- */
for (let k = 0; k < 3000; k++) {
  let l = { ...P.LIBRE, intensidad: M.INTENSIDADES[k % 3] };
  for (let i = 0; i < 25; i++) l = P.mover(l, Object.keys(P.MANDOS)[Math.floor(azar() * 5)], azar() < .5 ? -1 : 1);
  const s = P.sesionLibre(l), mal = M.problema(s);
  if (mal ? !/60 minutos|calentamiento/.test(mal) : M.compilar(s).asaltos !== l.asaltos) t("sesión libre", false, JSON.stringify([l, mal]));
}
t("sesión libre: por defecto vale", M.problema(P.sesionLibre(P.LIBRE)) === null);
t("los mandos no se pasan", Object.entries(P.MANDOS).every(([k, m]) => { let a = P.LIBRE, b = P.LIBRE; for (let i = 0; i < 50; i++) { a = P.mover(a, k, 1); b = P.mover(b, k, -1); } return a[k] === m.max && b[k] === m.min; }));

/* --- Guion --- */
const di = (tipo, tr, nivel) => { const h = L.hitos.find(x => x.tipo === tipo && (!tr || L.tramos[x.i].tipo === tr)); return G.suena(L, h, nivel); };
t("asalto: una campanada", di("empieza", "asalto").sonido === "campana1" && di("empieza", "asalto").voz === "Asalto 1 de 4. Técnica.");
t("fin de asalto: tres", di("empieza", "descanso").sonido === "campana3" && di("empieza", "vuelta_calma").sonido === "campana3");
t("descanso anuncia lo siguiente", di("empieza", "descanso").voz === "Descansa un minuto. Después, combinaciones.");
t("voz poca", di("empieza", "descanso", "poco").voz === "Descansa un minuto." && di("consejo", null, "poco").voz === "" && di("faltan", null, "poco").voz === "");
t("sin voz sigue la campana", L.hitos.every(h => G.suena(L, h, "nada").voz === "") && di("empieza", "asalto", "nada").sonido === "campana1");
t("un consejo no es urgente", di("consejo").urgente === false && di("faltan").urgente);
t("duraciones habladas", G.duracion(60) === "un minuto" && G.duracion(90) === "un minuto y 30 segundos" && G.duracion(45) === "45 segundos" && G.duracion(121) === "2 minutos y 1 segundo");
t("con retraso, solo el último cambio", (() => { const [, hs] = M.avanzar(L, M.nueva(L), 500000), o = G.oportunos(hs); return o.length === 1 && o[0].tipo === "empieza" && L.tramos[o[0].i].n === 2; })());
t("sin retraso no se pierde nada", L.hitos.every(h => { const juntos = L.hitos.filter(x => x.en === h.en); return juntos.length === 1; }));

/* --- Órdenes de pies --- */
t("órdenes del catálogo", Object.keys(O.TRABAJOS).every(k => cat.ordenes[k]?.length >= 5) && Object.values(cat.ordenes).flat().every(o => o.id && ICONOS[o.icono] && o.texto.length <= 28));
t("cada trabajo tiene sesión", Object.keys(O.TRABAJOS).every(k => cat.sesiones.some(s => s.tramos.some(x => x.ordenes === k))));
for (const [k, lista] of Object.entries(cat.ordenes)) for (const inten of M.INTENSIDADES) {
  let mal = "", cambios = 0, total = 0, izq = 0, der = 0;
  for (let sem = 1; sem <= 200; sem++) {
    const r = O.repartir(lista, 180, inten, O.dados(sem)); let x = 0, y = 0, g = 0; total += r.length;
    r.forEach(({ s, orden: o }, i) => {
      x += o.x || 0; y += o.y || 0; g += o.giro || 0; cambios += o.cambia ? 1 : 0; if (o.giro < 0) izq++; if (o.giro > 0) der++;
      if (Math.abs(x) > 1 || Math.abs(y) > 1 || Math.abs(g) > 2) mal = "se aleja";
      if (i && r[i - 1].orden.id === o.id) mal = "se repite";
      if (i && s - r[i - 1].s < O.CADA[inten] - 1) mal = "muy seguidas";
      if (s < 5 || s > 175 || Math.abs(s - 170) < 3) mal = "fuera de sitio";
    });
    if (r.length < 180 / (O.CADA[inten] + 1) - 4) mal = `pocas (${r.length})`;
  }
  t(`órdenes ${k} ${inten}`, !mal, mal);
  if (k === "guardia") t("en guardia se cambia mucho", cambios / total > .25, cambios / total);
  if (k === "giros") t("giros a los dos lados", Math.abs(izq - der) / (izq + der) < .05);
}
t("misma semilla, mismas órdenes", JSON.stringify(O.repartir(cat.ordenes.mezcla, 180, "media", O.dados(9))) === JSON.stringify(O.repartir(cat.ordenes.mezcla, 180, "media", O.dados(9))));
t("otra semilla, otras", JSON.stringify(O.repartir(cat.ordenes.mezcla, 180, "media", O.dados(9))) !== JSON.stringify(O.repartir(cat.ordenes.mezcla, 180, "media", O.dados(10))));
{ const g = M.compilar(cat.sesiones.find(s => s.id === "guardia-16"), { ordenes: cat.ordenes, semilla: 5 });
  let guardia = null, tramo = -1, bien = true;
  for (const h of g.hitos) { if (h.i !== tramo) { tramo = h.i; guardia = "derecha"; } if (h.orden?.cambia) { guardia = M.contraria(guardia); bien &&= G.suena(g, h, "poco", "derecha").voz === `Cambia. ${guardia === "izquierda" ? "Izquierda" : "Derecha"} delante.`; } bien &&= M.guardiaEn(g, h.en, "derecha") === guardia; }
  t("la guardia se sigue bien y cada asalto empieza en la tuya", bien);
  const a = g.tramos.find(x => x.n === 1); t("al empezar el asalto no hay orden", M.ordenEn(g, a.inicio) === null && !!M.ordenEn(g, a.inicio + 30000));
  t("con órdenes no hay consejos", !g.hitos.some(h => h.tipo === "consejo")); }
t("órdenes desconocidas", ["bailar", "toString"].every(o => /órdenes/.test(M.problema(s1([as(60, { ordenes: o })])))));
t("sesión libre de pies", (() => { const s = P.sesionLibre({ ...P.LIBRE, disciplina: "pies", trabajo: "giros" }); return !M.problema(s) && s.tramos[1].ordenes === "giros"; })() && !P.sesionLibre(P.LIBRE).tramos[1].ordenes);

for (const f of readdirSync(join(raiz, "tests")).filter(f => /^p-.*\.js$/.test(f))) await (await import(`./${f}`)).default({ t, falla, raiz, cat });
console.log(ko ? `\n${ko} fallos, ${ok} bien` : `✓ ${ok} comprobaciones, 0 fallos`);
process.exit(ko ? 1 : 0);
