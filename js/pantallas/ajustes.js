/* Box-E · ajustes, copias, avisos de salud, privacidad y ayuda para la tele. Textos adaptados de Dominada. */
import * as DB from "../datos/db.js";
import { copia, leerCopia, estadoInicial, PREPARA } from "../datos/estado.js";
import { carga, publicar, sobre } from "../datos/suite.js";
import { prepararSonido, sonar } from "../medios/sonido.js";
import { prepararVoz, decir, vozActual, alCambiarVoces } from "../medios/voz.js";
import { A, VERSION_APP, esc, hoy, guardarEstado, pantalla, ir, aviso, conRaton } from "../comun.js";

const grupo = (campo, opciones) => `<div class="sens" role="group">${opciones.map(([v, n]) => { const on = A.estado.config[campo] === v; return `<button type="button" data-acc="config" data-campo="${campo}" data-valor='${JSON.stringify(v)}' class="${on ? "on" : ""}" aria-pressed="${on}">${n}</button>`; }).join("")}</div>`;
const estadoVoz = () => { const v = vozActual(); return !v ? "Este dispositivo no tiene voz en español. La campana y la pantalla siguen funcionando." : v.localService ? `Voz: ${v.name}. Funciona sin conexión.` : `Voz: ${v.name}. Necesita internet: tu navegador envía fuera las frases que va a decir.`; };

export const vAjustes = () => `<header class="cab"><h1>Tus <em>ajustes</em></h1></header>
  <section><h2>Tu guardia</h2>${grupo("guardia", [["izquierda", "Izquierda delante"], ["derecha", "Derecha delante"]])}<p class="nota">Si eres diestro, lo normal es la izquierda delante. Cada asalto empieza así.</p></section>
  <section><h2>Voz</h2>${grupo("voz", [["todo", "Mucha"], ["poco", "Poca"], ["nada", "Nada"]])}<p class="nota">Poca: solo los cambios de asalto y las órdenes de pies, sin consejos.</p><p class="nota" id="voz">${esc(estadoVoz())}</p></section>
  <section><h2>Campana</h2>${grupo("campana", [[true, "Sí"], [false, "No"]])}<button class="btn" data-acc="probar">Probar campana y voz</button><p class="nota">En iPhone, quita el modo silencio.</p></section>
  <section><h2>Tiempo para colocarte</h2>${grupo("prepara", PREPARA.map(s => [s, `${s} s`]))}<p class="nota">Desde que pulsas Empezar, para ponerte los guantes y soltar el móvil.</p></section>
  <section><h2>Tele o pantalla</h2><a class="btn" href="#tele">Cómo verlo en grande</a></section>
  <section><h2>Tus datos</h2><p class="nota">Todo está guardado solo en este dispositivo. Haz una copia de vez en cuando.</p><p class="nota" id="persist"></p>
    <button class="btn" data-acc="exportar">Descargar copia de seguridad</button>
    <label class="btn">Restaurar una copia<input type="file" accept="application/json,.json" data-importar hidden></label>
    <button class="btn peligro" data-acc="borrar-todo">Borrar todo y empezar de cero</button></section>
  <section><h2>Plato</h2><p class="nota">Box-E le cuenta a Plato, tu nutricionista, cuánto boxeas, para que tu comida lo tenga en cuenta. Si las dos apps están en este navegador, pasa solo. En otro móvil, o en iPhone con las apps instaladas, usa el archivo.</p><button class="btn" data-acc="exportar-plato">Descargar entrenos para Plato</button></section>
  <section class="enlaces"><a class="solo-web" href="landing/#instalar">Instalar Box-E</a><a href="#salud">Avisos de salud</a><a href="#privacidad">Privacidad</a></section>
  <p class="nota centro">Box-E · versión ${VERSION_APP}</p>`;

