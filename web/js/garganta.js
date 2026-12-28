// La garganta: las voces propias de la app. Se bajan una vez, viven en el equipo y el texto nunca sale de él. Generan la voz en un hilo aparte que se apaga solo. Es igual en Like Music y en Like Book.
import { fonemasDe } from './fonemas.js';
import { juntarL, porLeerL, trozosL } from './lecturas.js';

const NO_HAY = typeof Worker === 'undefined' || typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined' || typeof caches === 'undefined';
const DE_DONDE = 'https://juanfeliperico369-stack.github.io/Like-Music/voces/'; const BODEGA = 'infinite-tree-voces-1'; const HZ_V = 24000;
/** Cada archivo con su firma: si no es exactamente este, no se usa. El motor es el mismo para todos los idiomas; cada idioma trae su voz. */
const MOTOR_V = [['motor-js-1.bin', '79fdb1fff165e859557c4d81d60edff1206b709cd35d2df1a005388411924a7e', 0.02], ['motor-1.bin', 'd0f8a52861f45fc79e80a1b3a150842dd617cd1dc488f50e7ebf727f180a7763', 2.8]];
const IDIOMAS_G = {
  es: [['voces-2.bin', 'e3cf2bd2ecd3466dea8750bfe536f61834c78e879fad9def3e58c0acfb5ec3a1', 15.5], ['gestos-2.bin', 'bcb7d5d4f984577a0343a928befa7f9a4660729f5b18939690be937da246af9b', 0.3]],
  en: [['voz-en-1.bin', '2d300b32beb8e28df35b38deccdaeb54af0863fd2cadf6e642fb662105ba716a', 9.0]],
  pt: [['voz-pt-1.bin', '46b94651a5ba12efc83dce35f6045cf02ee2aaaec00ca9a1a65207740346137c', 8.7]],
  fr: [['voz-fr-1.bin', '9ecb6b10a3c47c8f60ccd7bb25e22e03f3b13ccf7e2402cd6515ffe653e8c28b', 8.6]],
  it: [['voz-it-1.bin', 'c3fa9b7d0ec3cf14ab72042ea67f692df5062431af687b1011ab7b423be0a550', 8.6]],
  de: [['voz-de-1.bin', '4f36ae5a986305ebf892b069cdc238d4cf07498c33c02a01a8eaf9544a770c47', 8.9]],
};
const piezasV = (l) => [...MOTOR_V, ...(IDIOMAS_G[l] || [])];
/** ¿Hay voces de la casa en este idioma? */
export const hablaG = (l) => !NO_HAY && !!IDIOMAS_G[l];
/** Una voz es una receta sobre cuatro identidades: clara y viva (mujeres), honda y firme (hombres). ti, de quién es el timbre; me, de quién es la melodía al hablar (cada lista suma 1); g, el tamaño de la garganta (menos de 1, más grave); r, el paso (menos de 1, más despacio); b, p y t, cuerpo, presencia y aire en decibeles; s, los silencios. */
export const RECETAS = {
  roble: { ti: [0, 0, 0.5, 0.5], me: [0, 0.04, 0.11, 0.85], g: 0.86, r: 0.95, b: 2.5, p: 0.5, t: 0, s: 1.15 },
  medialuz: { ti: [0.15, 0.85, 0, 0], me: [0, 0.82, 0, 0.18], g: 0.95, r: 0.9, b: 1.5, p: 0, t: 0.5, s: 1.3 },
  faro: { ti: [0, 0, 0.2, 0.8], me: [0, 0.12, 0.08, 0.8], g: 0.95, r: 1.02, b: 1.5, p: 1, t: 0, s: 1 },
  marea: { ti: [0.5, 0.5, 0, 0], me: [0.45, 0.55, 0, 0], g: 0.98, r: 0.98, b: 1, p: 0.5, t: 0, s: 1.1 },
};
/** Una voz a la medida: cinco perillas de 0 a 100. Pura. */
export function recetaDe({ quien = 50, grave = 50, calma = 50, cerca = 50, viva = 50 } = {}) { const f = quien / 100; const h = 1 - f; const a = 0.2 + (viva / 100) * 0.8; return { ti: [0.45 * f, 0.55 * f, 0.5 * h, 0.5 * h], me: [f * (1 - a), f * a, h * (1 - a), h * a], g: 1.1 - (grave / 100) * 0.24, r: 1.14 - (calma / 100) * 0.3, b: (cerca / 100) * 4, p: 1.5 - (cerca / 100) * 1.5, t: (cerca / 100) * 1.5 - 0.5, s: 0.8 + (calma / 100) * 0.7 }; }
const PERILLAS_V = ['quien', 'grave', 'calma', 'cerca', 'viva']; const LETRAS_V = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
/** Una voz a la medida en un código corto, para pasarla a otro equipo o a la app hermana. La última letra comprueba que se copió bien. Pura. */
export function codigoVoz(m = {}) { let n = PERILLAS_V.reduce((s, k) => s * 21 + Math.round(Math.max(0, Math.min(100, m[k] ?? 50)) / 5), 0); const suma = n % 31; let t = ''; for (let i = 0; i < 5; i++) { t = LETRAS_V[n % 32] + t; n = Math.floor(n / 32); } return `VOZ-${t}${LETRAS_V[suma]}`; }
/** Lee un código de voz. Null si está mal copiado. Pura. */
export function leerCodigoVoz(t) { const x = String(t || '').toUpperCase().replace(/^\s*VOZ/, '').replace(/[^A-Z0-9]/g, ''); if (x.length !== 6) return null; let n = 0; for (const c of x.slice(0, 5)) { const i = LETRAS_V.indexOf(c); if (i < 0) return null; n = n * 32 + i; } if (n >= 21 ** 5 || LETRAS_V[n % 31] !== x[5]) return null; const m = {}; for (const k of [...PERILLAS_V].reverse()) { m[k] = (n % 21) * 5; n = Math.floor(n / 21); } return m; }
const cede = (l, q) => { const f = l[0] + l[1]; const n = Math.max(0, Math.min(1, f + q)); const rep = (a, b, t, d) => (a + b > 0.001 ? [(a / (a + b)) * t, (b / (a + b)) * t] : [t * d, t * (1 - d)]); return [...rep(l[0], l[1], n, 0.45), ...rep(l[2], l[3], 1 - n, 0.4)]; };
/** El mismo narrador haciendo de otro: t mayor que 1, más aguda; menor, más gruesa. Pura. */
export function haciendoDe(r, t) { const x = Math.max(0.78, Math.min(1.3, t)); return x === 1 ? r : { ...r, g: r.g * x ** 0.5, ti: cede(r.ti, (x - 1) * 1.1), me: cede(r.me, (x - 1) * 0.9) }; }
/** La voz siente lo que presenta: con una canción encendida va más viva; con una triste, más despacio y bajito de tono. v va de -1 a 1 y e de 0 a 1. Pura. */
export function animada(r, { v = 0, e = 0.5 } = {}) { const q = (e - 0.5) * 2; const mueve = Math.max(-0.12, Math.min(0.16, q * 0.1 + v * 0.06)); const de = r.me[3] >= r.me[1] ? 3 : 1; const me = [...r.me]; const k = Math.min(me[de], Math.abs(mueve)); if (mueve > 0 && de === 3) { me[3] -= k; me[1] += k; } else if (mueve < 0) { me[de] -= k; me[de === 3 ? 2 : 0] += k; } return { ...r, me, r: r.r * (1 + q * 0.05 + v * 0.02), s: r.s * (1 - q * 0.15) }; }
let bajaG = '';
/** Los idiomas que ya se bajaron. */
export const listasG = new Set();
/** Cómo van las voces de un idioma: no (no hay), nada, bajando o lista. */
export const estadoG = (l) => (listasG.has(l) ? 'lista' : !hablaG(l) ? 'no' : bajaG === l ? 'bajando' : 'nada');
/** GA.l es el idioma del que se habla en pantalla; GA.estado, cómo van sus voces. */
export const GA = { l: 'es', va: 0, lento: 0, falla: '', get estado() { return estadoG(this.l); } };
/** Cuántos MB faltan por bajar para un idioma. */
export const pesoG = (l) => Math.round((listasG.size ? IDIOMAS_G[l] : piezasV(l)).reduce((s, x) => s + x[2], 0));
let alCambiarG = () => {}; let hilo = null; let espera_ = new Map(); let nG = 0; let siesta = 0; let turnoG = 0; let ctxG = null; let fuentes = []; const yaHechas = new Map();
/** ¿Cuáles están bajadas? Se mira una vez, al abrir. */
export async function iniciarGarganta(al, l = 'es') { alCambiarG = al || alCambiarG; GA.l = l; if (NO_HAY) return; try { if (!await caches.has(BODEGA)) return; const c = await caches.open(BODEGA); const hay = new Set((await c.keys()).map((q) => q.url.split('/').pop())); for (const k of Object.keys(IDIOMAS_G)) if (piezasV(k).every(([f]) => hay.has(f))) listasG.add(k); alCambiarG();
    // Quien ya tenía las voces de antes recibe las nuevas sin pedirlas, si no gasta datos.
    const buenas = new Set([...MOTOR_V, ...Object.values(IDIOMAS_G).flat()].map(([f]) => f)); const viejas = [...hay].filter((f) => !buenas.has(f.replace(/\.parte$/, ''))); if (!viejas.length) return; const red = navigator.connection; const van = Object.keys(IDIOMAS_G).filter((k) => !listasG.has(k) && viejas.some((f) => f.startsWith(k === 'es' ? 'voces-' : `voz-${k}-`))); if (van.length && (!navigator.onLine || red?.saveData || red?.type === 'cellular')) return; for (const k of van) if (!await bajarGarganta(k)) return; await Promise.all(viejas.map((f) => c.delete(DE_DONDE + f))); } catch { /* sin bodega no hay voces guardadas: se puede intentar bajarlas */ } }
