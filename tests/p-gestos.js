// Que cada gesto vaya hacia donde dice, en las dos guardias, y que el cuerpo sea posible.
import * as G from "../js/boxeo/gestos.js";
import { VIDEOS } from "../js/pantallas/figura.js";
import { existsSync, readdirSync, readFileSync } from "node:fs";
const licencias = readFileSync(new URL("../LICENCIAS.txt", import.meta.url), "utf8");
export default ({ t, cat }) => {
  const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])), GU = ["izquierda", "derecha"];
  const ordenes = [...new Set(Object.values(cat.ordenes).flat().map(o => o.id))];
  t("cada orden del catálogo tiene animación", ordenes.length === 13 && ordenes.every(o => G.ORDENES.includes(o)), ordenes.filter(o => !G.ORDENES.includes(o)));
  t("y se llama igual", Object.values(cat.ordenes).flat().every(o => G.nombreGesto(o.id) === o.texto));
  const dichos = Object.values(cat.consejos).flat().filter(c => c.gestos);
  t("los gestos de los consejos existen", dichos.length > 12 && dichos.every(c => c.gestos.every(g => G.GESTOS[g])));
  t("los 7 golpes salen en algún asalto", G.GOLPES_ID.every(g => dichos.some(c => c.gestos.includes(g))));
  t("cada vídeo tiene su gesto, su archivo y su crédito", Object.keys(VIDEOS).length === 5 && Object.keys(VIDEOS).every(v => G.GESTOS[v] && existsSync(new URL(`../videos/${v}.mp4`, import.meta.url)) && licencias.includes(`${v}.mp4`)) && readdirSync(new URL("../videos", import.meta.url)).length === 5);
  t("todos con nombre y explicación", [...G.ORDENES, ...G.GOLPES_ID].every(i => G.GESTOS[i]?.[1]?.length > 20) && Object.keys(G.GESTOS).length === 20);
  t("espejo de espejo", JSON.stringify(G.espejo(G.enGuardia("derecha"))) === JSON.stringify(G.enGuardia("izquierda")));
  const fin = (id, g) => G.gesto(id, g).claves.at(-1).p, medio = p => [(p.lx + p.rx) / 2, (p.lz + p.rz) / 2];
  for (const g of GU) {
    const b = G.enGuardia(g), d = g === "izquierda" ? "l" : "r", a = d === "l" ? "r" : "l", m0 = medio(b);
    t(`${g}: el pie correcto va delante`, b[d + "z"] > b[a + "z"] && b.lx < b.rx);
    const va = (id, x, z) => { const m = medio(fin(id, g)), dx = m[0] - m0[0], dz = m[1] - m0[1]; return Math.sign(Math.round(dx)) === x && Math.sign(Math.round(dz)) === z; };
    t(`${g}: pasos hacia su lado`, va("adelante", 0, 1) && va("atras", 0, -1) && va("izquierda", -1, 0) && va("derecha", 1, 0));
    const primero = id => { const q = G.gesto(id, g); for (let s = 0; s < q.dura; s += .02) { const x = G.postura(q, s).mueven; if (x.length) return x.join(""); } };
    t(`${g}: sale el pie correcto`, primero("adelante") === d && primero("atras") === a && primero("izquierda") === "l" && primero("derecha") === "r" && primero("circulo-i") === "l" && primero("circulo-d") === "r" && primero("cambia").length === 2);
    t(`${g}: pivotar gira hacia su lado sin mover la punta`, [["pivota-i", -1], ["pivota-d", 1]].every(([id, s]) => { const f = fin(id, g); return Math.sign(f.rb) === s && Math.abs(f[d + "x"] - b[d + "x"]) + Math.abs(f[d + "z"] - b[d + "z"]) < .01; }));
    t(`${g}: rodear va hacia su lado, a la misma distancia y mirando al rival`, [["circulo-i", -1], ["circulo-d", 1]].every(([id, s]) => { const f = fin(id, g), m = medio(f), r = Math.hypot(m[0], m[1] - G.RIVAL.z), r0 = Math.hypot(m0[0], m0[1] - G.RIVAL.z), rumbo = Math.atan2(-m[0], G.RIVAL.z - m[1]) * 180 / Math.PI; return Math.sign(m[0]) === s && Math.abs(r - r0) < 1 && Math.abs(rumbo - f.rb) < 6; }));
    t(`${g}: cambiar pone el otro pie delante`, G.gesto("cambia", g).claves.some(c => c.p[a + "z"] > c.p[d + "z"] + 40));
    for (const id of G.GOLPES_ID) {
      const q = G.gesto(id, g), otra = q.mano === "l" ? "r" : "l"; let lejos = 0, baja = 0;
      for (let s = 0; s <= q.dura; s += .02) { const p = G.postura(q, s).p; lejos = Math.max(lejos, p[q.mano + "mz"]); baja = Math.max(baja, Math.abs(p[otra + "my"] - b[otra + "my"])); }
      t(`${g}: ${id} pega con la mano que toca y la otra no baja`, q.mano === (/atras|directo/.test(id) ? a : d) && lejos > 40 && baja < .01 && q.vuelve);
    }
    for (const id of ["jab", "directo", "jab-cuerpo"]) { const q = G.gesto(id, g); let l = 0; for (let s = 0; s < q.dura; s += .02) { const c = G.cuerpo(G.postura(q, s).p)[q.mano]; l = Math.max(l, dist(c.hombro, c.mano)); } t(`${g}: ${id} acaba con el brazo casi recto`, l > 57.5 && l < 60, l); }
    for (const id of [...G.ORDENES, ...G.GOLPES_ID]) {
      const q = G.gesto(id, g); let mal = "", ant = null;
      for (let s = 0; s <= q.dura; s += .02) {
        const { p } = G.postura(q, s), c = G.cuerpo(p);
        for (const l of "lr") {
          if (dist(c[l].ingle, c[l].tobillo) > 88) mal = `pierna ${dist(c[l].ingle, c[l].tobillo).toFixed(0)}`;
          if (dist(c[l].hombro, c[l].mano) > 60) mal = `brazo ${dist(c[l].hombro, c[l].mano).toFixed(0)} en ${s.toFixed(2)}`;
          if (Math.abs(dist(c[l].hombro, c[l].codo) - G.HUESOS.brazo) > .1 || Math.abs(dist(c[l].rodilla, c[l].tobillo) - G.HUESOS.pierna) > .1) mal = "huesos que cambian de largo";
          if (dist(c[l].mano, c.cabeza) < 13) mal = "mano dentro de la cabeza";
          if (c[l].codo[1] < 0 || c[l].rodilla[1] < 20) mal = "articulación por el suelo";
        }
        if (Math.hypot(p.lx - p.rx, p.lz - p.rz) < 20) mal = "pies juntos";
        const lado = (p.rx - p.lx) * Math.cos(p.rb * Math.PI / 180) - (p.rz - p.lz) * Math.sin(p.rb * Math.PI / 180); if (lado < 5) mal = `pies cruzados ${lado.toFixed(0)}`;
        if (ant && ["l", "r"].some(l => dist(c[l].mano, ant[l].mano) > 14 || dist(c[l].rodilla, ant[l].rodilla) > 9 || dist(c[l].codo, ant[l].codo) > 14)) mal = `salto en ${s.toFixed(2)}`;
        ant = c;
      }
      t(`${g}: ${id} es posible`, !mal, mal);
    }
  }
};
