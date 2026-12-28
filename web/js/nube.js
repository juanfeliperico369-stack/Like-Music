// Juntar lo mismo desde varios equipos. Funciones puras: aquí no hay red ni pantalla.
// Cada cosa lleva la hora de su último cambio y gana la más nueva, también cuando es un borrado.
// Que algo falte en la copia nunca significa que se borró: si dos equipos guardan a la vez, el siguiente repone lo que falte.
import { votosAlDia } from './estado.js';
import { fichaLimpia } from './ficha.js';

export const FORMATO = 2;
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const orden = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

/** Los ajustes que viajan, en llaves sueltas: «tipo:clave» → valor. `reg` conserva el puesto que ya tenía cada canción en su lista. */
export function aplanar(a, letras = {}, reg = {}) {
  const r = {};
  for (const [tipo, o] of [['g', a.gustan], ['u', a.uniones], ['a', a.actos], ['t', letras], ['d', a.deseos], ['w', a.resumenes], ['v', a.vetos], ['k', a.nombresL], ['y', a.yo]]) for (const [k, v] of Object.entries(o || {})) r[`${tipo}:${k}`] = v;
  for (const [k, l] of Object.entries(a.notas || {})) for (const { t, x, ...e } of l) { r[`n:${t}:${k}`] = x; if (Object.keys(e).length) r[`e:${t}:${k}`] = e; }
  for (const l of a.listas || []) { r[`l:${l.id}`] = l.n; let va = 0; for (const k of l.ks) { const p = reg[`m:${l.id}:${k}`]?.[1]; va = Number.isFinite(p) && p >= va ? p : va + 1; r[`m:${l.id}:${k}`] = va; } }
  return r;
}
/** Lo contrario de aplanar. */
export function desplegar(reg) {
  const a = { gustan: {}, uniones: {}, actos: {}, notas: {}, listas: [], deseos: {}, resumenes: {}, vetos: {}, nombresL: {}, yo: {} }; const letras = {}; const miembros = {}; const extra = {}; const casa = { e: extra, g: a.gustan, u: a.uniones, a: a.actos, t: letras, d: a.deseos, w: a.resumenes, v: a.vetos, k: a.nombresL, y: a.yo };
  for (const [ll, [, v]] of Object.entries(reg)) {
    if (v === undefined) continue; const i = ll.indexOf(':'); const tipo = ll.slice(0, i); const k = ll.slice(i + 1);
    if (casa[tipo]) casa[tipo][k] = v;
    else if (tipo === 'n') { const j = k.indexOf(':'); (a.notas[k.slice(j + 1)] ||= []).push({ t: +k.slice(0, j), x: v }); }
    else if (tipo === 'l') a.listas.push({ id: k, n: v, ks: [] });
    else if (tipo === 'm') { const j = k.indexOf(':'); (miembros[k.slice(0, j)] ||= []).push([v, k.slice(j + 1)]); }
  }
  for (const [k, l] of Object.entries(a.notas)) { a.notas[k] = l.map((x) => ({ ...extra[`${x.t}:${k}`], ...x })); a.notas[k].sort((x, y) => x.t - y.t); }
  a.listas.sort((x, y) => (x.id < y.id ? -1 : 1)); for (const l of a.listas) l.ks = (miembros[l.id] || []).sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : 1)).map((x) => x[1]);
  return { ...a, yo: fichaLimpia(a.yo), letras };
}
/** Anota lo que cambió en este equipo desde la última vez. Sin registro previo todo entra como viejo: lo que ya se cambió en otro equipo manda. */
export function registrar(previo, plano, ids, conocidas, ahora) {
  const r = { ...previo }; const hora = (k) => Math.max(ahora, (previo?.[k]?.[0] || 0) + 1);
  for (const [k, v] of Object.entries(plano)) if (!r[k] || !igual(r[k][1], v)) r[k] = [previo ? hora(k) : 1, v];
  for (const k of Object.keys(r)) if (k.startsWith('e:')) { if (r[k][1] === undefined && ids.has(k.slice(2))) r[k] = [hora(k), 1]; } else if (!(k in plano) && r[k][1] !== undefined) r[k] = [hora(k)];
  for (const id of conocidas || []) if (!ids.has(id) && (!r[`e:${id}`] || r[`e:${id}`][1])) r[`e:${id}`] = [hora(`e:${id}`)];
  return r;
}
export function unirReg(a, b) {
  const r = { ...a };
  for (const [k, y] of Object.entries(b)) { const x = r[k]; if (!x || y[0] > x[0] || (y[0] === x[0] && (JSON.stringify(y[1]) ?? '') > (JSON.stringify(x[1]) ?? ''))) r[k] = y; }
  return r;
}
export const unirDuelos = (a, b) => { const r = structuredClone(a || {}); for (const [k, d] of Object.entries(votosAlDia(b))) for (const [v, x] of Object.entries(d || {})) if (Number.isFinite(x?.n)) { const m = r[k] ||= {}; const y = m[v]; if (!y || x.n > y.n || (x.n === y.n && String(x.t) > y.t)) m[v] = { t: String(x.t), n: x.n }; } return r; };
/** La misma escucha por dos caminos: se queda la que se oyó de verdad, luego la más larga. Todos los equipos escogen igual. */
export const mejorGemela = (a, b) => { const p = (e) => (e.via === 'abrir' ? 0 : 1); return (p(a) - p(b) || (a.d || 0) - (b.d || 0) || (a.id < b.id ? 1 : -1)) > 0 ? a : b; };

