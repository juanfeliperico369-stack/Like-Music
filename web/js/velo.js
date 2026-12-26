// El velo: lo que siente la canción, puesto sobre cualquier lugar. La luz se tiñe, algo cae o flota en el aire y un objeto viaja por toda la película para que se sienta una sola historia. Cada estética lo dibuja con su mano.
import { huella } from './base.js';
import { SENTIRES } from './sentimiento.js';
import { esteticaDe } from './esteticas.js';
import { RITMO } from './lente.js';

const GIRO_ = Math.PI * 2;
/** Cómo trata el color cada estética: cuánto tiñe, cuánto lo aviva y en cuántos tonos planos lo parte. */
const MANO = { cosmos: [1, 0.06, 0], vineta: [1.35, 0.1, 5], neon: [0.9, 0.25, 0], cartel: [1.6, 0.05, 4], vitral: [1, 0.22, 0], onda: [1.3, 0.12, 7], gala: [1.25, -0.12, 0] };
const aNum = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); const aHex = (l) => `#${l.map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0')).join('')}`;
/** La luz de un sentimiento vista por una estética: { a: sombras, b: luces, u: [cuánto, viveza, tonos, 0] }. Pura. */
export function luzDe(k, e) { const s = SENTIRES[k]; const [q, viva, tonos] = MANO[e] || MANO.cosmos; return { a: aNum(s.luz[0]), b: aNum(s.luz[1]), u: [Math.min(0.62, s.luz[2] * q), viva, tonos, 0] }; }

