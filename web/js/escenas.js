// Escenas: cuatro maneras de interpretar la canción que suena. Dibujo propio en un lienzo, movido por el pulso medido del archivo.
import { AHORRO, NITIDEZ, RITMO } from './lente.js';
import { huella, num, sinMover } from './base.js';
import { mineralDe, letraGrande, letraTexto } from './arte.js';
import { nivelEn, vivoAhora } from './pulso.js';
import { PASO } from './medida.js';
import { rige } from './acceso.js';
import { MIRADA } from './inmersion.js';
import { crearDedos } from './dedos.js';

export const ESCENAS = {
  arena: { n: 'Arena', d: 'Cada canción hace vibrar una placa y la arena busca las líneas quietas. Los granos de otro color son tus escuchas. Toca para esparcirla.', de: 'Parte de las figuras acústicas de Ernst Chladni, de 1787: arena sobre una placa que vibra.' },
  partitura: { n: 'Partitura', d: 'La canción escrita con formas: abajo los golpes graves, arriba los agudos, en el centro la fuerza. Arrastra para moverte por ella.', de: 'Parte de las partituras gráficas y de escucha del siglo XX, como las de Cornelius Cardew y Rainer Wehinger.' },
  pico: { n: 'Picó', d: 'Una torre de parlantes pintada para tu canción. Los conos se mueven con el sonido. Toca para gritar cuántas veces va.', de: 'Homenaje a los picós del Caribe colombiano: parlantes enormes, pintura neón y brillo.' },
  luz: { n: 'Luz', d: 'Toca la pantalla y pinta con luz mientras suena. Tu gesto queda guardado en este dispositivo y vuelve cuando pongas la canción otra vez.', de: 'Parte del Lumigraph de Oskar Fischinger, un instrumento de luz que se tocaba con las manos.' },
};
export const TAU = Math.PI * 2;
export const semilla = (s) => { let h = huella(s); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return h / 4294967296; }; };

/** Placa cuadrada: onda estacionaria de modo (n, m). Es cero en las líneas donde la arena descansa. */
export const placa = (x, y, n, m) => Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
export const MODOS = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7], [5, 6], [4, 7]];

