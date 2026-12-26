// El pulso de una canción: cuánto grave y cuánto agudo hay en cada instante. Se mide del archivo real, en el dispositivo.
import { ES_ANDROID } from './base.js';
import { archivoDe } from './reproductor.js';

export const PASO = 50; // milisegundos por muestra
const HZ = 11025; const LARGA = 15 * 60000;

/** @param {Float32Array} x sonido en un canal. @returns {{n:number,g:Uint8Array,a:Uint8Array,golpes:number[]}} */
export function medir(x, hz) {
  const paso = Math.round((hz * PASO) / 1000); const n = Math.floor(x.length / paso); const g = new Float32Array(n); const a = new Float32Array(n);
  const kg = 1 - Math.exp((-2 * Math.PI * 140) / hz); const ka = 1 - Math.exp((-2 * Math.PI * 1800) / hz); let b1 = 0; let b2 = 0; let m = 0;
  for (let i = 0, p = 0; i < n; i++) {
    let sg = 0; let sa = 0;
    for (let j = 0; j < paso; j++, p++) { const v = x[p]; b1 += kg * (v - b1); b2 += kg * (b1 - b2); m += ka * (v - m); const h = v - m; sg += b2 * b2; sa += h * h; }
    g[i] = Math.sqrt(sg / paso); a[i] = Math.sqrt(sa / paso);
  }
  // El tope es el percentil 98: un solo golpe muy fuerte no aplasta el resto.
  const nivelar = (l) => { const tope = Float32Array.from(l).sort()[Math.floor(l.length * 0.98)] || 0; return Uint8Array.from(l, (v) => (tope > 1e-5 ? Math.min(255, (v / tope) * 255) : 0)); };
  const G = nivelar(g); const golpes = []; let ultimo = -9;
  for (let i = 1; i < n; i++) { let base = 0; let c = 0; for (let j = Math.max(0, i - 8); j < i; j++) { base += G[j]; c++; } if (G[i] > 90 && G[i] - base / c > 45 && i - ultimo >= 4) { golpes.push(i); ultimo = i; } }
  return { n, g: G, a: nivelar(a), golpes };
}

const medidos = new Map();
/** Pulso de una pista, o null si no se puede medir. Guarda los tres últimos en memoria. */
export function pulsoDe(p) {
  if (!p) return Promise.resolve(null);
  if (!medidos.has(p.id)) { medidos.set(p.id, medirPista(p).catch(() => null)); if (medidos.size > 3) medidos.delete(medidos.keys().next().value); }
  return medidos.get(p.id);
}
/** Abre el archivo de una pista y lo deja en memoria a la frecuencia pedida. */
export async function decodificar(p, hz) {
  if (p.dur > LARGA) throw new Error('Esta versión dura más de 15 minutos.');
  let bruto; if (ES_ANDROID) { const r = await fetch(`/sonido/${p.nid}`); if (!r.ok) throw new Error('El celular no entregó el archivo.'); bruto = await r.arrayBuffer(); } else bruto = await (await archivoDe(p)).arrayBuffer();
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new Fuera(2, 1, hz); } catch { c = new Fuera(2, 1, 44100); }
  return c.decodeAudioData(bruto);
}
async function medirPista(p) {
  const b = await decodificar(p, HZ); if (b.duration * 1000 > LARGA) return null;
  const x = b.getChannelData(0); if (b.numberOfChannels > 1) { const y = b.getChannelData(1); for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i]) / 2; }
  return medir(x, b.sampleRate);
}
/** Grave y agudo entre 0 y 1 en un momento dado. */
export function nivelEn(p, ms) {
  if (!p) return { g: 0, a: 0 };
  const q = Math.max(0, ms / PASO); const i = Math.floor(q); if (i >= p.n - 1) return { g: 0, a: 0 }; const f = q - i;
  return { g: (p.g[i] * (1 - f) + p.g[i + 1] * f) / 255, a: (p.a[i] * (1 - f) + p.a[i + 1] * f) / 255 };
}
/** Lo que Android ve en el sonido de cualquier app (Vista.java): 16 niveles, unas veinte veces por segundo. */
const VIVO = { t: -1e9, b: null };
export function ponerVivo(b) { VIVO.t = b ? performance.now() : -1e9; VIVO.b = b && b.map((x, i) => { const v = x / 100; const a = VIVO.b?.[i] || 0; return v > a ? v : a * 0.72 + v * 0.28; }); }
export function vivoAhora() { if (performance.now() - VIVO.t > 700 || !VIVO.b) return null; const { b } = VIVO; const m = (i, j) => { let s = 0; for (let k = i; k < j; k++) s += b[k]; return s / (j - i); }; return { b, g: Math.min(1, m(0, 4) * 1.2), a: Math.min(1, m(9, 15) * 1.4) }; }
/** Avisa cada golpe una sola vez: con los medidos del archivo o, si suena en otra app, cuando el grave salta. */
export const golpeador = () => { let antes = 0; let base = 0; let ultimo = 0; return (t) => { if (t.liso) return false; let si = false; if (t.pulso && t.suena) { const a = antes / PASO; const b = t.ms / PASO; if (b > a && b - a < 12) si = t.pulso.golpes.some((i) => i > a && i <= b); } else if (t.suena && t.g > base * 1.35 + 0.12 && t.ahora - ultimo > 170) si = true; base += (t.g - base) * 0.08; antes = t.ms; if (si) ultimo = t.ahora; return si; }; };
