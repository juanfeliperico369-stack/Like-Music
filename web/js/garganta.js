// La garganta: las voces propias de la app. Se bajan una vez, viven en el equipo y el texto nunca sale de él. Generan la voz en un hilo aparte que se apaga solo. Es igual en Like Music y en Like Book.
import { fonemasDe } from './fonemas.js';

const DE_DONDE = 'https://juanfeliperico369-stack.github.io/Like-Music/voces/'; const BODEGA = 'infinite-tree-voces-1'; const HZ_V = 22050;
/** Cada archivo con su firma: si no es exactamente este, no se usa. */
const PIEZAS_V = [['motor-js-1.bin', '79fdb1fff165e859557c4d81d60edff1206b709cd35d2df1a005388411924a7e', 0.02], ['motor-1.bin', 'd0f8a52861f45fc79e80a1b3a150842dd617cd1dc488f50e7ebf727f180a7763', 2.8], ['voces-1.bin', '6d86ba07b972a76f717c614724b5c9149a9bf1e0fe8a969c7d79c7e104330776', 17.2]];
export const PESO_VOCES = 20;
/** Una voz es una receta: m, cuánto de cada identidad (la suma da 1); g, qué tan grande es la garganta (menos de 1 es más grave); r, el paso; n y w, cuánto varía; b, p y t, cuerpo, presencia y aire en decibeles; s, los silencios. */
export const RECETAS = {
  roble: { m: 1.35, g: 0.9, r: 1.14, n: 0.5, w: 0.55, b: 3.5, p: 1.5, t: -1, s: 1.15 },
  medialuz: { m: 0.2, g: 0.95, r: 1.2, n: 0.42, w: 0.45, b: 3, p: 1, t: 1.5, s: 1.3 },
  faro: { m: 1.2, g: 0.93, r: 1.08, n: 0.45, w: 0.5, b: 2, p: 1.5, t: 0, s: 1 },
  marea: { m: 0, g: 0.96, r: 1.1, n: 0.42, w: 0.45, b: 2, p: 1, t: 1, s: 1.05 },
};
/** Una voz a la medida: cuatro perillas de 0 a 100. Pura. */
export const recetaDe = ({ quien = 50, grave = 50, calma = 50, cerca = 50 } = {}) => ({ m: 1.35 - (quien / 100) * 1.45, g: 1.08 - (grave / 100) * 0.24, r: 0.94 + (calma / 100) * 0.36, n: 0.62 - (calma / 100) * 0.24, w: 0.5, b: (cerca / 100) * 5, p: 2 - (cerca / 100) * 1.4, t: (cerca / 100) * 2 - 0.5, s: 0.8 + (calma / 100) * 0.7 });
const NO_HAY = typeof Worker === 'undefined' || typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined' || typeof caches === 'undefined';
export const GA = { estado: NO_HAY ? 'no' : 'nada', va: 0, lento: 0 };
let alCambiarG = () => {}; let hilo = null; let espera_ = new Map(); let nG = 0; let siesta = 0; let turnoG = 0; let ctxG = null; let fuentes = []; const yaHechas = new Map();
/** ¿Ya están bajadas? Se mira una vez, al abrir. */
export async function iniciarGarganta(al) { alCambiarG = al || alCambiarG; if (GA.estado !== 'nada') return; try { const c = await caches.open(BODEGA); const l = await Promise.all(PIEZAS_V.map(([f]) => c.match(DE_DONDE + f))); if (l.every(Boolean)) { GA.estado = 'lista'; alCambiarG(); } } catch { GA.estado = 'no'; } }
const firmaG = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Baja las voces. Avisa cada tanto cuánto va, de 0 a 1. */
export async function bajarGarganta() {
  if (GA.estado !== 'nada') return GA.estado === 'lista'; GA.estado = 'bajando'; GA.va = 0; alCambiarG(); let ya = 0; const total = PIEZAS_V.reduce((s, x) => s + x[2], 0) * 1e6;
  try {
    const c = await caches.open(BODEGA); for (const [f, sha] of PIEZAS_V) {
      const r = await fetch(DE_DONDE + f); if (!r.ok) throw new Error(`HTTP ${r.status}`); const partes = []; const lee = r.body.getReader(); let dijo = 0;
      for (;;) { const { done, value } = await lee.read(); if (done) break; partes.push(value); ya += value.length; if (performance.now() - dijo > 300) { dijo = performance.now(); GA.va = Math.min(0.99, ya / total); alCambiarG(); } }
      const b = await new Blob(partes).arrayBuffer(); if (await firmaG(b) !== sha) throw new Error('La descarga llegó incompleta'); await c.put(DE_DONDE + f, new Response(b));
    } navigator.storage?.persist?.().catch(() => {}); GA.estado = 'lista'; GA.va = 1; alCambiarG(); return true;
  } catch (e) { GA.estado = 'nada'; GA.falla = e.message; alCambiarG(); return false; }
}
export async function borrarGarganta() { dormirG(); yaHechas.clear(); await caches.delete(BODEGA); GA.estado = 'nada'; GA.va = 0; alCambiarG(); }

