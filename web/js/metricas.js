// De una lista de escuchas a números. Funciones puras: se pueden probar en Node.
import { sumar, mayores, claveDia } from './base.js';
import { analizar, afinar, unirHuerfanas, familiaDe } from './identidad.js';

/** Regla de conteo: 30 segundos, o la mitad si la canción dura menos de un minuto. */
export const cuenta = (ms, dur) => ms >= 30000 || (dur > 0 && dur < 60000 && ms >= dur / 2);
export const esSalto = (e) => e.s === 1;

export const PERIODOS = [['7', '7 días'], ['30', '30 días'], ['365', '12 meses'], ['anio', 'Este año'], ['todo', 'Siempre']];
export function desdePeriodo(p, ahora = Date.now()) {
  if (p === 'todo') return 0;
  const d = new Date(ahora);
  if (p === 'anio') return new Date(d.getFullYear(), 0, 1).getTime();
  d.setHours(0, 0, 0, 0);
  return d.getTime() - (+p - 1) * 86400000;
}

/** Resuelve la unión manual siguiendo la cadena, sin ciclos. */
export const seguirUnion = (k, uniones) => { for (let i = 0; i < 8 && uniones[k]; i++) k = uniones[k]; return k; };

/** @returns {Map<string, object>} obras por llave, con sus versiones adentro */
export function construirObras(escuchas, { catalogo = {}, uniones = {} } = {}) {
  const crudas = new Map();
  for (const e of escuchas) { const k = seguirUnion(analizar(e).obra, uniones); let l = crudas.get(k); if (!l) crudas.set(k, l = []); l.push(e); }
  for (const [de, a] of unirHuerfanas(crudas)) { crudas.get(a).push(...crudas.get(de)); crudas.delete(de); }

  const obras = new Map();
  for (const [k, lista] of crudas) {
    const o = { k, titulo: '', artista: '', n: 0, ms: 0, saltos: 0, versiones: new Map(), fuentes: new Map(), dias: new Map(), horas: new Array(24).fill(0), primera: Infinity, ultima: 0, sinDur: 0, muestra: null };
    const titulos = new Map(); const artistas = new Map(); const afinadas = new Map();
    for (const e of lista) {
      const cruda = analizar(e); let v = afinadas.get(cruda); if (!v) afinadas.set(cruda, v = afinar(cruda, catalogo[k]));
      // Si la obra es una unión manual, mandan los nombres de la obra destino.
      const peso = cruda.obra === k ? 1000 : 1;
      sumar(titulos, v.titulo, peso); if (v.artista) sumar(artistas, v.artista, peso);
      o.ms += e.d || 0;
      if (esSalto(e)) { o.saltos++; continue; }
      o.n++; if (!e.d) o.sinDur++;
      sumar(o.fuentes, e.f); sumar(o.dias, claveDia(e.t)); o.horas[new Date(e.t).getHours()]++;
      if (e.t < o.primera) o.primera = e.t;
      if (e.t > o.ultima) o.ultima = e.t;
      let x = o.versiones.get(v.version);
      if (!x) o.versiones.set(v.version, x = { ...v, n: 0, ms: 0, fuentes: new Map() });
      x.n++; x.ms += e.d || 0; sumar(x.fuentes, e.f);
      if (!x.album && v.album) x.album = v.album;
    }
    o.titulo = mayores(titulos, 1)[0]?.[0] || '';
    o.artista = mayores(artistas, 1)[0]?.[0] || '';
    o.versiones = [...o.versiones.values()].sort((a, b) => b.n - a.n || b.ms - a.ms);
    obras.set(k, o);
  }
  return obras;
}

export const porEscuchas = (obras) => [...obras.values()].filter((o) => o.n).sort((a, b) => b.n - a.n || b.ms - a.ms);

/** Partes de la barra de estratos: escuchas por familia de versión, en orden fijo. */
export function estratosDe(versiones) {
  const m = new Map();
  for (const v of versiones) sumar(m, familiaDe(v.tipo), v.n);
  return ['original', 'video', 'reedicion', 'envivo', 'colaboracion', 'recopilatorio', 'otra'].filter((f) => m.has(f)).map((f) => [f, m.get(f)]);
}

