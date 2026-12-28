// El traductor: vive en el equipo y el texto nunca sale de él. El motor es Bergamot, el de Firefox (MPL-2.0), y cada dirección es un modelo que se baja una vez. Es igual en Like Music y en Like Book.
import { deHoyT, dudosaT, enLlano } from './jerga.js';

const SITIO_T = 'https://juanfeliperico369-stack.github.io/Libros/traductor/'; const BODEGA_T = 'infinite-tree-traductor-1';
/** Cada pieza con su firma y su peso en MB: si no es exactamente esta, no se usa. */
const PIEZAS_T = { motor: ['718c25aa0d59b92c7952b6d2c265d5c2bf29a5b7d8f7b2745e978aedff20d569', 1.9],
  'en-es': ['ff8f00216973ec8add967a490d4fbfba29b5cd7cd80ed2404e00f6a45b2bb015', 25.4],
  'es-en': ['b2f09dda41704fc25c4073865cd6650efa0fcd61d67a672b6077452cde4307d1', 26.2],
  'fr-en': ['7d8791bf5afa1cb31d350a4e30b597b037960168fc139300bbc546f8e6a50a68', 26.2],
  'en-fr': ['69159f274b1985ccd118efd21040fbc78deb3bf579b68f85f35cd624e96cc730', 25.8],
  'pt-en': ['0fcaced9204219e5c640880a128c83dc2153442012b1259ab243730b9c5b81a3', 25.6],
  'en-pt': ['14e84a6feffd3175485e3dcce1cb217e312b41ad230f5d2667ed30ca10aec0d1', 25.9],
  'it-en': ['e10c694b98acddb923dc53a2fc5046347df50811a0149cc545264244e13ec550', 26.2],
  'en-it': ['689e177d6c3734c28f583e6f1882d00258ebcda46acf641aedb7af8f9912846c', 26.5],
  'de-en': ['03526996b4c3f200790337e733afe4b0c6d086f1b797a94710f8f4d08c6e7efb', 25.4],
  'en-de': ['563372eec8273e308950409ca5987349128710a1dda6d333a29768281851e7ba', 25.7],
  'ca-en': ['6899302c3ecee49d90d64374a6f337fd2065252d1e5a5d433ef3ad8596945440', 25.5],
  'en-ca': ['908be6be7179c50058a4e9e9a4076efe281629f02008b0f0c44de10314e14667', 25.7],
  'nl-en': ['4c7c8c0b129dc0085fa9077ea30ce0fccffc9f0d1937f8e4c26689baf0399762', 25.7],
  'en-nl': ['bc75c1c9eb626cd762260d79b475f0c06818a668bb692f7b47a06541bd732d3a', 26] };
