import { montar, entrar, db } from "./base.mjs";
const m = await montar(4520), { t, ctx } = m, p = await ctx.newPage(); await entrar(p, m.url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); m.matar();
await p.goto(m.url + "#sesion/sombra-20"); const t0 = Date.now(); await p.click("text=Empezar");
const marca = await p.evaluate(() => new Promise(r => { const a = [], v = () => { const h = document.querySelector("#cuadro h1")?.textContent; if (h && h !== a.at(-1)?.[1]) a.push([performance.now(), h]); }; const i = setInterval(v, 20); addEventListener("hashchange", () => { if (location.hash === "#informe") { clearInterval(i); a.push([performance.now(), "fin"]); r(a); } }); }));
const esperado = [0, 10, 190, 370, 430, 610, 670, 850, 910, 1090, 1210]; const real = marca.map(x => +((x[0] - marca[0][0]) / 1000).toFixed(2));
console.log(JSON.stringify(marca.map((x, i) => [x[1], real[i], +(real[i] - esperado[i]).toFixed(2)])));
t("20 minutos sin desvío (menos de 0,3 s)", real.length === 11 && real.every((x, i) => Math.abs(x - esperado[i]) < .3)); const d = await db(p); t("guardada", d.sesiones[0]?.segundosTotales === 1200 && d.sesiones[0].asaltos.length === 4, JSON.stringify(d.sesiones)); await m.fin();
