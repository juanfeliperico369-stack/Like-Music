// La mezcla sola: la canción que se va y la que entra suenan juntas un momento, golpe con golpe. Aquí se estudian las canciones y se decide cuándo, cómo y a qué velocidad.
import { ES_ANDROID } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { db } from './almacen.js';
import { decodificar } from './pulso.js';
import { casan, encaje } from './golpe.js';
import { VERSION_F, medirAparte } from './medida.js';
import { FUNDE, R, actual } from './reproductor.js';
import { MIDE } from './sonido.js';

const HZ_F = 11025;
export const FUNDE_BASE = { si: false, s: 8, golpe: true, voz: false, seca: false };
MIDE.retrato = (l, hz) => medirAparte('retrato', { numberOfChannels: l.length, sampleRate: hz, getChannelData: (i) => l[i] });
export const ajusteFusion = () => ({ ...FUNDE_BASE, ...(S.ajustes.funde || {}) });

// ---- Estudiar una canción ----

// ---- Decidir la mezcla ----
const cerca_f = (l, t) => l.reduce((m, y) => (m === null || Math.abs(y - t) < Math.abs(m - t) ? y : m), null);
/** Cómo pasar de a a b: { tipo, sale, entra, dura, ritmo, casa }. sale: en qué punto de a empieza; entra: desde dónde suena b; ritmo: a qué velocidad arranca b. Pura. */
export function planFusion(a, b, { s = 8, golpe = true, seguida = false } = {}) {
  const casa = casan(a.tono, b.tono); const nada = { tipo: 'pegada', sale: a.dur, entra: 0, dura: 0, ritmo: 1, casa };
  // Dos canciones seguidas del mismo disco que se tocan sin silencio ya vienen unidas: no se tocan.
  if (seguida && a.dur - a.fin < 200 && b.ini < 200) return nada; if (a.dur < 40000 || b.dur < 40000) return nada;
  const pide = Math.min(s * 1000, a.dur / 5, b.dur / 5); const suave = (d) => { const dura = Math.round(Math.max(1500, d)); return { tipo: 'suave', sale: Math.max(0, a.fin - dura), entra: Math.max(0, b.ini - 60), dura, ritmo: 1, casa }; };
  const e = a.bpm && b.bpm ? encaje(a.bpm, b.bpm) : 0; if (!golpe || !e || Math.abs(Math.log(e)) > 0.065 || !a.cierra.length || !b.abre.length) return suave(casa ? pide : Math.min(pide, 5000));
  const compas = 240000 / a.bpm; let c = [1, 2, 4, 8].reduce((m, y) => (Math.abs(y * compas - pide) < Math.abs(m * compas - pide) ? y : m), 1); if (!casa) c = Math.min(c, 2); const dura = Math.round(c * compas);
  // Se va cuando la canción ya venía apagándose; si termina fuerte, justo antes del final.
  const tope = a.fin - dura + compas * 0.25; const quiere = a.baja > a.dur * 0.6 && a.baja > a.fin - 24000 ? Math.min(tope, a.baja) : tope; const antes = a.cierra.filter((t) => t <= tope); if (!antes.length) return suave(pide); const sale = cerca_f(antes, quiere);
  // Entra de modo que coja fuerza al terminar la mezcla, sin saltarse más de 14 segundos.
  const desde = b.sube - dura > b.ini + 1500 && b.sube - dura - b.ini < 14000 ? b.sube - dura : b.ini; const entra = b.abre.find((t) => t >= desde - 80) ?? b.abre[0]; if (entra > b.dur * 0.3) return suave(pide);
  return { tipo: 'golpe', sale, entra, dura, ritmo: Math.round(e * 10000) / 10000, casa };
}
/** Sin mezclar, pero sin el silencio de las puntas. Null si no hay nada que quitar: menos de seis décimas no estorban, y dentro de un disco la pausa la puso quien lo hizo. Pura. */
export function planSeco(a, b, seguida = false) { const hueco = a.dur - a.fin + b.ini; if (hueco < (seguida ? 2500 : 600) || a.fin < a.dur * 0.5) return null; return { tipo: 'seca', sale: Math.min(a.dur, a.fin + 80), entra: Math.max(0, b.ini - 40), dura: 400, ritmo: 1, casa: 1, seca: true }; }
/** Volumen de la que se va y de la que entra, de 0 a 1. Juntas suman siempre la misma fuerza. Pura. */
export const cruceEn = (q) => { const x = Math.max(0, Math.min(1, q)) * (Math.PI / 2); return [Math.cos(x), Math.sin(x)]; };

