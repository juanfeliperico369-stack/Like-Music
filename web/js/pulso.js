// El pulso de una canción: cuánto grave y cuánto agudo hay en cada instante. Se mide del archivo real, en el dispositivo.
import { ES_ANDROID } from './base.js';
import { archivoDe } from './reproductor.js';
import { pulsoEn, rejillaDe, tonoMusical } from './golpe.js';

export const PASO = 50; // milisegundos por muestra
const HZ = 11025; const LARGA = 15 * 60000;

/** @param {Float32Array} x sonido en un canal. @returns {{n:number,g:Uint8Array,a:Uint8Array,golpes:number[]}} */
export function medir(x, hz) {
  const largo = (hz * PASO) / 1000; const n = Math.floor(x.length / largo); // el paso no es entero: redondearlo corría los golpes casi una décima de segundo al final de la canción
  const g = new Float32Array(n); const a = new Float32Array(n); const me = new Float32Array(n);
  const kg = 1 - Math.exp((-2 * Math.PI * 140) / hz); const ka = 1 - Math.exp((-2 * Math.PI * 1800) / hz); let b1 = 0; let b2 = 0; let m = 0;
  for (let i = 0, p = 0; i < n; i++) {
    let sg = 0; let sa = 0; let sm = 0; const de = p; const z = Math.floor((i + 1) * largo);
    for (; p < z; p++) { const v = x[p]; b1 += kg * (v - b1); b2 += kg * (b1 - b2); m += ka * (v - m); const h = v - m; const w = m - b2; sg += b2 * b2; sa += h * h; sm += w * w; }
    g[i] = Math.sqrt(sg / (p - de)); a[i] = Math.sqrt(sa / (p - de)); me[i] = Math.sqrt(sm / (p - de));
  }
  // El tope es el percentil 98: un solo golpe muy fuerte no aplasta el resto.
  const nivelar = (l) => { const tope = Float32Array.from(l).sort()[Math.floor(l.length * 0.98)] || 0; return Uint8Array.from(l, (v) => (tope > 1e-5 ? Math.min(255, (v / tope) * 255) : 0)); };
  let vol = 0; for (let i = 0; i < x.length; i += 7) vol += x[i] * x[i]; vol = Math.sqrt(vol / Math.max(1, x.length / 7)); const G = nivelar(g); const golpes = []; let ultimo = -9;
  for (let i = 1; i < n; i++) { let base = 0; let c = 0; for (let j = Math.max(0, i - 8); j < i; j++) { base += G[j]; c++; } if (G[i] > 90 && G[i] - base / c > 45 && i - ultimo >= 4) { golpes.push(i); ultimo = i; } }
  return { n, g: G, a: nivelar(a), m: nivelar(me), golpes, vol, finos: afinarGolpes(x, hz, golpes) };
}
/** El milisegundo de cada golpe. La medida gruesa solo dice en qué veinteavo de segundo cayó; aquí se busca, de dos en dos milisegundos, dónde arranca de verdad. */
export function afinarGolpes(x, hz, golpes) {
  const paso = Math.max(1, Math.round(hz * 0.002)); const k = 1 - Math.exp((-2 * Math.PI * 160) / hz); const grueso = (hz * PASO) / 1000;
  return golpes.map((i) => { const de = Math.max(0, Math.round((i - 2) * grueso)); const n = Math.min(Math.floor((x.length - de) / paso), Math.floor((grueso * 3.4) / paso)); const e = new Float32Array(Math.max(1, n)); let b1 = 0; let b2 = 0; let tope = 0;
    for (let j = 0, p = de; j < n; j++) { for (let q = 0; q < paso; q++, p++) { b1 += k * (x[p] - b1); b2 += k * (b1 - b2); const v = Math.abs(b2); if (v > e[j]) e[j] = v; } if (j > 3 && e[j] < e[j - 1] * 0.93) e[j] = e[j - 1] * 0.93; }
    // Arranca donde sube más en 12 ms; se mira contra lo que venía sonando.
    let m = 0; let mejor = -1; for (let j = 8; j < n - 6; j++) { const v = e[j + 6] - e[j]; if (v > tope) tope = v; if (v > mejor * 1.04) { mejor = v; m = j; } } while (m > 8 && e[m + 5] - e[m - 1] > tope * 0.8) m--; return Math.round(((de + (m + 2) * paso) / hz) * 1000); });
}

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
  const x = b.getChannelData(0); if (b.numberOfChannels > 1) { const y = b.getChannelData(1); for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i]) / 2; }
  const m = medir(x, b.sampleRate); const r = rejillaDe(x, b.sampleRate); m.rej = r.bpm ? { bpm: r.bpm, golpes: r.golpes, uno: r.uno, firme: r.firme } : null; m.notas = await notasMedidas(x, b.sampleRate); m.tono = tonoMusical(x, b.sampleRate); return m;
}
/** Qué nota manda cada décima de segundo: 0 a 11 desde do, o 255 si ninguna sobresale. Es la melodía o el acorde que más se oye. */
export async function notasMedidas(x, hz) {
  const baja = Math.max(1, Math.round(hz / 5512)); const h = hz / baja; const N = 1024; const salto = hz / 10; const n = Math.max(0, Math.floor((x.length - N * baja) / salto)); const r = new Uint8Array(n).fill(255); const y = new Float32Array(N); const v = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); const w = []; for (let m = 55; m < 86; m++) w.push([m % 12, 2 * Math.cos((2 * Math.PI * 440 * 2 ** ((m - 69) / 12)) / h)]); let reloj_ = performance.now(); let va = 255; let c0 = new Float32Array(12);
  for (let q = 0; q < n; q++) {
    const de = Math.floor(q * salto); let e = 0; for (let i = 0; i < N; i++) { let s = 0; const p = de + i * baja; for (let k = 0; k < baja; k++) s += x[p + k]; y[i] = (s / baja) * v[i]; e += y[i] * y[i]; }
    const c = new Float32Array(12); if (e > 1e-4) for (const [i, k] of w) { let a = 0; let b = 0; for (let j = 0; j < N; j++) { const z = y[j] + k * a - b; b = a; a = z; } c[i] += Math.max(0, a * a + b * b - k * a * b); }
    let t = 0; for (let i = 0; i < 12; i++) { c0[i] = c0[i] * 0.45 + c[i]; t += c0[i]; } let j = 0; for (let i = 1; i < 12; i++) if (c0[i] > c0[j]) j = i; if (t > 0 && c0[j] > t * 0.22) { if (va === 255 || c0[j] > c0[va] * 1.25) va = j; } else va = 255; r[q] = va; if (performance.now() - reloj_ > 40) { await new Promise((ok) => setTimeout(ok)); reloj_ = performance.now(); }
  } return r;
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
export function vivoAhora() { if (performance.now() - VIVO.t > 700 || !VIVO.b) return null; const { b } = VIVO; const m = (i, j) => { let s = 0; for (let k = i; k < j; k++) s += b[k]; return s / (j - i); }; return { b, g: Math.min(1, m(0, 4) * 1.2), a: Math.min(1, m(9, 15) * 1.4), m: Math.min(1, m(4, 9) * 1.3), nota: 255 }; }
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
