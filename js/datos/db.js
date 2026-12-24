/* Box-E · almacenamiento en el móvil (IndexedDB). Base "boxe", separada de las demás apps aunque compartan dominio.
   - kv: claves sueltas ("estado", "borrador")
   - sesiones: una por entreno, clave id, índice por fecha
   Adaptado de js/db.js de Dominada (versión 12). */
const NOMBRE = "boxe", VERSION_DB = 1;
let dbp = null;

function abrir() {
  return dbp ||= new Promise((ok, mal) => {
    const req = indexedDB.open(NOMBRE, VERSION_DB);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
      if (!db.objectStoreNames.contains("sesiones")) db.createObjectStore("sesiones", { keyPath: "id" }).createIndex("fecha", "fecha");
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => { dbp = null; mal(req.error); };
  });
}

async function tx(almacenes, modo, fn) {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const t = db.transaction(almacenes, modo);
    let r;
    t.oncomplete = () => ok(r?.result);
    t.onabort = () => mal(t.error || new Error("No se han podido guardar los datos. Los anteriores siguen igual."));
    try { r = fn(...almacenes.map(a => t.objectStore(a))); } catch (e) { t.abort(); mal(e); }
  });
}

export const leer = clave => tx(["kv"], "readonly", s => s.get(clave));
export const guardar = (clave, valor) => tx(["kv"], "readwrite", s => s.put(valor, clave));
export const borrar = clave => tx(["kv"], "readwrite", s => s.delete(clave));
export const sesiones = () => tx(["sesiones"], "readonly", s => s.getAll());
export const guardarSesion = sesion => tx(["sesiones"], "readwrite", s => s.put(sesion));
export const borrarSesion = id => tx(["sesiones"], "readwrite", s => s.delete(id));
/** Guarda el entreno y quita el que estaba a medias, las dos cosas o ninguna. */
export const terminarSesion = sesion => tx(["kv", "sesiones"], "readwrite", (kv, ses) => { ses.put(sesion); kv.delete("borrador"); });
/** Sustituye todo. Recibe lo que devuelve leerCopia (estado.js), ya comprobado. */
export const restaurar = ({ estado, sesiones: lista }) => tx(["kv", "sesiones"], "readwrite", (kv, ses) => {
  kv.clear(); ses.clear(); kv.put(estado, "estado"); for (const s of lista) ses.put(s);
});
export const borrarTodo = () => tx(["kv", "sesiones"], "readwrite", (kv, ses) => { kv.clear(); ses.clear(); });

/** Pide al navegador que no borre los datos aunque falte espacio. */
export async function pedirPersistencia() {
  try {
    if (!navigator.storage?.persist) return false;
    return (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch { return false; }
}
