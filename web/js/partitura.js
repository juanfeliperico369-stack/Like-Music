// La partitura de una canción que la app no puede oír. Cuando suena en YouTube o en Spotify, el navegador no deja oír su sonido; pero AcousticBrainz, un archivo abierto, guarda en qué momento cae cada golpe de millones de grabaciones. Con eso y la letra se arma el mismo dibujo que sale de un archivo.
import { S, pistasDe } from './estado.js';
import { db } from './almacen.js';
import { llave } from './identidad.js';
import { grabacionesComo, grabacionesRapido } from './catalogo.js';
import { PASO } from './medida.js';
import { pulsoDe } from './pulso.js';
import { conMomentos } from './viaje.js';
import { enFoco } from './puentes.js';
import { letraVigente } from './letra.js';

/** Dos grabaciones son la misma si duran casi lo mismo. Con cinco segundos de diferencia ya es otra versión y los golpes no caen: comprobado con sonido real. */
const MISMA = 1600; const SIN_NADA = 20 * 864e5;
/** De las grabaciones medidas, la que está sonando y el tempo de todas: { id, bpm }. id vacío si ninguna dura lo mismo. Pura. */
export function cualSuena(l, dur) {
  const c = l.filter((x) => Math.abs(x.dur - dur) <= MISMA).sort((a, b) => Math.abs(a.dur - dur) - Math.abs(b.dur - dur))[0]; const t = l.map((x) => x.bpm).filter((x) => x > 40 && x < 230).sort((a, b) => a - b); return { id: c?.id || '', bpm: c?.bpm || t[t.length >> 1] || 0 };
}
/** Qué tan arriba va la canción en cada segundo, de 0 a 1, según su letra: lo que se repite es el coro; donde nadie canta, los instrumentos. Sin letra, pareja. Pura. */
export function alturaDe(lineas, dur) {
  const n = Math.max(1, Math.ceil(dur / 1000)); const e = new Float32Array(n).fill(0.5); const voz = new Uint8Array(n); const l = (lineas || []).filter((x) => x.t < dur); const dichas = l.filter((x) => llave(x.x)); if (dichas.length < 6) return { e, voz };
  const veces_ = new Map(); for (const x of dichas) { const k = llave(x.x); veces_.set(k, (veces_.get(k) || 0) + 1); } const rep = dichas.map((x) => (veces_.get(llave(x.x)) > 1 ? 1 : 0)); const mucho = rep.reduce((a, x) => a + x, 0) / rep.length > 0.85; let coro = false; let hasta = 0; const s = (ms) => Math.max(0, Math.min(n, Math.round(ms / 1000)));
  const llenar = (a, b, f) => { for (let i = s(a); i < s(b); i++) e[i] = f((i - s(a)) / Math.max(1, s(b) - s(a))); }; llenar(0, dichas[0].t, (q) => 0.24 + 0.24 * q);
  dichas.forEach((x, i) => { const q = l[l.indexOf(x) + 1]?.t ?? x.t + 5000; const fin = Math.min(q, x.t + 7000, dur); let r = 0; let c = 0; for (let j = Math.max(0, i - 1); j <= Math.min(rep.length - 1, i + 1); j++) { r += rep[j]; c++; } if (hasta && x.t - hasta > 5000) llenar(hasta, x.t, () => (coro ? 0.66 : 0.44)); else if (hasta) llenar(hasta, x.t, () => (coro ? 0.86 : 0.55)); coro = !mucho && r / c > 0.6; llenar(x.t, fin, () => (coro ? 0.92 : 0.55)); for (let k = s(x.t); k < s(fin); k++) voz[k] = 1; hasta = fin; });
  llenar(hasta, dur, (q) => (coro ? 0.7 : 0.5) * (1 - q * 0.6)); const suave = e.map((_, i) => { let t = 0; let c = 0; for (let j = Math.max(0, i - 1); j <= Math.min(n - 1, i + 1); j++) { t += e[j]; c++; } return t / c; }); return { e: suave, voz };
}
/** El mismo dibujo que sale de medir un archivo, armado con los golpes y la letra. golpes en segundos; sin ellos, un compás al tempo dado. hecha: no viene del sonido, así que no sirve para decir cuánta fuerza tiene la canción. Pura. */
export function armarPartitura({ dur, golpes = null, bpm = 0, lineas = null }) {
  const exacta = golpes?.length > 16; let b = golpes; if (!exacta) { const paso = 60 / (bpm || 112); b = []; const cero = (((lineas?.find((x) => llave(x.x))?.t || 0) / 1000) % paso); for (let t = cero; t < dur / 1000; t += paso) b.push(t); }
  const { e, voz } = alturaDe(lineas, dur); const n = Math.floor(dur / PASO); const g = new Uint8Array(n); const a = new Uint8Array(n); const m = new Uint8Array(n); let j = 0; const en = (t) => e[Math.min(e.length - 1, Math.max(0, Math.floor(t)))];
  for (let i = 0; i < n; i++) { const t = (i * PASO) / 1000; while (j < b.length - 1 && b[j + 1] <= t) j++; const paso = (b[j + 1] ?? b[j] + 0.5) - b[j]; const d = t - b[j]; const h = d - paso / 2; const x = en(t); const uno = j % 4 === 0 ? 1 : 0.84; g[i] = 255 * Math.min(1, x * (d >= 0 ? 0.26 + 0.74 * uno * Math.exp(-d / 0.15) : 0.26)); a[i] = 255 * Math.min(1, x * (0.18 + 0.6 * (h >= 0 ? Math.exp(-h / 0.09) : 0) + 0.2 * (d >= 0 ? Math.exp(-d / 0.05) : 0))); m[i] = 255 * (voz[Math.min(voz.length - 1, Math.floor(t))] ? 0.55 : 0.22) * (0.75 + 0.25 * x); }
  // Entre golpe y golpe va lo que se sabe: la entrada de cada frase y, en el coro, el medio tiempo.
  const finos = new Set(b.map((x) => Math.round(x * 1000))); if (exacta) { for (let i = 0; i < b.length - 1; i++) if (en(b[i]) > 0.78 && i % 2) finos.add(Math.round((b[i] + b[i + 1]) * 500)); for (const x of lineas || []) { if (!llave(x.x)) continue; const i = b.findLastIndex((y) => y * 1000 <= x.t); const p = b[i + 1] - b[i]; if (i < 0 || !p) continue; finos.add(Math.round((b[i] + (Math.round(((x.t / 1000 - b[i]) / p) * 2) / 2) * p) * 1000)); } }
  const medio = b.length > 1 ? 60 / ((b.at(-1) - b[0]) / (b.length - 1)) : bpm; const p = Math.round((bpm || medio) * 10) / 10; return { n, g, a, m, golpes: b.map((x) => Math.round((x * 1000) / PASO)), finos: [...finos].sort((x, y) => x - y), bpm: p, rej: { golpes: b, uno: 0, bpm: p, firme: false }, oida: 1, hecha: 1, de: exacta ? 'medida' : 'tempo' };
}