const firmaG = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
let faltaG = '';
/** Baja las voces. Avisa cada tanto cuánto va, de 0 a 1. */
export async function bajarGarganta(l = GA.l) {
  if (bajaG || estadoG(l) !== 'nada') return estadoG(l) === 'lista'; bajaG = l; GA.va = 0; GA.falla = ''; alCambiarG(); let ya = 0; const total = piezasV(l).reduce((s, x) => s + x[2], 0) * 1e6;
  try {
    const c = await caches.open(BODEGA); for (const [f, sha, mb] of piezasV(l)) {
      if (await c.match(DE_DONDE + f)) { ya += mb * 1e6; continue; }
      // Si la descarga se corta, lo que alcanzó a llegar se guarda y la próxima vez sigue desde ahí.
      const media = `${DE_DONDE + f}.parte`; const antes = await c.match(media).then((x) => x?.arrayBuffer()); let r = await fetch(DE_DONDE + f, antes?.byteLength ? { headers: { Range: `bytes=${antes.byteLength}-` } } : {}); const sigue = r.status === 206; if (r.status === 416) r = await fetch(DE_DONDE + f); if (!r.ok) throw new Error(`HTTP ${r.status}`); const partes = sigue ? [antes] : []; if (sigue) ya += antes.byteLength; const lee = r.body.getReader(); let dijo = 0;
      for (;;) { let q; try { q = await lee.read(); } catch (e) { await c.put(media, new Response(new Blob(partes))).catch(() => {}); throw e; } const { done, value } = q; if (done) break; partes.push(value); ya += value.length; if (performance.now() - dijo > 300) { dijo = performance.now(); GA.va = Math.min(0.99, ya / total); alCambiarG(); } }
      const b = await new Blob(partes).arrayBuffer(); await c.delete(media); if (await firmaG(b) !== sha) throw new Error('La descarga llegó incompleta'); await c.put(DE_DONDE + f, new Response(b));
    } navigator.storage?.persist?.().catch(() => {}); bajaG = ''; listasG.add(l); GA.va = 1; alCambiarG(); return true;
  } catch (e) { bajaG = ''; GA.falla = e.message; faltaG = l; alCambiarG(); return false; }
}
/** Si se cortó por falta de señal, sigue sola cuando vuelve el internet. */
if (typeof addEventListener === 'function' && !NO_HAY) addEventListener('online', () => { const red = navigator.connection; if (GA.falla && faltaG && !red?.saveData && red?.type !== 'cellular') bajarGarganta(faltaG); });
/** Quita las voces de un idioma. Con el último se va también el motor. */
export async function borrarGarganta(l = GA.l) { dormirG(); yaHechas.clear(); listasG.delete(l); if (listasG.size) { const c = await caches.open(BODEGA); await Promise.all(IDIOMAS_G[l].map(([f]) => c.delete(DE_DONDE + f))); } else await caches.delete(BODEGA); GA.va = 0; GA.falla = ''; faltaG = ''; alCambiarG(); }