// ---- Las figuras: un contorno por cosa, de -1 a 1 ----
const poli = (c, l) => { l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const FIG = {
  confeti: (c) => poli(c, [[-0.42, -0.7], [0.5, -0.56], [0.4, 0.72], [-0.52, 0.58]]),
  estrella: (c) => poli(c, Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.24 : 1; return [Math.sin((i / 8) * GIRO_) * r, -Math.cos((i / 8) * GIRO_) * r]; })),
  petalo: (c) => { c.moveTo(0, 0.95); c.bezierCurveTo(-0.95, 0.3, -0.75, -0.8, -0.12, -0.86); c.quadraticCurveTo(0, -0.62, 0.14, -0.9); c.bezierCurveTo(0.8, -0.72, 0.85, 0.35, 0, 0.95); },
  humo: (c) => c.arc(0, 0, 0.9, 0, GIRO_), luz: (c) => c.arc(0, 0, 0.55, 0, GIRO_),
  hoja: (c) => { c.moveTo(-0.9, 0.5); c.quadraticCurveTo(-0.55, -0.75, 0.92, -0.62); c.quadraticCurveTo(0.6, 0.7, -0.9, 0.5); c.moveTo(-0.9, 0.5); c.quadraticCurveTo(-0.1, 0.12, 0.6, -0.42); },
  gota: (c) => { c.moveTo(0, -1); c.bezierCurveTo(0.14, -0.4, 0.5, 0.1, 0.5, 0.46); c.arc(0, 0.46, 0.5, 0, Math.PI); c.bezierCurveTo(-0.5, 0.1, -0.14, -0.4, 0, -1); },
  chispa: (c) => poli(c, [[0, -1], [0.2, 0.05], [0, 1], [-0.2, 0.05]]), ceniza: (c) => poli(c, [[-0.7, -0.2], [-0.1, -0.62], [0.64, -0.3], [0.4, 0.34], [-0.2, 0.6]]),
};
// ---- El hilo: lo que viaja por toda la película. Piezas de atrás hacia adelante: [dibujo, cuál color] ----
const HILOS = {
  globo: [[(c) => { c.moveTo(0, 0.42); c.bezierCurveTo(0.12, 0.62, -0.14, 0.78, 0.03, 1); }, 'raya'], [(c) => { c.moveTo(0, 0.42); c.bezierCurveTo(-0.34, 0.24, -0.62, -0.1, -0.56, -0.46); c.bezierCurveTo(-0.5, -1.06, 0.5, -1.06, 0.56, -0.46); c.bezierCurveTo(0.62, -0.1, 0.34, 0.24, 0, 0.42); }, 1], [(c) => { c.moveTo(-0.34, -0.42); c.quadraticCurveTo(-0.32, -0.72, -0.08, -0.8); }, 'brillo']],
  cometa: [[(c) => { c.moveTo(0, 0.52); c.bezierCurveTo(0.34, 0.66, -0.3, 0.8, 0.06, 1); }, 'raya'], [(c) => poli(c, [[0, -0.95], [0.6, -0.22], [0, 0.52], [-0.6, -0.22]]), 1], [(c) => poli(c, [[0, -0.95], [0.6, -0.22], [0, -0.22]]), 2], [(c) => poli(c, [[0, 0.52], [-0.6, -0.22], [0, -0.22]]), 2]],
  farol: [[(c) => { c.moveTo(-0.3, -0.62); c.quadraticCurveTo(0, -1.12, 0.3, -0.62); }, 'raya'], [(c) => poli(c, [[-0.42, -0.6], [0.42, -0.6], [0.56, 0.62], [-0.56, 0.62]]), 1], [(c) => { c.moveTo(0, -0.26); c.quadraticCurveTo(0.34, 0.16, 0, 0.42); c.quadraticCurveTo(-0.34, 0.16, 0, -0.26); }, 'brillo'], [(c) => poli(c, [[-0.64, 0.62], [0.64, 0.62], [0.52, 0.84], [-0.52, 0.84]]), 2]],
  polilla: [[(c) => { for (const s of [-1, 1]) { c.moveTo(0, -0.1); c.bezierCurveTo(s * 0.3, -0.85, s * 1.02, -0.72, s * 0.92, -0.2); c.quadraticCurveTo(s * 0.6, 0.14, 0, 0.1); } }, 1], [(c) => { for (const s of [-1, 1]) { c.moveTo(0, 0.05); c.quadraticCurveTo(s * 0.7, 0.1, s * 0.52, 0.68); c.quadraticCurveTo(s * 0.18, 0.66, 0, 0.3); } }, 2], [(c) => c.ellipse(0, 0.1, 0.09, 0.42, 0, 0, GIRO_), 0]],
  carta: [[(c) => poli(c, [[-0.92, -0.55], [0.92, -0.55], [0.92, 0.6], [-0.92, 0.6]]), 1], [(c) => { c.moveTo(-0.92, -0.55); c.lineTo(0, 0.16); c.lineTo(0.92, -0.55); }, 'raya'], [(c) => c.arc(0, 0.1, 0.17, 0, GIRO_), 0]],
  barco: [[(c) => poli(c, [[0, -0.92], [0.5, 0.18], [-0.5, 0.18]]), 1], [(c) => poli(c, [[0, -0.92], [0.5, 0.18], [0, 0.18]]), 2], [(c) => poli(c, [[-0.98, 0.1], [0.98, 0.1], [0.55, 0.72], [-0.55, 0.72]]), 1], [(c) => { c.moveTo(-0.5, 0.18); c.lineTo(0, 0.72); c.lineTo(0.5, 0.18); }, 'raya']],
  fosforo: [[(c) => poli(c, [[-0.06, -0.2], [0.06, -0.2], [0.1, 1], [-0.02, 1]]), 0], [(c) => { c.moveTo(0, -1); c.bezierCurveTo(0.6, -0.5, 0.4, 0, 0, 0); c.bezierCurveTo(-0.44, 0, -0.42, -0.42, 0, -1); }, 1], [(c) => { c.moveTo(0, -0.62); c.quadraticCurveTo(0.26, -0.2, 0, -0.08); c.quadraticCurveTo(-0.24, -0.2, 0, -0.62); }, 'brillo']],
  hoja: [[(c) => { c.moveTo(-0.95, 0.62); c.quadraticCurveTo(-0.7, -0.8, 0.95, -0.7); c.quadraticCurveTo(0.7, 0.85, -0.95, 0.62); }, 1], [(c) => { c.moveTo(-0.95, 0.62); c.quadraticCurveTo(-0.1, 0.1, 0.72, -0.5); c.moveTo(-0.35, 0.32); c.lineTo(-0.3, -0.24); c.moveTo(0.05, 0.05); c.lineTo(0.45, 0.24); }, 'raya']],
  pajaro: [[(c) => { c.moveTo(-0.98, -0.34); c.quadraticCurveTo(-0.4, -0.72, 0, 0.02); c.quadraticCurveTo(0.42, -0.78, 0.98, -0.42); c.quadraticCurveTo(0.42, -0.3, 0.1, 0.34); c.lineTo(0, 0.52); c.lineTo(-0.1, 0.34); c.quadraticCurveTo(-0.42, -0.26, -0.98, -0.34); }, 1]],
};
const ALETEA = new Set(['polilla', 'pajaro']); const ALUMBRA = { farol: 1, fosforo: 1, polilla: 0.4, globo: 0.25, cometa: 0.35, barco: 0.3, carta: 0.3, hoja: 0.25, pajaro: 0.2 };
/** Dibuja una pieza a la manera de una estética. col: [oscuro, vivo, medio]. */
function trazoDe(c, pinta, q, e, col, z, cierra = true) {
  const gr = (x) => x / z; const camino = () => { c.beginPath(); pinta(c); }; const tono = typeof q === 'number' ? col[q] : col[1]; c.lineJoin = 'round'; c.lineCap = 'round';
  if (q === 'raya') { camino(); c.strokeStyle = e === 'vineta' ? '#0B0B10' : e === 'vitral' ? '#15110D' : e === 'neon' ? col[2] : col[0]; c.lineWidth = gr(e === 'vineta' || e === 'vitral' ? 5 : 3); if (e === 'neon') { c.shadowColor = col[1]; c.shadowBlur = 9; } c.stroke(); c.shadowBlur = 0; return; }
  if (q === 'brillo') { camino(); c.fillStyle = c.strokeStyle = '#FFFBEA'; c.globalAlpha = 0.85; c.lineWidth = gr(4); c.stroke(); if (cierra) c.fill(); c.globalAlpha = 1; return; }
  if (e === 'neon') { c.shadowColor = tono; c.shadowBlur = 14; c.strokeStyle = tono; c.lineWidth = gr(5); camino(); c.stroke(); c.shadowBlur = 0; c.strokeStyle = '#FFFFFFD0'; c.lineWidth = gr(1.6); c.stroke(); c.globalAlpha = 0.14; c.fillStyle = tono; c.fill(); c.globalAlpha = 1; return; }
  if (e === 'cartel') { c.save(); c.translate(gr(4), gr(3)); camino(); c.fillStyle = col[q === 1 ? 2 : 0]; c.fill(); c.restore(); camino(); c.fillStyle = tono; c.globalAlpha = 0.93; c.fill(); c.globalAlpha = 1; return; }
  if (e === 'vitral') { camino(); c.globalAlpha = 0.8; c.fillStyle = tono; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#15110D'; c.lineWidth = gr(5.5); c.stroke(); return; }
  if (e === 'vineta') { camino(); c.fillStyle = tono; c.fill(); c.strokeStyle = '#0B0B10'; c.lineWidth = gr(5); c.stroke(); return; }
  if (e === 'onda') { camino(); c.fillStyle = tono; c.fill(); c.save(); c.clip(); c.fillStyle = col[0]; c.globalAlpha = 0.55; for (let i = 0; i < 4; i++) c.fillRect(-1, 0.1 + i * 0.24, 2, 0.05 + i * 0.025); c.restore(); return; }
  if (e === 'gala') { camino(); const g = c.createLinearGradient(-0.7, -0.9, 0.7, 0.9); g.addColorStop(0, '#FFF1C4'); g.addColorStop(0.45, tono); g.addColorStop(1, col[0]); c.fillStyle = g; c.fill(); c.strokeStyle = '#E9C46A'; c.lineWidth = gr(2); c.stroke(); return; }
  camino(); const g = c.createRadialGradient(-0.25, -0.35, 0, 0, 0, 1.15); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.3, tono); g.addColorStop(1, col[0]); c.fillStyle = g; c.fill();
}
const PLIEGOS = new Map();
const pliego = (clave, lado, f) => { let l = PLIEGOS.get(clave); if (!l) { l = document.createElement('canvas'); l.width = l.height = lado; const c = l.getContext('2d'); c.translate(lado / 2, lado / 2); f(c, lado); PLIEGOS.set(clave, l); if (PLIEGOS.size > 40) PLIEGOS.delete(PLIEGOS.keys().next().value); } return l; };
const mezclaH = (a, b, q) => aHex(aNum(a).map((x, i) => x + (aNum(b)[i] - x) * q));
/** Los tres colores de una cosa del aire o del hilo. */
const tintasDe = (k) => { const [a, b] = SENTIRES[k].luz; return [a, b, mezclaH(a, b, 0.55)]; };
const copoDe = (k, e) => { const s = SENTIRES[k]; const f = s.aire; return pliego(`${f}|${k}|${e}`, 64, (c, l) => { const col = tintasDe(k); if (f === 'humo' || (f === 'luz' && !['cartel', 'vineta', 'onda'].includes(e))) { const g = c.createRadialGradient(0, 0, 0, 0, 0, l / 2); g.addColorStop(0, `${col[1]}${f === 'luz' ? 'FF' : '55'}`); g.addColorStop(f === 'luz' ? 0.16 : 0.5, `${col[1]}${f === 'luz' ? '99' : '22'}`); g.addColorStop(1, `${col[1]}00`); c.fillStyle = g; c.fillRect(-l / 2, -l / 2, l, l); return; } c.scale(l * 0.36, l * 0.36); trazoDe(c, FIG[f], 1, e, col, l * 0.36); }); };
/** El dibujo del hilo de un sentimiento, a la manera de una estética. También sirve de seña en las pantallas. */
export const hiloDibujo = (k, e, lado = 192) => pliego(`h${SENTIRES[k].hilo}|${k}|${e}|${lado}`, lado, (c, l) => { const col = tintasDe(k); const z = l * 0.4; c.scale(z, z); for (const [f, q] of HILOS[SENTIRES[k].hilo]) trazoDe(c, f, q, e, col, z * (96 / l), SENTIRES[k].hilo !== 'globo'); });