const LADO = 96;
/** La placa ocupa la pantalla: deja libres los botones de arriba y el aviso de abajo. */
const caja = (w, h) => [16, 70, w - 32, Math.max(60, h - 112)];
function hacerArena(o) {
  const az = semilla(o.k); const total = 4200; const mios = Math.min(o.veces, 2100); const g = new Float32Array(total * 2); for (let i = 0; i < g.length; i++) g[i] = az();
  const campo = new Float32Array(LADO * LADO); const giro = Math.floor(az() * MODOS.length); let modo = -1; let desde = 0;
  const poner = (m) => { modo = m; const [a, b] = MODOS[m]; for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) campo[j * LADO + i] = Math.abs(placa(i / (LADO - 1), j / (LADO - 1), a, b)); };
  const mover = (fuerza) => { for (let i = 0; i < total; i++) { const x = g[i * 2]; const y = g[i * 2 + 1]; const f = campo[Math.min(LADO - 1, Math.floor(y * LADO)) * LADO + Math.min(LADO - 1, Math.floor(x * LADO))]; const s = f * fuerza; let nx = x + (az() - 0.5) * s; let ny = y + (az() - 0.5) * s; if (nx < 0) nx = -nx; if (nx > 1) nx = 2 - nx; if (ny < 0) ny = -ny; if (ny > 1) ny = 2 - ny; g[i * 2] = nx; g[i * 2 + 1] = ny; } };
  poner(giro); for (let i = 0; i < 260; i++) mover(0.07);
  return {
    toque(x, y, w, h) { const [x0, y0, lx, ly] = caja(w, h); const cx = (x - x0) / lx; const cy = (y - y0) / ly; for (let i = 0; i < total; i++) { const dx = g[i * 2] - cx; const dy = g[i * 2 + 1] - cy; const d = Math.hypot(dx, dy) || 0.001; if (d < 0.22) { const e = (0.22 - d) * 0.9; g[i * 2] = Math.min(1, Math.max(0, g[i * 2] + (dx / d) * e)); g[i * 2 + 1] = Math.min(1, Math.max(0, g[i * 2 + 1] + (dy / d) * e)); } } },
    pintar(c, w, h, t) {
      // Sonido más agudo, figura más compleja: igual que en una placa de verdad. Sin pulso medido, cambia con el tiempo de la canción.
      if (t.ms < desde) desde = 0;
      if (t.suena && t.ms - desde > 7000) { desde = t.ms; const p = t.pulso; let q; if (p) { const i = Math.floor(t.ms / PASO); let sg = 1; let sa = 1; for (let j = i; j < Math.min(p.n, i + 120); j++) { sg += p.g[j]; sa += p.a[j]; } q = Math.floor((sa / (sa + sg)) * MODOS.length); if (q === modo) q = (q + 1) % MODOS.length; } else q = (modo + 5) % MODOS.length; poner(Math.min(MODOS.length - 1, q)); }
      if (t.suena || t.quieto) mover(t.pulso ? 0.012 + t.g * 0.075 : 0.03);
      const [x0, y0, lx, ly] = caja(w, h); const r = Math.max(1.1, Math.sqrt(lx * ly) / 330);
      c.fillStyle = o.m[0]; c.fillRect(0, 0, w, h); c.fillStyle = '#0008'; c.beginPath(); c.roundRect(x0 - 5, y0, lx + 14, ly + 16, 14); c.fill();
      // Metal cepillado: luz que cruza en diagonal, borde claro arriba y tornillo en el centro.
      const f = c.createLinearGradient(x0, y0, x0 + lx, y0 + ly); f.addColorStop(0, o.m[1]); f.addColorStop(0.35, o.m[0]); f.addColorStop(0.55, o.m[1]); f.addColorStop(1, o.m[0]); c.fillStyle = f; c.beginPath(); c.roundRect(x0 - 8, y0 - 8, lx + 16, ly + 16, 14); c.fill(); c.strokeStyle = '#ffffff30'; c.lineWidth = 1.5; c.stroke();
      for (const [de, a, color, k, s] of [[0, total, '#0009', 1.1, r * 1.1], [mios, total, o.m[3], 1, 0], [0, mios, o.m[4], 1.45, 0], [0, total, '#ffffff90', 0.4, -r * 0.35]]) { c.fillStyle = color; c.beginPath(); for (let i = de; i < a; i++) { const x = x0 + g[i * 2] * lx + s; const y = y0 + g[i * 2 + 1] * ly + s; c.moveTo(x + r * k, y); c.arc(x, y, r * k, 0, TAU); } c.fill(); }
    },
  };
}

/** Un tramo de partitura en una caja. La usan la escena y el cartel. */
function trazarPartitura(c, p, m, x0, y0, w, h, i0, i1) {
  const ex = w / (i1 - i0); const medio = y0 + h * 0.46; const de = Math.max(0, Math.floor(i0)); const a = Math.min(p.n, Math.ceil(i1)); if (de >= a) return;
  c.fillStyle = m[2]; c.beginPath(); c.moveTo(x0 + (de - i0) * ex, medio);
  const fuerza = (i) => { let s = 0; let q = 0; for (let j = Math.max(0, i - 3); j <= Math.min(p.n - 1, i + 3); j++) { s += p.g[j] * 0.55 + p.a[j] * 0.45; q++; } return (s / q / 255) * h * 0.13 + 1; };
  for (let i = de; i < a; i += 2) c.lineTo(x0 + (i - i0) * ex, medio - fuerza(i)); for (let i = a - 1; i >= de; i -= 2) c.lineTo(x0 + (i - i0) * ex, medio + fuerza(i)); c.fill();
  c.strokeStyle = m[3]; c.lineWidth = Math.max(1.2, Math.min(3.5, ex * 1.3)); c.lineCap = 'round'; c.beginPath();
  for (let i = de; i < a; i++) { const v = p.a[i] / 255; if (v > 0.34 && v >= (p.a[i - 1] || 0) / 255 && v >= (p.a[i + 1] || 0) / 255) { const x = x0 + (i - i0) * ex; const y = y0 + h * (0.3 - v * 0.2); c.moveTo(x, y); c.lineTo(x, y + h * 0.13 * v); } } c.stroke();
  c.fillStyle = m[4];
  for (const i of p.golpes) { if (i < de - 6 || i > a) continue; const v = p.g[i] / 255; c.beginPath(); c.arc(x0 + (i - i0) * ex, y0 + h * 0.76, h * (0.01 + v * v * 0.03), 0, TAU); c.fill(); }
}
function hacerPartitura(o) {
  return {
    mueve: true,
    pintar(c, w, h, t) {
      c.fillStyle = o.m[0]; c.fillRect(0, 0, w, h); if (!t.pulso) return;
      const ventana = (w > h ? 14000 : 8000) / PASO; const x = w * 0.32; const i0 = t.ms / PASO - ventana * 0.32;
      trazarPartitura(c, t.pulso, o.m, 0, h * 0.12, w, h * 0.72, i0, i0 + ventana);
      c.fillStyle = o.m[0]; c.globalAlpha = 0.5; c.fillRect(0, 0, x, h); c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(x - 1, h * 0.12, 2, h * 0.72);
      const q = 10 + t.g * 16; c.beginPath(); c.arc(x, h * 0.12 + h * 0.72 * 0.46, q, 0, TAU); c.fill();
    },
  };
}

