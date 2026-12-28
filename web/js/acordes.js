// Los acordes de una canción, sacados de su sonido, y cómo se ponen en cada instrumento. Todo es puro.
import { golpeEn, nombreNota } from './golpe.js';

/** Fuerza de cada una de las doce notas en un pedazo de sonido. corre: cuánto está desafinada la grabación, en semitonos. */
export function cromaEn(x, i0, N, hz, { de = 43, a = 84, corre = 0 } = {}) {
  const c = new Float32Array(12); const y = new Float32Array(N); let e = 0; for (let i = 0; i < N; i++) { const v = x[i0 + i] || 0; e += v * v; y[i] = v * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); } if (e / N < 1e-7) return c;
  for (let m = de; m < a; m++) { const w = 2 * Math.cos((2 * Math.PI * 440 * 2 ** ((m + corre - 69) / 12)) / hz); let p = 0; let q = 0; for (let i = 0; i < N; i++) { const z = y[i] + w * p - q; q = p; p = z; } c[m % 12] += Math.sqrt(Math.sqrt(Math.max(0, p * p + q * q - w * p * q))); }
  let s = 0; for (const v of c) s += v * v; s = Math.sqrt(s) || 1; for (let i = 0; i < 12; i++) c[i] /= s; return c;
}
/** Baja la frecuencia promediando: los acordes no viven en los agudos. */
export function aLento(x, hz, meta) { const k = Math.max(1, Math.round(hz / meta)); if (k === 1) return { x, hz }; const r = new Float32Array(Math.floor(x.length / k)); for (let i = 0, p = 0; i < r.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[p++]; r[i] = s / k; } return { x: r, hz: hz / k }; }
/** Cuánto se parece lo que suena a cada uno de los 24 acordes: de 0 a 11 mayores desde do, de 12 a 23 menores. */
export function parecidosA(c, bajo = null) {
  let m = 0; for (const v of c) m += v / 12; const r = new Float32Array(24);
  for (let i = 0; i < 12; i++) for (const k of [0, 1]) { const t = c[(i + (k ? 3 : 4)) % 12]; const no = c[(i + (k ? 4 : 3)) % 12]; r[i + k * 12] = c[i] + t + c[(i + 7) % 12] - 3 * m - 0.35 * no + (bajo ? 0.4 * bajo[i] + 0.12 * bajo[(i + 7) % 12] : 0); } return r;
}
/** Muchas grabaciones viejas están un poco arriba o abajo del la 440. Cuánto, en semitonos. */
export function desafinada(x, hz) { let mejor = 0; let alto = -1; for (const corre of [-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4]) { let s = 0; for (let q = 0; q < 14; q++) { const i0 = Math.floor(((x.length - 4096) * (q + 0.5)) / 14); if (i0 < 0) break; const y = new Float32Array(4096); for (let i = 0; i < 4096; i++) y[i] = x[i0 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 4096)); for (let m = 57; m < 81; m++) { const w = 2 * Math.cos((2 * Math.PI * 440 * 2 ** ((m + corre - 69) / 12)) / hz); let p = 0; let r = 0; for (let i = 0; i < 4096; i++) { const z = y[i] + w * p - r; r = p; p = z; } s += p * p + r * r - w * p * r; } } if (s > alto * (corre === 0 ? 0.98 : 1.02)) { alto = s; mejor = corre; } } return mejor; }
/** Los acordes de una canción. rej: su rejilla de golpes. Devuelve { l: [{ t, f, a }], uno, corre }: segundos y número de acorde (0 a 23). Un camino por todos los golpes escoge: cambiar cuesta, y cuesta menos al empezar el compás. */
export function acordesDe(x0, hz0, rej) {
  const { x, hz } = aLento(x0, hz0, 11025); const { x: g, hz: hg } = aLento(x, hz, 2756); const dura = x.length / hz; const r = rej?.golpes?.length > 15 ? rej : { golpes: Array.from({ length: Math.ceil(dura * 2) + 1 }, (_, i) => i / 2), uno: 0 }; const n = r.golpes.length; if (dura < 8 || n < 12) return { l: [], uno: 0, corre: 0 };
  const corre = desafinada(x, hz); const N = 4096; const NG = 2048; const P = []; const cr = []; for (let i = 0; i < n; i++) { const c = (r.golpes[i] + golpeEn(r, i + 1)) / 2; const a = cromaEn(x, Math.max(0, Math.round(c * hz) - N / 2), N, hz, { corre }); const b = cromaEn(g, Math.max(0, Math.round(c * hg) - NG / 2), NG, hg, { de: 28, a: 48, corre }); cr.push(a); P.push(parecidosA(a, b)); }
  // ¿En cuál de los cuatro golpes cambia la armonía? Ese es el uno; el grave a veces engaña.
  const cambia = [0, 0, 0, 0]; for (let i = 2; i < n - 1; i++) { let d = 0; for (let k = 0; k < 12; k++) d += Math.abs(cr[i][k] + cr[i + 1][k] - cr[i - 1][k] - cr[i - 2][k]); cambia[i % 4] += d; } let uno = cambia.indexOf(Math.max(...cambia)); const orden = [...cambia].sort((a, b) => b - a); if (orden[0] < orden[1] * 1.05) uno = r.uno || 0;
  const V = P.map(() => new Float32Array(24)); const de = P.map(() => new Uint8Array(24)); V[0].set(P[0]); for (let i = 1; i < n; i++) { let m = 0; for (let k = 1; k < 24; k++) if (V[i - 1][k] > V[i - 1][m]) m = k; const fase = (i - uno + 4) % 4; const cuesta = fase === 0 ? 0.45 : fase === 2 ? 0.8 : 1.3; for (let k = 0; k < 24; k++) { const queda = V[i - 1][k]; const pasa = V[i - 1][m] - cuesta; de[i][k] = queda >= pasa ? k : m; V[i][k] = Math.max(queda, pasa) + P[i][k]; } }
  let k = V[n - 1].indexOf(Math.max(...V[n - 1])); const s = new Array(n); for (let i = n - 1; i >= 0; i--) { s[i] = k; k = de[i][k]; } const l = []; for (let i = 0; i < n; i++) { const t = i ? r.golpes[i] : 0; if (l.at(-1)?.a === s[i]) l.at(-1).f = golpeEn(r, i + 1); else l.push({ t, f: golpeEn(r, i + 1), a: s[i] }); } l.at(-1).f = dura; return { l, uno, corre };
}
/** El tono de una canción por sus acordes: el que tiene más de ellos en su familia, y casa en el que más dura, abre y cierra. suena: el tono que se oyó en el sonido, para desempatar. Pura. */
export function tonoDeAcordes(l, suena = null) {
  if (!l.length) return suena; const d = Array(24).fill(0); let to = 0; for (const { t, f, a } of l) { d[a] += f - t; to += f - t; } let mejor = null;
  for (let i = 0; i < 12; i++) for (const menor of [false, true]) { const n = (k, m) => ((i + k) % 12) + (m ? 12 : 0); const fam = menor ? [n(0, 1), n(5, 1), n(7, 1), n(7, 0), n(3, 0), n(8, 0), n(10, 0)] : [n(0, 0), n(2, 1), n(4, 1), n(5, 0), n(7, 0), n(9, 1), n(10, 0)]; const pe = menor ? [1, 0.9, 0.8, 1, 0.9, 0.9, 0.9] : [1, 0.9, 0.85, 1, 1, 0.9, 0.7]; const casa = fam[0]; const v = fam.reduce((s, a, k) => s + d[a] * pe[k], 0) / to + (0.55 * d[casa]) / to + (l[0].a === casa ? 0.08 : 0) + (l.at(-1).a === casa ? 0.12 : 0) + (suena && suena.i === i && suena.menor === menor ? 0.08 : 0); if (!mejor || v > mejor.v) mejor = { i, menor, v }; } return { i: mejor.i, menor: mejor.menor };
}
const LETRAS_A = 'C,C♯,D,E♭,E,F,F♯,G,A♭,A,B♭,B'.split(',');
/** El nombre de un acorde: Lam o Am. */
export const nombreAcorde = (a, letras = false) => `${letras ? LETRAS_A[a % 12] : nombreNota(a % 12)}${a > 11 ? 'm' : ''}`;
export const notasAcorde = (a) => [a % 12, (a + (a > 11 ? 3 : 4)) % 12, (a + 7) % 12];
export const subirAcorde = (a, n) => (((a % 12) + n + 120) % 12) + (a > 11 ? 12 : 0);