// ---- El hilo ----
/** Vive aparte: recibe sonidos escritos y devuelve la voz ya vestida (cuerpo, presencia, aire y nivel parejo). */
function obreroG() {
  let S_ = null; let GE = null; let LEE = null; let CAB = null; let ID = JSON.parse(IDS_V); const FILAS = 164;
  const f16 = (h) => { const e = (h >> 10) & 31; const m = h & 1023; return (h & 32768 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * (m / 1024)); };
  /** Arma el modelo: los pesos viajan en 4 bits, por bloques de 128, y aquí vuelven a los 8 bits por canal que entiende el motor. */
  const armar = (b, { n, seg, lit, dat }) => {
    const sal = new Uint8Array(n); let p = 0; let a = lit; let d = dat; const esc_ = []; const faltan = [];
    for (const g of seg) {
      if (g[0] === 4) { sal.set(b.subarray(d, d + g[1]), p); d += g[1]; p += g[1]; continue; } if (!g[0]) { sal.set(b.subarray(a, a + g[1]), p); a += g[1]; p += g[1]; continue; } if (g[0] === 2) { faltan.push([p, g[2]]); p += g[1] * 4; continue; }
      if (g[0] === 3) { const x = new Float32Array(g[1]); for (let i = 0; i < x.length; i++, d += 2) x[i] = f16(b[d] | (b[d + 1] << 8)); sal.set(new Uint8Array(x.buffer), p); p += x.byteLength; continue; }
      const [, bits, dims, ca, ba] = g; const D = [...dims, 1, 1].slice(0, 3); const B = [...D]; B[ba] = Math.ceil(D[ba] / 128); const nb = B[0] * B[1] * B[2]; const e = new Float32Array(nb); for (let i = 0; i < nb; i++, d += 2) e[i] = f16(b[d] | (b[d + 1] << 8)); const total = D[0] * D[1] * D[2]; const v = new Float32Array(total); const mx = new Float32Array(D[ca]); let i = 0; const c = [0, 0, 0];
      for (c[0] = 0; c[0] < D[0]; c[0]++) for (c[1] = 0; c[1] < D[1]; c[1]++) for (c[2] = 0; c[2] < D[2]; c[2]++, i++) { const q = bits === 4 ? ((i & 1 ? b[d + (i >> 1)] >> 4 : b[d + (i >> 1)] & 15) << 28) >> 28 : (b[d + i] << 24) >> 24; const x = q * e[((ba ? c[0] : c[0] >> 7) * B[1] + (ba === 1 ? c[1] >> 7 : c[1])) * B[2] + (ba === 2 ? c[2] >> 7 : c[2])]; v[i] = x; const y = Math.abs(x); if (y > mx[c[ca]]) mx[c[ca]] = y; }
      d += bits === 4 ? (total + 1) >> 1 : total; for (let k = 0; k < mx.length; k++) mx[k] = Math.max(mx[k], 1e-9) / 127; esc_.push(mx); const paso = ca === 0 ? D[1] * D[2] : ca === 1 ? D[2] : 1; for (let k = 0; k < total; k++) sal[p + k] = Math.round(v[k] / mx[Math.floor(k / paso) % D[ca]]); p += total;
    } for (const [q, k] of faltan) sal.set(new Uint8Array(esc_[k].buffer), q); return sal;
  };
  /** De letras a sonidos: las excepciones primero y, si no está, la red pequeña. */
  const leer = async (w) => {
    if (CAB.X[w]) return CAB.X[w]; const x = [1]; for (const c of w) { const i = CAB.L.indexOf(c); if (i >= 0) x.push(i + 2); } x.push(1); const n = x.length; const o = (await LEE.run({ x: new ort.Tensor('int64', BigInt64Array.from(x, BigInt), [1, n]) })).y.data; const C = CAB.C.length; const en = (k, j) => o[k * n + j]; const ch = []; let mejor = -1; let cuanto = -1e9;
    const gana = (j, vale) => { let k = -1; for (let i = 0; i < C; i++) if ((vale || CAB.C[i]) && (k < 0 || en(i, j) > en(k, j))) k = i; return CAB.C[k]; };
    // Una letra doble siempre suena: si la red dudó en cuál de las dos poner el sonido, va en la segunda.
    for (let j = 1; j < n - 1; j++) { ch[j] = gana(j, true); if (!ch[j] && j > 1 && x[j] === x[j - 1] && !ch[j - 1]) ch[j] = gana(j, false); if (ch[j]) { const q = en(C + 1, j) - en(C, j); if (q > cuanto) { cuanto = q; mejor = j; } } }
    let r = ''; for (let j = 1; j < n - 1; j++) if (ch[j]) r += (j === mejor ? '\u02c8' : en(C + 2, j) > en(C, j) && en(C + 2, j) > en(C + 1, j) ? '\u02cc' : '') + ch[j]; return r;
  };
  const filtro = (x, b, a) => { let x1 = 0; let x2 = 0; let y1 = 0; let y2 = 0; const [b0, b1, b2] = b.map((v) => v / a[0]); const a1 = a[1] / a[0]; const a2 = a[2] / a[0]; for (let i = 0; i < x.length; i++) { const v = x[i]; const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } };
  const repisa = (x, f, db, hz, s) => { const A = 10 ** (db / 40); const w = (2 * Math.PI * f) / hz; const c = Math.cos(w); const q = Math.sqrt(2 * A) * Math.sin(w); filtro(x, [A * (A + 1 - s * (A - 1) * c + q), s * 2 * A * (A - 1 - s * (A + 1) * c), A * (A + 1 - s * (A - 1) * c - q)], [A + 1 + s * (A - 1) * c + q, -s * 2 * (A - 1 + s * (A + 1) * c), A + 1 + s * (A - 1) * c - q]); };
  const monte = (x, f, db, Q, hz) => { const A = 10 ** (db / 40); const w = (2 * Math.PI * f) / hz; const al = Math.sin(w) / 2 / Q; const c = -2 * Math.cos(w); filtro(x, [1 + al * A, c, 1 - al * A], [1 + al / A, c, 1 - al / A]); };
  /** Limpia y empareja: sin el retumbe de abajo, sin eses que piquen y con cada palabra a la misma distancia. */
  const pulir = (x, hz) => {
    const w = (2 * Math.PI * 62) / hz; const c = Math.cos(w); const al = Math.sin(w) / 1.4; filtro(x, [(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]);
    // Las eses: la voz se parte en dos a los 4,8 kHz (juntas vuelven a dar lo mismo) y, si lo de arriba pesa demasiado, se baja solo eso y solo mientras dura.
    const s = Float32Array.from(x); const w2 = (2 * Math.PI * 4800) / hz; const c2 = Math.cos(w2); const a2 = Math.sin(w2) / Math.SQRT2; const den = [1 + a2, -2 * c2, 1 - a2]; for (let i = 0; i < 2; i++) { filtro(s, [(1 + c2) / 2, -(1 + c2), (1 + c2) / 2], den); filtro(x, [(1 - c2) / 2, 1 - c2, (1 - c2) / 2], den); }
    const sube = 1 - Math.exp(-1 / (hz * 0.0015)); const baja = 1 - Math.exp(-1 / (hz * 0.03)); const lento = 1 - Math.exp(-1 / (hz * 0.25)); let es = 0; let ep = 0; let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const piso = m * 0.02; const medio = m * 0.22; let el = m * 0.14;
    for (let i = 0; i < x.length; i++) {
      const a = Math.abs(s[i]); es += (a - es) * (a > es ? sube : baja); const b = Math.abs(x[i]); if (b > piso && es < b) el += (b - el) * lento; const techo = Math.max(el * 0.42, piso); const v = x[i] + s[i] * (es > techo ? Math.max(0.35, techo / es) : 1);
      const q = Math.abs(v); ep += (q - ep) * (q > ep ? sube * 0.3 : baja * 0.35); x[i] = ep > medio ? v * (medio / ep) ** 0.35 : v;
    } return x;
  };
  const vestir = (x, r, hz) => {
    pulir(x, hz); if (r.b) repisa(x, 190, r.b, hz, 1); if (r.p) monte(x, 2900, r.p, 0.9, hz); if (r.t) repisa(x, 6000, r.t, hz, -1);
    // Nivel parejo entre frases sin aplastarlas: se mide lo que habla, no los silencios, y solo se contienen los picos.
    let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); let e = 0; let n = 0; for (const v of x) if (Math.abs(v) > m * 0.05) { e += v * v; n++; } const k = 0.15 / (Math.sqrt(e / (n || 1)) || 1); const f = Math.round(hz * 0.005);
    for (let i = 0; i < x.length; i++) { const v = x[i] * k; const a = Math.abs(v); x[i] = (a < 0.6 ? v : Math.sign(v) * (0.6 + 0.35 * Math.tanh((a - 0.6) / 0.35))) * Math.min(1, i / f, (x.length - 1 - i) / f); } return x;
  };
  /** El gesto de la frase: el timbre de unas identidades y la melodía de otras, según lo larga que sea. */
  const gesto = (r, n) => { const i = Math.min(FILAS - 1, n <= 48 ? n : 48 + ((n - 48) >> 2)); const s = new Float32Array(256); for (let q = 0; q < 4; q++) { const de = (q * FILAS + i) * 256; for (let j = 0; j < 256; j++) s[j] += (GE[de + j] / 12000) * (j < 128 ? r.ti[q] : r.me[q]); } return s; };
  self.onmessage = async ({ data: d }) => {
    try {
      if (d.abre) { ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([d.abre.motor], { type: 'application/wasm' })) }; const abre = (m) => ort.InferenceSession.create(m, { executionProviders: ['wasm'] });
        if (!d.abre.gestos) { const b = d.abre.voces; const n = new DataView(b.buffer).getUint32(0, true); CAB = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); ID = CAB.ids; CAB.X = Object.fromEntries(CAB.X.split('|').map((x) => x.split(' '))); GE = new Int16Array(b.slice(CAB.ges, CAB.ges + FILAS * 2048).buffer); LEE = await abre(armar(b, CAB.lee)); S_ = await abre(armar(b, CAB.voz)); return self.postMessage({ n: d.n, T: CAB.T }); }
        GE = new Int16Array(d.abre.gestos); S_ = await abre(d.abre.voces); return self.postMessage({ n: d.n, ok: 1 }); }
      if (d.lee) { const pal = {}; for (const w of d.lee) pal[w] = await leer(w); return self.postMessage({ n: d.n, pal }); }
      const ids = [0]; const cortes = [1]; for (const c of d.s) if (ID[c] !== undefined) { ids.push(ID[c]); if (c === ' ') cortes.push(ids.length); } ids.push(10, 0); const T = ort.Tensor; const { r } = d; const t0 = performance.now();
      const o = await S_.run({ input_ids: new T('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), style: new T('float32', gesto(r, ids.length - 1), [1, 256]), speed: new T('float32', Float32Array.from([(r.r * d.vel) / r.g]), [1]) });
      // Cada sonido dice cuánto duró: de ahí sale en qué momento exacto empieza cada palabra.
      const du = Array.from(o.durations.data, Number); const todo = du.reduce((a, b) => a + b, 0) || 1; const y = o.waveform.data; const por = y.length / todo; const hz = Math.round(d.hz * r.g); const pal = []; let va = 0; du.forEach((v, i) => { if (cortes.includes(i)) pal.push((va * por) / hz); va += v; });
      // El silencio del comienzo y del final lo pone la app: aquí se recorta el que sobra.
      let de = 0; let a = Math.round((todo - du[du.length - 1]) * por); const calla = (i) => Math.abs(y[i]) < 0.012; while (de < a && calla(de)) de++; while (a > de && calla(a - 1)) a--; de = Math.max(0, de - Math.round(hz * 0.05)); a = Math.min(y.length, a + Math.round(hz * 0.08)); for (let i = 0; i < pal.length; i++) pal[i] = Math.max(0, pal[i] - de / hz);
      const x = vestir(Float32Array.from(y.subarray(de, a)), r, hz); self.postMessage({ n: d.n, x, hz, pal, ms: performance.now() - t0 }, [x.buffer]);
    } catch (e) { self.postMessage({ n: d.n, mal: String(e?.message || e) }); }
  };
}
const IDS_V = '{" ":16,"!":5,",":3,".":4,":":2,";":1,"?":6,"a":43,"b":44,"d":46,"e":47,"f":48,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"r":60,"s":61,"t":62,"u":63,"w":65,"x":66,"ð":81,"ŋ":112,"ɡ":92,"ɣ":139,"ɪ":102,"ɲ":114,"ɾ":125,"ʃ":131,"ʊ":135,"ʝ":103,"ˈ":156,"ˌ":157,"β":75,"ʧ":133}';
const alHilo = (h, d, t) => new Promise((ok, no) => { const n = ++nG; espera_.set(n, { ok, no }); h.postMessage({ ...d, n }, t || []); });
let lenguaG = ''; let tablasG = null; const leidas = new Map();
function dormirG() { clearTimeout(siesta); hilo?.then((h) => h.terminate()).catch(() => {}); hilo = null; for (const x of espera_.values()) x.no(new Error('callada')); espera_ = new Map(); }
/** Enciende el hilo si hace falta. A los 40 segundos sin hablar se apaga y devuelve la memoria. */
function despertarG(l) {
  if (lenguaG !== l) { dormirG(); lenguaG = l; tablasG = null; leidas.clear(); }
  clearTimeout(siesta); siesta = setTimeout(() => { if (!espera_.size) dormirG(); }, 40000);
  return hilo ||= (async () => {
    const c = await caches.open(BODEGA); const [js, motor, voces, gestos] = await Promise.all(piezasV(l).map(async ([f]) => { const r = await c.match(DE_DONDE + f); if (!r) { listasG.delete(l); alCambiarG(); throw new Error('Falta bajar las voces'); } return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }));
    const u = URL.createObjectURL(new Blob([js, `\nconst IDS_V=${JSON.stringify(IDS_V)};(${obreroG})();`], { type: 'text/javascript' })); const h = new Worker(u); h.onmessage = ({ data: d }) => { const x = espera_.get(d.n); espera_.delete(d.n); if (d.mal) x?.no(new Error(d.mal)); else x?.ok(d); }; h.onerror = () => { for (const x of espera_.values()) x.no(new Error('El motor de voz no abrió')); espera_.clear(); }; tablasG = (await alHilo(h, { abre: { motor, voces: new Uint8Array(voces), gestos } }, [motor, voces, gestos].filter(Boolean))).T; URL.revokeObjectURL(u); return h;
  })().catch((e) => { hilo = null; throw e; });
}
/** Las frases de un texto, cortadas donde se respira. Las cortas van juntas, para que una lleve a la otra; ninguna queda tan larga que haya que esperarla. Pura. */
export const alientos = (texto) => respirosG(fonemasDe(texto));
function respirosG(frases) { const r = []; const junta = (x) => { const u = r[r.length - 1]; if (u && u.fin !== ',' && u.s.length + x.s.length < 115) { u.s += ` ${x.s}`; u.fin = x.fin; } else r.push(x); }; for (const f of frases) { const s = f.s.replace(/tʃ/g, 'ʧ'); if (s.length <= 150) { junta({ s, fin: f.fin }); continue; } let va = ''; const l = s.split(/(?<=[,;:]) /); l.forEach((x, i) => { if (va && va.length + x.length > 130) { r.push({ s: va, fin: ',' }); va = x; } else va += (va ? ' ' : '') + x; if (i === l.length - 1) r.push({ s: va, fin: f.fin }); }); } return r; }
/** Las frases de un texto en el idioma que sea. En español bastan las reglas; en los demás se le pregunta al lector de letras. */
async function frasesG(texto, l) {
  if (l === 'es') return alientos(texto); const h = await despertarG(l); const T = tablasG; const fr = trozosL(l, texto, T); const faltan = porLeerL(l, fr, T).filter((w) => !leidas.has(w)); if (faltan.length) { const { pal } = await alHilo(h, { lee: faltan }); if (leidas.size > 4000) leidas.clear(); for (const w in pal) leidas.set(w, pal[w]); } return respirosG(juntarL(l, fr, (w) => leidas.get(w), T));
}
const SILENCIO = { '.': 0.36, '?': 0.4, '!': 0.36, ',': 0.12, ';': 0.2, ':': 0.24 };
/** Genera (o recuerda) la voz de una frase. */
function hacerG(s, r, vel, l) {
  const k = `${l}${s}|${vel}|${JSON.stringify(r)}`; if (yaHechas.has(k)) return yaHechas.get(k);
  const p = despertarG(l).then((h) => alHilo(h, { s, r, vel, hz: HZ_V })).then((d) => { const dura = d.x.length / d.hz; GA.lento = GA.lento ? GA.lento * 0.7 + (d.ms / 1000 / dura) * 0.3 : d.ms / 1000 / dura; return { x: d.x, hz: d.hz, dura, pal: d.pal }; }); yaHechas.set(k, p); p.catch(() => yaHechas.delete(k)); while (yaHechas.size > 24) yaHechas.delete(yaHechas.keys().next().value); return p;
}
/** Deja lista una frase antes de necesitarla, para que entre a tiempo. */
export const adelantarG = (texto, r, vel = 1, l = GA.l) => (estadoG(l) === 'lista' ? frasesG(texto, l).then((fr) => Promise.all(fr.map((f) => hacerG(f.s, r, vel, l)))).then((x) => x.reduce((t, y) => t + y.dura, 0) * 1000, () => 0) : Promise.resolve(0));
/** Habla. sale(contexto) dice por dónde pasa la voz antes de salir. alPalabra(a, z) avisa qué pedazo del texto va, para marcarlo. Se resuelve en true si terminó y en false si la callaron; si algo falla, se rechaza y quien llama usa la voz del equipo. */
export async function decirG(texto, r, { vel = 1, vol = 1, alPalabra = null, alEmpezar = null, sale = null, l: idioma = GA.l } = {}) {
  const yo = ++turnoG; ctxG ||= new AudioContext(); if (ctxG.state !== 'running') await ctxG.resume().catch(() => {}); const l = await frasesG(texto, idioma); if (yo !== turnoG) return false; if (!l.length) return true; const pesos = l.map((f) => f.s.length); const total = pesos.reduce((a, b) => a + b, 0); let t = 0; let hecho = 0; const relojes = []; const sal = ctxG.createGain(); sal.gain.value = vol; sal.connect(sale ? sale(ctxG) : ctxG.destination);
  const palabras = alPalabra ? [...texto.matchAll(/[\p{L}\p{N}'’-]+/gu)].map((m) => [m.index, m.index + m[0].length]) : []; const enTexto = texto.length || 1; const cuantas = l.map((f) => f.s.split(' ').length); const exacta = cuantas.reduce((a, b) => a + b, 0) === palabras.length; let vanP = 0; let fin = Promise.resolve(); const callada = () => yo !== turnoG;
  try {
    for (let i = 0; i < l.length; i++) {
      const g = await hacerG(l[i].s, r, vel, idioma); if (callada()) return false; if (i + 1 < l.length) hacerG(l[i + 1].s, r, vel, idioma).catch(() => {});
      const b = ctxG.createBuffer(1, g.x.length, g.hz); b.copyToChannel(g.x, 0); const f = ctxG.createBufferSource(); f.buffer = b; f.connect(sal); const ya = ctxG.currentTime + 0.03; t = Math.max(t, ya); f.start(t); fuentes.push(f); if (!i) alEmpezar?.();
      if (alPalabra && exacta) { const base = t; palabras.slice(vanP, vanP + cuantas[i]).forEach(([a, z], j) => relojes.push(setTimeout(() => { if (!callada()) alPalabra(a, z); }, Math.max(0, (base - ctxG.currentTime + (g.pal[j] ?? g.dura)) * 1000)))); vanP += cuantas[i]; } else if (alPalabra) { const a0 = (hecho / total) * enTexto; const a1 = ((hecho + pesos[i]) / total) * enTexto; const suyas = palabras.filter(([a]) => a >= a0 - 0.5 && a < a1 - 0.5); const base = t; suyas.forEach(([a, z]) => relojes.push(setTimeout(() => { if (!callada()) alPalabra(a, z); }, Math.max(0, (base - ctxG.currentTime + ((a - a0) / (a1 - a0)) * g.dura) * 1000)))); }
      hecho += pesos[i]; fin = new Promise((ok) => { f.onended = ok; }); t += g.dura + (SILENCIO[l[i].fin] ?? 0.2) * r.s * (0.9 + ((l[i].s.length * 7) % 5) * 0.05) / vel;
      // Se genera con una frase de ventaja, no con todas: si la callan, no se gastó de más.
      while (!callada() && t - ctxG.currentTime > 6 && i + 1 < l.length) await new Promise((ok) => { setTimeout(ok, 400); });
    } await fin; return !callada();
  } finally { if (callada()) relojes.forEach(clearTimeout); else fuentes = []; sal.gain.setTargetAtTime(callada() ? 0 : vol, ctxG.currentTime, 0.03); }
}
export function callarG() { turnoG++; for (const f of fuentes) { try { f.stop(); } catch { /* ya había terminado */ } } fuentes = []; }
/** Este equipo, ¿genera más rápido de lo que habla? Por debajo de 1 alcanza de sobra. */
export const alcanzaG = () => !GA.lento || GA.lento < 0.92;