function hacerPico(o) {
  const az = semilla(`${o.k}picó`); const puntas = 14 + Math.floor(az() * 5) * 2; const gritos = []; let giro = az() * TAU; let antes = 0; let cola = 0;
  const cono = (c, x, y, r, e, color) => {
    c.fillStyle = o.m[1]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = r * 0.09; c.strokeStyle = color; c.beginPath(); c.arc(x, y, r * 0.93, 0, TAU); c.stroke();
    const k = 1 + e * 0.13; c.fillStyle = o.m[2]; c.beginPath(); c.arc(x, y, r * 0.72 * k, 0, TAU); c.fill(); c.fillStyle = o.m[0]; c.beginPath(); c.arc(x, y, r * 0.56 * k, 0, TAU); c.fill(); c.fillStyle = color; c.beginPath(); c.arc(x, y, r * 0.27 * (1 + e * 0.3), 0, TAU); c.fill();
  };
  return {
    toque(x, y) { gritos.push({ x, y, t: performance.now(), s: o.veces ? `¡Van ${num(o.veces)}!` : '¡Primera vez!' }); if (gritos.length > 6) gritos.shift(); },
    pintar(c, w, h, t) {
      const dt = Math.min(60, t.ahora - (antes || t.ahora)); antes = t.ahora; cola = Math.max(t.g, cola - dt / 420); if (t.suena) giro += dt * (0.00006 + t.g * 0.0005);
      c.fillStyle = o.m[0]; c.fillRect(0, 0, w, h); const cx = w / 2; const cy = h * 0.6; const R = Math.hypot(w, h);
      c.fillStyle = o.m[1]; for (let i = 0; i < puntas; i += 2) { const a = giro + (i / puntas) * TAU; const b = giro + ((i + 1) / puntas) * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); c.fill(); }
      const an = Math.min(w * 0.9, h * 0.62); const al = Math.min(h * 0.66, an * 1.25); const x0 = cx - an / 2; const y0 = h * 0.95 - al;
      c.fillStyle = o.m[0]; c.strokeStyle = o.m[3]; c.lineWidth = 5; c.beginPath(); c.roundRect(x0, y0, an, al, 20); c.fill(); c.stroke();
      const r1 = an * 0.33; cono(c, cx, y0 + al - r1 - an * 0.06, r1, cola, o.m[4]);
      const alto = al - r1 * 2 - an * 0.1; const r2 = Math.min(an * 0.15, alto * 0.4); const yb = y0 + alto * 0.56; cono(c, x0 + an * 0.22, yb, r2, cola * 0.7, o.m[3]); cono(c, x0 + an * 0.78, yb, r2, cola * 0.7, o.m[3]);
      for (const k of [0.42, 0.58]) cono(c, x0 + an * k, yb, r2 * 0.42, t.a, o.m[4]);
      // El nombre, pintado en la frente del picó: relleno y contorno que se corre con el bajo.
      const techo = y0 - 64; const lineas = []; let tam = Math.min(w * 0.24, 150); const cabe = () => { c.font = `900 ${tam}px ${letraGrande()}`; lineas.length = 0; let l = ''; for (const p of o.titulo.toUpperCase().split(' ')) { const s = l ? `${l} ${p}` : p; if (l && c.measureText(s).width > w * 0.9) { lineas.push(l); l = p; } else l = s; } lineas.push(l); return lineas.every((s) => c.measureText(s).width <= w * 0.9) && lineas.length * tam * 0.95 <= techo - 12; };
      while (!cabe() && tam > 20) tam -= 4;
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let y = 64 + (techo - lineas.length * tam * 0.95) / 2 + tam * 0.78; const d = tam * (0.05 + cola * 0.05);
      for (const s of lineas) { c.fillStyle = o.m[4]; c.fillText(s, cx + d, y + d); c.lineWidth = tam * 0.09; c.strokeStyle = o.m[0]; c.strokeText(s, cx, y); c.fillStyle = o.m[3]; c.fillText(s, cx, y); y += tam * 0.95; }
      for (let i = gritos.length - 1; i >= 0; i--) { const q = gritos[i]; const e = (t.ahora - q.t) / 1100; if (e > 1) { gritos.splice(i, 1); continue; } const z = w * (0.1 + 0.07 * Math.sqrt(e)); c.globalAlpha = Math.min(1, (1 - e) * 2.4); c.font = `900 ${z}px ${letraGrande()}`; const an2 = c.measureText(q.s).width / 2; const gx = Math.min(w - an2 - 8, Math.max(an2 + 8, q.x)); c.lineWidth = z * 0.2; c.strokeStyle = o.m[0]; c.strokeText(q.s, gx, q.y - e * 60); c.fillStyle = '#fff'; c.fillText(q.s, gx, q.y - e * 60); c.globalAlpha = 1; }
      c.textAlign = 'start';
    },
  };
}

