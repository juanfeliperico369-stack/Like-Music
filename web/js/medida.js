// Medir el sonido: golpes, tono, notas, voz y rastro. Es cálculo largo, así que corre en un hilo aparte y la pantalla nunca lo espera.
/* global OBRERO */
import { HZ_RASTRO, rastroDe } from './rastro.js';
import { rejillaDe, tonoMusical } from './golpe.js';
import { medirRetrato } from './retrato.js';
import { acordesDe, tonoDeAcordes } from './acordes.js';

export const PASO = 50; // milisegundos por muestra
export const VERSION_F = 1; const TROZO = 0.1;
export const PASO_B = 20; // milisegundos por medida de la voz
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
/** Qué nota manda cada décima de segundo: 0 a 11 desde do, o 255 si ninguna sobresale. Es la melodía o el acorde que más se oye. */
export async function notasMedidas(x, hz) {
  const baja = Math.max(1, Math.round(hz / 5512)); const h = hz / baja; const N = 1024; const salto = hz / 10; const n = Math.max(0, Math.floor((x.length - N * baja) / salto)); const r = new Uint8Array(n).fill(255); const y = new Float32Array(N); const v = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); const w = []; for (let m = 55; m < 86; m++) w.push([m % 12, 2 * Math.cos((2 * Math.PI * 440 * 2 ** ((m - 69) / 12)) / h)]); let reloj_ = performance.now(); let va = 255; let c0 = new Float32Array(12);
  for (let q = 0; q < n; q++) {
    const de = Math.floor(q * salto); let e = 0; for (let i = 0; i < N; i++) { let s = 0; const p = de + i * baja; for (let k = 0; k < baja; k++) s += x[p + k]; y[i] = (s / baja) * v[i]; e += y[i] * y[i]; }
    const c = new Float32Array(12); if (e > 1e-4) for (const [i, k] of w) { let a = 0; let b = 0; for (let j = 0; j < N; j++) { const z = y[j] + k * a - b; b = a; a = z; } c[i] += Math.max(0, a * a + b * b - k * a * b); }
    let t = 0; for (let i = 0; i < 12; i++) { c0[i] = c0[i] * 0.45 + c[i]; t += c0[i]; } let j = 0; for (let i = 1; i < 12; i++) if (c0[i] > c0[j]) j = i; if (t > 0 && c0[j] > t * 0.22) { if (va === 255 || c0[j] > c0[va] * 1.25) va = j; } else va = 255; r[q] = va; if (performance.now() - reloj_ > 40) { await new Promise((ok) => setTimeout(ok)); reloj_ = performance.now(); }
  } return r;
}
/** Lo que hace falta para mezclarla. Tiempos en milisegundos. Pura.
 * @returns {{ v:number, dur:number, ini:number, fin:number, sube:number, baja:number, bpm:number, firme:boolean, tono:object|null, e:number, abre:number[], cierra:number[] }} */
