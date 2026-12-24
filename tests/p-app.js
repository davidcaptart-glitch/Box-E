// Que la app instalada esté entera y que su versión cuadre.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
export default ({ t, raiz }) => {
  const lee = r => readFileSync(join(raiz, r), "utf8"), sw = lee("sw.js");
  t("misma versión en sw.js y comun.js", /VERSION = (\d+)/.exec(sw)[1] === /VERSION_APP = (\d+)/.exec(lee("js/comun.js"))[1]);
  const shell = [...sw.match(/SHELL = \[([\s\S]*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(r => r !== "./");
  t("todo lo de la lista existe", shell.every(r => existsSync(join(raiz, r))), shell.filter(r => !existsSync(join(raiz, r))).join());
  const hay = ["js", "css", "fonts", "data"].flatMap(d => readdirSync(join(raiz, d), { recursive: true }).map(f => `${d}/${String(f).replaceAll("\\", "/")}`)).filter(f => /\.\w+$/.test(f));
  t("no falta nada en la lista", hay.every(f => shell.includes(f)), hay.filter(f => !shell.includes(f)).join());
  const land = lee("landing/index.html"), ids = new Set([...land.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  t("landing: enlaces internos", [...land.matchAll(/href="#([^"]+)"/g)].every(m => ids.has(m[1])));
  t("landing: archivos", [...land.matchAll(/(?:src|href)="([^"#:]+\.\w+)"/g)].every(m => existsSync(join(raiz, "landing", m[1]))));
  t("landing: lleva a descargar y a la app", land.includes('href="#instalar"') && land.includes('href="../"') && land.includes('id="installBtn"'));
  t("sin direcciones de fuera", shell.filter(f => /\.(js|html|css)$/.test(f)).every(f => !/https?:\/\/(?!www\.w3\.org)/.test(lee(f))));
  t("el motor no depende de nada de fuera", ["linea", "ordenes", "plantillas", "guion"].every(f => !/document|window|Date\.|Math\.random|from "\.\.\//.test(lee(`js/motor/${f}.js`))));
};