export const TOPE_LUZ = 4000;
function hacerLuz(o) {
  // gesto: [ms, x, y] con x e y entre 0 y 1. Se ordena por tiempo para poder volver a tocarlo.
  const gesto = o.gesto; const vivos = []; let antes = 0; let i = 0; const lejos = 900;
  const nacer = (x, y, ajeno) => { vivos.push({ x, y, v: 1, ajeno }); if (vivos.length > 260) vivos.shift(); };
  // De un color a su contrario dando la vuelta por el círculo: mezclarlos derecho daría gris.
  const tono = (s) => { const [r, g, b] = [1, 3, 5].map((j) => parseInt(s.slice(j, j + 2), 16) / 255); const M = Math.max(r, g, b); const d = M - Math.min(r, g, b) || 1; return (M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 % 360; };
  const t0 = tono(o.m[3]); const giroTono = ((tono(o.m[4]) - t0 + 540) % 360) - 180; const mezclar = (y) => `${(t0 + giroTono * y + 360) % 360},95%,58%`;
  return {
    luz: true,
    toque(x, y, w, h, t) { const px = x / w; const py = y / h; nacer(px, py, false); if (t.suena && gesto.length < TOPE_LUZ) { const p = [Math.round(t.ms), +px.toFixed(3), +py.toFixed(3)]; let j = gesto.length; while (j && gesto[j - 1][0] > p[0]) j--; gesto.splice(j, 0, p); if (j <= i) i++; o.alGrabar(); } },
    borrar() { gesto.length = 0; vivos.length = 0; i = 0; },
    pintar(c, w, h, t) {
      const dt = Math.min(80, t.ahora - (antes || t.ahora)); antes = t.ahora;
      if (i && gesto[i - 1]?.[0] > t.ms + 60) i = 0; if (gesto[i] && t.ms - gesto[i][0] > lejos) while (gesto[i] && gesto[i][0] < t.ms) i++;
      if (t.suena) while (gesto[i] && gesto[i][0] <= t.ms) { nacer(gesto[i][1], gesto[i][2], true); i++; }
      if (t.quieto) for (const g of gesto) if (vivos.length < 200) vivos.push({ x: g[1], y: g[2], v: 0.6, ajeno: true });
      c.fillStyle = o.m[0]; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'lighter'; const base = Math.min(w, h);
      for (let j = vivos.length - 1; j >= 0; j--) { const p = vivos[j]; if (!t.quieto) p.v -= dt / (p.ajeno ? 1900 : 2600); if (p.v <= 0) { vivos.splice(j, 1); continue; } const r = base * (0.05 + (1 - p.v) * 0.12 + t.g * 0.05); const x = p.x * w; const y = p.y * h; const col = mezclar(p.y); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `hsla(${col},${(p.v * (0.22 + t.a * 0.2)).toFixed(3)})`); g.addColorStop(1, `hsla(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
      c.globalCompositeOperation = 'source-over';
    },
  };
}
export const HACER = { arena: hacerArena, partitura: hacerPartitura, pico: hacerPico, luz: hacerLuz };

let activa = null; let fino_ = 1; // cuánta resolución aguanta este aparato, de 0,5 a 1
export const escenaActiva = () => activa;
/** Una foto de lo que se ve ahora, para pasar de una canción a otra sin corte. */
export function fotoEscena() { const l = activa?.lienzo; if (!l?.isConnected || !l.width) return null; const r = document.createElement('canvas'); const z = Math.min(1, 1100 / Math.max(l.width, l.height)); r.width = Math.max(1, Math.round(l.width * z)); r.height = Math.max(1, Math.round(l.height * z)); r.getContext('2d').drawImage(l, 0, 0, r.width, r.height); return r; }
export function cerrarEscena() { if (!activa) return; cancelAnimationFrame(activa.raf); activa.medida.disconnect(); activa.e.soltar?.(); activa.dejar?.(); activa = null; }
/** Monta una escena en un lienzo. leer() devuelve { ms, suena }. */
export function abrirEscena(lienzo, id, { k, titulo, veces, gesto = [], leer, buscar, alGrabar = () => {}, dejar, alTocar, alLlegar, sinLente, desde = null, ...mas }) {
  let agarrada = false;
  cerrarEscena(); fino_ = Math.min(1, fino_ * 1.12); RITMO.ms = 10.5; let conLente = false; const o = { ...mas, k, titulo, veces, gesto, alGrabar, sinLente, alLlegar, m: mineralDe(k) }; const liso = rige('liso'); const suave = { g: 0, a: 0, t: 0 }; const e = HACER[id](o); const dedos = e.arrastra || e.mueve || id === 'luz' ? null : crearDedos(o.m); const c = lienzo.getContext('2d'); let w = 1; let h = 1; const quieto = sinMover();
  const ajustar = () => { const r = lienzo.getBoundingClientRect(); w = r.width || 1; h = r.height || 1; const z = Math.min(2.5, devicePixelRatio || 1, Math.sqrt((AHORRO.si ? 1100000 : NITIDEZ.maxima ? 3400000 : 2300000) / (w * h))) * (conLente ? 1 : fino_); lienzo.width = Math.round(w * z); lienzo.height = Math.round(h * z); c.setTransform(z, 0, 0, z, 0, 0); };
  const medida = new ResizeObserver(ajustar); medida.observe(lienzo); ajustar();
  // Cuando dibuja el lente, él mismo cuida la fluidez; aquí se cuidan las demás. Si la mayoría de los cuadros llegan tarde, el lienzo se achica un paso. Un tropiezo suelto no cuenta.
  let van = -20; let tarde = 0; const cuidar = (d) => { if (conLente || ++van <= 0) return; if (d > 27) tarde++; if (van < 40) return; if (tarde > 24 && fino_ > 0.5) { fino_ = Math.max(0.5, fino_ * 0.8); ajustar(); van = -10; } else van = 0; tarde = 0; };
  // Al cambiar de canción, la escena vieja se queda un momento encima y se deshace hacia adelante: nunca hay un corte a negro.
  const T_PASO = 1500; let paso0 = 0; const dejarla = (q) => { const s = q * q * (3 - 2 * q); c.save(); c.globalAlpha = 1 - s; c.translate(w / 2, h / 2); c.scale(1 + s * 0.6, 1 + s * 0.6); c.drawImage(desde, -w / 2, -h / 2, w, h); c.restore(); }; if (desde) dejarla(0);
  const yo = { id, k, e, o, lienzo, medida, dejar, pulso: null, raf: 0, dibujar: (g, an, al) => { const x = { ...estado(performance.now()), quieto: true }; e.pintar(g, an, al, x); o.velo?.pintar(g, an, al, x); } };
  const estado = (ahora) => { const { ms, suena, dur = 0 } = leer(); const v = suena && (!yo.pulso || yo.pulso.oida) ? vivoAhora() : null; const q = v || (suena ? nivelEn(yo.pulso, ms) : { g: 0, a: 0 }); const r = { ms, dur, suena, ahora, pulso: yo.pulso, quieto, ix: MIRADA.x + (dedos?.ix || 0), iy: MIRADA.y + (dedos?.iy || 0), ...q }; if (!liso) return r;
    // Sin golpes de luz: los niveles se mueven tan despacio que no alcanzan a parpadear.
    const paso_ = Math.min(1, Math.max(0, ahora - suave.t) / 1400); suave.t = ahora; suave.g += (q.g - suave.g) * paso_; suave.a += (q.a - suave.a) * paso_; return { ...r, liso, g: suave.g, a: suave.a, b: q.b && q.b.map(() => suave.g) }; };
  let previo = 0; const paso = (ahora) => { yo.raf = requestAnimationFrame(paso); if (document.hidden || yo.pausa || ahora - previo < (quieto ? 500 : AHORRO.si ? 28 : RITMO.ms)) return; if (!conLente && ahora - RITMO.lente < 200) { conLente = true; if (fino_ < 1) ajustar(); } if (previo && !quieto && !AHORRO.si && ahora - previo < 400) cuidar(ahora - previo); previo = ahora; const t = estado(ahora); e.pintar(c, w, h, t); o.velo?.pintar(c, w, h, t, e.golpe || 0); dedos?.pintar(c, w, h, t, e.golpe); if (desde) { paso0 ||= ahora; const q = (ahora - paso0) / T_PASO; if (q >= 1 || quieto) desde = null; else dejarla(q); } yo.alPaso?.(t); }; yo.raf = requestAnimationFrame(paso);
  let agarre = null; let toque = null; const donde = (ev) => { const r = lienzo.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  lienzo.onpointerdown = (ev) => { lienzo.setPointerCapture(ev.pointerId); const [x, y] = donde(ev); toque = o.velo?.toque(x / w, y / h, h / w) ? null : { x, y, t: ev.timeStamp }; dedos?.baja(x, y, w, h); if (e.arrastra) { agarrada = true; e.arrastra(x, y, w, h, true, estado(performance.now())); } else if (e.mueve) agarre = { x, ms: leer().ms }; else e.toque?.(x, y, w, h, estado(performance.now())); };
  lienzo.onpointermove = (ev) => { if (!lienzo.hasPointerCapture(ev.pointerId)) return; const [x, y] = donde(ev); dedos?.mueve(x, y, w, h); if (toque && Math.hypot(x - toque.x, y - toque.y) > 12) toque = null; if (agarrada) { const ms = e.arrastra(x, y, w, h, false, estado(performance.now())); if (ms !== null) buscar(ms); } else if (agarre) buscar(Math.max(0, agarre.ms - ((x - agarre.x) / w) * (w > h ? 14000 : 8000))); else if (id !== 'pico') o.velo?.toque(x / w, y / h, h / w, true), e.toque?.(x, y, w, h, estado(performance.now())); };
  lienzo.onpointerup = lienzo.onpointercancel = (ev) => { if (toque && ev.type === 'pointerup' && ev.timeStamp - toque.t < 320) alTocar?.(); toque = null; agarre = null; agarrada = false; dedos?.sube(); e.suelta?.(); };
  return activa = yo;
}

/** Cartel 1080×1350 de la escena: la partitura completa en renglones, o el instante que se ve en las demás. */
export async function cartelEscena({ titulo, artista }) {
  const { id, o, pulso, dibujar } = activa; const L = document.createElement('canvas'); L.width = 1080; L.height = 1350; const c = L.getContext('2d'); c.fillStyle = o.m[0]; c.fillRect(0, 0, 1080, 1350);
  if (id === 'partitura' && pulso) { const f = 6; const por = pulso.n / f; for (let i = 0; i < f; i++) trazarPartitura(c, pulso, o.m, 70, 60 + i * 172, 940, 165, i * por, (i + 1) * por); } else { const T = document.createElement('canvas'); T.width = 1080; T.height = 1090; dibujar(T.getContext('2d'), 1080, 1090); c.drawImage(T, 0, 0); }
  c.fillStyle = '#fff'; let z = 84; do { c.font = `800 ${z}px ${letraGrande()}`; z -= 4; } while (z > 30 && c.measureText(titulo).width > 940); c.fillText(titulo, 70, 1195);
  c.fillStyle = '#ffffffc9'; c.font = `500 36px ${letraTexto()}`; c.fillText(artista.slice(0, 46), 70, 1250); c.fillText(`${ESCENAS[id].n}, Like Music`, 70, 1300);
  return new Promise((ok) => L.toBlob(ok, 'image/png'));
}
