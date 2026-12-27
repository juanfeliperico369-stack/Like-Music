// El cuerpo: una figura de línea con dos máscaras que baila y actúa. Las poses son funciones del compás (b, en tiempos) y de la energía (e, de 0 a 1). Todo se dibuja aquí.
import { CABEZAS, SESO_D } from './marca.js';
import { pintarCara, tieneCara } from './compania.js';

const { PI, sin, cos, abs, floor, min, max } = Math;
const suaviza = (x) => x * x * (3 - 2 * x); const tope01 = (x) => max(0, min(1, x)); const golpe_ = (b, k = 3) => Math.exp(-(b - floor(b)) * k); // 1 en el tiempo, y cae
/** De pie y tranquilo. x, y: corrimiento; t: tronco; c: cabeza; h: brazos [hombro, codo, hombro, codo]; p: piernas igual; g: giro de todo; m: 0 ríe, 1 llora; o: boca. */
const quieto_ = (b) => ({ x: 0, y: 0, t: 0.015 * sin(b * PI * 0.5), c: 0, h: [-0.22, -0.12, 0.22, 0.12], p: [-0.09, 0, 0.09, 0], g: 0, m: 0, o: 0 });
const P_ = (b, x) => ({ ...quieto_(b), ...x });
const lado = (b, n = 2) => sin((b * PI * 2) / n);
/** Pasa por una lista de poses, una por tiempo, con ataque rápido como en una coreografía. */
const cuadros_ = (b, l, seco = 0.35) => { const i = floor(b); const f = suaviza(tope01((b - i) / seco)); return mezclarPose(l[((i - 1) % l.length + l.length) % l.length], l[((i % l.length) + l.length) % l.length], f); };
export function mezclarPose(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const q = (u, v) => u + (v - u) * k; const r = {}; for (const n of ['x', 'y', 't', 'c', 'g', 'm', 'o']) r[n] = q(a[n] || 0, b[n] || 0); r.h = a.h.map((v, i) => q(v, b.h[i])); r.p = a.p.map((v, i) => q(v, b.p[i])); r.vuelo = q(a.vuelo || 0, b.vuelo || 0); return r; }