export async function alEntrarAjustes() {
  alCambiarVoces(() => { const el = document.getElementById("voz"); if (el) el.textContent = estadoVoz(); });
  const p = await DB.pedirPersistencia(), el = document.getElementById("persist");
  if (el) el.textContent = p ? "✓ El navegador no borrará estos datos aunque falte espacio." : "El navegador podría borrar los datos si le falta espacio: instala la app y haz copias.";
}

const saludHTML = `<p>Box-E propone entrenos generales. No sabe cómo estás de salud y no sustituye a un médico, un fisioterapeuta o un entrenador.</p>
  <h3>Consulta antes de empezar si…</h3><ul class="puntos-l">
    <li>tienes un problema de corazón, la tensión alta u otra enfermedad que te estén tratando</li>
    <li>te duele el pecho, te mareas o te desmayas, en reposo o al hacer esfuerzo</li>
    <li>tienes una lesión en manos, muñecas, hombros, rodillas o tobillos, o te han operado hace poco</li>
    <li>estás embarazada o has dado a luz hace poco</li>
    <li>tienes dudas, por ejemplo si llevas años sin hacer ejercicio</li></ul>
  <h3>Mientras entrenas</h3><ul class="puntos-l">
    <li><b>Para</b> si notas un dolor agudo, mareo o falta de aire que no es normal en ti.</li>
    <li><b>Dolor u opresión en el pecho, o un desmayo:</b> para y llama a emergencias (112 en España y en la Unión Europea).</li>
    <li><b>Despeja el suelo</b> y deja sitio alrededor: vas a moverte y girar sin mirar.</li>
    <li>En el saco, usa vendas y guantes.</li>
    <li>Los menores, con el permiso y la supervisión de un adulto.</li></ul>`;
const volver = () => (A.estado ? `<a href="#ajustes">← Ajustes</a>` : `<a href="#alta">← Volver</a>`);
export const vAlta = () => `<header class="cab"><h1>Box-E</h1><p class="sub grande">Boxeo por asaltos, <em>con voz y campana.</em></p></header>
  <section class="tarjeta legal"><h2>Antes de entrenar</h2>${saludHTML}</section>
  <button class="btn principal" data-acc="entrar">Entendido</button><p class="nota centro">Sin cuenta. Tus datos se quedan aquí. <a href="#privacidad">Privacidad</a></p>
  <p class="nota centro solo-web"><a href="landing/#instalar">Cómo instalarla</a></p>`;
export const vSalud = () => `<header class="cab"><p class="fecha">${volver()}</p><h1>Antes de entrenar</h1></header><section class="tarjeta legal">${saludHTML}</section>`;
export const vPrivacidad = () => `<header class="cab"><p class="fecha">${volver()}</p><h1>Privacidad</h1><p class="sub">Lo que entrenas se queda en este dispositivo. No hay cuenta, ni anuncios, ni estadísticas de uso.</p></header>
  <section class="tarjeta legal"><h3>Qué se guarda</h3><p>Tus ajustes y tus entrenos: fecha, asaltos, tiempos, cómo ha ido y si marcaste molestias. Están en este navegador. Quien hace la app no los recibe.</p>
    <h3>Cámara y micrófono</h3><p>Esta versión no los usa.</p>
    <h3>La voz</h3><p>La pone tu dispositivo. La app elige una que funcione sin conexión; si no hay ninguna en español, el navegador puede usar una por internet y enviarle la frase que va a decir. En Ajustes ves cuál se usa y puedes quitarla.</p>
    <h3>La pantalla grande</h3><p>Son dos ventanas del mismo navegador. Lo que se pasan no sale del equipo.</p>
    <h3>Otras apps</h3><p>Box-E deja en este navegador un resumen de tus entrenos para Plato: día, tipo, minutos, asaltos e intensidad. Las molestias no van. También lee de Plato si tienes carrera o pierna fuerte cerca. Nada de eso sale del dispositivo, salvo que envíes tú el archivo. Las apps que están en la misma dirección web que Box-E podrían, por cómo funcionan los navegadores, leer lo que guarda.</p>
    <h3>Internet</h3><p>La app se conecta solo para descargarse y actualizarse. Está alojada en GitHub Pages, que, como cualquier web, ve la dirección IP desde la que entras.</p>
    <h3>Tus copias</h3><p>Las creas tú y decides dónde van. No están cifradas.</p></section>`;