const SIN_T = typeof Worker === 'undefined' || typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined' || typeof caches === 'undefined';
export const LENGUAS_T = ['es', 'en', 'fr', 'pt', 'it', 'de', 'ca', 'nl'];
export const TR = { estado: SIN_T ? 'no' : 'nada', va: 0, falla: '' };
/** Los modelos que hacen falta. Casi todo pasa por el inglés: es la lengua con la que se entrenaron todos. Pura. */
export const rutaT = (de, a) => (de === a || !LENGUAS_T.includes(de) || !LENGUAS_T.includes(a) ? null : de === 'en' || a === 'en' ? [`${de}-${a}`] : [`${de}-en`, `en-${a}`]);
const dondeT = (k) => `${SITIO_T}${k}-1.bin`; let alCambiarT = () => {};
export const alMoverT = (f) => { alCambiarT = f; };
/** Qué falta por bajar para ir de una lengua a otra: { l: piezas, mb }. */
export async function faltaT(de, a) { const r = rutaT(de, a); if (!r || SIN_T) return null; const c = await caches.open(BODEGA_T); const l = []; for (const k of ['motor', ...r]) if (!(await c.match(dondeT(k)))) l.push(k); return { l, mb: Math.round(l.reduce((s, k) => s + PIEZAS_T[k][1], 0)) }; }
const firmaT = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Baja lo que falte. Si se corta, la próxima vez sigue desde ahí. */
export async function bajarT(de, a) {
  if (TR.estado !== 'nada' || !rutaT(de, a)) return false; TR.estado = 'bajando'; TR.va = 0; TR.falla = ''; alCambiarT(); const f = await faltaT(de, a).catch(() => ({ l: ['motor', ...rutaT(de, a)] })); let ya = 0; const total = f.l.reduce((s, k) => s + PIEZAS_T[k][1], 0) * 1e6;
  try {
    const c = await caches.open(BODEGA_T); for (const k of f.l) {
      const u = dondeT(k); const media = `${u}.parte`; const antes = await c.match(media).then((x) => x?.arrayBuffer()); let r = await fetch(u, antes?.byteLength ? { headers: { Range: `bytes=${antes.byteLength}-` } } : {}); const sigue = r.status === 206; if (r.status === 416) r = await fetch(u); if (!r.ok) throw new Error(`HTTP ${r.status}`); const partes = sigue ? [antes] : []; if (sigue) ya += antes.byteLength; const lee = r.body.getReader(); let dijo = 0;
      for (;;) { let q; try { q = await lee.read(); } catch (e) { await c.put(media, new Response(new Blob(partes))).catch(() => {}); throw e; } if (q.done) break; partes.push(q.value); ya += q.value.length; if (performance.now() - dijo > 300) { dijo = performance.now(); TR.va = Math.min(0.99, ya / total); alCambiarT(); } }
      const b = await new Blob(partes).arrayBuffer(); await c.delete(media); if (await firmaT(b) !== PIEZAS_T[k][0]) throw new Error('La descarga llegó incompleta'); await c.put(u, new Response(b));
    } navigator.storage?.persist?.().catch(() => {}); TR.estado = 'nada'; TR.va = 1; alCambiarT(); return true;
  } catch (e) { TR.estado = 'nada'; TR.falla = e.message; alCambiarT(); return false; }
}
/** Las lenguas que ya están en el equipo y lo que ocupan. */
export async function guardadosT() { if (SIN_T) return { l: [], mb: 0 }; const c = await caches.open(BODEGA_T); const l = (await c.keys()).map((q) => q.url.slice(SITIO_T.length).replace(/-1\.bin$/, '')).filter((k) => k in PIEZAS_T); return { l: l.filter((k) => k !== 'motor'), mb: Math.round(l.reduce((s, k) => s + PIEZAS_T[k][1], 0)) }; }
export async function borrarT() { dormirT(); await caches.delete(BODEGA_T); alCambiarT(); }

