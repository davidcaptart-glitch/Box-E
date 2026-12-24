import { createRequire } from "node:module"; import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url"; import { mkdirSync } from "node:fs";
/* Pruebas en Chrome de verdad. Necesitan playwright-core, que no forma parte de la app: PW es la carpeta donde lo tengas instalado. */
const aqui = fileURLToPath(new URL(".", import.meta.url)), raiz = fileURLToPath(new URL("../..", import.meta.url));
export const S = aqui + "salida"; mkdirSync(S + "/cap", { recursive: true });
const { chromium } = createRequire((process.env.PW || aqui) + "/")("playwright-core");
export async function montar(puerto, op = {}) {
  const srv = spawn(process.execPath, [aqui + "servidor.mjs", String(puerto), "b=" + raiz], { stdio: ["ignore", "pipe", "inherit"] });
  await new Promise(r => srv.stdout.once("data", r));
  const br = await chromium.launch({ channel: "chrome", headless: true, args: ["--autoplay-policy=user-gesture-required"] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, locale: "es-ES", ...op });
  await ctx.addInitScript(() => {
    window.__voz = []; window.__osc = [];
    const h = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = u => { if (u.volume) window.__voz.push([Math.round(performance.now()), u.text]); };
    const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__osc.push(Math.round(performance.now())); return o.call(this); };
  });
  const errores = [];
  ctx.on("page", p => { p.on("pageerror", e => errores.push(e.message)); p.on("console", m => { if (m.type() === "error") errores.push(m.text()); }); });
  let ko = 0; const t = (n, c, d = "") => { if (!c) ko++; console.log(c ? "ok" : "✗ ", n, c ? "" : d); };
  return { ctx, br, srv, errores, t, url: `http://127.0.0.1:${puerto}/b/`, matar: () => srv.kill(), fin: async () => { t("sin errores en consola", !errores.length, errores.join(" | ")); srv.kill(); await Promise.race([br.close(), new Promise(r => setTimeout(r, 5000))]); console.log(ko ? `${ko} FALLOS` : "TODO BIEN"); process.exit(ko ? 1 : 0); } };
}
export const entrar = async (p, url) => { await p.goto(url); await p.click("text=Entendido"); await p.waitForSelector("text=Para empezar"); };
export const db = p => p.evaluate(() => new Promise(r => { const q = indexedDB.open("boxe"); q.onsuccess = () => { const x = q.result.transaction(["kv", "sesiones"]); const a = x.objectStore("kv").get("borrador"), b = x.objectStore("sesiones").getAll(), c = x.objectStore("kv").get("estado"); x.oncomplete = () => { q.result.close(); r({ borrador: a.result, sesiones: b.result, estado: c.result }); }; }; }));