/** Cuántas cosas hay en el aire. */
const CUANTAS = { confeti: 26, estrella: 22, petalo: 18, humo: 9, hoja: 14, gota: 30, chispa: 26, ceniza: 22, luz: 24 };
/** Un velo para una canción. sentir() devuelve { s, arco } o nada; alHilo avisa cuando se toca el hilo. */
export function crearVelo({ k, sentir, alHilo = () => {}, quieto = false }) {
  let n = huella(`${k}velo`); const az = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; const est = esteticaDe(k); const luz = { a: [0, 0, 0], b: [1, 1, 1], u: [0, 0, 0, 0] }; const l = []; let aire = ''; let va = ''; let antes = 0; let T = az() * 50; let golpeA = 0; const H = { x: 0.5, y: 0.5, vx: 0, vy: 0, z: 0, gira: 0, sale: 0, bate: 0, clave: '' }; let toques = 0;
  const nacer = (p, s, primera) => { const m = s.mueve; Object.assign(p, { x: az(), y: m === 'cae' || m === 'mece' ? (primera ? az() : -0.06) : m === 'sube' ? (primera ? az() : 1.06) : az(), vx: 0, vy: 0, r: az() * GIRO_, w: (az() - 0.5) * 2.4, z: 0.5 + az() * 0.9, f: az() * GIRO_, v: primera ? az() : 0, k: va }); return p; };
  const parteEn = (r, ms) => { let x = r.arco?.[0]; for (const y of r.arco || []) if (y.de <= ms) x = y; return SENTIRES[x?.k] ? x : { k: r.s.a, e: r.s.e, r: 0.5 }; };
  return {
    luz, get hilo() { return H; },
    /** Un toque empuja lo que hay cerca. Devuelve verdad si agarró el hilo. */
    toque(x, y, razon = 1, pasando = false) { if (quieto || !va) return false; for (const p of l) { const dx = p.x - x; const dy = (p.y - y) / razon; const d = Math.hypot(dx, dy) + 0.02; if (d < 0.24) { const q = (0.24 - d) * 3.4; p.vx += (dx / d) * q; p.vy += (dy / d) * q; } } if (pasando || H.z < 0.5 || Math.hypot(x - H.x, (y - H.y) / razon) > 0.13) return false; H.vx += (H.x - x) * 5 + (az() - 0.5) * 0.9; H.vy -= 0.5 + az() * 0.4; H.gira += 7; H.sale = 1; alHilo(va, ++toques); return true; },
    pintar(c, w, h, t, golpe = 0) {
      const r = sentir(); if (!r?.s) return; const dt = Math.min(0.08, (t.ahora - (antes || t.ahora)) / 1000); const primera = !antes; antes = t.ahora; const p0 = parteEn(r, t.ms); const s = SENTIRES[p0.k]; const L = luzDe(p0.k, est); const q = primera ? 1 : Math.min(1, dt * 0.7);
      for (const x of ['a', 'b', 'u']) luz[x] = luz[x].map((y, i) => (x === 'u' && i > 1 ? L[x][i] : y + (L[x][i] - y) * q)); va = p0.k;
      // Los lugares que dibuja la tarjeta ya se tiñen solos; a los demás se les pone la luz encima.
      if (RITMO.lente !== t.ahora) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, aHex(luz.b)); g.addColorStop(1, aHex(luz.a)); c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = luz.u[0] * 0.95; c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); }
      if (quieto || t.quieto || t.liso) return; const ritmo = t.suena ? 1 : 0.35; T += dt * ritmo; const pega = golpe > 0.9 && golpeA <= 0.9; golpeA = golpe; const e = p0.e ?? s.e;
      if (aire !== s.aire) { aire = s.aire; const cu = Math.round(CUANTAS[aire] * (0.65 + 0.6 * e)); while (l.length < cu) l.push(nacer({}, s, true)); } const copo = copoDe(p0.k, est); const chico = Math.min(w, h); const tope = RITMO.ms > 20 ? Math.ceil(l.length * 0.6) : l.length; const roce = Math.exp(-dt * 1.8);
      c.save(); for (let i = 0; i < tope; i++) {
        const p = l[i]; if (p.k !== va && p.v <= 0) nacer(p, s, true); p.v = Math.max(0, Math.min(1, p.v + (p.k === va ? dt * 0.8 : -dt * 1.4))); const d = dt * ritmo * (0.55 + e * 0.9); const o = Math.sin(T * 0.9 + p.f); p.vx *= roce; p.vy *= roce;
        if (s.mueve === 'cae') { p.y += d * (aire === 'gota' ? 0.62 : 0.11) * p.z; p.x += o * d * 0.02; } else if (s.mueve === 'mece') { p.y += d * 0.07 * p.z; p.x += Math.cos(T * 1.1 + p.f) * d * 0.11; } else if (s.mueve === 'sube') { p.y -= d * 0.08 * p.z; p.x += o * d * 0.04; } else if (s.mueve === 'viento') { p.x += d * 0.34 * p.z; p.y += Math.sin(T * 1.6 + p.f) * d * 0.09; } else { p.x += Math.cos(T * 0.3 + p.f) * d * 0.035; p.y += Math.sin(T * 0.37 + p.f * 1.7) * d * 0.035; if (s.mueve === 'estalla') p.y -= d * 0.09 * p.z; }
        if (pega && (s.mueve === 'estalla' ? i % 2 === 0 : i % 5 === 0)) { const dx = p.x - H.x; const dy = p.y - H.y; const m = Math.hypot(dx, dy) + 0.1; const f = (s.mueve === 'estalla' ? 0.42 : 0.12) * e / m; p.vx += dx * f; p.vy += dy * f; }
        p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 1.08 || p.y < -0.08 || p.x > 1.08 || p.x < -0.08) { const m = s.mueve; if (m === 'viento') { p.x = p.x > 1 ? -0.06 : p.x < -0.07 ? 1.06 : p.x; p.y = az(); p.vx = p.vy = 0; } else if (m === 'flota') { p.x = ((p.x % 1) + 1) % 1; p.y = ((p.y % 1) + 1) % 1; p.v = 0; } else nacer(p, s, m === 'estalla'); }
        const z = chico * (aire === 'humo' ? 0.42 : aire === 'luz' ? 0.05 : 0.036) * p.z * (1 + (s.mueve === 'estalla' ? golpe * 0.4 : 0)); p.r += dt * p.w * (aire === 'gota' ? 0 : 1); c.globalAlpha = p.v * (aire === 'humo' ? 0.5 : 0.35 + 0.5 * (p.z - 0.5) + (aire === 'luz' || aire === 'chispa' ? 0.25 * Math.sin(T * 2.4 + p.f * 3) : 0)); if (c.globalAlpha < 0.02) continue; const a = p.w === undefined || aire === 'gota' || aire === 'humo' || aire === 'luz' ? 0 : p.r; const X = p.x * w; const Y = p.y * h; if (a) { c.save(); c.translate(X, Y); c.rotate(a); if (aire !== 'chispa') c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.r * 1.7))); c.drawImage(copo, -z / 2, -z / 2, z, z); c.restore(); } else c.drawImage(copo, X - z / 2, Y - z / 2, z, z);
      }
      // El hilo entra después de los títulos, cambia de rincón con cada parte y va delante cuando la canción sube.
      const clave = `${p0.k}`; const dur = t.dur || 0; const Q = dur ? t.ms / dur : 0.4; const verse = t.ms > 14000 && (!dur || t.ms < dur - 17500) ? 1 : 0; if (clave !== H.clave) { if (H.z < 0.05) H.clave = clave; } const meta_ = verse && H.clave === clave ? 1 : 0; H.z += (meta_ - H.z) * Math.min(1, dt * (meta_ ? 0.9 : 2.2)); if (H.z < 0.01) { c.restore(); return; }
      const alto = { globo: 0.74 - 0.52 * Q, cometa: 0.24, farol: 0.6, polilla: 0.4, carta: 0.44, barco: 0.7, fosforo: 0.62, hoja: 0.42, pajaro: 0.27 }[SENTIRES[H.clave].hilo]; const lado = ((p0.de || 0) / 1000) % 2 < 1 ? 0.24 : 0.76; const mx = lado + 0.13 * Math.sin(T * 0.23) + 0.03 * Math.sin(T * 0.9); const my = alto + 0.045 * Math.sin(T * 0.41 + 1) + 0.012 * Math.sin(T * 1.7) - (p0.r || 0) * 0.05; H.vx += (mx - H.x) * dt * 1.3; H.vy += (my - H.y) * dt * 1.3; const f_ = Math.exp(-dt * 1.5); H.vx *= f_; H.vy *= f_; H.x += H.vx * dt * 1.6; H.y += H.vy * dt * 1.6; H.x = Math.max(0.11, Math.min(0.89, H.x)); H.y = Math.max(0.08, Math.min(0.88, H.y)); H.gira *= Math.exp(-dt * 1.9); H.sale *= Math.exp(-dt * 1.4);
      const nombre = SENTIRES[H.clave].hilo; const z = chico * 0.17 * H.z * (1 + golpe * 0.07 + H.sale * 0.25); const X = H.x * w; const Y = H.y * h; const luzH = ALUMBRA[nombre]; const R = z * (1.1 + luzH * 0.8 + golpe * 0.25 + H.sale); const g = c.createRadialGradient(X, Y, 0, X, Y, R); const cl = SENTIRES[H.clave].luz[1]; g.addColorStop(0, `${cl}${Math.round((0.16 + luzH * 0.34 + H.sale * 0.3) * 255).toString(16).padStart(2, '0')}`); g.addColorStop(1, `${cl}00`); c.globalAlpha = H.z; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2); c.globalCompositeOperation = 'source-over';
      c.translate(X, Y); c.rotate(Math.max(-0.5, Math.min(0.5, H.vx * 2.2)) + 0.09 * Math.sin(T * 1.3) + H.gira); if (ALETEA.has(nombre)) c.scale(0.45 + 0.55 * Math.abs(Math.sin(T * (nombre === 'polilla' ? 9 : 3.6) + H.sale * 4)), 1); c.drawImage(hiloDibujo(H.clave, est), -z / 2, -z / 2, z, z); c.restore();
    },
  };
}
