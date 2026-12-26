// El golpe y el tono de una canción, sacados de su sonido: dónde cae cada pulso, a qué velocidad va y en qué nota descansa. Todo es puro.

const SALTO_G = 0.01; // segundos entre medidas
/** Fuerza de los ataques cada 10 ms, y el grave y el agudo para dibujarlos. */
function ataques(x, hz) {
  const paso = Math.round(hz * SALTO_G); const n = Math.floor(x.length / paso); const o = new Float32Array(n); const bajo = new Float32Array(n); const alto = new Float32Array(n);
  const kg = 1 - Math.exp((-2 * Math.PI * 150) / hz); const ka = 1 - Math.exp((-2 * Math.PI * 2200) / hz); let b1 = 0; let b2 = 0; let m = 0; let lg = 0; let la = 0; let lm = 0;
  for (let i = 0, p = 0; i < n; i++) {
    let sg = 0; let sa = 0; let st = 0; for (let j = 0; j < paso; j++, p++) { const v = x[p]; b1 += kg * (v - b1); b2 += kg * (b1 - b2); m += ka * (v - m); const h = v - m; sg += b2 * b2; sa += h * h; st += v * v; }
    bajo[i] = Math.sqrt(sg / paso); alto[i] = Math.sqrt(sa / paso); const g = Math.log1p((1000 * sg) / paso); const a = Math.log1p((4000 * sa) / paso); const t = Math.log1p((1000 * st) / paso); o[i] = i ? Math.max(0, g - lg) + Math.max(0, a - la) * 0.5 + Math.max(0, t - lm) * 0.5 : 0; lg = g; la = a; lm = t;
  }
  return { o, bajo, alto, hop: paso / hz };
}
const aOcho = (l) => { const tope = Float32Array.from(l).sort()[Math.floor(l.length * 0.985)] || 0; return Uint8Array.from(l, (v) => (tope > 1e-5 ? Math.min(255, (v / tope) * 255) : 0)); };
/** Los pulsos de una canción. Sigue a un grupo que se acelera o se frena; si el tempo es exacto, los deja a distancias iguales.
 * @returns {{ bpm: number, golpes: number[], firme: boolean, uno: number, g: Uint8Array, a: Uint8Array, hop: number }} golpes en segundos; uno dice cuál de cada cuatro empieza el compás; bpm 0 si no hay un pulso claro. */
