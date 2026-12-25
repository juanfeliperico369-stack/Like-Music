// Lo que cuentan las escuchas a lo largo del tiempo: comparar periodos, hitos, recuerdos, mezclas, el Corte y el calendario.
// Funciones puras: reciben los datos y no tocan el estado. Se prueban en Node.
import { claveDia, sumar, mayores } from './base.js';
import { llaveAlbum } from './identidad.js';
import { desdePeriodo, fechaDeClave, porEscuchas } from './metricas.js';

const DIA = 86400000;

/** Tramo igual de largo justo antes del periodo. «Este año» se compara con las mismas fechas del año pasado. */
export function tramoAnterior(p, ahora = Date.now()) {
  if (p === 'todo') return null;
  const desde = desdePeriodo(p, ahora);
  if (p === 'anio') { const a = new Date(desde); const b = new Date(ahora); a.setFullYear(a.getFullYear() - 1); b.setFullYear(b.getFullYear() - 1); return [a.getTime(), b.getTime()]; }
  return [desde - (ahora - desde), desde];
}
/** Cambio en porcentaje, o null si no hay con qué comparar. */
export const cambio = (hoy, antes) => (antes > 0 ? Math.round(((hoy - antes) / antes) * 100) : null);

const METAS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
/** Hitos recién cumplidos (últimos 7 días) y los que están a tres escuchas o menos. */
export function hitos(obras, ahora = Date.now()) {
  const cumplidos = []; const cerca = [];
  for (const o of obras.values()) {
    const meta = METAS.filter((m) => m <= o.n).pop();
    if (meta >= 25 && ahora - o.ultima < 7 * DIA) {
      let suma = 0;
      for (const d of [...o.dias.keys()].sort((a, b) => a - b)) { suma += o.dias.get(d); if (suma >= meta) { if (ahora - fechaDeClave(d) < 7 * DIA) cumplidos.push({ o, meta }); break; } }
    }
    const sigue = METAS.find((m) => m > o.n);
    if (sigue >= 25 && sigue - o.n <= 3 && ahora - o.ultima < 60 * DIA) cerca.push({ o, meta: sigue, faltan: sigue - o.n });
  }
  return { cumplidos: cumplidos.sort((a, b) => b.meta - a.meta), cerca: cerca.sort((a, b) => b.meta - a.meta || a.faltan - b.faltan) };
}

/** Qué sonaba este mismo día en años anteriores: la canción más repetida de cada uno. */
export function comoHoy(obras, ahora = Date.now()) {
  const hoy = claveDia(ahora); const r = [];
  for (let a = 1; a <= 20; a++) {
    const dia = hoy - a * 10000; let mejor = null;
    for (const o of obras.values()) { const n = o.dias.get(dia); if (n && (!mejor || n > mejor.n)) mejor = { o, n, dia, hace: a }; }
    if (mejor) r.push(mejor);
  }
  return r;
}

export const MEZCLAS = {
  repeticion: { n: 'En repetición', d: 'Lo que más suena estas dos semanas' },
  olvidadas: { n: 'Olvidadas', d: 'Te gustaban y llevas tres meses sin oírlas' },
  hora: { n: 'Para esta hora', d: 'Lo que sueles poner a esta hora del día' },
  nuevas: { n: 'Recién llegadas', d: 'Entraron a tu vida este mes y volviste a ellas' },
  siempre: { n: 'Las de siempre', d: 'Te acompañan mes tras mes' },
  ineditas: { n: 'Sin estrenar', d: 'Están en tus archivos y nunca las has oído' },
};
const TOPE_MEZCLA = 40;
/** Listas que se arman solas. Devuelve llaves de obra. @param {string[]} enArchivos llaves con archivo propio */
export function mezcla(id, obras, enArchivos = [], ahora = Date.now()) {
  const todas = porEscuchas(obras); const hoyMenos = (d) => claveDia(ahora - d * DIA);
  const reciente = (o, d) => { const desde = hoyMenos(d); let n = 0; for (const [k, v] of o.dias) if (k >= desde) n += v; return n; };
  const por = (f, min = 1) => todas.map((o) => [o.k, f(o)]).filter((x) => x[1] >= min).sort((a, b) => b[1] - a[1]).slice(0, TOPE_MEZCLA).map((x) => x[0]);
  switch (id) {
    case 'repeticion': return por((o) => reciente(o, 13), 2);
    case 'olvidadas': return por((o) => (ahora - o.ultima > 90 * DIA ? o.n : 0), 5);
    case 'hora': { const h = new Date(ahora).getHours(); return por((o) => o.horas[(h + 23) % 24] + o.horas[h] + o.horas[(h + 1) % 24], 2); }
    case 'nuevas': return por((o) => (ahora - o.primera < 30 * DIA ? o.n : 0), 2);
    case 'siempre': return por((o) => new Set([...o.dias.keys()].map((k) => Math.floor(k / 100))).size, 4);
    case 'ineditas': return enArchivos.filter((k) => !obras.get(k)?.n);
    default: return [];
  }
}

