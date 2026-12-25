/* Box-E · cómo se hace cada movimiento. */
import { GESTOS, ORDENES, GOLPES_ID } from "../boxeo/gestos.js";
import { muestra } from "./figura.js";
import { A, esc } from "../comun.js";

const ficha = id => `<article class="ficha">${muestra(id, A.estado.config.guardia)}<h3>${esc(GESTOS[id][0])}</h3><p>${esc(GESTOS[id][1])}</p></article>`;
export const vTecnica = () => `<header class="cab"><p class="fecha"><a href="#hoy">← Hoy</a></p><h1>Cómo se <em>hace</em></h1>
    <p class="sub">Con la ${A.estado.config.guardia} delante. Puedes cambiarlo en <a href="#ajustes">Ajustes</a>. Junto a la figura, tus pies vistos desde arriba.</p>
    <p class="sub">Cinco tienen también un vídeo. Ahí la persona está frente a ti: sus lados salen al revés que los tuyos.</p></header>
  <h2>Pies</h2>${ORDENES.map(ficha).join("")}<h2>Golpes</h2>${GOLPES_ID.map(ficha).join("")}
  <p class="nota">Son una guía para reconocer cada movimiento. No sustituyen a un entrenador que te vea.</p>`;