export function resumir(escuchas, obras, catalogo = {}) {
  const lista = porEscuchas(obras);
  const r = { n: 0, ms: 0, saltos: 0, canciones: lista.length, versiones: 0, lista, artistas: [], albumes: [], fuentes: new Map(), horas: new Array(24).fill(0), semana: new Array(7).fill(0), dias: new Map(), familias: new Map(), decadas: new Map(), sinDur: 0 };
  for (const e of escuchas) {
    r.ms += e.d || 0;
    if (esSalto(e)) { r.saltos++; continue; }
    const f = new Date(e.t);
    r.n++; if (!e.d) r.sinDur++;
    sumar(r.fuentes, e.f); r.horas[f.getHours()]++; r.semana[(f.getDay() + 6) % 7]++; sumar(r.dias, claveDia(e.t));
  }
  const art = new Map(); const alb = new Map();
  for (const o of lista) {
    r.versiones += o.versiones.length;
    const ka = o.k.split('|')[0];
    if (ka !== '?') { let a = art.get(ka); if (!a) art.set(ka, a = { k: ka, nombre: o.artista, n: 0, ms: 0, canciones: 0 }); a.n += o.n; a.ms += o.ms; a.canciones++; }
    for (const [f, n] of estratosDe(o.versiones)) sumar(r.familias, f, n);
    for (const v of o.versiones) if (v.album) { const k = `${v.album}\u0001${o.artista}`; sumar(alb, k, v.n); }
    const anio = catalogo[o.k]?.original?.a;
    if (anio) sumar(r.decadas, Math.floor(anio / 10) * 10, o.n);
  }
  r.artistas = [...art.values()].sort((a, b) => b.n - a.n);
  r.albumes = mayores(alb, 20).map(([k, n]) => { const [t, a] = k.split('\u0001'); return { titulo: t, artista: a, n }; });
  r.racha = mejorRacha([...r.dias.keys()]);
  r.mejorDia = mayores(r.dias, 1)[0] || null;
  return r;
}

const aFecha = (k) => new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100);
export function mejorRacha(dias) {
  let mejor = 0; let actual = 0; let ant = null;
  for (const k of dias.sort((a, b) => a - b)) {
    const d = aFecha(k);
    actual = ant !== null && Math.round((d - ant) / 86400000) === 1 ? actual + 1 : 1;
    mejor = Math.max(mejor, actual); ant = d;
  }
  return mejor;
}
export const fechaDeClave = (k) => aFecha(k).getTime();

/** Hallazgos: lo que no salta a la vista en una lista de «más escuchadas». */
export function hallazgos(r) {
  const out = [];
  const variada = r.lista.filter((o) => o.versiones.length > 1).sort((a, b) => b.versiones.length - a.versiones.length || b.n - a.n)[0];
  if (variada) out.push({ k: variada.k, t: `Tu canción con más caras es ${variada.titulo}`, d: `La has escuchado en ${variada.versiones.length} versiones distintas.` });
  let obsesion = null;
  for (const o of r.lista) for (const [dia, n] of o.dias) if (n >= 4 && (!obsesion || n > obsesion.n)) obsesion = { o, dia, n };
  if (obsesion) out.push({ k: obsesion.o.k, t: `Obsesión de un día: ${obsesion.o.titulo}`, d: `Sonó ${obsesion.n} veces el ${aFecha(obsesion.dia).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}.` });
  const infiel = r.lista.filter((o) => o.n >= 5 && o.versiones[0].tipo !== 'original' && o.versiones.some((v) => v.tipo === 'original'))[0];
  if (infiel) out.push({ k: infiel.k, t: `En ${infiel.titulo} no prefieres la original`, d: `Va ganando otra versión: ${infiel.versiones[0].n} escuchas contra ${infiel.versiones.find((v) => v.tipo === 'original').n}.` });
  const puente = r.lista.filter((o) => o.fuentes.size > 1).sort((a, b) => b.fuentes.size - a.fuentes.size || b.n - a.n)[0];
  if (puente) out.push({ k: puente.k, t: `${puente.titulo} te sigue a todas partes`, d: `La escuchaste desde ${puente.fuentes.size} fuentes diferentes; aquí cuenta como una sola.` });
  const saltada = r.lista.filter((o) => o.saltos >= 3).sort((a, b) => b.saltos - a.saltos)[0];
  if (saltada) out.push({ k: saltada.k, t: `La que más saltas: ${saltada.titulo}`, d: `La pasaste ${saltada.saltos} veces antes de los 30 segundos.` });
  const reencuentro = r.lista.map((o) => { const d = [...o.dias.keys()].sort((a, b) => a - b); let g = 0; for (let i = 1; i < d.length; i++) g = Math.max(g, (aFecha(d[i]) - aFecha(d[i - 1])) / 86400000); return { o, g }; }).sort((a, b) => b.g - a.g)[0];
  if (reencuentro && reencuentro.g >= 60) out.push({ k: reencuentro.o.k, t: `Reencuentro: ${reencuentro.o.titulo}`, d: `Volviste a ella después de ${Math.round(reencuentro.g)} días sin escucharla.` });
  return out;
}