/** Los golpes de la grabación que suena, preguntados una vez. Solo viaja el código de la grabación: ni quién eres ni qué oyes. */
async function golpesDe(k, ti, ar, dur) {
  const c = `rit:${k}:${Math.round(dur / 1000)}`; const ya = await db.leer('varios', c).catch(() => null); if (ya && (ya.golpes || Date.now() - ya.t < SIN_NADA)) return ya; if (!S.ajustes.enLinea || !S.ajustes.reconocer || S.ajustes.ejemplo || !navigator.onLine) return ya || {};
  const pide = async (u) => { const r = await fetch(`https://acousticbrainz.org/api/v1/${u}`, { signal: AbortSignal.timeout(12000) }); if (r.status === 404) return {}; if (!r.ok) throw new Error('red'); return r.json(); };
  const l = []; const r = { t: Date.now(), bpm: 0 }; let fallo = false;
  for (const cuales of [grabacionesRapido, grabacionesComo]) {
    const ids = (await cuales(k, ti, ar, dur).catch(() => { fallo = true; return []; })).filter((x) => !l.some((y) => y.id.startsWith(x))).slice(0, 25); if (!ids.length) continue; const x = await pide(`low-level?recording_ids=${ids.join(';')}&features=rhythm.bpm;metadata.audio_properties.length`); l.push(...Object.entries(x).flatMap(([id, v]) => (id === 'mbid_mapping' ? [] : Object.entries(v).map(([s, o]) => ({ id: `${id}/low-level?n=${s}`, dur: (o?.metadata?.audio_properties?.length || 0) * 1000, bpm: +o?.rhythm?.bpm || 0 })))));
    const q = cualSuena(l, dur); r.bpm = q.bpm; if (!q.id) continue; const b = (await pide(q.id)).rhythm?.beats_position; if (Array.isArray(b) && b.length > 16 && b.every(Number.isFinite)) { r.golpes = b.map((y) => Math.round(y * 1000) / 1000); break; }
  }
  if (r.golpes || !fallo) await db.guardar('varios', r, c).catch(() => {}); return r;
}
/** La letra con tiempos de lo que suena; espera un poco si viene en camino. */
async function lineasDe(k) { for (let i = 0; i < 16; i++) { if (enFoco()?.k !== k) return null; const l = letraVigente(); if (!l.espera) return l.lineas || null; await new Promise((ok) => setTimeout(ok, 300)); } return null; }
const armadas = new Map();
/** Lo mejor que se sabe de lo que suena en otra app: tu propio archivo, la medida del archivo abierto o el tempo. */
export function partituraDe(f) {
  const dur = Math.round(f.dur || 0); if (!(dur > 40000 && dur < 9e5)) return Promise.resolve(null); const c = `${f.k}|${Math.round(dur / 1000)}`; if (armadas.has(c)) return armadas.get(c);
  const p = (async () => {
    const mia = pistasDe(f.k).find((x) => x.dur && Math.abs(x.dur - dur) <= MISMA); const x = mia ? await pulsoDe(mia).catch(() => null) : null; if (x) return Object.assign(Object.create(x), { de: 'archivo' });
    const [r, lineas] = await Promise.all([golpesDe(f.k, f.p.ti, f.p.ar, dur).catch(() => null), lineasDe(f.k)]); if (!r?.golpes) setTimeout(() => armadas.delete(c), 60000); return armarPartitura({ dur, golpes: r?.golpes, bpm: r?.bpm, lineas });
  })(); armadas.set(c, p); if (armadas.size > 6) armadas.delete(armadas.keys().next().value); return p;
}
/** Lo que la app sabe de una canción, venga de donde venga: el dibujo medido del archivo, el que aprendió oyendo otra app o la partitura. */
export async function sabida(f) {
  if (f.tipo === 'local') return conMomentos(await pulsoDe(f.p)); if (f.tipo !== 'ext' && !f.cancion) return null; const oida = await db.leer('varios', `oida:${f.k}`).catch(() => null) || null; if (f.tipo !== 'ext') return conMomentos(oida); const r = await partituraDe(f); if (!oida || r?.de === 'archivo') return conMomentos(r);
  return conMomentos(r?.de === 'medida' ? { ...oida, rej: r.rej, finos: r.finos, bpm: r.bpm, de: 'medida' } : { ...oida, de: 'oida' });
}
/** De dónde salió el ritmo, dicho para quien juega. */
export const ORIGEN_R = { medida: 'El nivel sale de los golpes de esta misma grabación.', archivo: 'El nivel sale de tu archivo de esta canción.', oida: 'La app la aprendió la vez pasada: de ahí sale el nivel.', tempo: 'Esta grabación no está medida: el nivel va a su velocidad, sin el golpe exacto.' };