export function estudioDe(x, hz) {
  const paso = Math.round(hz * TROZO); const n = Math.floor(x.length / paso); const f = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = i * paso, z = j + paso; j < z; j++) s += x[j] * x[j]; f[i] = Math.sqrt(s / paso); }
  const orden = Float32Array.from(f).sort(); const tope = orden[Math.floor(n * 0.95)] || 1e-6; const medio = orden[n >> 1] || 1e-6; const dur = Math.round((x.length / hz) * 1000); const ms = (i) => Math.round((i * paso * 1000) / hz);
  let a = 0; while (a < n - 1 && f[a] < tope * 0.03) a++; let z = n - 1; while (z > a && f[z] < tope * 0.03) z--;
  // Dónde coge fuerza y dónde empieza a irse: promedios de dos segundos contra la mitad de la canción.
  const V = 20; const prom = (i) => { let s = 0; let c = 0; for (let j = i; j < Math.min(n, i + V); j++) { s += f[j]; c++; } return s / Math.max(1, c); }; let sube = a; while (sube < Math.min(z, a + 450) && prom(sube) < medio * 0.75) sube++; let baja = z; while (baja > Math.max(a, z - 450) && prom(Math.max(0, baja - V)) < medio * 0.6) baja--;
  const r = rejillaDe(x, hz); const tono = tonoMusical(x, hz); const compases = r.bpm ? r.golpes.filter((_, i) => (((i - r.uno) % 4) + 4) % 4 === 0).map((t) => Math.round(t * 1000)) : []; let q = 0; for (const v of r.g || []) q += v; const lleno_ = (r.g?.length ? q / r.g.length / 255 : 0.3);
  const e = Math.round(100 * Math.max(0, Math.min(1, (Math.min(1, tope / 0.35) * 0.35 + Math.min(1, lleno_ * 1.7) * 0.3 + Math.max(0, Math.min(1, ((r.bpm || 90) - 65) / 85)) * 0.35))));
  return { v: VERSION_F, dur, ini: ms(a), fin: Math.min(dur, ms(z + 1)), sube: ms(sube), baja: ms(baja), bpm: r.bpm, firme: r.firme, tono, e, abre: compases.filter((t) => t < 60000), cierra: compases.filter((t) => t > dur - 90000) };
}
/** Fuerza de la voz cada 20 ms, de 0 a 1: lo que suena igual en los dos lados y entre 200 y 3.500 Hz. */
export function vozEn(L, R_, hz) {
  const largo = (hz * PASO_B) / 1000; const n = Math.floor(L.length / largo); // el paso no es entero: redondearlo atrasaba la letra casi medio segundo al final de la canción
  const e = new Float32Array(n); const ka = 1 - Math.exp((-2 * Math.PI * 200) / hz); const kb = 1 - Math.exp((-2 * Math.PI * 3500) / hz); let a = 0; let a2 = 0; let b = 0;
  for (let i = 0, p = 0; i < n; i++) { let s = 0; const a_ = p; const z = Math.floor((i + 1) * largo); for (; p < z; p++) { const m = (L[p] + R_[p]) / 2; const d = Math.abs(L[p] - R_[p]) / 2; const v = Math.sign(m) * Math.max(0, Math.abs(m) - d * 0.6); a += ka * (v - a); a2 += ka * (v - a - a2); const h = v - a - a2; b += kb * (h - b); s += b * b; } e[i] = Math.log10(s / (p - a_) + 1e-7); }
  const o = Float32Array.from(e).sort(); const bajo = o[Math.floor(n * 0.1)] || 0; const alto = o[Math.floor(n * 0.95)] || 1; const r = Math.max(0.3, alto - bajo); return Float32Array.from(e, (v) => Math.max(0, Math.min(1, (v - bajo) / r)));
}
/** Todo en un canal. Sin tocar lo que llegó. */
export function enUno(l) { const x = Float32Array.from(l[0]); for (let j = 1; j < l.length; j++) { const y = l[j]; for (let i = 0; i < x.length; i++) x[i] += y[i]; } if (l.length > 1) for (let i = 0; i < x.length; i++) x[i] /= l.length; return x; }
/** A la frecuencia del rastro, por si el celular no quiso abrir el archivo en ella. */
export function aRastro(x, hz) { if (hz === HZ_RASTRO) return x; const paso = hz / HZ_RASTRO; const r = new Float32Array(Math.floor(x.length / paso)); for (let i = 0; i < r.length; i++) { let s = 0; const a = Math.floor(i * paso); const z = Math.max(a + 1, Math.floor((i + 1) * paso)); for (let j = a; j < z; j++) s += x[j]; r[i] = s / (z - a); } return r; }
const fuerzaDe = (x, salto) => { let s = 0; let n = 0; for (let i = 0; i < x.length; i += salto) { s += x[i] * x[i]; n++; } return Math.sqrt(s / n) || 1e-4; };
/** Los trabajos: cada uno recibe los canales y su frecuencia. */
export const MEDIDAS = {
  pulso: async (l, hz) => { const x = enUno(l); const m = medir(x, hz); const r = rejillaDe(x, hz); m.rej = r.bpm ? { bpm: r.bpm, golpes: r.golpes, uno: r.uno, firme: r.firme } : null; m.notas = await notasMedidas(x, hz); m.tono = tonoMusical(x, hz); return m; },
  retrato: (l, hz) => medirRetrato(l, hz), estudio: (l, hz) => estudioDe(enUno(l), hz), voz: (l, hz) => vozEn(l[0], l[1] || l[0], hz), rastro: (l, hz) => rastroDe(aRastro(enUno(l), hz)),
  acordes: (l, hz) => { const x = enUno(l); const r = rejillaDe(x, hz); const q = acordesDe(x, hz, r); return { ...q, bpm: r.bpm, firme: r.firme, golpes: r.golpes.length > 15 ? r.golpes : Array.from({ length: Math.ceil((x.length / hz) * 2) + 1 }, (_, i) => i / 2), tono: tonoDeAcordes(q.l, tonoMusical(x, hz)) }; },
  mesa: (l, hz) => { const x = enUno(l); return { rms: fuerzaDe(x, 5), r: rejillaDe(x, hz), tono: tonoMusical(x, hz), medida: medir(x, hz) }; }, cara: (l, hz) => { const x = enUno(l); return { rms: fuerzaDe(x, 3), pulso: medir(x, hz) }; },
};
const AP = { hilo: undefined, turno: 0, faltan: new Map(), reloj: 0 };
function hiloAparte() {
  if (AP.hilo !== undefined) return AP.hilo; AP.hilo = null; if (typeof OBRERO === 'undefined' || typeof Worker === 'undefined') return null;
  try { const u = URL.createObjectURL(new Blob([OBRERO], { type: 'text/javascript' })); const h = AP.hilo = new Worker(u); h.onmessage = ({ data }) => { const x = AP.faltan.get(data.n); AP.faltan.delete(data.n); if (data.mal) x?.no(new Error(data.mal)); else x?.ok(data.r); descansar(); }; h.onerror = (e) => { e.preventDefault?.(); AP.hilo = null; const l = [...AP.faltan.values()]; AP.faltan.clear(); for (const x of l) x.aqui(); }; setTimeout(() => URL.revokeObjectURL(u), 10000); } catch { AP.hilo = null; } return AP.hilo;
}
/** Sin trabajo por un rato, el hilo se cierra y devuelve su memoria. */
function descansar() { clearTimeout(AP.reloj); AP.reloj = setTimeout(() => { if (!AP.hilo || AP.faltan.size) return; AP.hilo.terminate(); AP.hilo = undefined; }, 25000); }
/** Mide un sonido ya abierto sin trabar la pantalla. que: uno de MEDIDAS. Si no hay hilo aparte, se mide aquí. */
export function medirAparte(que, b) {
  const canales = () => Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i)); const h = hiloAparte(); const aqui = async () => { await new Promise((ok) => setTimeout(ok, 60)); return MEDIDAS[que](canales(), b.sampleRate); }; if (!h) return aqui();
  return new Promise((ok, no) => { const n = ++AP.turno; clearTimeout(AP.reloj); AP.faltan.set(n, { ok, no, aqui: () => aqui().then(ok, no) }); const l = canales().map((x) => x.slice()); h.postMessage({ n, que, l, hz: b.sampleRate }, l.map((x) => x.buffer)); });
}
