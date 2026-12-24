/* Box-E · la pantalla grande: enseña el entreno de la otra ventana y la controla. No guarda ni suena nada. */
import { abrirCanal } from "./medios/canal.js";
import { pintarCuadro, esc } from "./pantallas/cuadro.js";
import { pantallaEncendida, soltarPantalla } from "./medios/pantalla.js";
import { DISCIPLINAS } from "./datos/estado.js";
import { segundosDe } from "./motor/linea.js";

const $g = document.getElementById("grande"), cat = await (await fetch("data/sesiones.json")).json();
let foto = null, visto = 0, vista = "";

const canal = abrirCanal(m => {
  if (!m.foto && !m.libre) return;
  visto = performance.now();
  if (m.foto) {
    if (vista !== "foto") { vista = "foto"; $g.innerHTML = `<div class="cuadro" id="cuadro"></div><div class="controles" id="controles"></div>`; foto = null; }
    if (foto?.pausa !== m.foto.pausa) document.getElementById("controles").innerHTML = `<button class="btn ${m.foto.pausa ? "principal" : ""}" data-haz="${m.foto.pausa ? "seguir" : "pausa"}">${m.foto.pausa ? "Seguir" : "Pausa"}</button><button class="btn" data-haz="saltar">Saltar</button><button class="btn" data-pleno>Pantalla completa</button>`;
    if (foto?.pausa !== m.foto.pausa) m.foto.pausa ? soltarPantalla() : pantallaEncendida();
    avisarMudo(m.mudo);
    foto = m.foto; pintarCuadro(document.getElementById("cuadro"), foto);
  } else elegir(m);
});
function avisarMudo(si) {
  const el = document.querySelector(".mudo");
  if (!si) return el?.remove();
  if (!el) document.body.insertAdjacentHTML("beforeend", `<p class="mudo" role="status">Sin sonido: haz un clic en la otra ventana de Box-E.</p>`);
}
function elegir({ aMedias, terminada }) {
  const k = `libre|${aMedias}|${terminada || ""}`;
  if (vista === k || (!terminada && vista.startsWith(`libre|${aMedias}|`))) return;
  vista = k; foto = null; soltarPantalla(); avisarMudo(false);
  $g.innerHTML = `<div class="elige"><h1>${terminada ? "Sesión terminada. Buen trabajo." : "¿Qué entrenamos?"}</h1>
    ${aMedias ? `<button class="btn principal" data-haz="retomar">Seguir: ${esc(aMedias)}</button>`
      : `<div class="rejilla">${cat.sesiones.map(s => `<button class="btn" data-haz="empezar" data-id="${s.id}"><b>${esc(s.nombre)}</b><small>${DISCIPLINAS[s.disciplina]} · ${Math.round(segundosDe(s) / 60)} min</small></button>`).join("")}</div>`}
    <button class="btn texto" data-pleno>Pantalla completa</button></div>`;
  $g.querySelector("button").focus();
}
function sinApp() {
  if (vista === "sola") return;
  vista = "sola"; foto = null; soltarPantalla(); avisarMudo(false);
  $g.innerHTML = `<div class="elige"><h1>Falta la otra ventana</h1><p>Deja Box-E abierta en este mismo navegador. El sonido sale de ella.</p><a class="btn principal" href="./" target="_blank">Abrir Box-E</a></div>`;
}
const haz = (que, id) => canal.enviar({ haz: que, id });
const pleno = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});

document.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.haz) haz(b.dataset.haz, b.dataset.id); else pleno(); });
document.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.toLowerCase() === "f") return pleno();
  if (foto && e.key === " ") { e.preventDefault(); return haz(foto.pausa ? "seguir" : "pausa"); }
  if (foto && e.key === "ArrowRight") return haz("saltar");
  if (!foto && /^Arrow/.test(e.key)) {   // mando de la tele: las flechas recorren los botones
    e.preventDefault();
    const bs = [...$g.querySelectorAll("button, a")], i = bs.indexOf(document.activeElement);
    bs[(i + (/Down|Right/.test(e.key) ? 1 : -1) + bs.length) % bs.length]?.focus();
  }
});
let quieto = 0;
const mover = () => { document.body.classList.remove("quieto"); clearTimeout(quieto); quieto = setTimeout(() => document.body.classList.add("quieto"), 4000); };
for (const ev of ["pointermove", "keydown", "pointerdown"]) addEventListener(ev, mover);
mover();
let cerrada = false;   // tras el adiós, ni un latido más: la app creería que sigue abierta
addEventListener("pagehide", () => { cerrada = true; canal.enviar({ adios: true }); });
addEventListener("pageshow", () => { cerrada = false; });

canal.enviar({ hola: true });
setInterval(() => { if (!cerrada) canal.enviar({ pulso: true }); }, 100);
setInterval(() => { if (cerrada) return; if (foto?.pausa || !foto) canal.enviar({ hola: true }); if (performance.now() - visto > 4000) sinApp(); }, 1000);