// ---- El hilo ----
/** Vive aparte: recibe sonidos escritos y devuelve la voz ya vestida (cuerpo, presencia, aire y nivel parejo). */
function obreroG() {
  let S_ = null; const ID = JSON.parse(IDS_V);
  const filtro = (x, b, a) => { let x1 = 0; let x2 = 0; let y1 = 0; let y2 = 0; const [b0, b1, b2] = b.map((v) => v / a[0]); const a1 = a[1] / a[0]; const a2 = a[2] / a[0]; for (let i = 0; i < x.length; i++) { const v = x[i]; const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } };
  const repisa = (x, f, db, hz, s) => { const A = 10 ** (db / 40); const w = (2 * Math.PI * f) / hz; const c = Math.cos(w); const q = Math.sqrt(2 * A) * Math.sin(w); filtro(x, [A * (A + 1 - s * (A - 1) * c + q), s * 2 * A * (A - 1 - s * (A + 1) * c), A * (A + 1 - s * (A - 1) * c - q)], [A + 1 + s * (A - 1) * c + q, -s * 2 * (A - 1 + s * (A + 1) * c), A + 1 + s * (A - 1) * c - q]); };
  const monte = (x, f, db, Q, hz) => { const A = 10 ** (db / 40); const w = (2 * Math.PI * f) / hz; const al = Math.sin(w) / 2 / Q; const c = -2 * Math.cos(w); filtro(x, [1 + al * A, c, 1 - al * A], [1 + al / A, c, 1 - al / A]); };
  const vestir = (x, r, hz) => {
    let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] *= 0.8 / (m || 1); repisa(x, 190, r.b, hz, 1); monte(x, 2900, r.p, 0.9, hz); repisa(x, 6000, r.t, hz, -1);
    // Empareja: lo fuerte se contiene y lo suave queda cerca, como en una cabina.
    let e = 0; let g = 1; const baja = Math.exp(-1 / (hz * 0.12)); for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); e = v > e ? v : e * baja + v * (1 - baja); const q = e < 0.12 ? 1 : (e / 0.12) ** (-2 / 3); g += (q - g) * 0.02; x[i] *= g; }
    m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const f = Math.round(hz * 0.004); for (let i = 0; i < x.length; i++) x[i] *= (0.89 / (m || 1)) * Math.min(1, i / f, (x.length - 1 - i) / f); return x;
  };
  self.onmessage = async ({ data: d }) => {
    try {
      if (d.abre) { ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([d.abre.motor], { type: 'application/wasm' })) }; S_ = await ort.InferenceSession.create(d.abre.voces, { executionProviders: ['wasm'] }); return self.postMessage({ n: d.n, ok: 1 }); }
      const ids = [1, 0]; for (const c of d.s) if (ID[c] !== undefined) ids.push(ID[c], 0); ids.push(2); const T = ort.Tensor; const { r } = d; const t0 = performance.now();
      const o = await S_.run({ input: new T('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), input_lengths: new T('int64', BigInt64Array.from([BigInt(ids.length)]), [1]), scales: new T('float32', Float32Array.from([r.n, (r.r * r.g) / d.vel, r.w]), [3]), mezcla: new T('float32', Float32Array.from([r.m, 1 - r.m]), [1, 2]) });
      const hz = Math.round(d.hz * r.g); const x = vestir(Float32Array.from(o[S_.outputNames[0]].data), r, hz); self.postMessage({ n: d.n, x, hz, ms: performance.now() - t0 }, [x.buffer]);
    } catch (e) { self.postMessage({ n: d.n, mal: String(e?.message || e) }); }
  };
}
const IDS_V = JSON.stringify(Object.fromEntries([...' !,.:;?abdefijklmnoprstuwx'].map((c) => [c, { ' ': 3, '!': 4, ',': 8, '.': 10, ':': 11, ';': 12, '?': 13, a: 14, b: 15, d: 17, e: 18, f: 19, i: 21, j: 22, k: 23, l: 24, m: 25, n: 26, o: 27, p: 28, r: 30, s: 31, t: 32, u: 33, w: 35, x: 36 }[c]]).concat([['ð', 41], ['ŋ', 44], ['ɡ', 66], ['ɣ', 68], ['ɪ', 74], ['ɲ', 82], ['ɾ', 92], ['ʃ', 96], ['ʊ', 100], ['ʝ', 115], ['ˈ', 120], ['ˌ', 121], ['β', 125]])));
const alHilo = (h, d, t) => new Promise((ok, no) => { const n = ++nG; espera_.set(n, { ok, no }); h.postMessage({ ...d, n }, t || []); });
function dormirG() { clearTimeout(siesta); hilo?.then((h) => h.terminate()).catch(() => {}); hilo = null; for (const x of espera_.values()) x.no(new Error('callada')); espera_ = new Map(); }
/** Enciende el hilo si hace falta. A los 40 segundos sin hablar se apaga y devuelve la memoria. */
function despertarG() {
  clearTimeout(siesta); siesta = setTimeout(() => { if (!espera_.size) dormirG(); }, 40000);
  return hilo ||= (async () => {
    const c = await caches.open(BODEGA); const [js, motor, voces] = await Promise.all(PIEZAS_V.map(async ([f]) => { const r = await c.match(DE_DONDE + f); if (!r) { GA.estado = 'nada'; alCambiarG(); throw new Error('Falta bajar las voces'); } return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }));
    const u = URL.createObjectURL(new Blob([js, `\nconst IDS_V=${JSON.stringify(IDS_V)};(${obreroG})();`], { type: 'text/javascript' })); const h = new Worker(u); h.onmessage = ({ data: d }) => { const x = espera_.get(d.n); espera_.delete(d.n); if (d.mal) x?.no(new Error(d.mal)); else x?.ok(d); }; h.onerror = () => { for (const x of espera_.values()) x.no(new Error('El motor de voz no abrió')); espera_.clear(); }; await alHilo(h, { abre: { motor, voces: new Uint8Array(voces) } }, [motor, voces]); URL.revokeObjectURL(u); return h;
  })().catch((e) => { hilo = null; throw e; });
}
/** Las frases de un texto, cortadas donde se respira. Ninguna queda tan larga que haya que esperarla. Pura. */
export function alientos(texto) { const r = []; for (const f of fonemasDe(texto)) { if (f.s.length <= 150) { r.push(f); continue; } let va = ''; const l = f.s.split(/(?<=[,;:]) /); l.forEach((x, i) => { if (va && va.length + x.length > 130) { r.push({ s: va, t: '', fin: ',' }); va = x; } else va += (va ? ' ' : '') + x; if (i === l.length - 1) r.push({ s: va, t: '', fin: f.fin }); }); } return r; }
const SILENCIO = { '.': 0.36, '?': 0.4, '!': 0.36, ',': 0.12, ';': 0.2, ':': 0.24 };
/** Genera (o recuerda) la voz de una frase. */
function hacerG(s, r, vel) {
  const k = `${s}|${vel}|${JSON.stringify(r)}`; if (yaHechas.has(k)) return yaHechas.get(k);
  const p = despertarG().then((h) => alHilo(h, { s, r, vel, hz: HZ_V })).then((d) => { const dura = d.x.length / d.hz; GA.lento = GA.lento ? GA.lento * 0.7 + (d.ms / 1000 / dura) * 0.3 : d.ms / 1000 / dura; return { x: d.x, hz: d.hz, dura }; }); yaHechas.set(k, p); p.catch(() => yaHechas.delete(k)); while (yaHechas.size > 24) yaHechas.delete(yaHechas.keys().next().value); return p;
}
/** Deja lista una frase antes de necesitarla, para que entre a tiempo. */
export const adelantarG = (texto, r, vel = 1) => (GA.estado === 'lista' ? Promise.all(alientos(texto).map((f) => hacerG(f.s, r, vel))).then((l) => l.reduce((t, x) => t + x.dura, 0) * 1000, () => 0) : Promise.resolve(0));
/** Habla. alPalabra(a, z) avisa qué pedazo del texto va, para marcarlo. Se resuelve en true si terminó y en false si la callaron; si algo falla, se rechaza y quien llama usa la voz del equipo. */
export async function decirG(texto, r, { vel = 1, vol = 1, alPalabra = null, alEmpezar = null } = {}) {
  const yo = ++turnoG; ctxG ||= new AudioContext(); if (ctxG.state !== 'running') await ctxG.resume().catch(() => {}); const l = alientos(texto); if (!l.length) return true; const pesos = l.map((f) => f.s.length); const total = pesos.reduce((a, b) => a + b, 0); let t = 0; let hecho = 0; const relojes = []; const sal = ctxG.createGain(); sal.gain.value = vol; sal.connect(ctxG.destination);
  const palabras = alPalabra ? [...texto.matchAll(/[\p{L}\p{N}'’-]+/gu)].map((m) => [m.index, m.index + m[0].length]) : []; const enTexto = texto.length || 1; let fin = Promise.resolve(); const callada = () => yo !== turnoG;
  try {
    for (let i = 0; i < l.length; i++) {
      const g = await hacerG(l[i].s, r, vel); if (callada()) return false; if (i + 1 < l.length) hacerG(l[i + 1].s, r, vel).catch(() => {});
      const b = ctxG.createBuffer(1, g.x.length, g.hz); b.copyToChannel(g.x, 0); const f = ctxG.createBufferSource(); f.buffer = b; f.connect(sal); const ya = ctxG.currentTime + 0.03; t = Math.max(t, ya); f.start(t); fuentes.push(f); if (!i) alEmpezar?.();
      if (alPalabra) { const a0 = (hecho / total) * enTexto; const a1 = ((hecho + pesos[i]) / total) * enTexto; const suyas = palabras.filter(([a]) => a >= a0 - 0.5 && a < a1 - 0.5); const base = t; suyas.forEach(([a, z]) => relojes.push(setTimeout(() => { if (!callada()) alPalabra(a, z); }, Math.max(0, (base - ctxG.currentTime + ((a - a0) / (a1 - a0)) * g.dura) * 1000)))); }
      hecho += pesos[i]; fin = new Promise((ok) => { f.onended = ok; }); t += g.dura + (SILENCIO[l[i].fin] ?? 0.2) * r.s / vel;
      // Se genera con una frase de ventaja, no con todas: si la callan, no se gastó de más.
      while (!callada() && t - ctxG.currentTime > 6 && i + 1 < l.length) await new Promise((ok) => { setTimeout(ok, 400); });
    } await fin; return !callada();
  } finally { if (callada()) relojes.forEach(clearTimeout); else fuentes = []; sal.gain.setTargetAtTime(callada() ? 0 : vol, ctxG.currentTime, 0.03); }
}
export function callarG() { turnoG++; for (const f of fuentes) { try { f.stop(); } catch { /* ya había terminado */ } } fuentes = []; }
/** Este equipo, ¿genera más rápido de lo que habla? Por debajo de 1 alcanza de sobra. */
export const alcanzaG = () => !GA.lento || GA.lento < 0.92;
