// La garganta: las voces propias de la app. Se bajan una vez, viven en el equipo y el texto nunca sale de él. Generan la voz en un hilo aparte que se apaga solo. Es igual en Like Music y en Like Book.
import { fonemasDe } from './fonemas.js';

const DE_DONDE = 'https://juanfeliperico369-stack.github.io/Like-Music/voces/'; const BODEGA = 'infinite-tree-voces-1'; const HZ_V = 24000;
/** Cada archivo con su firma: si no es exactamente este, no se usa. */
const PIEZAS_V = [['motor-js-1.bin', '79fdb1fff165e859557c4d81d60edff1206b709cd35d2df1a005388411924a7e', 0.02], ['motor-1.bin', 'd0f8a52861f45fc79e80a1b3a150842dd617cd1dc488f50e7ebf727f180a7763', 2.8], ['voces-2.bin', 'e3cf2bd2ecd3466dea8750bfe536f61834c78e879fad9def3e58c0acfb5ec3a1', 15.5], ['gestos-2.bin', 'bcb7d5d4f984577a0343a928befa7f9a4660729f5b18939690be937da246af9b', 0.3]];
export const PESO_VOCES = 19;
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
const NO_HAY = typeof Worker === 'undefined' || typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined' || typeof caches === 'undefined';
export const GA = { estado: NO_HAY ? 'no' : 'nada', va: 0, lento: 0 };
let alCambiarG = () => {}; let hilo = null; let espera_ = new Map(); let nG = 0; let siesta = 0; let turnoG = 0; let ctxG = null; let fuentes = []; const yaHechas = new Map();
/** ¿Ya están bajadas? Se mira una vez, al abrir. */
export async function iniciarGarganta(al) { alCambiarG = al || alCambiarG; if (GA.estado !== 'nada') return; try { const c = await caches.open(BODEGA); const l = await Promise.all(PIEZAS_V.map(([f]) => c.match(DE_DONDE + f))); if (l.every(Boolean)) { GA.estado = 'lista'; alCambiarG(); return; }
    // Quien ya tenía las voces de antes recibe las nuevas sin pedirlas, si no gasta datos.
    const viejas = (await c.keys()).filter((q) => !PIEZAS_V.some(([f]) => q.url.endsWith(`/${f}`))); if (!viejas.length) return; const red = navigator.connection; if (!navigator.onLine || red?.saveData || red?.type === 'cellular') return; if (await bajarGarganta()) await Promise.all(viejas.map((q) => c.delete(q))); } catch { GA.estado = 'no'; } }
const firmaG = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Baja las voces. Avisa cada tanto cuánto va, de 0 a 1. */
export async function bajarGarganta() {
  if (GA.estado !== 'nada') return GA.estado === 'lista'; GA.estado = 'bajando'; GA.va = 0; GA.falla = ''; alCambiarG(); let ya = 0; const total = PIEZAS_V.reduce((s, x) => s + x[2], 0) * 1e6;
  try {
    const c = await caches.open(BODEGA); for (const [f, sha, mb] of PIEZAS_V) {
      if (await c.match(DE_DONDE + f)) { ya += mb * 1e6; continue; }
      // Si la descarga se corta, lo que alcanzó a llegar se guarda y la próxima vez sigue desde ahí.
      const media = `${DE_DONDE + f}.parte`; const antes = await c.match(media).then((x) => x?.arrayBuffer()); let r = await fetch(DE_DONDE + f, antes?.byteLength ? { headers: { Range: `bytes=${antes.byteLength}-` } } : {}); const sigue = r.status === 206; if (r.status === 416) r = await fetch(DE_DONDE + f); if (!r.ok) throw new Error(`HTTP ${r.status}`); const partes = sigue ? [antes] : []; if (sigue) ya += antes.byteLength; const lee = r.body.getReader(); let dijo = 0;
      for (;;) { let q; try { q = await lee.read(); } catch (e) { await c.put(media, new Response(new Blob(partes))).catch(() => {}); throw e; } const { done, value } = q; if (done) break; partes.push(value); ya += value.length; if (performance.now() - dijo > 300) { dijo = performance.now(); GA.va = Math.min(0.99, ya / total); alCambiarG(); } }
      const b = await new Blob(partes).arrayBuffer(); await c.delete(media); if (await firmaG(b) !== sha) throw new Error('La descarga llegó incompleta'); await c.put(DE_DONDE + f, new Response(b));
    } navigator.storage?.persist?.().catch(() => {}); GA.estado = 'lista'; GA.va = 1; alCambiarG(); return true;
  } catch (e) { GA.estado = 'nada'; GA.falla = e.message; alCambiarG(); return false; }
}
/** Si se cortó por falta de señal, sigue sola cuando vuelve el internet. */
if (typeof addEventListener === 'function' && !NO_HAY) addEventListener('online', () => { const red = navigator.connection; if (GA.falla && GA.estado === 'nada' && !red?.saveData && red?.type !== 'cellular') bajarGarganta(); });
export async function borrarGarganta() { dormirG(); yaHechas.clear(); await caches.delete(BODEGA); GA.estado = 'nada'; GA.va = 0; GA.falla = ''; alCambiarG(); }