export function rejillaDe(x, hz) {
  const { o, bajo, alto, hop } = ataques(x, hz); const n = o.length; const dibujo = { g: aOcho(bajo), a: aOcho(alto), hop }; const nada = { bpm: 0, golpes: [], firme: false, uno: 0, ...dibujo }; if (n * hop < 4) return nada;
  // Se quita lo parejo: importa lo que salta sobre su alrededor.
  const q = new Float32Array(n); const V = 20; let s = 0; for (let i = 0; i < Math.min(V, n); i++) s += o[i]; let e = 0; for (let i = 0; i < n; i++) { if (i + V < n) s += o[i + V]; if (i - V > 0) s -= o[i - V - 1]; q[i] = Math.max(0, o[i] - (s / (2 * V + 1)) * 1.1); e += q[i] * q[i]; } e = Math.sqrt(e / n); if (e < 1e-3) return nada; for (let i = 0; i < n; i++) q[i] = Math.min(8, q[i] / e);
  const cor = (l) => { let c = 0; for (let i = l; i < n; i++) c += q[i] * q[i - l]; return c / (n - l); }; const m2 = q.reduce((a, v) => a + v, 0) / n; const largos = []; for (let l = Math.round(0.3 / hop); l <= Math.round(0.95 / hop); l++) largos.push(l); const C = new Map(); const c = (l) => { if (!C.has(l)) C.set(l, cor(l)); return C.get(l); };
  const nota = largos.map((l) => (c(l) + 0.5 * Math.max(c(2 * l), c(2 * l + 1), c(2 * l - 1)) + 0.25 * Math.max(c(4 * l), c(4 * l + 1), c(4 * l - 1), c(4 * l + 2), c(4 * l - 2))) * Math.exp(-0.5 * (Math.log2((l * hop) / 0.52) / 0.75) ** 2)); let j = nota.indexOf(Math.max(...nota)); if (c(largos[j]) < m2 * m2 * 1.25) return nada; let P = largos[j]; if (j && j < nota.length - 1) { const [a, b, d] = [nota[j - 1], nota[j], nota[j + 1]]; const w = a - 2 * b + d; if (w) P += (a - d) / (2 * w); }
  // El camino que mejor pasa por los ataques sin cambiar mucho de paso.
  const T = new Float32Array(n); const antes = new Int32Array(n).fill(-1); const d0 = Math.round(P * 0.6); const d1 = Math.round(P * 1.7); const multa = []; for (let d = d0; d <= d1; d++) multa.push(-90 * Math.log(d / P) ** 2);
  for (let i = 0; i < n; i++) { let mejor = 0; let k = -1; for (let d = d0; d <= d1 && i - d >= 0; d++) { const v = T[i - d] + multa[d - d0]; if (v > mejor) { mejor = v; k = i - d; } } T[i] = q[i] + (i ? q[i - 1] * 0.4 : 0) + (i + 1 < n ? q[i + 1] * 0.4 : 0) + mejor; antes[i] = k; }
  let i = n - 1; for (let k = Math.max(0, n - Math.round(P)); k < n; k++) if (T[k] > T[i]) i = k; let g = []; for (; i >= 0; i = antes[i]) g.push(i * hop); g.reverse(); if (g.length < 8) return nada;
  // ¿Caen todos en una recta? Entonces lo tocó una máquina o alguien muy parejo: la recta es más precisa que cada golpe suelto.
  const recta = (l) => { const N = l.length; let sx = 0; let sy = 0; let xx = 0; let xy = 0; for (const [k, t] of l) { sx += k; sy += t; xx += k * k; xy += k * t; } const b = (N * xy - sx * sy) / (N * xx - sx * sx); return { b, a: (sy - b * sx) / N }; };
  let pares = g.map((t, k) => [k, t]); let r = recta(pares); for (let v = 0; v < 3; v++) { const cerca_ = pares.filter(([k, t]) => Math.abs(r.a + r.b * k - t) < 0.045); if (cerca_.length < g.length * 0.6) break; r = recta(cerca_); } const lejos = g.map((t, k) => Math.abs(r.a + r.b * k - t)).sort((a, b) => a - b); const firme = lejos[Math.floor(lejos.length * 0.8)] < 0.022;
  if (firme) { const fin = n * hop; let a = r.a; while (a - r.b >= 0) a -= r.b; while (a < 0) a += r.b; g = []; for (let t = a; t < fin; t += r.b) g.push(t); }
  const pasos = g.slice(1).map((t, k) => t - g[k]).sort((a, b) => a - b); const bpm = 60 / (firme ? r.b : pasos[pasos.length >> 1]);
  const peso = [0, 0, 0, 0]; g.forEach((t, k) => { const f = Math.round(t / hop); let v = 0; for (let y = f - 1; y <= f + 4; y++) v = Math.max(v, dibujo.g[y] || 0); peso[k % 4] += v; }); return { bpm: Math.round(bpm * 100) / 100, golpes: g, firme, uno: peso.indexOf(Math.max(...peso)), ...dibujo };
}
/** El pulso que va y cuánto se ha recorrido de él: { i, f }. */
export function pulsoEn(r, t) { const g = r.golpes; if (!g.length) return { i: 0, f: 0 }; let a = 0; let b = g.length - 1; if (t < g[0]) { const p = g[1] - g[0]; const k = Math.floor((t - g[0]) / p); return { i: k, f: (t - g[0]) / p - k }; } while (a < b) { const m = (a + b + 1) >> 1; if (g[m] <= t) a = m; else b = m - 1; } const p = (g[a + 1] ?? g[a] + (g[a] - g[a - 1])) - g[a]; const k = (t - g[a]) / p; return { i: a + Math.floor(k), f: k - Math.floor(k) }; }
/** Cuándo cae un pulso, aunque quede antes del primero o después del último. Acepta medios. */
export function golpeEn(r, i) { const g = r.golpes; const n = g.length; if (i < 0) return g[0] + i * (g[1] - g[0]); if (i >= n - 1) return g[n - 1] + (i - n + 1) * (g[n - 1] - g[n - 2]); const k = Math.floor(i); return g[k] + (g[k + 1] - g[k]) * (i - k); }
/** Golpes por minuto alrededor de un momento. */
export function bpmEn(r, t) { if (r.firme || r.golpes.length < 10) return r.bpm; const { i } = pulsoEn(r, t); const a = Math.max(0, Math.min(r.golpes.length - 9, i - 4)); return (60 * 8) / (r.golpes[a + 8] - r.golpes[a]); }