// ---- El paquete: cada canción se escribe una vez y cada escucha ocupa una fila corta ----
export function empacar({ escuchas, reg = {}, duelos = {}, trivia = null, apps = {}, equipos = {} }) {
  const canciones = []; const indice = new Map(); let antes = 0;
  const filas = [...escuchas].sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)).map((e) => {
    const c = [e.ti, e.ar || '', e.al || '', e.dur || 0, e.f, e.via || '']; const ll = JSON.stringify(c); let i = indice.get(ll); if (i === undefined) { i = canciones.length; indice.set(ll, i); canciones.push(c); }
    const t = String(e.t); const id = e.id.includes(t) && !e.id.includes('~') && e.id.split(t).length === 2 ? e.id.replace(t, '~') : `=${e.id}`; const f = [e.t - antes, i, Math.round(e.d || 0), id]; if (e.s) f.push(1); antes = e.t; return f;
  });
  return { app: 'Like Music', formato: FORMATO, cuando: new Date().toISOString(), canciones, filas, reg: orden(reg), duelos: orden(Object.fromEntries(Object.entries(duelos).map(([k, d]) => [k, orden(d)]))), trivia, apps: orden(apps), equipos };
}
export const deseoValido = (x) => Array.isArray(x) && Number.isFinite(x[0]) && x.length === 4 && x.slice(1).every((y) => typeof y === 'string') && !!x[1];
export const resumenValido = (r) => !!r && typeof r === 'object' && typeof r.app === 'string' && Number.isFinite(r.anio) && Number.isFinite(r.minutos) && Array.isArray(r.canciones) && r.canciones.every((c) => Array.isArray(c) && c.length === 2 && c.every((y) => typeof y === 'string')) && Array.isArray(r.artistas) && r.artistas.every((y) => typeof y === 'string');
const objeto = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
export function desempacar(p) {
  if (p?.app !== 'Like Music' || !Array.isArray(p.filas) || !Array.isArray(p.canciones)) throw new Error('copia dañada');
  if (p.formato > FORMATO) throw new Error('copia nueva');
  const escuchas = []; let t = 0;
  for (const [dt, i, d, id, s] of p.filas) { t += dt; const c = p.canciones[i]; if (!c || !Number.isFinite(t) || typeof id !== 'string') throw new Error('copia dañada'); escuchas.push({ id: id[0] === '=' ? id.slice(1) : id.replace('~', String(t)), t, d: +d || 0, dur: +c[3] || 0, ti: String(c[0]), ar: String(c[1]), al: String(c[2]), f: String(c[4]), via: String(c[5]), ...(s ? { s: 1 } : {}) }); }
  const tipo = { m: 'number' }; const reg = {};
  for (const [k, x] of Object.entries(objeto(p.reg))) if (Array.isArray(x) && Number.isFinite(x[0]) && (x[1] === undefined || x[1] === null || k.startsWith('e:') || k.startsWith('g:') || (k.startsWith('d:') && deseoValido(x[1])) || (k.startsWith('w:') && resumenValido(x[1])) || typeof x[1] === (tipo[k[0]] || 'string'))) reg[k] = x[1] === undefined || x[1] === null ? [x[0]] : [x[0], x[1]];
  return { escuchas, reg, duelos: objeto(p.duelos), trivia: p.trivia, apps: objeto(p.apps), equipos: objeto(p.equipos) };
}
/** Lo que distingue a una copia de otra, sin la fecha ni los equipos: si no cambia, no se vuelve a subir. */
export const firmaDe = ({ canciones, filas, reg, duelos, trivia, apps }) => JSON.stringify([canciones, filas, reg, duelos, trivia, apps]);