/** Colección: qué ediciones del catálogo ya escuchaste de una canción. */
export function coleccion(o, cat) {
  const oidas = new Map(); for (const v of o?.versiones || []) if (v.album) sumar(oidas, llaveAlbum(v.album), v.n);
  const vistas = new Set(); const lista = [];
  for (const e of cat?.ediciones || []) { const k = llaveAlbum(e.t); if (vistas.has(k)) continue; vistas.add(k); lista.push({ ...e, n: oidas.get(k) || 0 }); }
  return { lista, oidas: lista.filter((e) => e.n).length };
}

/** El mes en semanas que empiezan el lunes. Los huecos del principio van en null. */
export function mesDe(dias, anio, mes) {
  const primero = new Date(anio, mes, 1); const celdas = new Array((primero.getDay() + 6) % 7).fill(null); let total = 0; let max = 0;
  for (let d = 1; d <= new Date(anio, mes + 1, 0).getDate(); d++) { const k = anio * 10000 + (mes + 1) * 100 + d; const n = dias.get(k) || 0; total += n; max = Math.max(max, n); celdas.push({ k, d, n }); }
  return { celdas, total, max };
}

// Las rocas del Corte: cómo se formó tu música. Gana la primera que se cumple con más fuerza.
export const ROCAS = {
  geoda: { n: 'Geoda', d: 'Por fuera, una canción; por dentro, muchas caras. Buscas la versión en vivo, el remix o la remasterizada.' },
  fosil: { n: 'Fósil', d: 'Tu música viene de muy abajo. Lo que guardas ya pasó la prueba del tiempo.' },
  obsidiana: { n: 'Obsidiana', d: 'Oscura y brillante: tu música se forma de noche.' },
  arenisca: { n: 'Arenisca', d: 'Miles de granos distintos. Pocas canciones se repiten porque siempre hay otra por conocer.' },
  basalto: { n: 'Basalto', d: 'Compacta y firme. Cuando una canción te gusta, te quedas con ella.' },
  granito: { n: 'Granito', d: 'Una mezcla pareja: algo nuevo, algo conocido, a toda hora.' },
};
export function capitulos(r, todas, desde, catalogo = {}) {
  const parte = (n) => n / (r.n || 1);
  const nuevas = r.lista.filter((o) => (todas.get(o.k)?.primera ?? o.primera) >= desde);
  let obsesion = null; for (const o of r.lista) for (const [dia, n] of o.dias) if (n >= 3 && (!obsesion || n > obsesion.n)) obsesion = { o, dia, n };
  let conAnio = 0; let suma = 0; for (const o of r.lista) { const a = catalogo[o.k]?.anio; if (a) { conAnio += o.n; suma += a * o.n; } }
  const anio = parte(conAnio) >= 0.3 ? Math.round(suma / conAnio) : 0;
  const noche = parte([22, 23, 0, 1, 2, 3, 4].reduce((s, h) => s + r.horas[h], 0));
  const otras = parte([...r.familias].filter(([f]) => f !== 'original').reduce((s, x) => s + x[1], 0));
  const cinco = parte(r.lista.slice(0, 5).reduce((s, o) => s + o.n, 0));
  // Cada puntaje vale 1 cuando el rasgo ya es notorio.
  const puntos = { geoda: otras / 0.35, fosil: anio ? (new Date().getFullYear() - anio) / 32 : 0, obsidiana: noche / 0.35, arenisca: parte(r.canciones) / 0.55, basalto: r.canciones > 5 ? cinco / 0.45 : 0 };
  const [roca, fuerza] = mayores(new Map(Object.entries(puntos)), 1)[0];
  return { nuevas, obsesion, anio, noche, otras, cinco, hora: r.horas.indexOf(Math.max(...r.horas)), roca: fuerza >= 1 ? roca : 'granito' };
}
export const familiasDe = (r) => [...r.familias].sort((a, b) => b[1] - a[1]);
