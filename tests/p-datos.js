import * as E from "../js/datos/estado.js";
import * as M from "../js/motor/linea.js";
import * as F from "../js/datos/fechas.js";
import * as S from "../js/datos/suite.js";
import { elegirVoz } from "../js/medios/voz.js";

export default ({ t, falla, cat }) => {
  const sesion = cat.sesiones[0], b = { id: "a1", fecha: "2027-01-14", inicio: "2027-01-14T18:30:00.000Z", sesion, semilla: 7, prepara: 10 };
  const linea = M.compilar(sesion, { ...cat, prepara: 10, semilla: 7 });
  const hecha = E.nuevaSesion(b, linea, M.resumen(linea, M.avanzar(linea, M.nueva(linea), 500000)[0]));
  const buena = () => JSON.parse(JSON.stringify(E.copia(E.estadoInicial(), [hecha, { ...hecha, id: "a2", sensacion: "duro", molestias: true }], 1, "2027-01-15T10:00:00.000Z")));
  const con = fn => { const c = buena(); fn(c); return c; };

  t("copia buena, ida y vuelta", JSON.stringify(E.leerCopia(buena()).sesiones) === JSON.stringify(buena().sesiones));
  for (const x of [null, 5, [], {}, { app: "dominada", estado: {} }, { esquema: "boxe.copia.v1" }]) falla("no es una copia", () => E.leerCopia(x), "no es una copia");
  for (const fn of [c => { c.formato = 2; }, c => { c.esquema = "boxe.copia.v2"; }, c => { c.estado.version = 9; }]) falla("copia más nueva", () => E.leerCopia(con(fn)), "más nueva");
  const danos = [c => { c.estado.config.voz = "gritos"; }, c => { c.estado.config = null; }, c => { delete c.sesiones; }, c => { c.sesiones[1].fecha = "2027-02-31"; }, c => { c.sesiones[1].disciplina = "toString"; },
    c => { c.sesiones[1].asaltos = []; }, c => { c.sesiones[1].asaltos[0].segundos = -1; }, c => { c.sesiones[1].asaltos[0].segundos = null; }, c => { c.sesiones[1].sensacion = "mal"; }, c => { c.sesiones[1].id = "a1"; }, c => { c.sesiones[0] = null; }, c => { c.sesiones[1].segundosTotales = "20"; }, c => { c.sesiones[1].nombre = {}; }, c => { c.sesiones[1].inicio = "ayer"; }];
  danos.forEach((fn, i) => falla(`copia dañada ${i}`, () => E.leerCopia(con(fn)), "Tus datos no han cambiado"));

  t("estado vacío", E.abrirEstado(undefined) === null);
  const e = E.abrirEstado({ version: 1, config: { voz: "poco", prepara: 999, guardia: "derecha" }, libre: { asaltos: 99, segundos: 120, descanso: 7, disciplina: "saco", otra: 1 } });
  t("lo malo vuelve a su sitio y lo bueno se queda", e.config.voz === "poco" && e.config.prepara === 10 && e.config.guardia === "derecha" && e.libre.asaltos === 3 && e.libre.segundos === 120 && e.libre.descanso === 60 && e.libre.disciplina === "saco" && !("otra" in e.libre));

  const marcha = M.avanzar(linea, M.nueva(linea), 300000)[0];
  t("entreno a medias", E.abrirBorrador({ ...b, marcha }, cat)?.id === "a1");
  t("a medias dañado", [null, {}, { ...b }, { ...b, marcha: { t: 1, hechos: [] } }, { ...b, marcha, semilla: -1 }, { ...b, marcha, prepara: 11 }, { ...b, marcha, sesion: {} }, { ...b, marcha, sesion: { ...sesion, disciplina: "x" } }].every(x => E.abrirBorrador(x, cat) === null));

  t("semana", JSON.stringify(E.semana([hecha, { ...hecha, fecha: "2027-01-04" }], "2027-01-11")) === JSON.stringify({ sesiones: 1, asaltos: hecha.asaltos.length, minutos: Math.round(hecha.segundosTrabajo / 60) }));
  /* Conexión con Plato */
  const ses = (fecha, x = {}) => ({ ...hecha, fecha, segundosTotales: 1200, segundosTrabajo: 720, ...x }), h = "2027-01-14";
  const c = S.carga([ses(h, { sensacion: "duro", molestias: true, disciplina: "saco" }), ses("2027-01-10"), ses("2026-12-01"), ses("2027-01-13", { segundosTotales: 40 })], h);
  t("plato: las cuatro semanas, en orden y sin lo que no llega al minuto", c.map(x => x.fecha).join() === "2027-01-10,2027-01-14");
  t("plato: tipo, minutos e intensidad", c[1].tipo === "saco" && c[1].minutos === 20 && c[1].minutosTrabajo === 12 && c[1].intensidad === "dura" && c[1].estado === "realizada");
  t("plato: ni molestias ni sensación", !/molestia|sensacion|duro/.test(JSON.stringify(c)));
  const con3 = (...is) => S.intensidadDe({ sensacion: null, asaltos: is.map(intensidad => ({ intensidad })) });
  t("plato: intensidad por los asaltos", con3("suave", "suave") === "suave" && con3("suave", "dura") === "dura" && con3("suave", "media", "dura") === "media" && con3(undefined) === "media");
  const sem = S.leerSemana({ esquema: "plato.semana.v1", datos: [{ fecha: h, carrera: "no", evita_pierna: true }, { fecha: "2027-01-15", carrera: "larga", evita_pierna: true }, { fecha: "ayer" }, null] });
  t("plato: lee la semana y descarta lo raro", Object.keys(sem).length === 2 && Object.keys(S.leerSemana({ esquema: "otra", datos: [] })).length === 0);
  t("plato: aconseja antes y el día de la tirada larga", /Mañana tienes tirada larga/.test(S.consejo(sem, h)) && /Hoy tienes tirada larga/.test(S.consejo(sem, "2027-01-15")));
  t("plato: avisa tras pierna fuerte, y si no hay nada, calla", /pierna fuerte/.test(S.consejo({ "2027-01-13": { piernaDura: true } }, h)) && S.consejo({}, h) === null);

  t("lunes", F.lunesDe("2027-01-17") === "2027-01-11" && F.lunesDe("2027-01-11") === "2027-01-11" && F.lunesDe("2027-01-01") === "2026-12-28");
  t("fechas", F.esFecha("2028-02-29") && !F.esFecha("2027-02-29") && !F.esFecha("2027-1-1"));
  const v = (lang, localService) => ({ lang, localService });
  t("voz: primero la local de España", elegirVoz([v("en-US", true), v("es-ES", false), v("es-MX", true), v("es_ES", true)]).lang === "es_ES");
  t("voz: antes una local de otro país que una en línea", elegirVoz([v("es-ES", false), v("es-MX", true)]).lang === "es-MX");
  t("voz: ninguna en español", elegirVoz([v("en-US", true), v("est-EE", true)]) === null);
};