/** Bailes. Cada uno sale de cómo se baila de verdad, no de una coreografía de nadie. */
export const BAILES = {
  suelto: (b, e) => P_(b, { y: 0.02 * golpe_(b), x: 0.03 * lado(b, 4), t: 0.05 * lado(b, 4), c: 0.12 * lado(b), h: [-0.5 - 0.2 * lado(b), -0.9, 0.5 - 0.2 * lado(b), 0.9], p: [-0.14 - 0.1 * e * golpe_(b), 0.18 * golpe_(b), 0.14 + 0.1 * e * golpe_(b), -0.18 * golpe_(b)] }),
  salsa: (b) => { const s = lado(b, 4); const paso = floor(b) % 4 === 3 ? 0 : 1; return P_(b, { x: 0.05 * s, y: 0.012 * abs(sin(b * PI)), t: -0.09 * s, c: 0.08 * s, h: [-0.55 - 0.25 * s, -1.5 + 0.4 * s, 0.55 - 0.25 * s, 1.5 + 0.4 * s], p: [-0.1 - 0.28 * max(0, s) * paso, 0.34 * max(0, s), 0.1 + 0.28 * max(0, -s) * paso, -0.34 * max(0, -s)] }); },
  cumbia: (b) => { const s = lado(b, 2); return P_(b, { x: 0.12 * lado(b, 16), y: 0.012 * abs(s), t: 0.05 * s, c: -0.06 * s, h: [-2.75 + 0.1 * s, 0.25, 1.05 + 0.18 * s, -1.75], p: [-0.12 + 0.1 * s, 0.1 * max(0, s), 0.12 + 0.1 * s, -0.12 * max(0, -s)] }); },
  perreo: (b, e) => { const s = lado(b, 1); return P_(b, { y: 0.09 + 0.045 * s * (0.5 + e), x: 0.03 * lado(b, 4), t: 0.2 * lado(b, 4) + 0.05 * s, c: -0.12 * lado(b, 4), h: [-0.75, -1.35 + 0.2 * s, 0.75, 1.35 + 0.2 * s], p: [-0.62, 0.66 + 0.12 * s, 0.62, -0.66 - 0.12 * s] }); },
  rock: (b, e) => { const g = golpe_(b, 2.4); return P_(b, { y: 0.05 * g, t: 0.16 * g + 0.05, c: 0.65 * g * (0.4 + e) - 0.15, h: [-0.45, 1.75, 1.0, -0.55 + 0.35 * lado(b, 0.5)], p: [-0.42, 0.22 * g, 0.36, -0.22 * g] }); },
  robot: (b) => cuadros_(b, [P_(0, { h: [-1.57, -1.57, 1.57, -1.57], c: 0.2 }), P_(0, { t: 0.12, h: [-1.57, 1.57, 0.2, 0.1], c: -0.3, p: [-0.2, 0, 0.2, 0] }), P_(0, { h: [-0.1, 1.57, 1.57, 1.57], c: 0.3, x: 0.04 }), P_(0, { t: -0.12, h: [-1.57, -1.57, 1.57, 1.57], c: 0, p: [-0.3, 0.3, 0.1, 0] })], 0.16),
  disco: (b) => cuadros_(b, [P_(0, { x: 0.03, t: 0.1, h: [-0.6, 1.4, 2.6, 0.05], c: 0.2, p: [-0.3, 0.1, 0.16, -0.2] }), P_(0, { x: -0.03, t: -0.08, h: [-0.6, 1.4, 0.75, -1.9], c: -0.15, p: [-0.16, 0.2, 0.3, -0.1] })], 0.5),
  vals: (b) => { const s = lado(b, 6); const a = abs(sin((b * PI) / 3)); return P_(b, { x: 0.13 * s, y: -0.02 * a, t: 0.1 * s, c: -0.14 * s, h: [-1.5 - 0.12 * s, -0.5, 1.25 - 0.12 * s, 0.95], p: [-0.16 - 0.16 * max(0, -s), 0.1, 0.16 + 0.16 * max(0, s), -0.1] }); },
  chasquido: (b) => { const g = golpe_(b + 1, 4) * (floor(b) % 2 ? 1 : 0); return P_(b, { x: 0.025 * lado(b, 4), t: -0.06 + 0.04 * lado(b, 4), c: 0.12 + 0.06 * lado(b, 2), h: [-0.35, -0.2, 0.75, 1.5 + 0.35 * g], p: [-0.08, 0, 0.26, -0.42 + 0.14 * golpe_(b, 5)] }); },
  techno: (b, e) => { const g = golpe_(b, 3.4); return P_(b, { y: -0.09 * abs(sin(b * PI)) * (0.4 + e), t: 0.05 * lado(b, 4), c: 0.2 * g, h: floor(b / 8) % 2 ? [-2.75 + 0.35 * g, 0.4 * g, 2.75 - 0.35 * g, -0.4 * g] : [-0.6, -1.1, 2.7 - 0.5 * g, 0.2], p: [-0.12, 0.3 * g, 0.12, -0.3 * g] }); },
  calle: (b, e) => { const g = golpe_(b, 2.6); const s = lado(b, 4); return P_(b, { y: 0.06 * g, x: 0.05 * s, t: 0.13 * s, c: 0.14 * g, h: [-0.5 - 0.7 * max(0, s), -0.6 - 1.1 * max(0, s) * e, 0.5 + 0.7 * max(0, -s), 0.6 + 1.1 * max(0, -s) * e], p: [-0.38 - 0.1 * s, 0.34 * g + 0.1, 0.38 - 0.1 * s, -0.34 * g - 0.1] }); },
  piso: (b) => { const v = b / 4; const s = sin(v * PI * 2); return P_(b, { y: 0.02, g: PI + 0.18 * s, h: [-2.95, -0.05, 2.95, 0.05], p: [-0.75 + 0.5 * s, 0.9, 0.75 + 0.5 * s, -0.5 - 0.5 * s], c: 0.2 * s, manos: 1 }); },
  lunar: (b) => { const f = (b / 2) % 1; const s = sin(f * PI * 2); return P_(b, { x: 0.24 * sin((b * PI) / 8), t: 0.1, c: 0.16, h: [-0.35 + 0.2 * s, -0.35, 0.35 + 0.2 * s, 0.35], p: [-0.02 + 0.28 * s, s > 0 ? 0.1 : 0.55 * -s, 0.02 - 0.28 * s, s > 0 ? 0.55 * s : 0.1] }); },
  ballet: (b) => { const s = lado(b, 8); return P_(b, { y: -0.03, t: 0.16 * s, c: -0.2 * s, h: [-2.1 - 0.35 * s, -0.35, 2.1 - 0.35 * s, 0.35], p: s > 0 ? [-0.05, 0, 0.35 + 1.0 * s, 0.1] : [-0.35 + 1.0 * s, -0.1, 0.05, 0] }); },
  twist: (b) => { const s = lado(b, 1); return P_(b, { y: 0.05 + 0.03 * lado(b, 8), t: 0.1 * s, c: 0.1 * lado(b, 2), h: [-0.5 + 0.35 * s, -1.5, 0.5 + 0.35 * s, 1.5], p: [-0.24 - 0.12 * s, 0.35 + 0.12 * s, 0.24 - 0.12 * s, -0.35 + 0.12 * s] }); },
};
Object.assign(BAILES, {
  paseo: (b, e) => { const s = lado(b, 2); const k = abs(cos(b * PI)); return P_(b, { y: 0.05 * k, x: 0.05 * lado(b, 16), t: -0.13 + 0.05 * k, c: -0.12 + 0.2 * k, h: [-0.25 + 0.75 * s, 0.55 + 0.35 * s, 0.25 + 0.75 * s, 0.55 + 0.35 * s], p: [0.62 * s + 0.06, -0.12 - 0.75 * max(0, -cos(b * PI)) * (0.6 + 0.4 * e), -0.62 * s + 0.06, -0.12 - 0.75 * max(0, cos(b * PI)) * (0.6 + 0.4 * e)] }); },
  rebote: (b, e) => { const k = golpe_(b, 2.8); const s = lado(b, 4); return P_(b, { y: 0.1 * k, x: 0.05 * s, t: 0.12 * s, c: 0.22 * k - 0.1, h: [-1.15 - 0.55 * s, -1.0 - 0.9 * k, 1.15 - 0.55 * s, 1.0 + 0.9 * k], p: [-0.4 - 0.25 * k * (0.5 + e), 0.85 * k + 0.08, 0.4 + 0.25 * k * (0.5 + e), -0.85 * k - 0.08] }); },
  marea: (b) => { const f = b * PI * 0.5; return P_(b, { x: 0.05 * sin(f), y: 0.012, t: 0.13 * sin(f - 0.5), c: 0.3 * sin(f - 1.4), h: [-1.45 + 0.35 * sin(f - 1), -0.2 + 0.7 * sin(f - 1.9), 1.45 + 0.35 * sin(f - 1), 0.2 + 0.7 * sin(f - 1.9)], p: [-0.2 + 0.08 * sin(f), 0.12, 0.2 + 0.08 * sin(f), -0.12] }); },
});
/** Gestos de teatro: lo que le pasa por dentro a quien canta. */
export const GESTOS = {
  canta: (b, e) => P_(b, { t: -0.05 - 0.08 * e, c: -0.12 - 0.12 * e, h: [-0.6, 2.35, 1.0 + 0.55 * sin(b * PI * 0.25) + 0.3 * e, 0.25], p: [-0.16, 0, 0.18, 0], o: 0.6 + 0.4 * abs(sin(b * PI)) }),
  llora: (b) => P_(b, { y: 0.26, t: 0.3 + 0.03 * sin(b * PI * 2), c: 0.5, h: [-0.15, 2.5, 0.35, -2.75], p: [-0.35, 1.75, 0.8, -1.3], m: 1 }),
  ruega: (b) => { const s = 0.5 + 0.5 * sin(b * PI * 0.25); return P_(b, { y: 0.22, t: -0.1 - 0.1 * s, c: -0.3, h: [-1.6 - 0.7 * s, -0.3, 1.6 + 0.7 * s, 0.3], p: [-0.3, 1.7, 1.15, -1.15], m: 1, o: 0.7 }); },
  rie: (b) => { const s = abs(sin(b * PI * 2)); return P_(b, { y: 0.02 * s, t: -0.18 + 0.06 * s, c: -0.35, h: [-0.35, 1.7, 0.35, -1.7], p: [-0.2, 0.12 * s, 0.2, -0.12 * s], o: 1 }); },
  rabia: (b, e) => { const g = golpe_(b, 3); return P_(b, { t: 0.18 * g, c: 0.2 * g, y: 0.03 * g, x: 0.012 * sin(b * 40) * e, h: [-0.7 - 1.7 * (1 - g), -1.4, 0.7 + 1.7 * (1 - g), 1.4], p: [-0.38, 0.1, 0.38 + 0.4 * (floor(b) % 2 ? 1 - g : 0), -0.1 - 0.7 * (floor(b) % 2 ? 1 - g : 0)], m: 0.8, o: 1 }); },
  busca: (b) => { const f = lado(b, 2); return P_(b, { x: 0.02 * f, y: 0.012 * abs(f), t: 0.1, c: 0.5 * sin(b * PI * 0.25), h: [-2.2, 2.1, 0.4 * f + 0.1, 0.3], p: [0.42 * f, f > 0 ? 0 : 0.55, -0.42 * f, f > 0 ? 0.0 : -0.1], m: 0.4 }); },
  viento: (b) => { const f = lado(b, 4); return P_(b, { t: 0.46 + 0.05 * sin(b * 3), c: -0.15, x: -0.04 * f, h: [-0.9, -0.5 + 0.2 * sin(b * 5), 1.5, -1.2], p: [0.5 * f - 0.1, f > 0 ? 0 : 0.5, -0.5 * f - 0.1, f > 0 ? 0.4 : 0], m: 0.7 }); },
  cuerda: (b) => { const f = (b / 2) % 1; const j = f < 0.6 ? suaviza(f / 0.6) : 1 - suaviza((f - 0.6) / 0.4); return P_(b, { x: -0.07 * j, t: -0.22 - 0.2 * j, c: 0.1, h: [1.35 - 0.3 * j, 0.1 - 1.4 * j, 1.5 - 0.3 * j, 0.1 - 1.4 * j], p: [-0.42, 0.25, 0.52, -0.35 * j], m: 0.3 }); },
  cae: (b) => { const f = suaviza(tope01((b % 8) / 5)); return P_(b, { y: 0.4 * f, t: -0.3 * f, g: -1.15 * f, c: -0.4 * f, h: [-0.3 - 1.9 * f, -0.3, 0.3 + 1.6 * f, 0.4], p: [-0.1 - 0.2 * f, 0.6 * f, 0.1 + 0.3 * f, 0.1], m: 1 }); },
  espera: (b) => P_(b, { y: 0.21, t: 0.12, c: 0.25 + 0.06 * sin(b * PI * 0.25), h: [-0.12, 1.1, 0.4, -2.5], p: [0.95, -1.05, 1.45, -1.45], m: 0.65 }),
  abraza: (b) => P_(b, { t: 0.05 * sin(b * PI * 0.25), c: 0.28, x: 0.03 * sin(b * PI * 0.25), h: [-0.55, 2.35, 0.55, -2.35], p: [-0.07, 0, 0.07, 0], m: 0.35 }),
  vuela: (b) => { const s = sin(b * PI * 0.5); return P_(b, { y: -0.16 + 0.04 * sin(b * PI * 0.25), g: 0.16 * sin(b * PI * 0.125), t: -0.1, c: -0.25, h: [-1.75 - 0.4 * s, -0.25 + 0.2 * s, 1.75 + 0.4 * s, 0.25 - 0.2 * s], p: [-0.25, 0.35 + 0.1 * s, 0.1, 0.45], vuelo: 1 }); },
  flota: (b) => { const v = b * 0.12; return P_(b, { x: 0.12 * sin(v * 1.7), y: -0.14 + 0.06 * sin(v * 2.3), g: 0.5 * sin(v), t: 0.12 * sin(v * 2), c: 0.2 * sin(v * 1.3), h: [-1.1 - 0.5 * sin(v * 2.1), -0.6, 1.2 + 0.5 * sin(v * 1.8), 0.7], p: [-0.35 + 0.2 * sin(v * 2.4), 0.55, 0.3 + 0.2 * sin(v * 1.9), 0.35], vuelo: 1 }); },
  alcanza: (b) => { const s = 0.5 + 0.5 * sin(b * PI * 0.25); return P_(b, { y: -0.03 * s, t: 0.08, c: -0.35, h: [-0.35, -0.3, 2.55 + 0.25 * s, 0.05], p: [-0.12, 0.06, 0.12, -0.3 * s], m: 0.3 }); },
  saluda: (b) => { const f = suaviza(tope01(2 * abs(((b / 8) % 1) - 0.5) * 1.6)); return P_(b, { t: 0.95 * (1 - f), c: 0.4 * (1 - f), h: [-0.35, 1.4 * (1 - f), 1.3, 0.3 * f], p: [-0.12, 0, 0.16, -0.05] }); },
  recuerda: (b) => P_(b, { t: -0.07, c: 0.32 + 0.05 * sin(b * PI * 0.25), h: [-0.35, -0.2, 0.5, -2.65], p: [-0.1, 0, 0.24, -0.4], m: 0.7 }),
};
/** Los oficios de la música: cómo se para quien toca. s es la fuerza del sonido que le toca. */
export const OFICIOS = {
  dirige: (b, e) => { const f = b - floor(b); const n = ((floor(b) % 4) + 4) % 4; const D = [[0, 1], [-0.75, 0.45], [0.85, 0.45], [0.25, -0.75]]; const A = D[n]; const B = D[(n + 1) % 4]; const k = suaviza(f); const x = A[0] + (B[0] - A[0]) * k; const y = A[1] + (B[1] - A[1]) * k - 0.4 * sin(f * PI); const z = 0.55 + 0.6 * e; return P_(b, { t: 0.07 * x * z, c: 0.1 * x, y: -0.02 * e, h: [-1.35 + 0.55 * x * z, -0.75 - 0.5 * y * z, 1.45 + 0.55 * x * z, 0.75 + 0.5 * y * z], p: [-0.12, 0, 0.14, 0], o: 0.2 * e }); },
  guitarra: (b, e) => P_(b, { t: -0.08 + 0.03 * lado(b, 4), c: 0.2, h: [-0.35, 1.75 + 0.3 * sin(b * PI * 4) * (0.3 + e), 0.75, 1.0], p: [-0.16, 0.05, 0.2, -0.12 * golpe_(b)] }),
  violin: (b, e) => P_(b, { t: 0.05 * lado(b, 8), c: 0.35, h: [-1.0 + 0.25 * sin(b * PI) * (0.3 + e), 2.25 + 0.4 * sin(b * PI) * (0.3 + e), 1.35, -1.0], p: [-0.1, 0, 0.14, 0] }),
  piano: (b, e) => P_(b, { y: 0.2, t: 0.12 + 0.06 * lado(b, 8), c: 0.2 + 0.1 * e, h: [0.7, 0.75 + 0.2 * sin(b * PI * 2) * e, 0.9, 0.6 - 0.2 * sin(b * PI * 2) * e], p: [1.35, -1.3, 1.45, -1.15] }),
  tambor: (b, e) => { const g = golpe_(b, 4); const g2 = golpe_(b + 0.5, 4); return P_(b, { t: 0.08, c: 0.25 * g, h: [-0.35 - 1.1 * (1 - g) * (0.4 + e), 1.5 + 0.4 * (1 - g), 0.35 + 1.1 * (1 - g2) * (0.4 + e), -1.5 - 0.4 * (1 - g2)], p: [-0.34, 0.2, 0.34, -0.2] }); },
  viento: (b, e) => P_(b, { t: -0.1 - 0.16 * e * abs(sin(b * PI * 0.5)), c: -0.05, h: [-0.55, 2.0, 0.75, -1.85], p: [-0.14, 0.05, 0.2, -0.1 * golpe_(b)] }),
  acordeon: (b, e) => { const a = 0.35 * sin(b * PI * 0.5) * (0.5 + e); return P_(b, { t: 0.05 * lado(b, 4), c: 0.15, h: [-0.75 - a, 1.55 - a * 0.3, 0.75 + a, -1.55 + a * 0.3], p: [-0.16, 0, 0.16, -0.12 * golpe_(b)] }); },
  habla: (b, e) => { const s = sin(b * 2.3) + 0.6 * sin(b * 3.7 + 1); return P_(b, { t: 0.06 * sin(b * 0.9), c: 0.12 * sin(b * 1.9), h: [-0.75 - 0.35 * max(0, s) * e, -1.5 + 0.35 * s * e, 0.85 + 0.45 * max(0, -s) * e, 1.6 + 0.4 * s * e], p: [-0.12, 0, 0.12, 0], o: e }); },
};
const TODO_C = { ...BAILES, ...GESTOS, ...Object.fromEntries(Object.entries(OFICIOS).map(([k, f]) => [`o-${k}`, f])) };
export const poseDe = (n, b, e = 0.5) => (TODO_C[n] || BAILES.suelto)(b, e);

