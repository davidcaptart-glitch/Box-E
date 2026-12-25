import { montar, entrar, S } from "./base.mjs";
/* Vídeos: se ven, se mueven, van con su gesto, se invierten con la otra guardia y funcionan sin conexión. */
const m = await montar(4517), { t, ctx } = m, p = await ctx.newPage(), cap = n => p.screenshot({ path: `${S}/cap/${n}.png` });
p.on("dialog", d => d.accept());
await entrar(p, m.url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800);
const estado = () => p.evaluate(() => [...document.querySelectorAll(".muestra video")].map(v => ({ id: v.dataset.video, visto: !v.hidden, t: v.currentTime, w: v.videoWidth, listo: v.readyState, marcha: !v.paused })));
await p.goto(m.url + "#tecnica"); await p.waitForTimeout(500);
t("5 vídeos junto a su animación", await p.locator(".muestra video").count() === 5 && await p.locator(".muestra canvas").count() === 5);
for (const id of ["quieto", "jab", "directo", "gancho", "uppercut-atras"]) {
  await p.evaluate(i => document.querySelector(`[data-video="${i}"]`).closest(".ficha").scrollIntoView({ block: "center" }), id); await p.waitForTimeout(400);
  const a = (await estado()).find(v => v.id === id); await p.waitForTimeout(250); const b = (await estado()).find(v => v.id === id);
  t(`${id}: se reproduce`, b.w === 432 && b.marcha && a.t !== b.t, JSON.stringify([a, b])); await cap("v1-" + id);
}
t("los que no se ven están parados", (await estado()).find(v => v.id === "quieto").marcha === false);
t("no se sale a lo ancho", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
const r = await p.evaluate(async () => { const x = await fetch("videos/jab.mp4", { headers: { range: "bytes=10-19" } }); return [x.status, (await x.arrayBuffer()).byteLength, x.headers.get("content-range")]; }); t("responde por trozos, como pide Safari", r[0] === 206 && r[1] === 10 && /^bytes 10-19\//.test(r[2]), JSON.stringify(r));
await ctx.setOffline(true); await p.goto(m.url + "#sesion/sombra-20"); await p.reload(); await p.waitForSelector(".muestra"); const vistos = new Set();
let bien = true; for (let i = 0; i < 24; i++) { await p.waitForTimeout(450); const e = (await estado()).filter(v => v.visto), rot = await p.textContent("[data-rotulo]"); if (e.length > 1 || (e[0] && { jab: "Jab", directo: "Directo", gancho: "Gancho", quieto: "Quieto, en guardia", "uppercut-atras": "Uppercut de atrás" }[e[0].id] !== rot)) bien = `${rot} / ${e.map(v => v.id)}`; if (e[0]?.listo >= 2) vistos.add(e[0].id); if (i === 3) await cap("v2-sesion"); }
t("sesión sin conexión: el vídeo va con su nombre", bien === true && vistos.size >= 2, JSON.stringify([bien, [...vistos]]));
await p.click("[data-acc=empezar]"); await p.waitForSelector(".cu-reloj"); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(150); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(150); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(400);
t("en descanso", (await p.textContent("#cuadro h1")) === "Descanso", await p.textContent("#cuadro h1"));
const cabe = () => p.evaluate(() => { const c = document.getElementById("cuadro"), z = document.querySelector(".cu-centro").getBoundingClientRect(); return c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1 && z.right <= innerWidth && [...document.querySelectorAll(".cu-centro *")].every(e => { if (e.hidden) return true; const q = e.getBoundingClientRect(); return q.top >= z.top - 2 && q.bottom <= z.bottom + 2 && q.left >= z.left - 2 && q.right <= z.right + 2; }) && document.querySelector(".muestra canvas").clientWidth > 60; });
await p.waitForFunction(() => [...document.querySelectorAll(".muestra video")].some(v => !v.hidden), null, { timeout: 15000 });
for (const [w, h] of [[390, 844], [320, 568], [844, 390], [1920, 1080]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); await p.waitForFunction(() => [...document.querySelectorAll(".muestra video")].some(v => !v.hidden), null, { timeout: 15000 }); t(`descanso cabe en ${w}×${h}`, await cabe()); await cap("v3-" + w); }
await p.setViewportSize({ width: 390, height: 844 }); await ctx.setOffline(false);
await p.click("text=Pausa"); await p.click("text=Terminar"); await p.waitForTimeout(400);
await p.goto(m.url + "#ajustes"); await p.waitForTimeout(300); const der = p.locator("text=/^Derecha/").first(); if (await der.count()) await der.click(); else await p.locator("select").first().selectOption("derecha");
await p.goto(m.url + "#tecnica"); await p.waitForTimeout(400); t("con la derecha delante se invierte", await p.evaluate(() => getComputedStyle(document.querySelector(".muestra video")).transform === "matrix(-1, 0, 0, 1, 0, 0)"));
await p.evaluate(() => document.querySelector('[data-video="jab"]').closest(".ficha").scrollIntoView({ block: "center" })); await p.waitForTimeout(700); await cap("v4-derecha");
await p.emulateMedia({ reducedMotion: "reduce" }); await p.waitForTimeout(700); const a = (await estado()).find(v => v.id === "jab"); await p.waitForTimeout(400); const b = (await estado()).find(v => v.id === "jab"); t("movimiento reducido: vídeo quieto en el momento clave", !b.marcha && a.t === b.t && Math.abs(b.t - .62) < .06, JSON.stringify([a, b]));
await m.fin();
