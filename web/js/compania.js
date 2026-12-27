// La compañía: quién sale en cada momento. Cada personaje es una cosa que hace música o que acompaña a leer, y su cara se mueve con lo que suena. El mismo archivo vive en Like Music y en Like Book.
const VUELTA_P = Math.PI * 2; const sen_ = Math.sin; const cose_ = Math.cos;

/** n: nombre; d: quién es; col: su color; de: dónde sale. */
export const COMPANIA = {
  alma: { n: 'El Alma de la fiesta', d: 'Dos máscaras: una ríe y la otra llora. Siente la canción entera.', col: '#FF2B45' },
  mr: { n: 'Mr Music', d: 'DJ y anfitrión. Su sombrero es un disco y su bigote, un ecualizador.', col: '#FFC145' },
  medialuz: { n: 'Media Luz', d: 'Una luna que canta boleros con los ojos cerrados.', col: '#B9A6FF' },
  roble: { n: 'Roble', d: 'Un árbol viejo, tranquilo, que ha oído de todo.', col: '#7ED08A' },
  compas: { n: 'Compás', d: 'Un metrónomo que dirige y no se atrasa nunca.', col: '#FF9A4A' },
  rebobina: { n: 'Rebobina', d: 'Un casete de la esquina. Sus ojos giran con la canción.', col: '#35D0FF' },
  candela: { n: 'Candela', d: 'Una llama que baila. Entre más fuerte suena, más crece.', col: '#FF6A2B' },
  onda: { n: 'Onda', d: 'Una pantalla vieja que habla con la forma del sonido.', col: '#FF5AD1' },
  surco: { n: 'Surco', d: 'Un disco dorado. Viaja lejos y no olvida ninguna canción.', col: '#E8C468' },
  faro: { n: 'Faro', d: 'Alumbra la página y cuenta con voz grave y pareja.', col: '#F2A93B' },
  marea: { n: 'Marea', d: 'Una ola serena. Lee sin afán, con aire entre frases.', col: '#4FBFC4' },
};
/** Quién lleva la canción según su vibra. */
const LLEVA = { calma: 'medialuz', emotiva: 'alma', fiesta: 'mr', furia: 'candela', trance: 'onda', psicodelia: 'alma', calle: 'rebobina', gala: 'medialuz', ola: 'onda', misterio: 'compas', espacio: 'surco', raiz: 'roble' };
/** Las escenas que tienen dueño, sin importar la canción. */
const DUENO = { cosmos: 'alma', teatro: 'alma', gala: 'medialuz', orquesta: 'compas', esquina: 'rebobina', ola: 'onda', cabina: 'mr' };
export const REPARTO = { fijo: '' };
export const MUSICOS = ['alma', 'mr', 'medialuz', 'roble', 'compas', 'rebobina', 'candela', 'onda', 'surco'];
/** Quién sale adelante en una escena. Si la persona escogió a alguien, sale siempre. Pura, salvo por esa elección. */
export const quienSale = (escena, vibra) => (MUSICOS.includes(REPARTO.fijo) ? REPARTO.fijo : DUENO[escena] || LLEVA[vibra] || 'mr');
/** Quiénes acompañan: n personajes distintos entre sí y distintos del que va adelante. az: de 0 a 1. Pura. */
export function acompanan(lleva, n, az = Math.random) { const l = MUSICOS.filter((x) => x !== lleva && x !== 'alma'); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return Array.from({ length: n }, (_, i) => l[i % l.length]); }

