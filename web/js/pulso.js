// El pulso de una canción: cuánto grave y cuánto agudo hay en cada instante. Se mide del archivo real, en el dispositivo.
import { ES_ANDROID } from './base.js';
import { archivoDe } from './reproductor.js';
import { pulsoEn } from './golpe.js';
import { PASO, medirAparte } from './medida.js';

const HZ = 11025; const LARGA = 15 * 60000;


const medidos = new Map();
/** Pulso de una pista, o null si no se puede medir. Guarda en memoria las cuatro últimas que se usaron. */
export function pulsoDe(p) {
  if (!p) return Promise.resolve(null);
  if (!medidos.has(p.id)) { medidos.set(p.id, medirPista(p).catch(() => null)); if (medidos.size > 4) medidos.delete(medidos.keys().next().value); }
  const r = medidos.get(p.id); medidos.delete(p.id); medidos.set(p.id, r); r.then((x) => { r.ya = x; }); return r;
}
/** El pulso si ya está medido; si no, lo manda a medir y devuelve null. */
export function pulsoListo(p) { if (!p || p.url) return null; const r = medidos.get(p.id); if (!r) pulsoDe(p); return r?.ya || null; }
/** Abre el archivo de una pista y lo deja en memoria a la frecuencia pedida. */
export async function decodificar(p, hz) {
  if (p.dur > LARGA) throw new Error('Esta versión dura más de 15 minutos.');
  let bruto; if (ES_ANDROID) { const r = await fetch(`/sonido/${p.nid}`); if (!r.ok) throw new Error('El celular no entregó el archivo.'); bruto = await r.arrayBuffer(); } else bruto = await (await archivoDe(p)).arrayBuffer();
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new Fuera(2, 1, hz); } catch { c = new Fuera(2, 1, 44100); }
  return c.decodeAudioData(bruto);
}
async function medirPista(p) {
  const b = await decodificar(p, HZ); if (b.duration * 1000 > LARGA) return null;
  return medirAparte('pulso', b);
}
/** Grave y agudo entre 0 y 1 en un momento dado. */
export function nivelEn(p, ms) {
  if (!p) return { g: 0, a: 0 };
  const q = Math.max(0, ms / PASO); const i = Math.floor(q); if (i >= p.n - 1) return { g: 0, a: 0 }; const f = q - i;
  return { g: (p.g[i] * (1 - f) + p.g[i + 1] * f) / 255, a: (p.a[i] * (1 - f) + p.a[i + 1] * f) / 255, m: p.m ? (p.m[i] * (1 - f) + p.m[i + 1] * f) / 255 : 0, nota: p.notas?.[Math.floor(ms / 100)] ?? 255 };
}
/** Lo que Android ve en el sonido de cualquier app (Vista.java): 16 niveles, unas veinte veces por segundo. */
const VIVO = { t: -1e9, b: null };
export function ponerVivo(b) { VIVO.t = b ? performance.now() : -1e9; VIVO.b = b && b.map((x, i) => { const v = x / 100; const a = VIVO.b?.[i] || 0; return v > a ? v : a * 0.72 + v * 0.28; }); }
/** Quien guarda lo que está por sonar lo entrega aquí, justo cuando se va a usar. */
export const ANTESALA = { pasar: null };
export function vivoAhora() { ANTESALA.pasar?.(); if (performance.now() - VIVO.t > 700 || !VIVO.b) return null; const { b } = VIVO; const m = (i, j) => { let s = 0; for (let k = i; k < j; k++) s += b[k]; return s / (j - i); }; return { b, g: Math.min(1, m(0, 4) * 1.2), a: Math.min(1, m(9, 15) * 1.4), m: Math.min(1, m(4, 9) * 1.3), nota: 255 }; }
/** Avisa cada golpe una sola vez: con los medidos del archivo o, si suena en otra app, cuando el grave salta. */
export const golpeador = () => { let antes = 0; let base = 0; let ultimo = 0; return (t) => { if (t.liso) return false; let si = false; if (t.pulso && !t.b && t.suena) { const { finos } = t.pulso; if (t.ms > antes && t.ms - antes < 600) si = finos ? finos.some((x) => x > antes && x <= t.ms) : t.pulso.golpes.some((i) => i * PASO > antes && i * PASO <= t.ms); } else if (t.suena && t.g > base * 1.35 + 0.12 && t.ahora - ultimo > 170) si = true; base += (t.g - base) * 0.08; antes = t.ms; if (si) ultimo = t.ahora; return si; }; };
/** Cada sonidito por separado: la caja o las palmas (saltan los medios y los agudos), el platillo (solo los agudos) y la nota que manda. Sirve igual con un archivo y con lo que se oye de otra app. */
export function detallista() {
  let ma = 0; let aa = 0; let caja = 0; let plato = 0; let hue = 0; let hay = 0; return (t, dt) => { const m = t.m || 0; const a = t.a || 0; const f = Math.min(1, dt * 14); const sm = Math.max(0, m - ma); const sa = Math.max(0, a - aa); ma += (m - ma) * f; aa += (a - aa) * f; const freno = t.liso ? 0.3 : 1; caja = Math.max(caja * Math.exp(-dt * 7), Math.min(1, (sm * 1.6 + sa) * 1.7) * freno * (sm > 0.12 ? 1 : 0)); plato = Math.max(plato * Math.exp(-dt * 11), Math.min(1, sa * 2.6) * freno);
    if (t.nota !== undefined && t.nota < 12) { let d = t.nota / 12 - hue; d -= Math.round(d); hue = (hue + d * Math.min(1, dt * 10) + 1) % 1; hay += (1 - hay) * Math.min(1, dt * 6); } else hay *= Math.exp(-dt * 2); return { m: ma, caja, plato, hue, hay }; };
}
/** El compás: en qué parte de los cuatro tiempos va la canción, de 0 a 4. Con tus archivos sale de su rejilla; con otra app se engancha a los golpes que oye. */
export function compasero() {
  let paso = 500; let fase = 0; let antes = 0; let previo = 0; return (t, pega) => {
    const r = t.pulso?.rej; if (r) { const { i, f } = pulsoEn(r, t.ms / 1000); return (((i - r.uno) % 4) + 4) % 4 + f; }
    const dt = Math.min(200, Math.max(0, t.ahora - (antes || t.ahora))); antes = t.ahora; if (!t.suena) return fase % 4; fase += dt / paso;
    if (pega) { const d = t.ahora - previo; previo = t.ahora; if (d > 300 && d < 1300) { const q = d > 900 ? d / 2 : d; paso += (q - paso) * 0.18; } const e = fase - Math.round(fase); fase -= e * 0.35; } return ((fase % 4) + 4) % 4;
  };
}
/** Los momentos grandes: dónde revienta y dónde se calma. Puro. partes viene de partesDe. */
export function momentosGrandes(p, partes) {
  if (!p || partes.length < 2) return []; const fs = partes.map((x) => x.f); const alto = Math.max(...fs); const bajo = Math.min(...fs); const ancho = alto - bajo; if (ancho < 0.08) return []; const beats = p.rej?.golpes.map((x) => x * 1000); const golpes = p.finos || p.golpes.map((i) => i * PASO);
  // Se busca el golpe exacto: donde el grave sube más de golpe cerca del cambio de parte.
  const seg = 1000 / PASO; const media = (i, j) => { let s = 0; let c = 0; for (let k = Math.max(0, i); k < Math.min(p.n, j); k++) { s += p.g[k]; c++; } return c ? s / c : 0; };
  const cerca = (l, t) => (l?.length ? l.reduce((a, x) => (Math.abs(x - t) < Math.abs(a - t) ? x : a)) : t);
  return partes.slice(1).flatMap((x, i) => { const s = x.f - partes[i].f; if (s < ancho * 0.28 && !(s > 0.04 && x.f >= alto - 0.02)) return s < -ancho * 0.35 ? [{ t: x.de, tipo: 'calma', f: x.f }] : []; const c = Math.round(x.de / PASO); let m = c; let v = -1; for (let k = c - 6 * seg; k <= c + 6 * seg; k += 2) { const d = media(k, k + 2 * seg) - media(k - 2 * seg, k); if (d > v) { v = d; m = k; } } const a = cerca(golpes, m * PASO); const t = Math.abs(a - m * PASO) < 700 ? a : m * PASO; const b = cerca(beats, t); return [{ t: Math.abs(b - t) < 90 ? b : t, tipo: 'estallido', f: (x.f - bajo) / ancho }]; });
}
