// Todo se guarda en el dispositivo (IndexedDB). Nada sale de aquí salvo las consultas al catálogo.
const NOMBRE = 'likemusic'; const VERSION = 1;
let promesa = null;
function abrir() {
  return promesa ||= new Promise((ok, mal) => {
    const p = indexedDB.open(NOMBRE, VERSION);
    p.onupgradeneeded = () => {
      const db = p.result;
      db.createObjectStore('escuchas', { keyPath: 'id' });
      db.createObjectStore('pistas', { keyPath: 'id' });
      db.createObjectStore('catalogo', { keyPath: 'k' });
      db.createObjectStore('varios');
    };
    p.onsuccess = () => { p.result.onversionchange = () => p.result.close(); ok(p.result); };
    p.onerror = () => { promesa = null; mal(p.error); };
  });
}
async function tx(almacen, modo, fn) {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const t = db.transaction(almacen, modo);
    const r = fn(t.objectStore(almacen));
    t.oncomplete = () => ok(r?.result);
    t.onerror = t.onabort = () => mal(t.error);
  });
}
export const db = {
  todas: (a) => tx(a, 'readonly', (s) => s.getAll()),
  leer: (a, k) => tx(a, 'readonly', (s) => s.get(k)),
  guardar: (a, v, k) => tx(a, 'readwrite', (s) => (k === undefined ? s.put(v) : s.put(v, k))),
  guardarVarias: (a, vs) => tx(a, 'readwrite', (s) => { for (const v of vs) s.put(v); }),
  borrar: (a, ks) => tx(a, 'readwrite', (s) => { for (const k of [].concat(ks)) s.delete(k); }),
  vaciar: (a) => tx(a, 'readwrite', (s) => s.clear()),
};
