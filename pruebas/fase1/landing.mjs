import { montar, S } from "./base.mjs";
const m = await montar(4515), { t, ctx } = m, url = m.url + "landing/";
for (const [n, w, h] of [["pc", 1280, 800], ["movil", 390, 844], ["pequeno", 320, 568]]) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: h }); await p.emulateMedia({ reducedMotion: "reduce" }); await p.goto(url); await p.waitForTimeout(300);
  t(`${n}: no se sale a lo ancho`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  t(`${n}: descargar lleva a instalar`, await p.locator(".ctas >> text=Descargar Box-E").getAttribute("href") === "#instalar");
  await p.screenshot({ path: `${S}/cap/landing-${n}.png`, fullPage: true }); await p.close();
}
const p = await ctx.newPage(); await p.goto(url); const o = await p.textContent(".demo .reloj"); await p.waitForTimeout(5200); t("la muestra se mueve", o !== await p.textContent(".demo .reloj") && await p.textContent(".demo .orden") !== "Paso a la izquierda");
await p.click("#t-iphone"); t("pestañas", await p.isVisible("#p-iphone") && !(await p.isVisible("#p-android")));
await p.evaluate(() => { const e = new Event("beforeinstallprompt"); e.prompt = () => { window.__pedido = true; }; e.userChoice = Promise.resolve(); dispatchEvent(e); }); await p.click("#installBtn"); t("botón de instalar", await p.evaluate(() => window.__pedido));
await p.evaluate(() => dispatchEvent(new Event("appinstalled"))); t("avisa al instalar", await p.isVisible("#installed"));
await p.click("#openBtn"); await p.waitForSelector("text=Entendido"); await p.click("text=Cómo instalarla"); await p.waitForSelector("text=Suena la campana"); t("ida y vuelta entre app y landing", true);
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(600); m.matar(); await p.waitForTimeout(200); await p.goto(url); await p.waitForSelector("text=Entendido"); t("landing sin conexión: abre la app", true);
await m.fin();