// ---- Cómo se pintan ----
// Cada cabeza se dibuja alrededor del (0, 0), con radio más o menos 1 y mirando al frente. E: { linea, claro, fondo, W, plano, m, o, b, par, mx, t, va, q }.
// m: 1 si está triste; o: boca abierta; b: el golpe; par: el parpadeo; mx: hacia dónde mira; va: un vaivén de -1 a 1; q: cuánto del trazo va dibujado.
function trazo_(c, E, relleno, borde, k = 1) {
  if (E.plano) { c.fillStyle = c.strokeStyle = E.linea; c.lineWidth = E.W; if (relleno) c.fill(); c.stroke(); return; }
  if (relleno) { const a = c.globalAlpha; c.globalAlpha = a * Math.max(0, Math.min(1, E.q * 2 - 1)); c.fillStyle = relleno; c.fill(); c.globalAlpha = a; } if (!borde) return; if (E.q < 1) { c.setLineDash([12]); c.lineDashOffset = 12 * (1 - E.q); } c.strokeStyle = borde; c.lineWidth = E.W * k; c.stroke(); if (E.q < 1) c.setLineDash([]);
}
const poli_P = (c, l) => { c.beginPath(); l.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
const caja_ = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
/** Dos ojos que parpadean y miran. */
function ojosP_(c, E, sep, y, r, col = E.rasgo) { c.fillStyle = col; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * sep + E.mx * r * 0.9, y, r, r * Math.max(0.12, 1.15 - E.par - E.m * 0.25), 0, 0, VUELTA_P); c.fill(); } }
/** Ojos cerrados con pestañas. */
function dormidos_(c, E, l, col = E.rasgo) { c.strokeStyle = col; c.lineWidth = E.W * 0.9; for (const [x, y, r] of l) { c.beginPath(); c.arc(x, y - r * 0.4, r, 0.35, Math.PI - 0.35); for (const a of [0.7, 1.57, 2.45]) { c.moveTo(x + cose_(a) * r, y - r * 0.4 + sen_(a) * r); c.lineTo(x + cose_(a) * r * 1.5, y - r * 0.4 + sen_(a) * r * 1.5); } c.stroke(); } }
/** Una boca que sonríe, se entristece o canta. */
function boca_(c, E, x, y, w, col = E.rasgo) { const cur = (0.5 - E.m) * w * 0.9; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + cur, x + w, y); if (E.o > 0.12) { c.quadraticCurveTo(x, y + cur + E.o * w * 2.1, x - w, y); c.fillStyle = col; c.fill(); } else { c.strokeStyle = col; c.lineWidth = E.W; c.stroke(); } }
let rutas_ = null; const rutasMr = () => (rutas_ ||= { cara: new Path2D('M29 40h42v18c0 14-9 22-21 22s-21-8-21-22z'), copa: new Path2D('M31 37c0-20 4-29 19-29s19 9 19 29c-6 4-32 4-38 0z'), cinta: new Path2D('M31 31c10 4 28 4 38 0l.2 6c-7 4-31 4-38.400 0z') });
const ROSTROS = {
  mr(c, E) {
    const R = rutasMr(); c.save(); c.scale(1 / 27, 1 / 27); c.translate(-50, -56); const W = E.W; const F = { ...E, W: W * 27 }; const pone = (p, f, b) => { if (F.plano) { c.fillStyle = c.strokeStyle = F.linea; c.lineWidth = F.W; c.fill(p); c.stroke(p); return; } const a = c.globalAlpha; c.globalAlpha = a * Math.max(0, F.q * 2 - 1); c.fillStyle = f; c.fill(p); c.globalAlpha = a; if (F.q < 1) { c.setLineDash([200]); c.lineDashOffset = 200 * (1 - F.q); } c.strokeStyle = b; c.lineWidth = F.W; c.stroke(p); c.setLineDash([]); };
    pone(R.cara, F.fondo, F.linea); if (!F.plano) { c.fillStyle = F.rasgo; for (const x of [41, 59]) { c.beginPath(); c.ellipse(x + F.mx * 3, 52, 3.1, 3.1 * Math.max(0.12, 1 - F.par), 0, 0, VUELTA_P); c.fill(); } [4, 8, 6, 11, 7, 3, 7, 11, 6, 8, 4].forEach((h, i) => { const al = h * (0.62 + 0.75 * F.b * (0.5 + 0.5 * sen_(i * 2.1 + F.t * 9)) + F.o * 0.35 * sen_(i * 1.3 + F.t * 22)); c.fillRect(32.6 + i * 3.2, 64 - al / 2, 2.2, Math.max(1.4, al)); }); c.save(); c.translate(50, 73); boca_(c, { ...F, W: F.W }, 0, 0, 5); c.restore(); }
    c.save(); c.translate(50, 38 - F.b * 3); c.rotate(F.va * 0.07); c.translate(-50, -38); c.beginPath(); c.ellipse(50, 38, 40, 10, 0, 0, VUELTA_P); trazo_(c, F, F.fondo, F.linea); if (!F.plano) { for (const [a, b] of [[35, 8.2], [30, 6.6]]) { c.beginPath(); c.ellipse(50, 38, a, b, 0, 0, VUELTA_P); trazo_(c, F, null, F.linea, 0.4); } } pone(R.copa, F.fondo, F.linea); if (!F.plano) { c.globalAlpha *= Math.max(0, F.q * 2 - 1); c.fillStyle = F.linea; c.fill(R.cinta); } c.restore(); c.restore();
  },
  medialuz(c, E) {
    c.save(); c.rotate(0.16 + E.va * 0.05); c.beginPath(); c.arc(-0.12, 0, 1.12, -1.02, 1.02, true); c.quadraticCurveTo(0.14, 0.86, 0.13, 0.62); c.quadraticCurveTo(0.12, 0.5, 0.26, 0.47 + E.o * 0.07); c.quadraticCurveTo(0.3, 0.36, 0.16, 0.34); c.quadraticCurveTo(0.3, 0.3, 0.26, 0.22 - E.o * 0.05); c.quadraticCurveTo(0.2, 0.16, 0.46, 0.05); c.quadraticCurveTo(0.24, -0.16, 0.18, -0.3); c.quadraticCurveTo(0.14, -0.66, 0.46, -0.95); trazo_(c, E, E.fondo, E.linea);
    if (!E.plano) { dormidos_(c, E, [[-0.16, -0.06, 0.2]]); c.strokeStyle = E.rasgo; c.lineWidth = E.W * 0.8; c.beginPath(); c.moveTo(-0.42, -0.36); c.quadraticCurveTo(-0.18, -0.52 - E.b * 0.08, 0.06, -0.34); c.stroke(); c.globalAlpha *= 0.45; c.fillStyle = E.linea; c.beginPath(); c.arc(-0.36, 0.3, 0.17, 0, VUELTA_P); c.fill(); c.globalAlpha /= 0.45; if (E.o > 0.1) { c.fillStyle = E.rasgo; c.beginPath(); c.ellipse(0.13, 0.35, 0.09, 0.05 + E.o * 0.1, 0, 0, VUELTA_P); c.fill(); } }
    c.translate(0.46, -0.95); c.rotate(-0.16 + E.va * 0.55); c.strokeStyle = E.plano ? E.linea : E.rasgo; c.lineWidth = E.W * 0.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.5); c.stroke(); c.translate(0, 0.66); c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * VUELTA_P - Math.PI / 2; const r = (i % 2 ? 0.09 : 0.2) * (1 + E.b * 0.3); if (i) c.lineTo(cose_(a) * r, sen_(a) * r); else c.moveTo(cose_(a) * r, sen_(a) * r); } c.closePath(); c.fillStyle = E.plano ? E.linea : E.rasgo; c.fill(); c.restore();
  },
  roble(c, E) {
    // La copa respira con la canción; la cara es el tronco.
    const s = 1 + E.b * 0.06; const hojas = [[-0.95, -0.35, 0.46], [-0.72, -0.98, 0.5], [0, -1.28, 0.58], [0.72, -0.98, 0.5], [0.95, -0.35, 0.46], [0, -0.62, 0.7]]; const copa = (r) => { c.beginPath(); for (const [x, y, k] of hojas) { const X = (x + E.va * 0.05 * (-y)) * s; const Y = y * s; c.moveTo(X + k * r, Y); c.arc(X, Y, k * r, 0, VUELTA_P); } }; copa(1); if (E.plano) trazo_(c, E, E.pinta || E.linea, E.linea); else { c.save(); if (E.q < 1) c.globalAlpha *= E.q; c.strokeStyle = E.linea; c.lineWidth = E.W * 2; c.stroke(); c.fillStyle = E.fondo; c.fill(); c.strokeStyle = E.linea; c.lineWidth = E.W * 0.6; for (const [x, y] of [[-0.75, -0.95], [0.05, -1.25], [0.72, -0.9], [-0.3, -0.72], [0.38, -0.68], [-0.98, -0.32], [0.98, -0.32]]) { c.beginPath(); c.arc(x, y, 0.13, 0.4, 2.8); c.stroke(); } c.restore(); }
    c.beginPath(); c.moveTo(-0.56, -0.42); c.quadraticCurveTo(-0.6, 0.35, -0.74, 0.86); c.quadraticCurveTo(-0.35, 0.74, -0.2, 1); c.quadraticCurveTo(0, 0.8, 0.2, 1); c.quadraticCurveTo(0.35, 0.74, 0.74, 0.86); c.quadraticCurveTo(0.6, 0.35, 0.56, -0.42); c.quadraticCurveTo(0, -0.62, -0.56, -0.42); c.closePath(); trazo_(c, E, E.piel || E.fondo, E.linea); if (E.plano) return;
    ojosP_(c, { ...E, par: Math.max(E.par, 0.35) }, 0.25, -0.02, 0.095); c.strokeStyle = E.rasgo; c.lineWidth = E.W * 1.5; for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * 0.42, -0.2 + E.m * 0.06); c.quadraticCurveTo(x * 0.26, -0.3 - E.b * 0.05, x * 0.12, -0.19 - E.m * 0.06); c.stroke(); } boca_(c, E, 0, 0.36, 0.2); c.strokeStyle = E.linea; c.lineWidth = E.W * 0.45; for (const [x, y, z] of [[-0.44, 0.1, 0.7], [0.44, 0.1, 0.7], [-0.24, 0.62, 0.84], [0.24, 0.62, 0.84], [0, 0.08, 0.2]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.1, z); c.stroke(); }
  },
  compas(c, E) {
    poli_P(c, [[-0.4, -1.12], [0.4, -1.12], [0.86, 0.82], [-0.86, 0.82]]); trazo_(c, E, E.fondo, E.linea); caja_(c, -0.98, 0.8, 1.96, 0.24, 0.06); trazo_(c, E, E.fondo, E.linea); c.beginPath(); c.arc(0, -1.26, 0.12, 0, VUELTA_P); trazo_(c, E, E.fondo, E.linea); if (E.plano) return; c.strokeStyle = E.linea; c.lineWidth = E.W * 0.45; for (let i = 0; i < 6; i++) { const y = -0.92 + i * 0.16; c.beginPath(); c.moveTo(0.3 + i * 0.036, y); c.lineTo(0.4 + i * 0.036, y); c.moveTo(-0.3 - i * 0.036, y); c.lineTo(-0.4 - i * 0.036, y); c.stroke(); }
    ojosP_(c, E, 0.33, 0.06, 0.12); c.strokeStyle = E.rasgo; c.lineWidth = E.W * 1.1; for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * 0.5, -0.16 - E.b * 0.06); c.lineTo(x * 0.2, -0.2 + E.m * 0.08 - E.b * 0.06); c.stroke(); } boca_(c, E, 0, 0.5, 0.2); c.save(); c.translate(0, 0.32); c.rotate(E.va * 0.5); c.strokeStyle = E.rasgo; c.lineWidth = E.W * 0.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.72); c.stroke(); poli_P(c, [[-0.17, -1.2], [0.17, -1.2], [0.11, -0.96], [-0.11, -0.96]]); c.fillStyle = E.linea; c.fill(); c.restore();
  },
  rebobina(c, E) {
    c.save(); c.rotate(E.va * 0.05); caja_(c, -1.24, -0.82, 2.48, 1.6, 0.18); trazo_(c, E, E.fondo, E.linea); if (E.plano) { c.restore(); return; } caja_(c, -1.02, -0.64, 2.04, 0.94, 0.1); trazo_(c, E, null, E.linea, 0.6); c.fillStyle = E.linea; c.globalAlpha *= 0.85; c.fillRect(-0.9, -0.55, 1.8, 0.11); c.globalAlpha /= 0.85;
    // Los carretes son los ojos: el de la izquierda gira con el tiempo y el golpe los empuja.
    for (const s of [-1, 1]) { c.save(); c.translate(s * 0.5, -0.1); c.beginPath(); c.arc(0, 0, 0.32, 0, VUELTA_P); trazo_(c, E, E.claro, null); c.scale(1, Math.max(0.12, 1 - E.par)); c.rotate(E.t * 2.4 + E.b * 0.5); c.fillStyle = E.fondo; c.beginPath(); c.arc(0, 0, 0.17, 0, VUELTA_P); c.fill(); c.strokeStyle = E.fondo; c.lineWidth = 0.07; for (let i = 0; i < 6; i++) { const a = (i / 6) * VUELTA_P; c.beginPath(); c.moveTo(cose_(a) * 0.15, sen_(a) * 0.15); c.lineTo(cose_(a) * 0.25, sen_(a) * 0.25); c.stroke(); } c.restore(); }
    c.save(); c.translate(0, 0.47); boca_(c, E, 0, 0, 0.27); c.restore(); poli_P(c, [[-0.72, 0.78], [-0.6, 0.36], [-0.42, 0.36]].concat([[-0.42, 0.36], [-0.6, 0.36]])); c.strokeStyle = E.linea; c.lineWidth = E.W * 0.6; c.beginPath(); c.moveTo(-0.74, 0.78); c.lineTo(-0.6, 0.34); c.moveTo(0.74, 0.78); c.lineTo(0.6, 0.34); c.stroke(); c.fillStyle = E.linea; for (const [x, y] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.64], [1.1, 0.64]]) { c.beginPath(); c.arc(x, y, 0.045, 0, VUELTA_P); c.fill(); } c.restore();
  },
  candela(c, E) {
    const s = 1 + E.b * 0.22; const f = (i) => 0.1 * sen_(E.t * (6 + i) + i * 2.4) - E.va * 0.24; const llama = (z) => { c.beginPath(); c.moveTo(0, 0.86); c.bezierCurveTo(-0.74 * z, 0.86, -0.98 * z, 0.3, -0.84 * z, -0.1); c.quadraticCurveTo(-0.82 * z, -0.5, -0.94 * z + f(1), -0.86 * z * s); c.quadraticCurveTo(-0.56 * z, -0.74 * z, -0.46 * z, -0.52 * z); c.quadraticCurveTo(-0.42 * z, -1.2 * z * s, 0.06 + f(2) * 1.5, -1.72 * z * s); c.quadraticCurveTo(0.1, -1.08 * z, 0.46 * z, -0.6 * z); c.quadraticCurveTo(0.6 * z, -0.78 * z, 0.86 * z + f(3), -1.02 * z * s); c.quadraticCurveTo(0.76 * z, -0.5, 0.86 * z, -0.1); c.bezierCurveTo(0.98 * z, 0.32, 0.74 * z, 0.86, 0, 0.86); c.closePath(); }; llama(1); trazo_(c, E, E.fondo, E.linea); if (E.plano) return;
    c.save(); c.translate(0, 0.28); c.scale(0.68, 0.62); c.globalAlpha *= 0.3 + E.b * 0.3; llama(1); c.fillStyle = E.brasa || E.linea; c.fill(); c.restore(); ojosP_(c, E, 0.32, 0.06, 0.13); c.strokeStyle = E.rasgo; c.lineWidth = E.W; for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * 0.5, -0.24 + E.m * 0.1); c.quadraticCurveTo(x * 0.34, -0.36, x * 0.18, -0.22 - E.m * 0.08); c.stroke(); } boca_(c, { ...E, o: Math.max(E.o, E.b * 0.3) }, 0, 0.4, 0.28);
  },
  onda(c, E) {
    c.save(); c.rotate(E.va * 0.06); c.strokeStyle = E.linea; c.lineWidth = E.W * 0.9; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.12, -0.8); c.lineTo(s * (0.52 + E.va * s * 0.1), -1.42); c.stroke(); c.beginPath(); c.arc(s * (0.52 + E.va * s * 0.1), -1.42, 0.09 + E.b * 0.05, 0, VUELTA_P); c.fillStyle = E.plano ? E.linea : E.rasgo; c.fill(); } caja_(c, -1.05, -0.8, 2.1, 1.62, 0.3); trazo_(c, E, E.fondo, E.linea); if (E.plano) { c.restore(); return; } caja_(c, -0.88, -0.63, 1.46, 1.28, 0.22); trazo_(c, E, null, E.linea, 0.6); c.fillStyle = E.linea; for (const y of [-0.42, -0.1]) { c.beginPath(); c.arc(0.82, y, 0.1, 0, VUELTA_P); c.fill(); } c.fillRect(0.74, 0.16, 0.16, 0.05); c.fillRect(0.74, 0.3, 0.16, 0.05); c.fillRect(0.74, 0.44, 0.16, 0.05);
    c.translate(-0.15, 0); c.fillStyle = E.rasgo; for (const s of [-1, 1]) { const al = Math.max(0.05, 0.34 * (1 - E.par)); c.fillRect(s * 0.28 - 0.055 + E.mx * 0.08, -0.22 - al / 2, 0.11, al); } c.strokeStyle = E.rasgo; c.lineWidth = E.W * 1.2; c.beginPath(); for (let i = 0; i <= 28; i++) { const q = i / 28; const env = sen_(q * Math.PI); const y = 0.28 + (0.5 - E.m) * 0.16 * env + sen_(q * 17 + E.t * 10) * env * (0.03 + E.b * 0.12 + E.o * 0.22); if (i) c.lineTo(-0.52 + q * 1.04, y); else c.moveTo(-0.52, y); } c.stroke(); c.restore();
  },
  surco(c, E) {
    c.beginPath(); c.arc(0, -0.12, 1.08, 0, VUELTA_P); trazo_(c, E, E.fondo, E.linea); if (E.plano) return; c.strokeStyle = E.linea; c.lineWidth = E.W * 0.35; for (const r of [0.96, 0.86, 0.76, 0.66]) { c.beginPath(); c.arc(0, -0.12, r, 0, VUELTA_P); c.stroke(); } c.lineWidth = 0.2; c.globalAlpha *= 0.45; for (const a of [0, Math.PI]) { c.beginPath(); c.arc(0, -0.12, 0.84, E.t * 1.6 + a, E.t * 1.6 + a + 0.5); c.stroke(); } c.globalAlpha /= 0.45; c.fillStyle = E.linea; c.beginPath(); c.arc(0, -0.12, 0.54, 0, VUELTA_P); c.fill(); const F = { ...E, rasgo: E.fondo }; ojosP_(c, F, 0.2, -0.22, 0.085); boca_(c, F, 0, 0.06, 0.17);
  },
  faro(c, E) {
    // La luz barre a los lados. La cara es el cuarto de la lámpara.
    if (!E.plano) { const lz = 0.22 + E.b * 0.25 + E.o * 0.2; for (const s of [-1, 1]) { const g = c.createLinearGradient(s * 0.6, 0, s * 2.1, 0); g.addColorStop(0, E.luz || E.claro); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha *= lz * E.q; c.fillStyle = g; poli_P(c, [[s * 0.6, -0.36], [s * 2.1, -0.78 + E.va * 0.2], [s * 2.1, 0.42 + E.va * 0.2], [s * 0.6, 0.16]]); c.fill(); c.restore(); } }
    c.beginPath(); c.moveTo(-0.8, -0.56); c.quadraticCurveTo(-0.66, -1.22, 0, -1.3); c.quadraticCurveTo(0.66, -1.22, 0.8, -0.56); c.closePath(); trazo_(c, E, E.pinta || E.linea, E.linea); c.beginPath(); c.arc(0, -1.42, 0.12, 0, VUELTA_P); trazo_(c, E, E.pinta || E.linea, E.linea); caja_(c, -0.64, -0.56, 1.28, 0.98, 0.05); trazo_(c, E, E.luz || E.fondo, E.linea); caja_(c, -0.92, 0.42, 1.84, 0.2, 0.06); trazo_(c, E, E.pinta || E.linea, E.linea); poli_P(c, [[-0.6, 0.62], [0.6, 0.62], [0.68, 1.12], [-0.68, 1.12]]); trazo_(c, E, E.fondo, E.linea); if (E.plano) return; const F = { ...E, rasgo: E.tinta || E.linea };
    ojosP_(c, { ...F, par: Math.max(E.par, 0.2) }, 0.25, -0.2, 0.1); c.strokeStyle = F.rasgo; c.lineWidth = E.W * 1.4; for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * 0.42, -0.38); c.quadraticCurveTo(x * 0.26, -0.47, x * 0.12, -0.36); c.stroke(); } boca_(c, F, 0, 0.12, 0.22); c.fillStyle = E.pinta || E.linea; c.fillRect(-0.6, 0.8, 1.24, 0.15);
  },
  marea(c, E) {
    c.beginPath(); c.ellipse(0.06, 0.12, 0.7, 0.82, 0, 0, VUELTA_P); trazo_(c, E, E.luz || E.fondo, E.linea); const k = 0.06 * sen_(E.t * 0.9) + E.va * 0.05; c.beginPath(); c.moveTo(0.78, 0.98); c.quadraticCurveTo(1.12, 0.3, 0.9, -0.36); c.quadraticCurveTo(0.62, -1.24, -0.28, -1.22 + k); c.quadraticCurveTo(-1.16, -1.16 + k, -1.24, -0.42); c.quadraticCurveTo(-1.22, 0.08, -0.82, 0.02 + k); c.quadraticCurveTo(-0.56, -0.06, -0.66, -0.32); c.quadraticCurveTo(-0.8, -0.44, -0.9, -0.28); c.quadraticCurveTo(-1, -0.62, -0.6, -0.68); c.quadraticCurveTo(-0.12, -0.72, 0.12, -0.36 + k); c.quadraticCurveTo(0.52, 0.12, 0.44, 0.52); c.quadraticCurveTo(0.42, 0.84, 0.78, 0.98); c.closePath(); trazo_(c, E, E.pinta || E.linea, E.linea); if (E.plano) return;
    c.strokeStyle = E.luz || E.claro; c.lineWidth = E.W * 0.7; c.globalAlpha *= 0.8; c.beginPath(); c.moveTo(-1.06, -0.5); c.quadraticCurveTo(-0.86, -1.02 + k, -0.2, -1 + k); c.quadraticCurveTo(0.46, -0.98, 0.72, -0.24); c.moveTo(-0.3, -0.84 + k); c.quadraticCurveTo(0.3, -0.76, 0.6, -0.04); c.stroke(); c.globalAlpha /= 0.8; const F = { ...E, rasgo: E.tinta || E.rasgo }; dormidos_(c, F, [[-0.26, 0.16, 0.17], [0.24, 0.16, 0.15]]); boca_(c, F, -0.02, 0.5, 0.16);
  },
};
export const tieneCara = (id) => !!ROSTROS[id];
const lisa_ = { linea: '#fff', claro: '#fff', fondo: '#000', W: 0.1, plano: false, m: 0, o: 0, b: 0, par: 0, mx: 0, t: 0, va: 0, q: 1 };
/** La cabeza de alguien donde ya está movido el lienzo. */
const conRasgo_ = (e) => ({ ...lisa_, ...e, rasgo: e.rasgo || e.claro || lisa_.claro });
export function pintarCara(c, id, e) { c.save(); c.lineJoin = c.lineCap = 'round'; ROSTROS[id](c, conRasgo_(e)); c.restore(); }
/** Un retrato: la cabeza y los hombros en un cuadro de lado `lado` con esquina en (0, 0). */
export function pintarRetrato(c, id, lado, e = {}) {
  const E = conRasgo_(e); c.save(); c.lineJoin = c.lineCap = 'round'; c.scale(lado / 3.6, lado / 3.6); c.translate(1.8, 1.92); c.beginPath(); c.moveTo(-1.36, 1.74); c.quadraticCurveTo(-1.3, 1.06, -0.42, 0.94); c.lineTo(0.42, 0.94); c.quadraticCurveTo(1.3, 1.06, 1.36, 1.74); trazo_(c, E, E.traje || E.fondo, E.linea);
  if (id === 'mr') { for (const s of [-1, 1]) { poli_P(c, [[0, 1.2], [s * 0.42, 0.98], [s * 0.42, 1.42]]); trazo_(c, E, E.claro, E.linea, 0.6); } } if (id === 'compas') { poli_P(c, [[-0.3, 0.98], [0.3, 0.98], [0, 1.7]]); trazo_(c, E, E.claro, E.linea, 0.6); }
  c.translate(0, id === 'mr' ? 0.02 : -0.08); if (id === 'roble' || id === 'candela') { c.translate(0, 0.08); c.scale(0.9, 0.9); } ROSTROS[id](c, E); c.restore();
}
/** <cara-de quien="mr"></cara-de>: un retrato que se pinta solo donde se ponga. No se mueve ni gasta. */
/** alma: el dibujo de la marca, que es la cara del Alma de la fiesta. */
export function presentarCompania(alma = '') {
  if (typeof customElements === 'undefined' || customElements.get('cara-de')) return; customElements.define('cara-de', class extends HTMLElement {
    connectedCallback() { this.setAttribute('aria-hidden', 'true'); if (this.getAttribute('quien') === 'alma') { this.innerHTML = alma; return; } requestAnimationFrame(() => { const id = this.getAttribute('quien'); if (!this.isConnected || !ROSTROS[id]) return; const l = document.createElement('canvas'); const px = Math.round((this.clientWidth || 96) * Math.min(2.5, devicePixelRatio || 1)); l.width = l.height = px; const col = COMPANIA[id].col; pintarRetrato(l.getContext('2d'), id, px, { linea: '#1A1220', rasgo: '#1A1220', claro: '#FFF6E4', fondo: col, pinta: id === 'faro' ? '#E0533D' : col, piel: '#C98B52', brasa: '#FFD166', luz: '#FFF1CF', tinta: '#1A1220', traje: '#4A4368', W: 0.085, t: 1.3, b: 0.35 }); this.replaceChildren(l); }); }
  });
}