// ---- El hilo ----
/** Vive aparte: recibe sonidos escritos y devuelve la voz ya vestida (cuerpo, presencia, aire y nivel parejo). */
function obreroG() {
  let S_ = null; let GE = null; const ID = JSON.parse(IDS_V); const FILAS = 164;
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
      if (d.abre) { ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([d.abre.motor], { type: 'application/wasm' })) }; GE = new Int16Array(d.abre.gestos); S_ = await ort.InferenceSession.create(d.abre.voces, { executionProviders: ['wasm'] }); return self.postMessage({ n: d.n, ok: 1 }); }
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
function dormirG() { clearTimeout(siesta); hilo?.then((h) => h.terminate()).catch(() => {}); hilo = null; for (const x of espera_.values()) x.no(new Error('callada')); espera_ = new Map(); }
/** Enciende el hilo si hace falta. A los 40 segundos sin hablar se apaga y devuelve la memoria. */
function despertarG() {
  clearTimeout(siesta); siesta = setTimeout(() => { if (!espera_.size) dormirG(); }, 40000);
  return hilo ||= (async () => {
    const c = await caches.open(BODEGA); const [js, motor, voces, gestos] = await Promise.all(PIEZAS_V.map(async ([f]) => { const r = await c.match(DE_DONDE + f); if (!r) { GA.estado = 'nada'; alCambiarG(); throw new Error('Falta bajar las voces'); } return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }));
    const u = URL.createObjectURL(new Blob([js, `\nconst IDS_V=${JSON.stringify(IDS_V)};(${obreroG})();`], { type: 'text/javascript' })); const h = new Worker(u); h.onmessage = ({ data: d }) => { const x = espera_.get(d.n); espera_.delete(d.n); if (d.mal) x?.no(new Error(d.mal)); else x?.ok(d); }; h.onerror = () => { for (const x of espera_.values()) x.no(new Error('El motor de voz no abrió')); espera_.clear(); }; await alHilo(h, { abre: { motor, voces: new Uint8Array(voces), gestos } }, [motor, voces, gestos]); URL.revokeObjectURL(u); return h;
  })().catch((e) => { hilo = null; throw e; });
}
/** Las frases de un texto, cortadas donde se respira. Las cortas van juntas, para que una lleve a la otra; ninguna queda tan larga que haya que esperarla. Pura. */
export function alientos(texto) { const r = []; const junta = (x) => { const u = r[r.length - 1]; if (u && u.fin !== ',' && u.s.length + x.s.length < 115) { u.s += ` ${x.s}`; u.fin = x.fin; } else r.push(x); }; for (const f of fonemasDe(texto)) { const s = f.s.replace(/tʃ/g, 'ʧ'); if (s.length <= 150) { junta({ s, fin: f.fin }); continue; } let va = ''; const l = s.split(/(?<=[,;:]) /); l.forEach((x, i) => { if (va && va.length + x.length > 130) { r.push({ s: va, fin: ',' }); va = x; } else va += (va ? ' ' : '') + x; if (i === l.length - 1) r.push({ s: va, fin: f.fin }); }); } return r; }
const SILENCIO = { '.': 0.36, '?': 0.4, '!': 0.36, ',': 0.12, ';': 0.2, ':': 0.24 };
/** Genera (o recuerda) la voz de una frase. */
function hacerG(s, r, vel) {
  const k = `${s}|${vel}|${JSON.stringify(r)}`; if (yaHechas.has(k)) return yaHechas.get(k);
  const p = despertarG().then((h) => alHilo(h, { s, r, vel, hz: HZ_V })).then((d) => { const dura = d.x.length / d.hz; GA.lento = GA.lento ? GA.lento * 0.7 + (d.ms / 1000 / dura) * 0.3 : d.ms / 1000 / dura; return { x: d.x, hz: d.hz, dura, pal: d.pal }; }); yaHechas.set(k, p); p.catch(() => yaHechas.delete(k)); while (yaHechas.size > 24) yaHechas.delete(yaHechas.keys().next().value); return p;
}
/** Deja lista una frase antes de necesitarla, para que entre a tiempo. */
export const adelantarG = (texto, r, vel = 1) => (GA.estado === 'lista' ? Promise.all(alientos(texto).map((f) => hacerG(f.s, r, vel))).then((l) => l.reduce((t, x) => t + x.dura, 0) * 1000, () => 0) : Promise.resolve(0));
/** Habla. sale(contexto) dice por dónde pasa la voz antes de salir. alPalabra(a, z) avisa qué pedazo del texto va, para marcarlo. Se resuelve en true si terminó y en false si la callaron; si algo falla, se rechaza y quien llama usa la voz del equipo. */
export async function decirG(texto, r, { vel = 1, vol = 1, alPalabra = null, alEmpezar = null, sale = null } = {}) {
  const yo = ++turnoG; ctxG ||= new AudioContext(); if (ctxG.state !== 'running') await ctxG.resume().catch(() => {}); const l = alientos(texto); if (!l.length) return true; const pesos = l.map((f) => f.s.length); const total = pesos.reduce((a, b) => a + b, 0); let t = 0; let hecho = 0; const relojes = []; const sal = ctxG.createGain(); sal.gain.value = vol; sal.connect(sale ? sale(ctxG) : ctxG.destination);
  const palabras = alPalabra ? [...texto.matchAll(/[\p{L}\p{N}'’-]+/gu)].map((m) => [m.index, m.index + m[0].length]) : []; const enTexto = texto.length || 1; const cuantas = l.map((f) => f.s.split(' ').length); const exacta = cuantas.reduce((a, b) => a + b, 0) === palabras.length; let vanP = 0; let fin = Promise.resolve(); const callada = () => yo !== turnoG;
  try {
    for (let i = 0; i < l.length; i++) {
      const g = await hacerG(l[i].s, r, vel); if (callada()) return false; if (i + 1 < l.length) hacerG(l[i + 1].s, r, vel).catch(() => {});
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
