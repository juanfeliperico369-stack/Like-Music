// Cuándo canta la voz: con eso la letra se cuadra sola con tu archivo y cada palabra se llena mientras de verdad la cantan. Cálculo puro.
export const PASO_B = 20; // milisegundos por muestra
/** Fuerza de la voz cada 20 ms, de 0 a 1: lo que suena igual en los dos lados y entre 200 y 3.500 Hz. */
export function vozEn(L, R_, hz) {
  const largo = (hz * PASO_B) / 1000; const n = Math.floor(L.length / largo); // el paso no es entero: redondearlo atrasaba la letra casi medio segundo al final de la canción
  const e = new Float32Array(n); const ka = 1 - Math.exp((-2 * Math.PI * 200) / hz); const kb = 1 - Math.exp((-2 * Math.PI * 3500) / hz); let a = 0; let a2 = 0; let b = 0;
  for (let i = 0, p = 0; i < n; i++) { let s = 0; const a_ = p; const z = Math.floor((i + 1) * largo); for (; p < z; p++) { const m = (L[p] + R_[p]) / 2; const d = Math.abs(L[p] - R_[p]) / 2; const v = Math.sign(m) * Math.max(0, Math.abs(m) - d * 0.6); a += ka * (v - a); a2 += ka * (v - a - a2); const h = v - a - a2; b += kb * (h - b); s += b * b; } e[i] = Math.log10(s / (p - a_) + 1e-7); }
  const o = Float32Array.from(e).sort(); const bajo = o[Math.floor(n * 0.1)] || 0; const alto = o[Math.floor(n * 0.95)] || 1; const r = Math.max(0.3, alto - bajo); return Float32Array.from(e, (v) => Math.max(0, Math.min(1, (v - bajo) / r)));
}
/** Cuánto hay que correr la letra para que cada línea caiga donde entra la voz: milisegundos que se le suman a la posición, o null si no es claro.
 *  @param {{t:number,x:string}[]} lineas @param {Float32Array} fina la voz, de vozEn */
export function correrLetra(lineas, fina, tope = 7000) {
  // Aquí basta la mitad de detalle: se busca una corrida de segundos, y lo fino distrae.
  const n = fina.length >> 1; const PASO_B = 40; const voz = Float32Array.from({ length: n }, (_, i) => (fina[2 * i] + fina[2 * i + 1]) / 2); const suma = new Float64Array(n + 1); for (let i = 0; i < n; i++) suma[i + 1] = suma[i] + voz[i]; const media = (i, j) => { const a = Math.max(0, Math.min(n, i)); const b = Math.max(0, Math.min(n, j)); return b > a ? (suma[b] - suma[a]) / (b - a) : 0; };
  const ls = lineas.map((l, i) => ({ t: l.t / PASO_B, x: l.x, peso: !i || !lineas[i - 1].x || l.t - lineas[i - 1].t > 6000 ? 2.5 : 1 })).filter((l) => l.x && l.t > 0); if (ls.length < 6) return null; const pesos = ls.reduce((s, l) => s + l.peso, 0);
  const m = Math.round(tope / PASO_B); const v = new Float32Array(2 * m + 1); for (let d = -m; d <= m; d++) { let s = 0; for (const l of ls) { const i = Math.round(l.t + d); s += l.peso * (media(i, i + 12) - media(i - 11, i - 1)); } v[d + m] = s / pesos; }
  let j = 0; for (let i = 1; i < v.length; i++) if (v[i] > v[j]) j = i; let otro = 0; for (let i = 0; i < v.length; i++) if (Math.abs(i - j) > 12 && v[i] > otro) otro = v[i];
  // Si otro lugar queda casi igual de bien, no se mueve nada: es peor una letra corrida por la app que una corrida de origen.
  if (v[j] < 0.09 || v[j] < otro * 1.3) return null; const d = -(j - m) * PASO_B; return Math.abs(d) < 160 ? 0 : d;
}
// ---- Palabra por palabra ----
/** Cuántas sílabas tiene una palabra, más o menos: grupos de vocales. Sirve en cualquier idioma de letra latina; sin vocales, el largo. Pura. */
export const silabas = (w) => { const x = w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const n = (x.match(/[aeiouy]+/g) || []).length - (x.length > 3 && /[^aeiouyl]e$/.test(x) && !/[^aeiou]{2}e$/.test(x) ? 0.4 : 0); return Math.max(1, n || Math.ceil(x.length / 2)); };
/** A qué hora entra cada palabra. lineas: [{t,x}]; voz: vozEn o null; corre: lo que hay que sumarle a la posición para que la letra caiga.
 *  Devuelve [{ t, fin, p: [ms…] }] en el tiempo de la letra. Sin voz medida reparte por sílabas, a paso de canto. Pura. */