export const vTele = () => `<header class="cab"><p class="fecha"><a href="#ajustes">← Ajustes</a></p><h1>Verlo <em>en grande</em></h1></header>
  <section class="tarjeta legal"><h3>En el PC</h3><p>Abre Box-E en Chrome o Edge y pulsa «Abrir pantalla grande». Lleva esa ventana a la tele o al otro monitor y ponla a pantalla completa. Con Chromecast, usa «Transmitir» en el menú de Chrome. Desde ella puedes elegir entreno, pausar y saltar.</p>
    ${conRaton() ? `<button class="btn principal" data-acc="tele">Abrir pantalla grande</button>` : ""}
    <p class="nota">Teclado: espacio para pausar y seguir, flecha derecha para saltar y, en la pantalla grande, F para pantalla completa.</p>
    <h3>Con el móvil</h3><p>Comparte la pantalla con la tele (Smart View o Enviar pantalla en Android, Duplicar pantalla en iPhone) y gira el móvil: la vista se adapta a lo ancho. Se controla desde el móvil.</p>
    <h3>En la propia tele</h3><p>Si tu tele tiene navegador, abre Box-E en él. Los entrenos que hagas ahí se guardan en la tele, no en el móvil.</p></section>`;

async function descargar(datos, nombre, titulo = "Copia de Box-E") {
  const archivo = new File([JSON.stringify(datos, null, 1)], nombre, { type: "application/json" });
  if (!conRaton() && navigator.canShare?.({ files: [archivo] })) {
    try { return await navigator.share({ files: [archivo], title: titulo }); } catch (e) { if (e.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(archivo);
  Object.assign(document.createElement("a"), { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export async function importar(input) {
  const archivo = input.files[0]; input.value = "";
  if (!archivo) return;
  let datos;
  try { datos = leerCopia(JSON.parse(await archivo.text())); }
  catch (e) { return alert(e instanceof SyntaxError ? "Este archivo no es una copia de Box-E." : e.message); }
  if (!confirm(`La copia tiene ${datos.sesiones.length} entrenos. Sustituirá a los ${A.sesiones.length} de ahora. ¿Seguir?`)) return;
  try { await DB.restaurar(datos); } catch { return alert("No se ha podido guardar la copia. Tus datos no han cambiado."); }
  location.reload();
}
export const accionesAjustes = {
  entrar: async () => { A.estado = estadoInicial(); await guardarEstado(); DB.pedirPersistencia(); ir("hoy"); },
  config: el => { const { campo, valor } = el.dataset; A.estado.config[campo] = JSON.parse(valor); guardarEstado(); const y = scrollY; pantalla.pintar(); scrollTo(0, y); [...document.querySelectorAll(`[data-campo="${campo}"]`)].find(b => b.dataset.valor === valor)?.focus(); },
  probar: () => { prepararSonido(); prepararVoz(); setTimeout(() => decir(A.estado.config.voz === "nada" ? "" : "Asalto uno. Manos arriba.", { espera: sonar("campana1", A.estado.config.campana) }), 150); },
  exportar: async () => descargar(copia(A.estado, await DB.sesiones(), VERSION_APP, new Date().toISOString()), `boxe-copia-${hoy()}.json`),
  "exportar-plato": () => descargar(sobre(carga(A.sesiones, hoy()), VERSION_APP, hoy(), new Date().toISOString()), `boxe-entrenos-${hoy()}.json`, "Entrenos de Box-E"),
  "borrar-todo": async () => { if (!confirm("Se borrarán tus ajustes y todos tus entrenos de este dispositivo. No se puede deshacer. ¿Seguir?")) return; await DB.borrarTodo(); await publicar(null, [], VERSION_APP, hoy()); location.hash = ""; location.reload(); }
};