// ---- El orden de una sesión ----
/** Cada ánimo es un camino de energía: de dónde sale, a dónde llega y cómo termina. */
export const ANIMOS = {
  fiesta: { n: 'Fiesta', d: 'Sube sin afán y no baja', va: [55, 72, 84, 92, 96, 92] }, camino: { n: 'Camino', d: 'Pareja, para andar', va: [58, 64, 68, 66, 70, 64] },
  suave: { n: 'Suave', d: 'Para conversar', va: [42, 38, 40, 36, 34, 30] }, foco: { n: 'Concentración', d: 'Sin sobresaltos', va: [40, 44, 44, 44, 42, 40] }, montana: { n: 'Montaña', d: 'Sube, llega y baja', va: [30, 50, 72, 95, 70, 38] },
};
const enCurva = (va, q) => { const x = Math.max(0, Math.min(1, q)) * (va.length - 1); const i = Math.min(va.length - 2, Math.floor(x)); return va[i] + (va[i + 1] - va[i]) * (x - i); };
/** Escoge y ordena canciones para un rato. lista: [{ id, ar, dur, gusto }]; sabe(id) da el estudio o nada. Pura. */
export function armarSesion(lista, { animo = 'camino', min = 60, sabe = () => null, az = Math.random, primera = null } = {}) {
  const va = ANIMOS[animo].va; const quedan = new Set(lista); const r = []; let ms = 0; const meta = min * 60000; const usados = []; const pasa = (x) => { quedan.delete(x); r.push(x); ms += x.dur || 210000; usados.push(x.ar || ''); };
  if (primera && quedan.has(primera)) pasa(primera);
  while (quedan.size && ms < meta && r.length < 200) {
    const u = r.at(-1); const su = u && sabe(u.id); const quiere = enCurva(va, ms / meta); let mejor = null; let nota = Infinity;
    for (const x of quedan) { const y = sabe(x.id); let v = az() * 0.5 - Math.min(0.6, (x.gusto || 0) * 0.6); v += y ? Math.abs(y.e - quiere) / 22 : 1.1; if (su && y) { const e = su.bpm && y.bpm ? Math.abs(Math.log(encaje(su.bpm, y.bpm))) : 0.12; v += Math.min(1.6, e * 7) + (2 - casan(su.tono, y.tono)) * 0.35; } const h = x.ar ? usados.lastIndexOf(x.ar) : -1; if (h >= 0) v += 3 / (usados.length - h); if (v < nota) { nota = v; mejor = x; } }
    pasa(mejor);
  }
  return r;
}

// ---- El motor: estudia lo que viene y deja listos los planes ----
const FS = { sabe: new Map(), malas: new Set(), planes: {}, corre: false, otra: false, cambio() {}, mandado: '' };
export const iniciarFusion = (x) => Object.assign(FS, x);
export const sabeDe = (id) => FS.sabe.get(id) || null;
export const estudiando = () => FS.corre;
const claveF = (id) => `mezcla:${id}`;
/** El estudio de un archivo: el guardado o uno nuevo. Null si no se deja medir. */
export async function estudiarPista(p) {
  if (!p || p.url || p.ajena || FS.malas.has(p.id)) return null; const ya = FS.sabe.get(p.id); if (ya) return ya; const g = await db.leer('varios', claveF(p.id)).catch(() => null); if (g?.v === VERSION_F) { FS.sabe.set(p.id, g); return g; }
  try { const b = await decodificar(p, HZ_F); const r = await medirAparte('estudio', b); FS.sabe.set(p.id, r); db.guardar('varios', r, claveF(p.id)).catch(() => {}); return r; } catch { FS.malas.add(p.id); return null; }
}
const seguidas = (a, b) => !!a.al && a.al === b.al && R.cola.indexOf(b) - R.cola.indexOf(a) === 1 && !S.ajustes.azar;
/** El plan entre dos pistas; sin estudio, un cruce sencillo al final. */
export function planDe(a, b, dur = 0) {
  if (!a || !b || a.url || b.url || a === b) return null; const [x, y] = [sabeDe(a.id), sabeDe(b.id)]; const c = ajusteFusion(); if (!c.si) return c.seca && x && y ? planSeco(x, y, seguidas(a, b)) : null; if (x && y) return planFusion(x, y, { s: c.s, golpe: c.golpe, seguida: seguidas(a, b) });
  const d = x?.dur || dur || a.dur || 0; if (d < 60000) return null; const dura = Math.min(c.s, 5) * 1000; return { tipo: 'suave', sale: (x?.fin || d) - dura, entra: y ? Math.max(0, y.ini - 60) : 0, dura, ritmo: 1, casa: 1 };
}
const llaveNat = (a, b) => `${a.nid}|${b.nid}`;
function mandarFusion() {
  if (!ES_ANDROID) return; const c = ajusteFusion(); const planes = {}; const pasa = c.si || c.seca; if (pasa) for (let i = Math.max(0, R.i); i < Math.min(R.cola.length - 1, R.i + 6); i++) { const [a, b] = [R.cola[i], R.cola[i + 1]]; const p = planDe(a, b); if (p) planes[llaveNat(a, b)] = { sale: p.sale, entra: p.entra, dura: p.dura, ritmo: p.ritmo, ...(p.seca ? { seca: true } : {}), ...(p.tipo === 'pegada' ? { pegada: true } : {}) }; }
  const t = JSON.stringify({ o: 'fusion', si: pasa, seca: !c.si, s: c.s, planes }); if (t !== FS.mandado) { FS.mandado = t; window.LMAndroid.orden(t); }
}
/** Se llama cuando cambia la canción, la cola o el ajuste. Estudia de a una, primero lo que está por sonar. */
export async function prepararFusion() {
  const c = ajusteFusion(); FUNDE.si = c.si || c.seca; if (!FUNDE.si) { mandarFusion(); return; } if (FS.corre) { FS.otra = true; return; } FS.corre = true;
  try { do { FS.otra = false; mandarFusion(); for (const p of R.cola.slice(Math.max(0, R.i), R.i + 5)) { if (FS.otra) break; if (p.url || sabeDe(p.id) || FS.malas.has(p.id)) continue; await estudiarPista(p); mandarFusion(); FS.cambio(); } } while (FS.otra); } finally { FS.corre = false; FS.cambio(); }
}
FUNDE.plan = planDe;
export async function ponerFusion(x) { S.ajustes.funde = { ...ajusteFusion(), ...x }; await guardarAjustes(); prepararFusion(); }
/** Lo que viene: { a, b, plan, falta } o null. */
export function proximaMezcla() { const c = ajusteFusion(); const [a, b] = [actual(), R.cola[R.i + 1]]; if (!c.si || !a || !b || S.ajustes.repetir === 'una') return null; const plan = planDe(a, b, R.dur); return plan && { a, b, plan, sabeA: sabeDe(a.id), sabeB: sabeDe(b.id) }; }