// ---- El hilo ----
function obreroT() {
  let B = null; let svc = null; const M = {}; const CFG = { 'beam-size': 1, normalize: '1.0', 'word-penalty': '0', 'max-length-break': '128', 'mini-batch-words': '1024', workspace: '128', 'max-length-factor': '2.0', 'skip-cost': 'true', 'cpu-threads': '0', quiet: 'true', 'quiet-translation': 'true', 'gemm-precision': 'int8shiftAlphaAll', alignment: 'soft' };
  const mem = (b, al) => { const m = new B.AlignedMemory(b.byteLength, al); m.getByteArrayView().set(new Uint8Array(b)); return m; };
  self.onmessage = async ({ data: d }) => {
    try {
      if (d.motor) { await new Promise((ok) => { B = loadBergamot({ INITIAL_MEMORY: 41943040, print: () => {}, printErr: () => {}, wasmBinary: d.motor, onRuntimeInitialized: () => setTimeout(ok, 0) }); }); svc = new B.BlockingService({ cacheSize: 0 }); return self.postMessage({ n: d.n, ok: 1 }); }
      if (d.modelo) { const [de, a] = d.modelo.split('-'); const v = new B.AlignedMemoryList(); v.push_back(mem(d.p[2], 64)); M[d.modelo] = new B.TranslationModel(de, a, `\n${Object.entries(CFG).map(([k, x]) => `            ${k}: ${x}\n`).join('')}            `, mem(d.p[0], 256), mem(d.p[1], 64), v, null); return self.postMessage({ n: d.n, ok: 1 }); }
      const ms = new B.VectorString(); const op = new B.VectorResponseOptions(); for (const x of d.t) { ms.push_back(x); op.push_back({ qualityScores: false, alignment: false, html: false }); } const m = d.ruta.map((k) => M[k]); const r = m.length > 1 ? svc.translateViaPivoting(m[0], m[1], ms, op) : svc.translate(m[0], ms, op); const o = []; for (let i = 0; i < r.size(); i++) o.push(r.get(i).getTranslatedText()); r.delete(); ms.delete(); op.delete(); self.postMessage({ n: d.n, o });
    } catch (e) { self.postMessage({ n: d.n, mal: String(e?.message || e) }); }
  };
}
let hiloT = null; let hiloN = 0; let siestaT = 0; let puestosT = new Map(); const esperaT = new Map();
const pideT = (h, d, t) => new Promise((ok, no) => { const n = ++hiloN; esperaT.set(n, { ok, no }); h.postMessage({ ...d, n }, t || []); });
export function dormirT() { clearTimeout(siestaT); hiloT?.then((h) => h.terminate()).catch(() => {}); hiloT = null; puestosT = new Map(); for (const x of esperaT.values()) x.no(new Error('dormido')); esperaT.clear(); }
const inflarT = (b) => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
/** Abre un paquete: tantos largos de cuatro bytes como piezas trae y, detrás, cada pieza comprimida. */
async function abrirT(k, cuantas) { const r = await (await caches.open(BODEGA_T)).match(dondeT(k)); if (!r) throw new Error('Falta bajar esta lengua'); const b = await r.arrayBuffer(); const v = new DataView(b); let o = cuantas * 4; const l = []; for (let i = 0; i < cuantas; i++) { const n = v.getUint32(i * 4, true); l.push(inflarT(b.slice(o, o + n))); o += n; } return Promise.all(l); }
/** Enciende el hilo y le pone los modelos de esta ruta. Al minuto sin trabajo se apaga y devuelve la memoria. */
async function despertarT(ruta) {
  clearTimeout(siestaT); siestaT = setTimeout(() => { if (!esperaT.size) dormirT(); }, 60000);
  if (puestosT.size && !ruta.every((k) => puestosT.has(k)) && puestosT.size + ruta.length > 3) dormirT(); // tres modelos a la vez ya pesan mucho en un celular
  hiloT ||= (async () => { const [js, wasm] = await abrirT('motor', 2); const u = URL.createObjectURL(new Blob([js, `\n(${obreroT})();`], { type: 'text/javascript' })); const h = new Worker(u); h.onmessage = ({ data: d }) => { const x = esperaT.get(d.n); esperaT.delete(d.n); if (d.mal) x?.no(new Error(d.mal)); else x?.ok(d); }; h.onerror = () => { for (const x of esperaT.values()) x.no(new Error('El traductor no abrió')); esperaT.clear(); }; await pideT(h, { motor: wasm }, [wasm]); URL.revokeObjectURL(u); return h; })().catch((e) => { hiloT = null; throw e; });
  const h = await hiloT; for (const k of ruta) { if (!puestosT.has(k)) puestosT.set(k, abrirT(k, 3).then((p) => pideT(h, { modelo: k, p }, p))); await puestosT.get(k); } return h;
}
/** Traduce frases sueltas. Antes las pone en llano (dichos, jerga y ortografía antigua) y después mira si alguna salió mal; a esa le da otra oportunidad por pedazos. Devuelve [{ x, v: dichos, q: por qué dudar }]. */
export async function traducirT(frases, de, a) {
  const ruta = rutaT(de, a); if (!ruta) throw new Error('Esa lengua no está todavía'); const h = await despertarT(ruta); const l = frases.map((x) => enLlano(de, deHoyT(de, x.replace(/\s+/g, ' ').trim()))); const hay = l.map((y, i) => (/\p{L}/u.test(y.t) ? i : -1)).filter((i) => i >= 0); const s = frases.map((x, i) => ({ x: l[i].t, v: l[i].v, q: '' })); if (!hay.length) return s;
  const r = await pideT(h, { t: hay.map((i) => l[i].t), ruta }); hay.forEach((i, j) => { s[i].x = r.o[j]; s[i].q = dudosaT(l[i].t, r.o[j]); });
  for (const i of hay) { if (!s[i].q) continue; const p = l[i].t.split(/(?<=[;:,—])\s+/).reduce((z, x) => { if (z.length && z[z.length - 1].length + x.length < 90) z[z.length - 1] += ` ${x}`; else z.push(x); return z; }, []); if (p.length < 2) continue; const y = (await pideT(h, { t: p, ruta })).o.join(' '); const q = dudosaT(l[i].t, y); if (!q) { s[i].x = y; s[i].q = ''; } }
  clearTimeout(siestaT); siestaT = setTimeout(() => { if (!esperaT.size) dormirT(); }, 60000); return s;
}