export function horarioDe(lineas, voz = null, corre = 0) {
  const n = voz?.length || 0; let suma = null; if (n) { suma = new Float64Array(n + 1); for (let i = 0; i < n; i++) suma[i + 1] = suma[i] + voz[i]; } const media = (i, j) => { const a = Math.max(0, Math.min(n, Math.round(i))); const b = Math.max(0, Math.min(n, Math.round(j))); return b > a ? (suma[b] - suma[a]) / (b - a) : 0; };
  const en = (t) => (t - corre) / PASO_B; const sube = (i) => media(i, i + 9) - media(i - 9, i - 1); // cuánto crece la voz justo ahí
  /** La entrada de voz más clara cerca de un momento: mira hasta `antes` y `luego`, y prefiere la más cercana. */
  const entrada = (t, antes, luego, pide) => { let m = t; let nota = pide; const c = en(t); for (let i = Math.ceil(c - antes / PASO_B); i <= c + luego / PASO_B; i++) { const d = (i - c) * PASO_B; const v = sube(i) - 0.22 * Math.abs(d) / (d < 0 ? antes : luego); if (v > nota) { nota = v; m = i * PASO_B + corre; } } return m; };
  const ini = lineas.map((l, i) => { if (!n || !l.x) return l.t; const previo = lineas[i - 1]; return Math.round(entrada(l.t, Math.min(240, previo ? (l.t - previo.t) / 3 : 240), 650, 0.16)); });
  return lineas.map((l, i) => {
    if (!l.x) return { t: l.t, fin: l.t, p: [] }; const t = ini[i]; const sig = lineas[i + 1] ? Math.max(t + 200, ini[i + 1] - 60) : t + 9000; const ws = l.x.split(/\s+/).filter(Boolean); const pesos = ws.map(silabas); const todo = pesos.reduce((a, b) => a + b, 0); const cuerda = todo * 420 + 500; let fin = Math.min(sig, t + Math.max(cuerda, 900)); const masa = []; let total = 0; const a = Math.max(0, Math.floor(en(t)));
    if (n) { const z = Math.min(n, Math.ceil(en(Math.min(sig, t + cuerda * 1.7)))); let ult = a; for (let k = a; k < z; k++) { const v = voz[k] > 0.42 ? voz[k] : 0.03; total += v; masa.push(total); if (voz[k] > 0.42) ult = k; } if (ult > a + 10) fin = Math.max(t + todo * 110, Math.min(sig, (ult + 1) * PASO_B + corre)); }
    // Sin voz medida, por sílabas: la última suele quedarse sostenida y se le guarda aire para no atrasar a las demás.
    let p = null; if (n && total > 0 && ws.length > 1) p = repartirPal(masa, pesos, (k) => sube(a + k), Math.min(masa.length, Math.round((fin - t) / PASO_B)))?.map((k) => (a + k) * PASO_B + corre); if (!p) { const aire = todo + 0.8; let va = 0; p = pesos.map((x) => { const m = t + ((fin - t) * va) / aire; va += x; return m; }); }
    let menos = -Infinity; p = p.map((m, k) => { m = Math.max(menos + 70, Math.min(k ? m : t, sig - 40)); menos = m; return Math.round(m); });
    return { t, fin: Math.round(Math.max(fin, p.at(-1) + 160)), p };
  });
}
/** Reparte las palabras entre las entradas de voz: prueba todos los cortes y se queda con el que cae en más ataques sin que ninguna palabra quede muy larga ni muy corta para sus sílabas. Pura. */
function repartirPal(masa, pesos, sube, m) {
  const N = pesos.length; if (m < N * 3) return null; const total = masa[m - 1]; const suma = pesos.reduce((x, y) => x + y, 0); const una = total / (suma + 0.6); const at = Float32Array.from({ length: m }, (_, k) => Math.max(0, sube(k))); const M = (k) => (k ? masa[k - 1] : 0);
  let antes = new Float32Array(m).fill(-1e9); antes[0] = 0; const de = []; for (let j = 1; j < N; j++) { const va = new Float32Array(m).fill(-1e9); const d = new Int32Array(m); const pide = pesos[j - 1] * una; for (let k = j * 3; k < m - (N - j) * 2; k++) { let mejor = -1e9; let q = 0; for (let y = Math.max(0, k - 130); y <= k - 3; y++) { if (antes[y] < -1e8) continue; const r = Math.log((M(k) - M(y) + 0.6) / (pide + 0.6)); const v = antes[y] - r * r * 1.1; if (v > mejor) { mejor = v; q = y; } } va[k] = mejor + at[k] * 1.6; d[k] = q; } de.push(d); antes = va; }
  const pide = pesos[N - 1] * una; let k = -1; let mejor = -1e9; for (let y = 0; y < m; y++) { if (antes[y] < -1e8) continue; const r = Math.log((total - M(y) + 0.6) / (pide * 1.25 + 0.6)); const v = antes[y] - r * r * (r > 0 ? 0.4 : 1.1); if (v > mejor) { mejor = v; k = y; } } if (k < 0) return null; const l = [k]; for (let j = N - 2; j >= 0; j--) l.unshift(k = de[j][k]); return l;
}
/** Qué parte de una palabra ya se cantó, de 0 a 1. */
export const llenado = (h, j, ms) => { const a = h.p[j]; const b = h.p[j + 1] ?? h.fin; return Math.max(0, Math.min(1, (ms - a) / Math.max(90, Math.min(b - a, 900)))); };