// ---- El dibujo ----
const L_ = { cuello: 0.165, tronco: 0.285, hombro: 0.1, cadera: 0.05, brazo: 0.185, ante: 0.124, muslo: 0.238, canilla: 0.2 }; const TOBILLO = 0.037;
/** Dónde queda cada parte, con la altura del cuerpo como unidad. El pie más bajo pisa el suelo, salvo que vuele. */
export function huesos(p) {
  const pt = (o, a, l) => [o[0] + sin(a) * l, o[1] + cos(a) * l]; const ca = [0, 0]; const pecho = pt(ca, PI - p.t, L_.tronco); const cx = cos(p.t); const sx = sin(p.t); const hi = [pecho[0] - L_.hombro * cx, pecho[1] - L_.hombro * sx]; const hd = [pecho[0] + L_.hombro * cx, pecho[1] + L_.hombro * sx]; const ci = [ca[0] - L_.cadera, 0]; const cd = [ca[0] + L_.cadera, 0]; const t = -p.t * 0;
  const mi = pt(hi, p.h[0] + t, L_.brazo); const Mi = pt(mi, p.h[0] + p.h[1] + t, L_.ante); const md = pt(hd, p.h[2] + t, L_.brazo); const Md = pt(md, p.h[2] + p.h[3] + t, L_.ante); const ri = pt(ci, p.p[0], L_.muslo); const pi_ = pt(ri, p.p[0] + p.p[1], L_.canilla); const rd = pt(cd, p.p[2], L_.muslo); const pd = pt(rd, p.p[2] + p.p[3], L_.canilla); const cabeza = pt(pecho, PI - p.t - p.c * 0.45, L_.cuello);
  const r = { ca, pecho, hi, hd, ci, cd, mi, Mi, md, Md, ri, pi: pi_, rd, pd, cabeza }; if (p.g) { const s = sin(p.g); const c = cos(p.g); for (const k in r) { const [x, y] = r[k]; r[k] = [x * c - y * s, x * s + y * c]; } }
  const bajo = max(max(...Object.values(r).map((q) => q[1])) + 0.018, r.pi[1] + TOBILLO, r.pd[1] + TOBILLO); const dy = p.vuelo ? (0.49 + p.y) * p.vuelo + (p.y - bajo + 0.0) * 0 : 0; const sube = p.vuelo ? -bajo * (1 - p.vuelo) - 0.49 * p.vuelo + dy - 0.49 * p.vuelo : -bajo + min(0, p.y); for (const k in r) r[k] = [r[k][0] + p.x, r[k][1] + sube]; r.inc = p.t + p.c + p.g; r.inc_ = p.c; r.tr = p.t + p.g; r.vuelo = p.vuelo || 0; return r;
}
/** Un hueso con su carne: más grueso de un lado que del otro. */
function carne(c, a, b, ra, rb) { const d = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; const x = cos(d); const y = sin(d); c.beginPath(); c.arc(a[0], a[1], ra, d, d + PI); c.lineTo(b[0] - x * rb, b[1] - y * rb); c.arc(b[0], b[1], rb, d + PI, d + PI * 2); c.closePath(); c.fill(); }
const entre = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// El dibujo original, desarmado: el contorno del fondo de pantalla del autor cortado por las articulaciones. Cada pieza guarda sus puntos en el dibujo (578 de ancho, el centro en 289) y se mueve con su hueso, así que en reposo la figura es exactamente la del dibujo.
const PX = 650; const PIEZAS_ALMA = {
  brazo: [[224, 455], [195, 572], [[224, 437], [210, 446], [203, 478], [199, 528], [189, 560], [183, 574], [190, 586], [203, 582], [212, 556], [226, 512], [233, 497], [240, 470], [238, 446]]],
  ante: [[195, 572], [161, 645], [[190, 560], [176, 594], [157, 621], [133, 633], [129, 641], [138, 648], [143, 643], [144, 660], [149, 677], [157, 681], [165, 676], [167, 650], [178, 626], [183, 608], [200, 586], [206, 573], [202, 560]]],
  muslo: [[257, 640], [262, 795], [[229, 636], [228, 660], [232, 700], [241, 742], [246, 780], [245, 800], [256, 808], [270, 806], [279, 796], [281, 750], [284, 700], [289, 664], [280, 640], [255, 630]]],
  canilla: [[262, 795], [267, 925], [[246, 784], [244, 806], [245, 836], [253, 866], [259, 892], [261, 915], [260, 932], [275, 932], [277, 912], [280, 886], [284, 862], [280, 836], [276, 815], [279, 795], [265, 782]]],
  pie: [[267, 925], [267, 960], [[260, 912], [258, 930], [243, 938], [237, 944], [243, 949], [262, 950], [280, 950], [281, 934], [277, 912]]],
};
const TRONCO = [[274, 380], [271, 412], [262, 421], [246, 427], [228, 433], [214, 443], [208, 458], [214, 480], [229, 502], [235, 528], [236, 560], [232, 600], [228, 640], [231, 668], [262, 670], [289, 660]];
for (const k in PIEZAS_ALMA) { const [a, b, l] = PIEZAS_ALMA[k]; const d = Math.atan2(b[0] - a[0], b[1] - a[1]); PIEZAS_ALMA[k] = l.map(([x, y]) => { const u = x - a[0]; const v = y - a[1]; return [(u * sin(d) + v * cos(d)) / PX, (u * cos(d) - v * sin(d)) / PX]; }); }
/** Una curva cerrada y suave por los puntos. */
function cerrada_(c, l) { const n = l.length; const m = (i) => [(l[i][0] + l[(i + 1) % n][0]) / 2, (l[i][1] + l[(i + 1) % n][1]) / 2]; c.beginPath(); c.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...l[i], ...m(i)); c.closePath(); }
/** Las piezas del cuerpo puestas en su lugar para una pose. */
function contornos(h) {
  const r = []; const pon = (k, a, an, s) => { const [x, y] = [sin(an), cos(an)]; r.push(PIEZAS_ALMA[k].map(([u, v]) => [a[0] + x * u + y * v * s, a[1] + y * u - x * v * s])); }; const an = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (const [a, b, d, s] of [[h.ci, h.ri, h.pi, 1], [h.cd, h.rd, h.pd, -1]]) { const g = an(b, d); pon('muslo', a, an(a, b), s); pon('canilla', b, g, s); const alza = tope01((-TOBILLO - 0.012 - d[1]) / 0.1); pon('pie', d, h.vuelo ? g : g * alza, s); }
  const dt = an(h.pecho, h.ca); const gc = Math.atan2(h.cd[1] - h.ci[1], h.cd[0] - h.ci[0]); let dif = -dt - gc; if (dif > PI) dif -= PI * 2; if (dif < -PI) dif += PI * 2; const lar = Math.hypot(h.pecho[0] - h.ca[0], h.pecho[1] - h.ca[1]) / L_.tronco; const cue = h.inc_ || 0;
  const pon2 = (x, y) => { const g = gc + dif * suaviza(tope01((668 - y) / 120)) + (y < 415 ? cue * tope01((415 - y) / 60) * 0.25 : 0); const u = (x - 289) / PX; const v = ((y - 640) / PX) * lar; return [h.ca[0] + u * cos(g) - v * sin(g), h.ca[1] + u * sin(g) + v * cos(g)]; }; r.push([...TRONCO.map(([x, y]) => pon2(x, y)), ...TRONCO.slice(0, -1).reverse().map(([x, y]) => pon2(578 - x, y))]);
  for (const [a, b, d, s] of [[h.hi, h.mi, h.Mi, 1], [h.hd, h.md, h.Md, -1]]) { pon('brazo', a, an(a, b), s); pon('ante', b, an(b, d), s); }
  return r;
}
/** Se pinta el cuerpo con su borde y luego se le saca el centro: queda una sola línea de neón que lo rodea. */
function cuerpoEn(c, l, borde) { c.lineCap = c.lineJoin = 'round'; c.lineWidth = borde * 2; for (const x of l) { cerrada_(c, x); c.fill(); if (borde) c.stroke(); } }
/** El cuerpo de manguera de las caricaturas de 1930: brazos y piernas sin codos ni rodillas, manos de tres dedos y zapatos grandes. */
function cuerpoGoma(c, h) {
  c.lineCap = c.lineJoin = 'round'; const tubo = (a, b, d, w) => { const q = [b[0] * 2 - (a[0] + d[0]) / 2, b[1] * 2 - (a[1] + d[1]) / 2]; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(b[0] * 0.35 + q[0] * 0.65, b[1] * 0.35 + q[1] * 0.65, ...d); c.stroke(); };
  for (const [a, b, d, s] of [[h.ci, h.ri, h.pi, -1], [h.cd, h.rd, h.pd, 1]]) { tubo(a, b, d, 0.058); const lado_ = abs(d[0] - b[0]) > 0.04 ? Math.sign(d[0] - b[0]) : s; const an = d[1] < -0.1 ? 0.7 * lado_ : 0; c.save(); c.translate(d[0], d[1]); c.rotate(an); c.beginPath(); c.ellipse(0.034 * lado_, -0.002, 0.068, 0.031, 0, 0, 7); c.fill(); c.restore(); }
  const hi = entre(h.pecho, h.hi, 0.62); const hd = entre(h.pecho, h.hd, 0.62); for (const [a, b, d] of [[hi, h.mi, h.Mi], [hd, h.md, h.Md]]) { tubo(a, b, d, 0.042); const an = Math.atan2(d[1] - b[1], d[0] - b[0]); c.beginPath(); c.arc(d[0] + cos(an) * 0.012, d[1] + sin(an) * 0.012, 0.028, 0, 7); c.fill(); for (const k of [-0.75, 0, 0.75]) carne(c, d, [d[0] + cos(an + k) * 0.05, d[1] + sin(an + k) * 0.05], 0.014, 0.0135); }
  const m = entre(h.pecho, h.ca, 0.55); const cd = (a, k) => entre(h.ca, a, k); cerrada_(c, [entre(h.pecho, h.cabeza, 0.16), entre(h.pecho, hd, 1.15), entre(m, entre(hd, h.cd, 0.5), 0.62), cd(h.cd, 1.5), [h.ca[0], h.ca[1] + 0.035], cd(h.ci, 1.5), entre(m, entre(hi, h.ci, 0.5), 0.62), entre(h.pecho, hi, 1.15)]); c.lineWidth = 0.034; c.fill(); c.stroke(); carne(c, h.pecho, h.cabeza, 0.023, 0.02);
}
let trazos_ = null; const trazosAlma = () => (trazos_ ||= { seso: new Path2D(SESO_D), ...Object.fromEntries(Object.entries(CABEZAS).map(([k, x]) => [k, { ...x, d: new Path2D(x.d), ojo: [new Path2D(x.ojo[0]), x.ojo[1], x.ojo[2]], boca: [new Path2D(x.boca[0]), x.boca[1], new Path2D(x.boca[2])], fino: new Path2D(x.fino) }])) }); const ESC_C = 1 / 4062;
const quieta_ = { a: [0, 0], x: [0, 0], y: [0, 0], mira: [0, 0], sube: 0, parpado: 0, late: 0 };
/** Las dos cabezas del Alma de la fiesta. m: 0 manda la que ríe, 1 la que llora; la que manda se adelanta y crece. v trae cómo se mueve cada una por su cuenta. Nada va puesto encima: taparía su forma. */
function mascaras(c, h, { m = 0, o = 0, linea, claro, fondo, w, plano = false, v = quieta_, cabeza = 1.24 }) {
  const T = trazosAlma(); const t = suaviza(tope01((m - 0.3) / 0.4)); const abre = 0.02 * sin(t * PI); const z = ESC_C * cabeza; const W = w / z; c.save(); c.translate(...h.cabeza); c.rotate(h.inc * 0.8); c.scale(z, z); c.translate(-405, -330); c.lineJoin = c.lineCap = 'round';
  const una = (cual, va) => {
    const i = cual === 'rie' ? 0 : 1; const x = T[cual]; const s = 0.97 + 0.09 * va; const my = v.mira[i]; c.save(); c.translate(x.eje[0] + (v.x[i] + abre * (i ? 1 : -1)) / z, x.eje[1] + v.y[i] / z); c.rotate(v.a[i]); c.scale(s * (1 - 0.08 * abs(my)), s); c.translate(-x.eje[0], -x.eje[1]); c.fillStyle = plano ? linea : fondo; c.strokeStyle = linea; c.lineWidth = W; c.fill(x.d); c.stroke(x.d); if (plano) { c.restore(); return; }
    // La cara se corre dentro de la máscara: por eso parece que voltea a mirar.
    c.clip(x.d); c.globalAlpha *= 0.8 + 0.2 * va; c.translate(my * 26, v.sube * 16); c.fillStyle = linea; c.fill(x.fino); c.save(); c.translate(0, x.ojo[2]); c.scale(1, 1 - 0.86 * v.parpado); c.translate(0, -x.ojo[2]); c.fill(x.ojo[0]); c.restore(); const ab = 1 + 0.62 * o * (0.4 + 0.6 * va) + 0.1 * v.late; c.translate(0, x.boca[1]); c.scale(1, ab); c.translate(0, -x.boca[1]); c.fill(x.boca[0]); c.fillStyle = fondo; if (!i) c.fill(x.boca[2]); c.restore();
  };
  if (t < 0.5) { una('llora', t); una('rie', 1 - t); } else { una('rie', 1 - t); una('llora', t); }
  // El cerebro, donde las dos se juntan: late con la canción.
  if (claro && !plano) { const k = 1 + 0.13 * v.late; c.translate(465 + (v.x[0] + v.x[1]) / 2 / z, 205 + (v.y[0] + v.y[1]) / 2 / z); c.rotate((v.a[0] + v.a[1]) / 2); c.scale(k, k); c.translate(-465, -205); c.strokeStyle = claro; c.lineWidth = W * 0.36; c.stroke(T.seso); } c.restore();
}

