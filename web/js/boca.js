// Cuándo canta la voz: con eso la letra se cuadra sola con tu archivo y cada palabra se llena mientras de verdad la cantan. Cálculo puro.
export const PASO_B = 40; // milisegundos por muestra
/** Fuerza de la voz cada 40 ms, de 0 a 1: lo que suena igual en los dos lados y entre 200 y 3.500 Hz. */
export function vozEn(L, R_, hz) {
  const paso = Math.round((hz * PASO_B) / 1000); const n = Math.floor(L.length / paso); const e = new Float32Array(n); const ka = 1 - Math.exp((-2 * Math.PI * 200) / hz); const kb = 1 - Math.exp((-2 * Math.PI * 3500) / hz); let a = 0; let a2 = 0; let b = 0;
  for (let i = 0, p = 0; i < n; i++) { let s = 0; for (let j = 0; j < paso; j++, p++) { const m = (L[p] + R_[p]) / 2; const d = Math.abs(L[p] - R_[p]) / 2; const v = Math.sign(m) * Math.max(0, Math.abs(m) - d * 0.6); a += ka * (v - a); a2 += ka * (v - a - a2); const h = v - a - a2; b += kb * (h - b); s += b * b; } e[i] = Math.log10(s / paso + 1e-7); }
  const o = Float32Array.from(e).sort(); const bajo = o[Math.floor(n * 0.1)] || 0; const alto = o[Math.floor(n * 0.95)] || 1; const r = Math.max(0.3, alto - bajo); return Float32Array.from(e, (v) => Math.max(0, Math.min(1, (v - bajo) / r)));
}
/** Cuánto hay que correr la letra para que cada línea caiga donde entra la voz: milisegundos que se le suman a la posición, o null si no es claro.
 *  @param {{t:number,x:string}[]} lineas @param {Float32Array} voz */
export function correrLetra(lineas, voz, tope = 7000) {
  const n = voz.length; const suma = new Float64Array(n + 1); for (let i = 0; i < n; i++) suma[i + 1] = suma[i] + voz[i]; const media = (i, j) => { const a = Math.max(0, Math.min(n, i)); const b = Math.max(0, Math.min(n, j)); return b > a ? (suma[b] - suma[a]) / (b - a) : 0; };
  const ls = lineas.map((l, i) => ({ t: l.t / PASO_B, x: l.x, peso: !i || !lineas[i - 1].x || l.t - lineas[i - 1].t > 6000 ? 2.5 : 1 })).filter((l) => l.x && l.t > 0); if (ls.length < 6) return null; const pesos = ls.reduce((s, l) => s + l.peso, 0);
  const m = Math.round(tope / PASO_B); const v = new Float32Array(2 * m + 1); for (let d = -m; d <= m; d++) { let s = 0; for (const l of ls) { const i = Math.round(l.t + d); s += l.peso * (media(i, i + 12) - media(i - 11, i - 1)); } v[d + m] = s / pesos; }
  let j = 0; for (let i = 1; i < v.length; i++) if (v[i] > v[j]) j = i; let otro = 0; for (let i = 0; i < v.length; i++) if (Math.abs(i - j) > 12 && v[i] > otro) otro = v[i];
  // Si otro lugar queda casi igual de bien, no se mueve nada: es peor una letra corrida por la app que una corrida de origen.
  if (v[j] < 0.09 || v[j] < otro * 1.3) return null; const d = -(j - m) * PASO_B; return Math.abs(d) < 160 ? 0 : d;
}
/** Qué parte de la línea ya se cantó, de 0 a 1, contando solo los momentos con voz. */
export function cantado(voz, t0, t1, ms) {
  const a = Math.max(0, Math.floor(t0 / PASO_B)); const b = Math.min(voz.length, Math.ceil(t1 / PASO_B)); let todo = 0; let ya = 0; const q = ms / PASO_B; for (let i = a; i < b; i++) { const v = voz[i] > 0.45 ? 1 : 0.04; todo += v; if (i + 1 <= q) ya += v; else if (i < q) ya += v * (q - i); } return todo ? ya / todo : 0;
}