// Cuánto pesa cada nota en una pieza mayor o menor, según lo que la gente siente «en casa» (Krumhansl y Kessler, 1982).
const MAYOR_KK = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]; const MENOR_KK = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
/** En qué tono está: { i: 0 a 11 desde do, menor } o null si no se deja saber. */
export function tonoMusical(x, hz) {
  const baja = Math.max(1, Math.floor(hz / 11025)); const h = hz / baja; const N = 4096; const largo = Math.floor(x.length / baja); if (largo < N * 2) return null; const cuadros = Math.min(110, Math.floor(largo / N)); const y = new Float32Array(N); const croma = new Float64Array(12);
  for (let q = 0; q < cuadros; q++) {
    const i0 = Math.floor(((largo - N) * (q + 0.5)) / cuadros); for (let i = 0; i < N; i++) { let v = 0; const p = (i0 + i) * baja; for (let k = 0; k < baja; k++) v += x[p + k]; y[i] = (v / baja) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); }
    const c = new Float64Array(12); let s = 0; for (let m = 40; m < 88; m++) { const w = 2 * Math.cos((2 * Math.PI * 440 * 2 ** ((m - 69) / 12)) / h); let a = 0; let b = 0; for (let i = 0; i < N; i++) { const z = y[i] + w * a - b; b = a; a = z; } const f = Math.sqrt(Math.max(0, a * a + b * b - w * a * b)); c[m % 12] += f; s += f; } if (s > 1e-3) for (let k = 0; k < 12; k++) croma[k] += c[k] / s;
  }
  const med = croma.reduce((a, v) => a + v, 0) / 12; if (!med) return null; const parecido_ = (perfil, i) => { const mp = perfil.reduce((a, v) => a + v, 0) / 12; let s = 0; let a = 0; let b = 0; for (let k = 0; k < 12; k++) { const u = croma[(k + i) % 12] - med; const v = perfil[k] - mp; s += u * v; a += u * u; b += v * v; } return s / Math.sqrt(a * b || 1); };
  let mejor = null; for (let i = 0; i < 12; i++) for (const menor of [false, true]) { const v = parecido_(menor ? MENOR_KK : MAYOR_KK, i); if (!mejor || v > mejor.v) mejor = { i, menor, v }; } return mejor.v < 0.45 ? null : { i: mejor.i, menor: mejor.menor };
}
/** El lugar de un tono en la rueda de quintas, de 1 a 12: los vecinos comparten casi todas las notas. */
export const enRueda = (t) => ((((t.menor ? t.i + 3 : t.i) * 7 + 7) % 12) + 1);
/** Qué tanto casan dos tonos: 2 muy bien, 1 se parecen, 0 chocan. Sin dato, 1. */
export function casan(a, b) { if (!a || !b) return 1; const d = Math.abs(enRueda(a) - enRueda(b)); const k = Math.min(d, 12 - d); return k === 0 || (k === 1 && a.menor === b.menor) ? 2 : k === 1 || (k === 2 && a.menor === b.menor) ? 1 : 0; }
const NOTAS_N = 'Do,Do♯,Re,Mi♭,Mi,Fa,Fa♯,Sol,La♭,La,Si♭,Si'.split(',');
export const nombreNota = (i) => NOTAS_N[((i % 12) + 12) % 12];
export const nombreTono = (t) => (!t ? '' : t.menor ? `${nombreNota(t.i)} menor` : `${nombreNota(t.i)} mayor`);
/** Por cuánto se multiplica la velocidad de b para que vaya con a. Mitad y doble cuentan como iguales. */
export function encaje(a, b) { if (!a || !b) return 1; return [a / b, (2 * a) / b, a / (2 * b)].sort((x, y) => Math.abs(Math.log(x)) - Math.abs(Math.log(y)))[0]; }