// ---- Lo demás del dibujo: el anillo y la onda ----
let plato_ = null;
/** El anillo de Saturno visto desde arriba, con sus bandas y su división. Se dibuja una vez y después solo se inclina. */
function plato() {
  if (plato_) return plato_; const l = plato_ = document.createElement('canvas'); l.width = l.height = 640; const c = l.getContext('2d'); c.translate(320, 320); const azar_ = (i) => { const x = sin(i * 127.1) * 43758.5; return x - floor(x); };
  for (let i = 0; i < 124; i++) { const q = 0.6 + (i / 124) * 0.4; const borde = q < 0.665 ? (q - 0.6) / 0.065 : 1; const hueco = abs(q - 0.875) < 0.0065; const afuera = q > 0.88 ? 0.8 : 1; const l_ = (0.86 + 0.14 * azar_(i)) * afuera * (0.25 + 0.75 * borde); c.globalAlpha = hueco ? 0.9 : 0.35 + 0.63 * borde; c.strokeStyle = hueco ? '#16243C' : `rgb(${Math.round(250 * l_)},${Math.round(240 * l_)},${Math.round(218 * l_)})`; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, q * 318, 0, 7); c.stroke(); }
  // Unas manchas doradas y unas rayas: así se nota que gira.
  for (const [a, q, d] of [[0.5, 0.78, 0.16], [2.3, 0.72, 0.1], [3.6, 0.8, 0.2], [5.1, 0.75, 0.12]]) { c.globalAlpha = 0.28; c.strokeStyle = '#D9A95B'; c.lineWidth = 20; c.beginPath(); c.arc(0, 0, q * 318, a, a + d); c.stroke(); } c.globalAlpha = 0.85; c.strokeStyle = '#16243C'; c.lineWidth = 2; for (const a of [1.1, 2.75, 4.4, 5.9]) { c.beginPath(); c.moveTo(cos(a) * 278, sin(a) * 278); c.quadraticCurveTo(cos(a + 0.06) * 300, sin(a + 0.06) * 300, cos(a + 0.03) * 316, sin(a + 0.03) * 316); c.stroke(); } return l;
}
/** El anillo alrededor del pecho. parte: 'atras' va antes que el cuerpo y 'ante', después. Sigue al tronco: por eso nunca queda corrido. */
export function pintarAnillo(c, h, { x, y, alto, espejo = false, abre = 1, giro = 0, inclina = 0, parte = 'ante', luz = 1, plano = 0.285 }) {
  const [px, py] = entre(h.pecho, h.ca, 0.45); const r = 0.315 * alto * abre; c.save(); c.translate(x + (espejo ? -px : px) * alto, y + py * alto); c.rotate((espejo ? -1 : 1) * (0.42 + inclina + (h.tr || 0) * 0.55)); c.beginPath(); c.rect(-r * 1.1, parte === 'atras' ? -r : 0, r * 2.2, r); c.clip(); c.scale(1, plano); c.rotate(giro); c.globalAlpha *= (parte === 'atras' ? 0.8 : 0.9) * luz; c.drawImage(plato(), -r, -r, r * 2, r * 2); c.restore();
}

