// Estado único de la aplicación. Las vistas lo leen; app.js lo cambia y repinta.
import { fichaLimpia } from './ficha.js';
import { db } from './almacen.js';
import { analizar, cosecharAnalisis, sembrarAnalisis } from './identidad.js';
import { construirObras, desdePeriodo, resumir, seguirUnion } from './metricas.js';
import { claveDia } from './base.js';
import { sonidoAlDia } from './perfiles.js';
import { tramoAnterior } from './historia.js';

export const AJUSTES_BASE = { tema: 'propia', estetica: 'cosmos', marco: 'lamina', forma: 'propia', cara: 3, fotos: true, visto: 0, estilo: 3, periodo: '30', enLinea: true, uniones: {}, gustan: {}, vetos: {}, nombresL: {}, listas: [], apps: {}, soloMusicaYT: true, notas: {}, baul: {}, duelos: {}, sonido: null, radio: null, reconocer: true, karaoke: { voz: -24, mic: false }, amigos: [], videos: {}, despertar: [], parejo: false, repetir: 'no', azar: false, acto: null, actos: {}, trivia: null, deseos: {}, resumenes: {}, casa: '', contarIda: true, sentir: false, acceso: null, ejemplo: false, corteVisto: 0, desfases: {}, desfaseSalida: {}, teleCine: true, nitida: false, yo: {} };
export const S = { escuchas: [], pistas: [], catalogo: {}, ajustes: { ...AJUSTES_BASE }, externa: null, externas: [], salida: null, apps: [], fm: '', permisos: {}, busqueda: '', filtroBib: 'canciones' };

/** La primera 1.4.0 guardaba cada voto suelto; ahora es un marcador por versión. */
export const votosAlDia = (d) => Object.fromEntries(Object.entries(d || {}).map(([k, l]) => { if (!Array.isArray(l)) return [k, l]; const m = {}; for (const x of l) if (x?.version) { m[x.version] ||= { t: String(x.gana), n: 0 }; m[x.version].n++; } return [k, m]; }));
/** Hasta la 1.5 había conexión con Spotify y ListenBrainz: sus datos se quitan, también al abrir una copia vieja. */
export const radioAlDia = (r) => ({ favs: [], recientes: [], tiempo: {}, ...(r || {}) });
export function limpiarAjustes(a) { delete a.spotifyId; delete a.lb; if (a.yo) a.yo = fichaLimpia(a.yo); return a; }
const VERSION_A = typeof __VERSION__ === 'string' ? __VERSION__ : '';
/** Guarda lo analizado en un rato libre. Con otra versión de la app se analiza de nuevo, por si las reglas cambiaron. */
export async function guardarAnalisis(minimo = 40) { const l = cosecharAnalisis(minimo); if (l) await db.guardar('varios', { v: VERSION_A, l }, 'analisis').catch(() => {}); }
export async function cargarEstado() {
  const [escuchas, pistas, catalogo, ajustes, leido] = await Promise.all([db.todas('escuchas'), db.todas('pistas'), db.todas('catalogo'), db.leer('varios', 'ajustes'), db.leer('varios', 'analisis').catch(() => null)]);
  if (leido?.v === VERSION_A) sembrarAnalisis(leido.l);
  S.escuchas = escuchas.sort((a, b) => a.t - b.t);
  S.pistas = pistas;
  S.catalogo = Object.fromEntries(catalogo.map((c) => [c.k, c]));
  // La cara de la app cambió en la 3.0. Quien seguía con la de fábrica pasa a la nueva, una sola vez; quien había escogido otra se queda con la suya.
  if (ajustes && ajustes.cara !== 3) { ajustes.cara = 3; if (!ajustes.estetica || ajustes.estetica === 'vineta') { ajustes.estetica = 'cosmos'; S.estrena = true; } }
  S.ajustes = limpiarAjustes({ ...AJUSTES_BASE, ...(ajustes || {}) });
  // En el iPhone, un sonido retocado se calla al bloquear la pantalla: allá se enciende a mano.
  S.ajustes.duelos = votosAlDia(S.ajustes.duelos); S.ajustes.sonido = sonidoAlDia(S.ajustes, !/iPhone|iPad|iPod/.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)); S.ajustes.karaoke = { voz: -24, ...(S.ajustes.karaoke || {}) }; S.ajustes.amigos ||= []; S.ajustes.radio = radioAlDia(S.ajustes.radio);
  if (window.LM_ENLACE) S.ajustes.enLinea = false;
  // Desde la 1.6 la luz la pone la estética. «Oscuro» era lo que venía puesto; quien escogió claro o el sistema lo conserva.
  if (ajustes && !(ajustes.estilo >= 3)) { if (S.ajustes.tema === 'oscuro' || !ajustes.estilo) S.ajustes.tema = 'propia'; S.ajustes.estilo = 3; await guardarAjustes(); }
}
/** cuenta.js se engancha aquí para saber que hay algo nuevo por guardar en la cuenta. */
export const ENGANCHE = { cambio() {} };
export const guardarAjustes = () => { ENGANCHE.cambio(); return db.guardar('varios', S.ajustes, 'ajustes'); };