// ---- En cada instrumento ----
export const INSTRUMENTOS_A = {
  guitarra: { n: 'Guitarra', al: [40, 45, 50, 55, 59, 64], suena: 'cuerda' }, tiple: { n: 'Tiple', al: [50, 55, 59, 64], suena: 'cuerda' }, ukelele: { n: 'Ukelele', al: [67, 60, 64, 69], suena: 'cuerda' }, cuatro: { n: 'Cuatro llanero', al: [57, 62, 66, 59], suena: 'cuerda' }, teclado: { n: 'Teclado', al: null, suena: 'piano' },
};
// Las posturas que se aprenden primero en guitarra: de la sexta a la primera cuerda; x no suena.
const ABIERTAS = { 0: 'x32010', 2: 'xx0232', 4: '022100', 5: 'xx3211', 7: '320003', 9: 'x02220', 14: 'xx0231', 16: '022000', 21: 'x02210' };
/** Dónde van los dedos: un traste por cuerda (0 al aire, -1 no suena), y si hay cejilla. null en teclado. */
export function posturaDe(a, cual) {
  const { al } = INSTRUMENTOS_A[cual] || {}; if (!al) return null; const con = (f) => { const u = f.filter((v) => v > 0); const b = Math.min(...u); return { f, ceja: u.length > 4 || (u.filter((v) => v === b).length > 2 && !f.includes(0)) ? b : 0 }; };
  if (cual === 'guitarra') { if (ABIERTAS[a]) return con([...ABIERTAS[a]].map((c) => (c === 'x' ? -1 : +c))); const m = a > 11; const e = ((a % 12) - 4 + 12) % 12; const l = ((a % 12) - 9 + 12) % 12; const f = e <= l ? [0, 2, 2, m ? 0 : 1, 0, 0].map((v) => v + e) : [-1, 0, 2, 2, m ? 1 : 2, 0].map((v) => (v < 0 ? v : v + l)); return { f, ceja: Math.min(e, l) }; }
  // En cuatro cuerdas se prueban todas: que estén las tres notas, cerca de la cabeza y con pocos dedos.
  const quiero = notasAcorde(a); const ops = al.map((m) => Array.from({ length: 9 }, (_, f) => f).filter((f) => quiero.includes((m + f) % 12))); let mejor = null; const ir = (i, f) => {
    if (i === al.length) { const hay = new Set(f.map((v, j) => (al[j] + v) % 12)); if (hay.size < 3) return; const u = f.filter((v) => v > 0); const lo = u.length ? Math.min(...u) : 0; const hi = u.length ? Math.max(...u) : 0; if (hi - lo > 3) return; const pe = hi * 1.1 + (hi - lo) * 1.3 + u.length * 0.9 - (u.filter((v) => v === lo).length > 2 ? 1 : 0); if (!mejor || pe < mejor.pe) mejor = { pe, f: [...f] }; return; } for (const v of ops[i]) ir(i + 1, [...f, v]); }; ir(0, []); return con(mejor.f);
}
/** Las notas que suenan con esa postura, de grave a aguda. */
export function sonDe(a, cual) { const p = posturaDe(a, cual); if (!p) { const [r, t, q] = notasAcorde(a); const b = 60 + r - (r > 7 ? 12 : 0); return [b, b + ((t - r + 12) % 12), b + ((q - r + 12) % 12)]; } return p.f.map((v, i) => (v < 0 ? 0 : INSTRUMENTOS_A[cual].al[i] + v)).filter(Boolean); }
/** Los fáciles de cada instrumento: sin cejilla. */
export const esFacil = (a, cual) => cual === 'teclado' || (cual === 'guitarra' ? !!ABIERTAS[a] && a !== 5 : !posturaDe(a, cual).ceja && Math.max(...posturaDe(a, cual).f) < 5);
/** En qué traste poner la cejilla para que la canción salga con posturas fáciles: { n, l }. Entre dos iguales, la más cerca de la cabeza. */
export function cejillaPara(l, cual) { const cuenta = new Map(); for (const { t, f, a } of l) cuenta.set(a, (cuenta.get(a) || 0) + f - t); let mejor = null; for (let n = 0; n < (cual === 'teclado' ? 1 : 8); n++) { let s = 0; let to = 0; for (const [a, d] of cuenta) { to += d; if (esFacil(subirAcorde(a, -n), cual)) s += d; } const v = s / (to || 1) - n * 0.02; if (!mejor || v > mejor.v + 0.001) mejor = { v, n }; } return { n: mejor.n, l: l.map((x) => ({ ...x, a: subirAcorde(x.a, -mejor.n) })) }; }
/** ¿Sonó el acorde que era? Con el sonido del micrófono. Se perdona al vecino: un do y un lam comparten dos de tres notas. */
export function acierta(c, a) { const p = parecidosA(c); let m = 0; for (let k = 1; k < 24; k++) if (p[k] > p[m]) m = k; return p[m] > 0.35 && (m === a || p[a] > p[m] - 0.12); }
