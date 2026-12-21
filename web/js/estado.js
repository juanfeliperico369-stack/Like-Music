// Estado único de la aplicación. Las vistas lo leen; app.js lo cambia y repinta.
import { db } from './almacen.js';
import { analizar } from './identidad.js';
import { construirObras, desdePeriodo, resumir, seguirUnion } from './metricas.js';

export const AJUSTES_BASE = { tema: 'auto', periodo: '30', enLinea: true, uniones: {}, gustan: {}, listas: [], apps: {}, soloMusicaYT: true, spotifyId: '', repetir: 'no', azar: false };
export const S = { escuchas: [], pistas: [], catalogo: {}, ajustes: { ...AJUSTES_BASE }, externa: null, permisos: {}, busqueda: '', filtroBib: 'canciones' };

export async function cargarEstado() {
  const [escuchas, pistas, catalogo, ajustes] = await Promise.all([db.todas('escuchas'), db.todas('pistas'), db.todas('catalogo'), db.leer('varios', 'ajustes')]);
  S.escuchas = escuchas.sort((a, b) => a.t - b.t);
  S.pistas = pistas;
  S.catalogo = Object.fromEntries(catalogo.map((c) => [c.k, c]));
  S.ajustes = { ...AJUSTES_BASE, ...(ajustes || {}) };
}
export const guardarAjustes = () => db.guardar('varios', S.ajustes, 'ajustes');

let memo = { sello: '' };
let version = 0;
export const invalidar = () => { version++; };
/** Obras y resumen del periodo, con memoria para no recalcular en cada repintado. */
export function datos(periodo = S.ajustes.periodo) {
  const sello = `${version}|${periodo}|${S.escuchas.length}`;
  if (memo.sello !== sello) {
    const desde = desdePeriodo(periodo);
    const lista = desde ? S.escuchas.filter((e) => e.t >= desde) : S.escuchas;
    const obras = construirObras(lista, { catalogo: S.catalogo, uniones: S.ajustes.uniones });
    memo = { sello, obras, resumen: resumir(lista, obras, S.catalogo) };
  }
  return memo;
}
let memoTodo = { sello: '' };
export function todasLasObras() {
  const sello = `${version}|${S.escuchas.length}`;
  if (memoTodo.sello !== sello) memoTodo = { sello, obras: construirObras(S.escuchas, { catalogo: S.catalogo, uniones: S.ajustes.uniones }) };
  return memoTodo.obras;
}
export const obraDe = (e) => {
  const k = seguirUnion(analizar(e).obra, S.ajustes.uniones);
  if (k[0] !== '?' || todasLasObras().has(k)) return k;
  for (const o of todasLasObras().keys()) if (o.endsWith(k.slice(1))) return o;
  return k;
};
const comoEscucha = (p) => ({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' });
export const pistasDe = (k) => S.pistas.filter((p) => obraDe(comoEscucha(p)) === k);
export const obraDePista = (p) => obraDe(comoEscucha(p));

/** Añade escuchas sin repetir. Una misma escucha puede llegar por el celular y por el historial importado. */
let fila = Promise.resolve();
export function agregarEscuchas(nuevas) { const p = fila.then(() => sumarEscuchas(nuevas)); fila = p.catch(() => {}); return p; }
async function sumarEscuchas(nuevas) {
  const ids = new Set(S.escuchas.map((e) => e.id));
  const momentos = new Map();
  for (const e of S.escuchas) { const k = analizar(e).obra.split('|')[1]; let l = momentos.get(k); if (!l) momentos.set(k, l = []); l.push(e); }
  const entran = [];
  for (const e of nuevas) {
    if (ids.has(e.id)) continue;
    const k = analizar(e).obra.split('|')[1];
    const cerca = (momentos.get(k) || []).some((x) => x.via !== e.via && Math.abs(x.t - e.t) < 90000);
    if (cerca) continue;
    ids.add(e.id); entran.push(e);
  }
  if (entran.length) {
    await db.guardarVarias('escuchas', entran);
    S.escuchas = S.escuchas.concat(entran).sort((a, b) => a.t - b.t);
    invalidar();
  }
  return { entran: entran.length, repetidas: nuevas.length - entran.length };
}
