// Reconocer un tarareo: no importa el tono, ni la velocidad, ni que se cante regular. Se compara el dibujo de la melodía. Puro.
import { TONADAS } from './tonadas.js';

/** Diez miradas por segundo alcanzan para el dibujo de una melodía. */
const VE = 10; const BASE_T = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71, c: 72, d: 74, e: 76, f: 77, g: 79, a: 81, b: 83 };
/** Las notas escritas de una tonada, [[MIDI, duración]…]. */
export const notasT = (s) => [...s.matchAll(/([\^_]?)([A-Ga-g])([,']?)(\d*)/g)].map((m) => [BASE_T[m[2]] + (m[1] === '^' ? 1 : m[1] === '_' ? -1 : 0) + (m[3] === ',' ? -12 : m[3] ? 12 : 0), +(m[4] || 1)]);
let listaTo = null;
export const tonadas = () => (listaTo ||= TONADAS.split('\n').map((l, i) => { const [n, s, de, m] = l.split('|'); return { id: `t${i}`, n, s, de, notas: notasT(m) }; }));
/** Notas escritas, vueltas dibujo: porParte, cuántas miradas dura cada unidad. */
export const enCuadros = (notas, porParte) => { const l = []; let t = 0; for (const [m, d] of notas) { t += d * porParte; while (l.length < t) l.push(m); } return Float32Array.from(l); };
/** De tonos cada `salto` segundos (0 en silencio) al dibujo: la mediana de cada décima, sin huecos cortos ni saltos de octava sueltos. */
export function dibujoDe(tonos, salto) {
  const r = []; const paso = 1 / VE / salto; for (let i = 0; (i + 1) * paso <= tonos.length; i++) { const v = Array.from(tonos.slice(Math.round(i * paso), Math.round((i + 1) * paso))).filter(Boolean).sort((a, b) => a - b); r.push(v.length ? v[v.length >> 1] : 0); }
  for (let i = 1; i < r.length; i++) if (r[i] && r[i - 1]) { const d = r[i] - r[i - 1]; if (Math.abs(Math.abs(d) - 12) < 1.2) r[i] -= Math.sign(d) * 12; } const s = r.filter(Boolean); return Float32Array.from(s);
}
/** Lo que cuesta doblar un dibujo sobre otro, por cada cuadro del primero. Puede empezar y terminar en cualquier parte del segundo, y avanzar entre la mitad y el doble de rápido: más que eso ya no es la misma melodía. dobla: comparar sin importar la octava. */
export function doblar(q, r, sube, tope = 3, dobla = true) {
  const n = r.length; const l = q.length; const filas = [0, 1, 2].map(() => new Float32Array(n + 2).fill(1e9)); filas[0].fill(0);
  for (let i = 0; i < l; i++) {
    const a = filas[i % 3]; const b = filas[(i + 1) % 3]; const v = filas[(i + 2) % 3]; let m = 1e9; b[0] = 1e9;
    for (let j = 1; j <= n; j++) { let d = Math.abs(q[i] + sube - r[j - 1]); if (dobla && d > 6) { d %= 12; if (d > 6) d = 12 - d; } d = d < 0.4 ? 0 : d > 3 ? 3 : d; let c = a[j - 1]; if (j > 1 && a[j - 2] + d * 0.4 < c) c = a[j - 2] + d * 0.4; if (i && v[j - 1] + d * 0.8 < c) c = v[j - 1] + d * 0.8; c += d; b[j] = c; if (c < m) m = c; }
    if (m > tope * l) return 9;
  }
  const u = filas[l % 3]; let m = 1e9; for (let j = 1; j <= n; j++) if (u[j] < m) m = u[j]; return m / l;
}
/** Cuánto está corrida la afinación de quien canta respecto al teclado, entre -0,5 y 0,5. */
const corrida = (q) => { let x = 0; let y = 0; for (const v of q) { x += Math.cos(2 * Math.PI * v); y += Math.sin(2 * Math.PI * v); } return Math.atan2(y, x) / (2 * Math.PI); };
/** Las que más se parecen, de menor a mayor costo, a pedazos: [{ id, costo }]. cosas: [{ id, l: [dibujos], suelta }]; suelta: escrita a mano, así que la octava sí cuenta. Pura. */
export function* parecidasT(q, cosas) {
  const f = corrida(q); let peor = 1.6; const r = [];
  for (const { id, l, suelta } of cosas) { yield; let m = { c: 9, s: 0, x: null }; for (const x of l) for (let s = 0; s < 12; s++) { const c = doblar(q, x, s - f, Math.min(peor, m.c)); if (c < m.c) m = { c, s, x }; }
    if (m.x && suelta) { let c = 9; for (let o = -48; o < 49; o += 12) c = Math.min(c, doblar(q, m.x, m.s - f + o, 1.6, false)); m.c = c; } if (m.c < 9) { r.push({ id, costo: m.c }); r.sort((a, b) => a.costo - b.costo); if (r.length > 5) { r.length = 5; peor = r[4].costo; } } }
  return r;
}
let dibujosTo = null; const dibujadas = () => (dibujosTo ||= tonadas().map((t) => ({ id: t.id, suelta: true, l: [1.5, 2.6, 4.2].map((v) => enCuadros([...t.notas, ...t.notas.slice(0, 12)], v)) })));
/** Qué se tarareó. tonos: [MIDI o 0] cada `salto` segundos; mias: [{ id, l: [dibujo] }]. Devuelve hasta tres, con «segura» si una gana por mucho; vacío si no se cantó o nada se parece. Pura. */
export function tarareoDe(tonos, salto, mias) { const g = tarareoPasos(tonos, salto, mias); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** Lo mismo a pedazos, para que la pantalla no se trabe. */
export const tarareoPasos = function* (tonos, salto, mias = []) {
  const q = dibujoDe(tonos, salto); if (q.length < 28) return []; const alto = Math.max(...q) - Math.min(...q); if (alto < 1.8) return []; const l = (yield* parecidasT(q, [...dibujadas(), ...mias])).filter((x) => x.costo < 0.65); if (!l.length) return [];
  return l.filter((x) => x.costo < l[0].costo * 1.6 + 0.12).slice(0, 3).map((x, i) => ({ ...x, segura: !i && x.costo < 0.46 && (l.length < 2 || l[1].costo > x.costo * 1.45 + 0.1) }));
};