let memo = {};
let version = 0;
export const invalidar = () => { version++; };
/** Obras y resumen del periodo, con memoria para no recalcular en cada repintado. */
export function datos(periodo = S.ajustes.periodo, fuente = '') {
  // El día entra en el sello: pasada la medianoche, «7 días» ya es otro tramo.
  const sello = `${version}|${S.escuchas.length}|${claveDia(Date.now())}`;
  if (memo.sello !== sello) memo = { sello };
  const cual = fuente ? `${periodo}@${fuente}` : periodo;
  if (!memo[cual]) {
    const desde = desdePeriodo(periodo);
    const lista = desde || fuente ? S.escuchas.filter((e) => e.t >= desde && (!fuente || e.f === fuente)) : S.escuchas;
    const obras = !desde && !fuente ? todasLasObras() : construirObras(lista, { catalogo: S.catalogo, uniones: S.ajustes.uniones });
    memo[cual] = { obras, resumen: resumir(lista, obras, S.catalogo) };
  }
  return memo[cual];
}
/** De dónde has escuchado alguna vez, de más a menos. */
export function fuentesOidas() { datos(); return memo.fuentes ||= [...S.escuchas.reduce((m, e) => (e.s ? m : m.set(e.f, (m.get(e.f) || 0) + 1)), new Map())].sort((a, b) => b[1] - a[1]); }
/** Totales del tramo anterior, o null si la historia no alcanza a cubrirlo entero. */
export function resumenAnterior(fuente = '') {
  const p = S.ajustes.periodo; datos(p); const k = `antes-${p}@${fuente}`;
  if (memo[k] === undefined) {
    const t = tramoAnterior(p); memo[k] = null;
    if (t && S.escuchas[0]?.t <= t[0]) { const l = S.escuchas.filter((e) => e.t >= t[0] && e.t < t[1] && (!fuente || e.f === fuente)); const r = { n: 0, ms: 0 }; const cs = new Set(); for (const e of l) { r.ms += e.d || 0; if (!e.s) { r.n++; cs.add(obraDe(e)); } } r.canciones = cs.size; if (r.n) memo[k] = r; }
  }
  return memo[k];
}
let memoTodo = { sello: '' };
export function todasLasObras() {
  const sello = `${version}|${S.escuchas.length}`;
  if (memoTodo.sello !== sello) memoTodo = { sello, obras: construirObras(S.escuchas, { catalogo: S.catalogo, uniones: S.ajustes.uniones }) };
  return memoTodo.obras;
}
export const obraDe = (e) => {
  const k = seguirUnion(analizar(e).obra, S.ajustes.uniones);
  if (k[0] !== '?') return k; const obras = todasLasObras(); if (obras.has(k)) return k;
  if (!memoTodo.colas) { memoTodo.colas = new Map(); for (const o of obras.keys()) { const c = o.slice(o.indexOf('|')); if (!memoTodo.colas.has(c)) memoTodo.colas.set(c, o); } }
  return memoTodo.colas.get(k.slice(1)) || k;
};
/** Cada archivo guarda su ficha: preguntar por él mil veces no lo analiza mil veces. */
const fichas_ = new WeakMap();
const comoEscucha = (p) => { let e = fichas_.get(p); if (!e || e.ti !== p.ti || e.ar !== p.ar || e.al !== p.al) fichas_.set(p, e = { ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return e; };
/** Los archivos de cada canción, en un índice que se arma una vez. Antes cada pregunta recorría la biblioteca entera: con miles de canciones la app se congelaba. */
let porCancion = {};
function losArchivos() {
  if (porCancion.p !== S.pistas || porCancion.c !== S.pistas.length || porCancion.v !== version || porCancion.n !== S.escuchas.length) { const m = new Map(); for (const p of S.pistas) { const k = obraDe(comoEscucha(p)); const l = m.get(k); if (l) l.push(p); else m.set(k, [p]); } porCancion = { p: S.pistas, c: S.pistas.length, v: version, n: S.escuchas.length, m }; }
  return porCancion.m;
}
export const pistasDe = (k) => losArchivos().get(k)?.slice() || [];
export const obraDePista = (p) => obraDe(comoEscucha(p));

/** La misma escucha contada por dos caminos. ListenBrainz a veces anota la hora en que terminó, no en la que empezó. */
export function mismaEscucha(a, b) {
  if (a.via === b.via) return false;
  const cerca = (x, y) => Math.abs(x - y) < 90000; if (cerca(a.t, b.t)) return true;
  return (a.via === 'lb' && cerca(b.t + (b.d || b.dur || 0), a.t)) || (b.via === 'lb' && cerca(a.t + (a.d || a.dur || 0), b.t));
}
/** Añade escuchas sin repetir. Una misma escucha puede llegar por el celular y por el historial importado. */
let fila = Promise.resolve();
export function agregarEscuchas(nuevas) { const p = fila.then(() => sumarEscuchas(nuevas)); fila = p.catch(() => {}); return p; }
async function sumarEscuchas(nuevas) {
  const ids = new Set(S.escuchas.map((e) => e.id));
  const momentos = new Map();
  for (const e of S.escuchas) { const k = analizar(e).obra.split('|')[1]; let l = momentos.get(k); if (!l) momentos.set(k, l = []); l.push(e); }
  const entran = []; const gemelas = [];
  for (const e of nuevas) {
    if (ids.has(e.id)) continue;
    const k = analizar(e).obra.split('|')[1];
    const cerca = (momentos.get(k) || []).find((x) => mismaEscucha(x, e));
    if (cerca) { gemelas.push([e, cerca]); continue; }
    ids.add(e.id); entran.push(e);
  }
  if (entran.length) {
    await db.guardarVarias('escuchas', entran);
    S.escuchas = S.escuchas.concat(entran).sort((a, b) => a.t - b.t);
    invalidar(); ENGANCHE.cambio();
  }
  return { entran: entran.length, repetidas: nuevas.length - entran.length, gemelas };
}

/** Lo que la persona pidió no volver a oír solo: una canción, o todo lo de un artista. Si la escoge ella misma, sí suena. */
/** De qué género es una canción, para no poner un género entero. Lo llena generos.js. */
export const GENERO_DE = { de: () => '' };
export const vetada = (k) => { const v = S.ajustes.vetos; if (!v) return false; if (v[k] || v[String(k).split('|')[0]]) return true; for (const x in v) if (x.startsWith('g:')) { const g = GENERO_DE.de(k); return !!g && !!v[`g:${g}`]; } return false; };
export function vetar(k, si) { const v = S.ajustes.vetos ||= {}; if (si) v[k] = Date.now(); else delete v[k]; return guardarAjustes(); }