// ---- La vida: lo que hace que no parezca un muñeco ----
/** Cada parte es un resorte: qué tan rápido responde y cuánto se frena. Los antebrazos y la cabeza llegan tarde y se pasan un poco, como en un cuerpo de verdad. */
const RESORTES = { x: [38, 0.9], y: [38, 0.8], t: [25, 0.6], c: [18, 0.42], g: [22, 0.8], m: [11, 1], o: [40, 1], vuelo: [14, 1], h0: [32, 0.68], h1: [21, 0.46], h2: [32, 0.68], h3: [21, 0.46], p0: [38, 0.8], p1: [34, 0.7], p2: [38, 0.8], p3: [34, 0.7] };
const plana_ = (p) => ({ x: p.x, y: p.y, t: p.t, c: p.c, g: p.g, m: p.m, o: p.o, vuelo: p.vuelo || 0, h0: p.h[0], h1: p.h[1], h2: p.h[2], h3: p.h[3], p0: p.p[0], p1: p.p[1], p2: p.p[2], p3: p.p[3] });
/** La vida de una figura entre cuadro y cuadro. Se llama con (ahora, golpe, quieta) y se le pasa a pintarCuerpo. */
export function crearVida(azar_ = Math.random) {
  const v = { a: [0, 0], x: [0, 0], y: [0, 0], mira: [0, 0], sube: 0, parpado: 0, late: 0, estira: 0, manos: [], chispas: [], ecos: [], dt: 0, vaiven: 0 }; let q = null; let u = null; let antes = 0; let ba = 0; let lado_ = 1; const cab = [{ a: 0, va: 0, y: 0, vy: 0, x: 0, vx: 0 }, { a: 0, va: 0, y: 0, vy: 0, x: 0, vx: 0 }]; let est = 0; let vest = 0; let cierra = 0; let proximo = 0; let gesto = 0; let cambia = 0; let xa = 0;
  v.mover = (pose) => {
    const meta = plana_(pose); if (!q || v.salto || v.liso) { q = { ...meta }; u = Object.fromEntries(Object.keys(meta).map((k) => [k, 0])); xa = q.x; if (v.liso) { v.manos.length = v.chispas.length = 0; return pose; } }
    const n = Math.ceil(v.dt / 0.008); const s = n ? v.dt / n : 0; for (let i = 0; i < n; i++) {
      for (const k in meta) { const [w, z] = RESORTES[k]; u[k] += ((meta[k] - q[k]) * w * w - 2 * z * w * u[k]) * s; q[k] += u[k] * s; }
      const inc = q.t + q.c + q.g; const vinc = u.t + u.c + u.g; const vx = u.x; for (let j = 0; j < 2; j++) { const e = cab[j]; const w = j ? 12 : 16; e.va += (-e.a * w * w - 0.62 * w * e.va - vinc * (j ? 9 : 6)) * s; e.a += e.va * s; e.vy += (-e.y * w * w - 0.7 * w * e.vy - u.y * (j ? 7 : 4)) * s; e.y += e.vy * s; e.vx += (-e.x * w * w - 0.8 * w * e.vx - (vx + vinc * 0.1) * (j ? 9 : 5)) * s; e.x += e.vx * s; } if (inc > 99) break;
      vest += ((-0.05 * v.late + max(-0.06, min(0.06, -u.y * 0.05)) - est) * 900 - 30 * vest) * s; est += vest * s;
    }
    const tope = (x, l) => max(-l, min(l, x)); for (let j = 0; j < 2; j++) { v.a[j] = tope(cab[j].a, 0.32); v.y[j] = tope(cab[j].y, 0.03); v.x[j] = tope(cab[j].x, 0.024); } v.estira = tope(est, 0.09); xa = q.x;
    return { x: q.x, y: q.y, t: q.t, c: q.c, g: q.g, m: tope01(q.m), o: tope01(q.o), vuelo: tope01(q.vuelo), h: [q.h0, q.h1, q.h2, q.h3], p: [q.p0, q.p1, q.p2, q.p3] };
  };
  return (ahora, golpe = 0, liso = false) => {
    const d = (ahora - antes) / 1000; v.salto = !antes || d > 0.4 || d < 0; v.dt = v.salto ? 0 : d; antes = ahora; v.ahora = ahora; v.liso = liso; v.late = golpe;
    if (golpe > 0.75 && ba <= 0.75) { lado_ = -lado_; v.pego = true; cab[0].va += 1.5 * lado_; cab[1].va -= 2.3 * lado_; cab[0].vy -= 0.12; cab[1].vy -= 0.2; } else v.pego = false; ba = golpe; v.vaiven += ((liso ? 0 : lado_) - v.vaiven) * min(1, v.dt * 8);
    // Parpadea cuando le da la gana y a veces dos veces. Las dos cabezas se miran, miran al mismo lado o miran a quien las mira.
    if (ahora > proximo) { cierra = ahora; proximo = ahora + (azar_() < 0.2 ? 260 : 1700 + azar_() * 3600); } const c = (ahora - cierra) / 150; v.parpado = c < 1 && !liso ? sin(max(0, c) * PI) : 0; if (ahora > cambia) { gesto = Math.floor(azar_() * 5); cambia = ahora + 1500 + azar_() * 3200; } const metas = [[0, 0], [0.9, -0.9], [0.8, 0.7], [-0.7, -0.8], [0, 0.6]][gesto]; const k = min(1, v.dt * 7); for (let j = 0; j < 2; j++) v.mira[j] += (metas[j] - v.mira[j]) * k; v.sube += ((gesto === 4 ? -0.8 : 0) - v.sube) * k; return v;
  };
}
/** La cabeza de quien sale: las dos máscaras del Alma o la cara de otro de la compañía. */
function testa(quien, c, h, e) { if (!tieneCara(quien)) return mascaras(c, h, e); const v = e.v || quieta_; const z = 0.098; c.save(); c.translate(h.cabeza[0], h.cabeza[1]); c.rotate(h.inc * 0.8 + (v.a[0] || 0) * 0.5); c.translate(0, -0.03 + (v.y[0] || 0)); c.scale(z, z); pintarCara(c, quien, { linea: e.linea, claro: e.claro || e.linea, fondo: e.fondo || e.linea, W: e.w / z, plano: !!e.plano, m: suaviza(tope01((e.m - 0.3) / 0.4)), o: e.o || 0, b: v.late, par: v.parpado, mx: v.mira[0], va: v.vaiven || 0, t: (v.ahora || 0) / 1000 }); c.restore(); }
/** Lo que lleva puesto cada quien, además de lo que traiga la escena. */
const TRAJES = { mr: ['corbatin'], medialuz: ['falda'], candela: ['falda'], compas: ['corbata'] };
/** Lo que lleva en las manos o deja en el aire. Son oficios y épocas, no retratos de nadie. En las cabezas no se pone nada: taparía su forma. */
const ROPA = {
  /** Dos cintas que dibujan en el aire por donde pasan las manos. */
  cintas: (c, h, K) => { cinta_(c, K, 0, K.claro); cinta_(c, K, 1, K.linea); },
  panuelo: (c, h, K) => cinta_(c, K, 1, K.claro, 1.7),
  /** En cada golpe saltan chispas de las manos. */
  chispas: (c, h, K) => { const v = K.v; if (!v) return; if (v.pego) for (const m of [h.Mi, h.Md]) for (let i = 0; i < 7; i++) { const a = Math.random() * 6.283; const f = 0.2 + Math.random() * 0.5; v.chispas.push([m[0], m[1], cos(a) * f, sin(a) * f - 0.25, 0]); } if (v.chispas.length > 60) v.chispas.splice(0, v.chispas.length - 60); c.strokeStyle = K.claro; for (const p of v.chispas) { p[4] += v.dt * 1.9; p[3] += v.dt * 1.5; p[0] += p[2] * v.dt; p[1] += p[3] * v.dt; if (p[4] > 1) continue; c.globalAlpha = 1 - p[4]; c.lineWidth = 0.008 * (1 - p[4] * 0.6); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - p[2] * 0.045, p[1] - p[3] * 0.045); c.stroke(); } c.globalAlpha = 1; v.chispas = v.chispas.filter((p) => p[4] < 1); },
  eco: () => {},
  falda: (c, h, K) => { c.strokeStyle = K.linea; c.fillStyle = K.fondo; c.lineWidth = K.w; const y = max(h.ri[1], h.rd[1]) + 0.09; const x = (h.ri[0] + h.rd[0]) / 2; c.beginPath(); c.moveTo(h.ci[0] - 0.02, h.ci[1]); c.quadraticCurveTo(x - 0.12, y - 0.08, x - 0.22, y); for (let i = 0; i < 5; i++) c.quadraticCurveTo(x - 0.22 + (i + 0.5) * 0.088, y + 0.03, x - 0.22 + (i + 1) * 0.088, y); c.quadraticCurveTo(x + 0.12, y - 0.08, h.cd[0] + 0.02, h.cd[1]); c.fill(); c.stroke(); },
  corbatin: (c, h, K) => { const [x, y] = entre(h.pecho, h.cabeza, 0.3); c.save(); c.translate(x, y); c.rotate(h.inc * 0.5); c.fillStyle = K.claro; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(0, 0); c.lineTo(s * 0.05, -0.024); c.lineTo(s * 0.05, 0.024); c.closePath(); } c.fill(); c.restore(); },
  corbata: (c, h, K) => { const [x, y] = entre(h.pecho, h.cabeza, 0.2); c.save(); c.translate(x, y); c.rotate(h.tr || 0); c.fillStyle = K.claro; c.beginPath(); c.moveTo(-0.034, 0); c.lineTo(0.034, 0); c.lineTo(0, 0.13); c.closePath(); c.fill(); c.restore(); },
  guante: (c, h, K) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(h.Md[0], h.Md[1], 0.03, 0, 7); c.fill(); },
  microfono: (c, h, K) => { const [x, y] = h.Mi; c.strokeStyle = K.claro; c.fillStyle = K.claro; c.lineWidth = 0.014; const a = Math.atan2(h.cabeza[1] - y + 0.05, h.cabeza[0] - x); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 0.055, y + sin(a) * 0.055); c.stroke(); c.beginPath(); c.arc(x + cos(a) * 0.07, y + sin(a) * 0.07, 0.021, 0, 7); c.fill(); },
  pie: (c, h, K) => { const x = h.cabeza[0] + 0.12; c.strokeStyle = K.claro; c.fillStyle = K.claro; c.lineWidth = 0.009; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h.cabeza[1] + 0.06); c.lineTo(x - 0.035, h.cabeza[1] + 0.045); c.stroke(); c.beginPath(); c.ellipse(x - 0.042, h.cabeza[1] + 0.042, 0.022, 0.028, -0.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, 0, 0.055, 0.01, 0, 0, 7); c.fill(); },
  batuta: (c, h, K) => { const a = Math.atan2(h.Md[1] - h.md[1], h.Md[0] - h.md[0]); c.strokeStyle = K.claro; c.lineWidth = 0.007; c.beginPath(); c.moveTo(...h.Md); c.lineTo(h.Md[0] + cos(a) * 0.17, h.Md[1] + sin(a) * 0.17); c.stroke(); },
  vela: (c, h, K) => { const [x, y] = h.Mi; c.fillStyle = K.claro; c.fillRect(x - 0.012, y - 0.08, 0.024, 0.07); c.fillStyle = '#FFC24A'; c.beginPath(); c.ellipse(x, y - 0.1, 0.01, 0.022, 0, 0, 7); c.fill(); },
  guitarra: (c, h, K) => { const x = (h.ca[0] + h.pecho[0]) / 2; const y = (h.ca[1] + h.pecho[1]) / 2 + 0.05; c.save(); c.translate(x, y); c.rotate(Math.atan2(h.Md[1] - y, h.Md[0] - x)); c.fillStyle = K.fondo; c.strokeStyle = K.claro; c.lineWidth = K.w; c.beginPath(); c.moveTo(-0.13, 0); c.bezierCurveTo(-0.14, -0.1, -0.03, -0.085, 0, -0.05); c.bezierCurveTo(0.02, -0.075, 0.07, -0.06, 0.07, 0); c.bezierCurveTo(0.07, 0.06, 0.02, 0.075, 0, 0.05); c.bezierCurveTo(-0.03, 0.085, -0.14, 0.1, -0.13, 0); c.fill(); c.stroke(); c.beginPath(); c.arc(-0.02, 0, 0.022, 0, 7); c.moveTo(0.07, -0.008); c.lineTo(0.3, -0.008); c.lineTo(0.3, 0.008); c.lineTo(0.07, 0.008); c.stroke(); c.restore(); },
  violin: (c, h, K) => { c.save(); c.translate(h.hd[0] + 0.01, h.hd[1] - 0.03); c.rotate(Math.atan2(h.Md[1] - h.hd[1] + 0.03, h.Md[0] - h.hd[0])); c.strokeStyle = K.claro; c.fillStyle = K.fondo; c.lineWidth = K.w; c.beginPath(); c.ellipse(0.045, 0, 0.055, 0.03, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0.1, 0); c.lineTo(0.2, 0); c.stroke(); c.restore(); c.strokeStyle = K.claro; c.lineWidth = 0.006; c.beginPath(); c.moveTo(...h.Mi); c.lineTo(h.hd[0] + 0.12, h.hd[1] - 0.07); c.stroke(); },
  sax: (c, h, K) => { c.strokeStyle = K.claro; c.lineWidth = 0.022; c.beginPath(); c.moveTo(h.cabeza[0] + 0.03, h.cabeza[1] + 0.05); c.quadraticCurveTo(h.Mi[0] + 0.05, h.Mi[1] - 0.02, h.Mi[0] + 0.05, h.Mi[1] + 0.12); c.quadraticCurveTo(h.Mi[0] + 0.07, h.Mi[1] + 0.2, h.Mi[0] + 0.14, h.Mi[1] + 0.09); c.stroke(); c.fillStyle = K.claro; c.beginPath(); c.ellipse(h.Mi[0] + 0.145, h.Mi[1] + 0.075, 0.034, 0.014, -0.5, 0, 7); c.fill(); },
  acordeon: (c, h, K) => { const [a, b] = [h.Mi, h.Md]; const y = (a[1] + b[1]) / 2; c.strokeStyle = K.claro; c.fillStyle = K.fondo; c.lineWidth = K.w; const x0 = a[0] + 0.01; const x1 = b[0] - 0.01; c.beginPath(); c.rect(x0, y - 0.09, 0.05, 0.18); c.rect(x1 - 0.05, y - 0.09, 0.05, 0.18); const n = 7; for (let i = 0; i <= n; i++) { const x = x0 + 0.05 + ((x1 - x0 - 0.1) * i) / n; c.moveTo(x, y - (i % 2 ? 0.085 : 0.07)); c.lineTo(x, y + (i % 2 ? 0.085 : 0.07)); } c.fill(); c.stroke(); },
};
function cinta_(c, K, cual, col, z = 1) { const l = K.v?.manos; if (!l || l.length < 3) return; c.strokeStyle = col; c.lineCap = 'round'; const n = l.length; const pt = (i) => { const q = (K.v.ahora - l[i][2]) / 1000; return [l[i][cual][0] + 0.012 * sin(q * 14 + cual) * q * 3, l[i][cual][1] + q * q * 0.35]; }; let a = pt(0); for (let i = 1; i < n; i++) { const b = pt(i); const k = 1 - i / n; c.globalAlpha = min(1, k * 1.4); c.lineWidth = 0.02 * z * k + 0.002; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); a = b; } c.globalAlpha = 1; }
export const HAY_ROPA = Object.keys(ROPA);
let banco_ = null; const chicos_ = [];
/** El resplandor del neón: la misma figura achicada y vuelta a estirar. Una sombra borrosa de verdad, cuadro a cuadro, tranca el celular. */
function aura(c, de, x, y, l, luz, caja) {
  c.save(); c.globalCompositeOperation = 'lighter'; const a0 = c.globalAlpha; let fuente = de; const [u, v, a, b] = caja;
  [128, 48, 24].forEach((z, i) => { const k = chicos_[i] ||= document.createElement('canvas'); if (k.width !== z) k.width = k.height = z; const g = k.getContext('2d'); g.imageSmoothingQuality = 'low'; g.clearRect(0, 0, z, z); const f = fuente.width; g.drawImage(fuente, u * f, v * f, a * f, b * f, u * z, v * z, a * z, b * z); fuente = k; if (!i) return; c.globalAlpha = a0 * Math.min(1, (0.35 + luz * 0.5) * (i === 1 ? 0.8 : 0.75)); c.drawImage(k, u * z, v * z, a * z, b * z, x + u * l, y + v * l, a * l, b * l); }); c.restore();
}
/** Lo que la figura ocupa de verdad en su hoja, de 0 a 1: pintar solo ese pedazo cuesta la mitad. */
function cajaDe(h, espejo, ropa, anillo, otro) {
  let x0 = 9; let y0 = 9; let x1 = -9; let y1 = -9; for (const n in h) { const p = h[n]; if (!Array.isArray(p) || typeof p[0] !== 'number') continue; if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const m = ropa.length ? 0.32 : 0.17; x0 -= m; x1 += m; y0 -= m + (otro ? 0.1 : 0.03); y1 += 0.12; if (anillo) { const q = 0.33 * (anillo.abre || 1); x0 = min(x0, h.pecho[0] - q); x1 = max(x1, h.pecho[0] + q); } if (espejo) [x0, x1] = [-x1, -x0];
  const u = max(0, x0 / 1.7 + 0.5); const v = max(0, y0 / 1.7 + 0.86); return [u, v, min(1, x1 / 1.7 + 0.5) - u, min(1, y1 / 1.7 + 0.86) - v];
}
/** Estira y encoge desde el piso, sin cambiar cuánto ocupa. */
function estirarse_(h, p, k) { if (!k) return h; const y = 1 + k; const x = 1 / Math.sqrt(y); for (const n in h) if (Array.isArray(h[n])) h[n] = [p.x + (h[n][0] - p.x) * x, h[n][1] * y]; return h; }
/** La luz del pecho del dibujo original: una estrella de cuatro puntas. */
function estrella_(c, h, k) { const [x, y] = entre(h.pecho, h.ca, 0.45); const r = 0.03 + 0.045 * k; c.save(); c.translate(x, y); c.rotate(h.inc * 0.3); c.fillStyle = '#FFF4DC'; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.1, -r * 0.1, r, 0); c.quadraticCurveTo(r * 0.1, r * 0.1, 0, r); c.quadraticCurveTo(-r * 0.1, r * 0.1, -r, 0); c.quadraticCurveTo(-r * 0.1, -r * 0.1, 0, -r); c.fill(); c.restore(); }
/** Pinta una figura. x: centro; y: el suelo; alto en píxeles. estilo: 'neon' (contorno con luz), 'lleno' (silueta de un color), 'goma' (caricatura de 1930) o 'plano' (goma, un solo color y sin cara). vida: lo que devuelve crearVida(). pecho: cuánto brilla la luz del pecho. anillo: si lleva el anillo, la mitad de atrás se esconde detrás del cuerpo. */
export function pintarCuerpo(c, pose, { x, y, alto, linea = '#FF2B45', claro = '#F6EBD6', fondo = '#0A1330', estilo = 'neon', ropa = [], luz = 0.6, ancho = 1, espejo = false, cara = true, vida = null, pecho = 0, quieta = null, anillo = null, quien = '' }) {
  if (vida) pose = vida.mover(pose); const v = vida && !vida.liso ? vida : null; const h = estirarse_(huesos(pose), pose, (v || quieta)?.estira || 0); const w = 0.0135 * ancho; const K = { linea, claro, fondo, w, px: alto, v }; if (v) { v.manos.unshift([h.Mi, h.Md, v.ahora]); while (v.manos.length > 2 && (v.manos.length > 40 || v.ahora - v.manos.at(-1)[2] > 420)) v.manos.pop(); } const otro = tieneCara(quien); if (otro && TRAJES[quien]) ropa = [...TRAJES[quien].filter((r) => !ropa.includes(r)), ...ropa]; const caras = { m: pose.m, o: pose.o, v: v || quieta || quieta_ };
  if (estilo !== 'neon') { c.save(); c.translate(x, y); c.scale(espejo ? -alto : alto, alto); c.strokeStyle = c.fillStyle = linea; if (estilo === 'lleno') cuerpoEn(c, contornos(h), 0.004); else cuerpoGoma(c, h); if (estilo === 'plano') testa(quien, c, h, { ...caras, linea, plano: true, w }); else if (cara) testa(quien, c, h, { ...caras, ...(estilo === 'goma' ? { linea, claro: linea, fondo: claro, w: w * 0.9 } : { linea: claro, claro: fondo, fondo: linea, w: w * 0.7 }) }); else { testa(quien, c, h, { ...caras, linea, plano: true, w: w * 0.4 }); } for (const r of ropa) { c.save(); ROPA[r]?.(c, h, K); c.restore(); } c.restore(); return h; }
  const S = min(760, Math.ceil(alto * 1.7 / 16) * 16); banco_ ||= document.createElement('canvas'); if (banco_.width !== S) banco_.width = banco_.height = S; const g = banco_.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, S, S); const e = S / 1.7; g.setTransform(espejo ? -e : e, 0, 0, e, S / 2, S * 0.86);
  if (anillo) pintarAnillo(g, h, { ...anillo, x: 0, y: 0, alto: 1, espejo: false, parte: 'atras' }); g.strokeStyle = g.fillStyle = linea; const piezas = contornos(h); cuerpoEn(g, piezas, w * 0.85); g.globalCompositeOperation = 'destination-out'; cuerpoEn(g, piezas, 0); g.globalCompositeOperation = 'source-over'; testa(quien, g, h, { ...caras, linea, claro, fondo, w: otro ? w * 0.72 : w }); if (pecho > 0 && !otro) estrella_(g, h, pecho); for (const r of ropa) { g.save(); if (r === 'cintas' || r === 'panuelo') g.globalCompositeOperation = 'destination-over'; ROPA[r]?.(g, h, K); g.restore(); }
  const l = alto * 1.7; const X = x - l / 2; const Y = y - l * 0.86; if (v && ropa.includes('eco')) ecos_(c, v, X, Y, l); const q = cajaDe(h, espejo, ropa, anillo, otro); if (luz > 0) aura(c, banco_, X, Y, l, luz, q); c.drawImage(banco_, q[0] * S, q[1] * S, q[2] * S, q[3] * S, X + q[0] * l, Y + q[1] * l, q[2] * l, q[3] * l); return h;
}
/** El eco: la figura de hace un momento se queda en el aire, cada vez más grande y más tenue. */
function ecos_(c, v, x, y, l) {
  c.save(); c.globalCompositeOperation = 'lighter'; const a0 = c.globalAlpha; v.ecos.forEach((e) => { const q = (v.ahora - e.t) / 460; if (q > 1 || q < 0) return; c.globalAlpha = a0 * 0.42 * (1 - q); const z = l * (1 + q * 0.16); c.drawImage(e.l, x - (z - l) / 2, y - (z - l) * 0.6, z, z); }); c.restore();
  if (!v.ecos.length || v.ahora - v.ecos.at(-1).t > 105) { const e = v.ecos.length > 4 ? v.ecos.shift() : { l: document.createElement('canvas') }; if (e.l.width !== 256) e.l.width = e.l.height = 256; const g = e.l.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(banco_, 0, 0, 256, 256); e.t = v.ahora; v.ecos.push(e); }
}
