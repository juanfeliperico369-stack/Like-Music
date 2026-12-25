// Siete escenas más, hechas de cosas que existen: un disco, agua, agujas, cinta, cuerdas, una ladera de noche y la aurora.
import { HACER, ESCENAS, TAU, semilla } from './escenas.js';
import { letraGrande, letraTexto } from './arte.js';
import { PASO } from './pulso.js';
import { reloj } from './base.js';

Object.assign(ESCENAS, {
  vinilo: { n: 'Vinilo', d: 'Los surcos son los de tu canción: donde suena fuerte, el surco se abre. Arrastra el disco para moverte por ella.', de: 'Un tocadiscos de 33⅓ vueltas por minuto, a velocidad real.' },
  agua: { n: 'Agua', d: 'Cada golpe cae como una gota y las ondas se cruzan de verdad. Toca para soltar las tuyas.', de: 'Parte de la cubeta de ondas, el experimento con que se enseña cómo viaja el sonido.' },
  agujas: { n: 'Agujas', d: 'Izquierda, los graves; derecha, los agudos. Las agujas tardan lo mismo que las de un equipo antiguo.', de: 'Parte del vúmetro de 1939: su aguja llega al 99 % en 300 milésimas.' },
  casete: { n: 'Casete', d: 'La cinta pasa de un carrete al otro y muestra cuánto queda. Arrastra para adelantar o devolver.', de: 'Homenaje al casete de 1963 y a grabar canciones de la radio.' },
  cuerdas: { n: 'Cuerdas', d: 'Doce cuerdas afinadas del grave al agudo. Vibran las que suenan. Pasa el dedo para rasgarlas.', de: 'Parte de las cuerdas que vibran solas en la viola de amor y el tiple.' },
  ladera: { n: 'Ladera', d: 'Una montaña llena de casas. Las luces se prenden con la música y tus escuchas dejan ventanas encendidas.', de: 'Homenaje a los barrios de ladera de las ciudades andinas, vistos de noche.' },
  aurora: { n: 'Aurora', d: 'Los agudos encienden las cortinas y los graves las mueven. Toca para que pase una estrella.', de: 'Parte de las auroras: viento solar que enciende el oxígeno a más de cien kilómetros de altura.' },
});
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const con = (s, a) => { const [r, g, b] = rgb(s); return `rgba(${r},${g},${b},${a})`; };
const largo = (t) => t.dur || (t.pulso ? t.pulso.n * PASO : 0);
/** ¿Cayó un golpe entre el cuadro anterior y este? Sin pulso medido, se nota porque el grave salta. */
const golpeador = () => { let antes = 0; let base = 0; let ultimo = 0; return (t) => { let si = false; if (t.pulso && t.suena) { const a = antes / PASO; const b = t.ms / PASO; if (b > a && b - a < 12) si = t.pulso.golpes.some((i) => i > a && i <= b); } else if (t.suena && t.g > base * 1.35 + 0.12 && t.ahora - ultimo > 170) si = true; base += (t.g - base) * 0.08; antes = t.ms; if (si) ultimo = t.ahora; return si; }; };

function hacerVinilo(o) {
  let disco = null; let llave = ''; let giro = 0; let antes = 0; let sujeta = null;
  const R = (w, h) => Math.min(w * 0.46, (h - 150) * 0.42); const centro = (w, h) => [w * 0.5, Math.max(74 + R(w, h) + 10, h * 0.47)];
  const grabar = (r, t) => {
    const z = Math.min(2, devicePixelRatio || 1); const L = document.createElement('canvas'); L.width = L.height = Math.ceil(r * 2 * z); const c = L.getContext('2d'); c.scale(z, z); c.translate(r, r);
    c.fillStyle = '#0b0b0d'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); const de = r * 0.955; const a = r * 0.42; const n = Math.floor((de - a) / 0.8);
    for (let i = 0; i < n; i++) { const q = i / n; let v = 0.35; if (t.pulso) { const j = Math.floor(q * t.pulso.n); let s = 0; for (let x = j; x < Math.min(t.pulso.n, j + 12); x++) s += t.pulso.g[x] * 0.6 + t.pulso.a[x] * 0.4; v = s / 12 / 255; } c.strokeStyle = `rgba(255,255,255,${(0.02 + v * 0.15 * (i % 2 ? 1 : 0.45)).toFixed(3)})`; c.lineWidth = 0.55; c.beginPath(); c.arc(0, 0, de - q * (de - a), 0, TAU); c.stroke(); }
    c.fillStyle = o.m[4]; c.beginPath(); c.arc(0, 0, r * 0.36, 0, TAU); c.fill(); c.fillStyle = o.m[3]; c.beginPath(); c.arc(0, 0, r * 0.36, Math.PI * 0.08, Math.PI * 0.92); c.fill(); c.strokeStyle = '#0003'; c.lineWidth = 1; for (const q of [0.345, 0.13]) { c.beginPath(); c.arc(0, 0, r * q, 0, TAU); c.stroke(); }
    c.fillStyle = o.m[0]; c.textAlign = 'center'; let tam = r * 0.11; c.font = `800 ${tam}px ${letraGrande()}`; while (tam > 7 && c.measureText(o.titulo).width > r * 0.56) { tam -= 1; c.font = `800 ${tam}px ${letraGrande()}`; } c.fillText(o.titulo, 0, -r * 0.16); c.font = `600 ${r * 0.045}px ${letraTexto()}`; c.fillText('33⅓', -r * 0.25, r * 0.01); c.fillText('LIKE MUSIC', 0, r * 0.27);
    c.fillStyle = '#0b0b0d'; c.beginPath(); c.arc(0, 0, r * 0.022, 0, TAU); c.fill(); return L;
  };
  return {
    arrastra: (x, y, w, h, ini, t) => { const [cx, cy] = centro(w, h); const a = Math.atan2(y - cy, x - cx); if (ini) { sujeta = { a, ms: t.ms }; return null; } let d = a - sujeta.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; sujeta.a = a; giro += d; sujeta.ms = Math.max(0, Math.min(largo(t) || 1e9, sujeta.ms + (d / TAU) * 9000)); return sujeta.ms; }, suelta() { sujeta = null; },
    pintar(c, w, h, t) {
      const dt = Math.min(80, t.ahora - (antes || t.ahora)); antes = t.ahora; if (t.suena && !sujeta && !t.quieto) giro += (dt / 1000) * (33.333 / 60) * TAU;
      const r = R(w, h); const [cx, cy] = centro(w, h); const q = `${r | 0}|${!!t.pulso}`; if (llave !== q) { llave = q; disco = grabar(r, t); }
      const f = c.createLinearGradient(0, 0, w, h); f.addColorStop(0, o.m[1]); f.addColorStop(1, o.m[0]); c.fillStyle = f; c.fillRect(0, 0, w, h);
      c.fillStyle = '#0007'; c.beginPath(); c.ellipse(cx + 6, cy + 12, r * 1.03, r * 1.03, 0, 0, TAU); c.fill(); c.fillStyle = '#26262b'; c.beginPath(); c.arc(cx, cy, r * 1.035, 0, TAU); c.fill();
      c.fillStyle = '#0006'; for (let i = 0; i < 90; i++) { const a = giro + (i / 90) * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * r * 1.018, cy + Math.sin(a) * r * 1.018, r * 0.007, 0, TAU); c.fill(); }
      c.save(); c.translate(cx, cy); c.rotate(giro); c.drawImage(disco, -r, -r, r * 2, r * 2); c.restore();
      // El brillo no gira con el disco: es el reflejo de la lámpara en los surcos.
      if (c.createConicGradient) { const b = c.createConicGradient(-0.5, cx, cy); for (const [p, a] of [[0, 0], [0.07, 0.2], [0.14, 0], [0.5, 0], [0.57, 0.16], [0.64, 0], [1, 0]]) b.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = b; c.beginPath(); c.arc(cx, cy, r * 0.96, 0, TAU); c.arc(cx, cy, r * 0.37, 0, TAU, true); c.fill(); }
      const d = largo(t); const q2 = d ? Math.min(1, t.ms / d) : 0; const pr = r * (0.94 - q2 * 0.5); const px = cx + r * 0.98; const py = cy - r * 0.86; const an = Math.PI * 0.21 + q2 * 0.16; const ax = cx + Math.cos(an) * pr; const ay = cy + Math.sin(an) * pr;
      const brazo = (dx, dy, color, g) => { c.strokeStyle = color; c.lineWidth = g; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + dx, py + dy); c.quadraticCurveTo(px + r * 0.1 + dx, cy + r * 0.2 + dy, ax + dx, ay + dy); c.stroke(); }; brazo(5, 9, '#0006', r * 0.035); brazo(0, 0, '#c9ccd2', r * 0.03); brazo(-1, -1, '#ffffffb0', r * 0.009);
      c.fillStyle = '#3a3b41'; c.beginPath(); c.arc(px, py, r * 0.12, 0, TAU); c.fill(); c.fillStyle = '#d9dbe0'; c.beginPath(); c.arc(px, py, r * 0.065, 0, TAU); c.fill(); c.save(); c.translate(ax, ay); c.rotate(an + 1.9); c.fillStyle = o.m[3]; c.fillRect(-r * 0.035, -r * 0.09, r * 0.07, r * 0.13); c.restore();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `600 17px ${letraTexto()}`; if (d) c.fillText(`${reloj(t.ms)} · ${reloj(d)}`, cx, Math.min(h - 34, cy + r * 1.03 + 44)); c.textAlign = 'start';
    },
  };
}

function hacerAgua(o) {
  let W = 0; let H = 0; let u; let v; let img; let L; const golpe = golpeador(); const az = semilla(`${o.k}agua`); const [A, B] = [rgb(o.m[0]), rgb(o.m[2])]; const C = rgb(o.m[4]); const luz = [];
  const gota = (x, y, f, r = 3) => { const gx = Math.floor(x * W); const gy = Math.floor(y * H); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = gx + i; const b = gy + j; const d = i * i + j * j; if (a > 1 && b > 1 && a < W - 2 && b < H - 2 && d <= r * r) u[b * W + a] -= f * (1 - d / (r * r + 1)); } };
  const mover = () => { for (let y = 1; y < H - 1; y++) for (let i = y * W + 1, z = i + W - 2; i < z; i++) v[i] = ((u[i - 1] + u[i + 1] + u[i - W] + u[i + W]) / 2 - v[i]) * 0.988; [u, v] = [v, u]; };
  return {
    toque(x, y, w, h) { if (u) gota(x / w, y / h, 1.6, 4); },
    pintar(c, w, h, t) {
      const nw = 150; const nh = Math.max(40, Math.round((nw * h) / w)); if (nh !== H) { W = nw; H = nh; u = new Float32Array(W * H); v = new Float32Array(W * H); L = document.createElement('canvas'); L.width = W; L.height = H; img = L.getContext('2d').createImageData(W, H); if (t.quieto) for (let i = 0; i < 5; i++) gota(az(), az(), 3); }
      if (golpe(t)) { const f = 1.6 + t.g * 3; gota(0.15 + az() * 0.7, 0.15 + az() * 0.7, f, 3); luz.push(1); } else if (t.suena && az() < t.a * 0.3) gota(az(), az(), 0.5 + t.a, 1); mover(); mover();
      const d = img.data; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; const p = u[i - 1] - u[i + 1]; const q = u[i - W] - u[i + W]; const s = p * 0.75 + q; const k = Math.max(0, Math.min(1, 0.3 + s * 1.1 + (1 - y / H) * 0.3)); const br = Math.max(0, Math.min(1, (s - 0.14) * 1.9)); const j = i * 4; for (let n = 0; n < 3; n++) d[j + n] = (A[n] + (B[n] - A[n]) * k) * (1 - br) + (C[n] * 0.55 + 115) * br; d[j + 3] = 255; }
      L.getContext('2d').putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(L, 1, 1, W - 2, H - 2, 0, 0, w, h);
    },
  };
}

function hacerAgujas(o) {
  const a = [0, 0]; const vel = [0, 0]; const pico = [0, 0]; let antes = 0;
  const reloj_ = (c, x, y, w, h, v, luz, nombre) => {
    const f = c.createLinearGradient(x, y, x, y + h); f.addColorStop(0, '#fff3cf'); f.addColorStop(1, '#f0cf87'); c.fillStyle = '#17120c'; c.beginPath(); c.roundRect(x - 10, y - 10, w + 20, h + 20, 16); c.fill(); c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill();
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 8); c.clip(); const l = c.createRadialGradient(x + w / 2, y + h * 1.1, 0, x + w / 2, y + h * 1.1, w * 0.8); l.addColorStop(0, `rgba(255,190,80,${0.35 + luz * 0.3})`); l.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = l; c.fillRect(x, y, w, h);
    const cx = x + w / 2; const cy = y + h * 1.12; const r = h * 0.86; const an = (q) => Math.PI * (1.255 + q * 0.49); c.lineWidth = 2; c.strokeStyle = '#221a10'; c.beginPath(); c.arc(cx, cy, r, an(0), an(0.72)); c.stroke(); c.strokeStyle = '#c4201d'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r, an(0.72), an(1)); c.stroke();
    for (const [q, s] of [[0, '−20'], [0.17, '−10'], [0.33, '−7'], [0.44, '−5'], [0.57, '−3'], [0.72, '0'], [0.86, '+2'], [1, '+3']]) { const [k, z] = [Math.cos(an(q)), Math.sin(an(q))]; c.strokeStyle = q > 0.7 ? '#c4201d' : '#221a10'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + k * r, cy + z * r); c.lineTo(cx + k * (r + h * 0.06), cy + z * (r + h * 0.06)); c.stroke(); c.fillStyle = q > 0.7 ? '#c4201d' : '#221a10'; c.font = `600 ${h * 0.075}px ${letraTexto()}`; c.textAlign = 'center'; c.fillText(s, cx + k * (r + h * 0.13), cy + z * (r + h * 0.13) + 4); }
    c.font = `800 ${h * 0.13}px ${letraGrande()}`; c.fillStyle = '#221a10'; c.fillText('VU', cx, y + h * 0.62); c.font = `600 ${h * 0.07}px ${letraTexto()}`; c.fillText(nombre, cx, y + h * 0.74);
    const q = an(Math.max(-0.02, Math.min(1.03, v))); for (const [dx, color, g] of [[4, '#0003', 3], [0, '#15100a', 2.4]]) { c.strokeStyle = color; c.lineWidth = g; c.beginPath(); c.moveTo(cx + dx, cy); c.lineTo(cx + dx + Math.cos(q) * (r + h * 0.03), cy + Math.sin(q) * (r + h * 0.03)); c.stroke(); }
    c.fillStyle = '#17120c'; c.beginPath(); c.arc(cx, cy, h * 0.24, 0, TAU); c.fill(); const v2 = c.createLinearGradient(x, y, x + w * 0.7, y + h); v2.addColorStop(0, '#ffffff66'); v2.addColorStop(0.28, '#ffffff10'); v2.addColorStop(0.3, '#ffffff00'); c.fillStyle = v2; c.fillRect(x, y, w, h); c.restore();
  };
  return {
    pintar(c, w, h, t) {
      const dt = Math.min(50, t.ahora - (antes || t.ahora)) / 1000; antes = t.ahora; const meta = [t.g ** 0.75 * 0.92, t.a ** 0.75 * 0.92];
      for (let i = 0; i < 2; i++) { for (let j = 0; j < 4; j++) { vel[i] += ((meta[i] - a[i]) * 190 - vel[i] * 22) * (dt / 4); a[i] += vel[i] * (dt / 4); } if (t.quieto) a[i] = 0.55; if (a[i] > 0.74) pico[i] = 1; pico[i] = Math.max(0, pico[i] - dt * 1.6); }
      const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, o.m[1]); f.addColorStop(1, o.m[0]); c.fillStyle = f; c.fillRect(0, 0, w, h); const lado = w > h; const an = lado ? Math.min(w * 0.42, h * 0.8) : Math.min(w * 0.86, (h - 190) / 2 / 0.6); const al = an * 0.58; const y0 = lado ? (h - al) / 2 : 74 + (h - 130 - al * 2 - 46) / 2;
      [0, 1].forEach((i) => { const x = lado ? w / 2 + (i ? 20 : -an - 20) : (w - an) / 2; const y = lado ? y0 : y0 + i * (al + 46); reloj_(c, x, y, an, al, a[i], t.suena ? (i ? t.a : t.g) : 0, i ? 'AGUDOS' : 'GRAVES'); c.fillStyle = pico[i] ? `rgba(255,50,40,${0.3 + pico[i] * 0.7})` : '#3a1512'; c.beginPath(); c.arc(x + an - 22, y + 22, 7, 0, TAU); c.fill(); if (pico[i] > 0.5) { c.fillStyle = 'rgba(255,60,50,.25)'; c.beginPath(); c.arc(x + an - 22, y + 22, 15, 0, TAU); c.fill(); } }); c.textAlign = 'start';
    },
  };
}

function hacerCasete(o) {
  let g1 = 0; let g2 = 0; let antes = 0; let inicio = null;
  return {
    arrastra: (x, y, w, h, ini, t) => { if (ini) { inicio = { x, ms: t.ms }; return null; } const d = largo(t) || 240000; return Math.max(0, Math.min(d, inicio.ms + ((x - inicio.x) / w) * d * 0.5)); }, suelta() { inicio = null; },
    pintar(c, w, h, t) {
      const dt = Math.min(80, t.ahora - (antes || t.ahora)) / 1000; antes = t.ahora; const d = largo(t); const q = d ? Math.min(1, t.ms / d) : 0.3; const f = c.createLinearGradient(0, 0, w, h); f.addColorStop(0, o.m[1]); f.addColorStop(1, o.m[0]); c.fillStyle = f; c.fillRect(0, 0, w, h);
      const an = Math.min(w * 0.92, (h - 150) * 1.4, 760); const al = an * 0.64; const x = (w - an) / 2; const y = 64 + (h - 110 - al) / 2; const u = an / 100;
      c.fillStyle = '#0006'; c.beginPath(); c.roundRect(x + 5, y + 12, an, al, u * 3); c.fill(); const p = c.createLinearGradient(x, y, x, y + al); p.addColorStop(0, '#34353b'); p.addColorStop(1, '#1c1c20'); c.fillStyle = p; c.beginPath(); c.roundRect(x, y, an, al, u * 3); c.fill(); c.strokeStyle = '#ffffff24'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#f5efe0'; c.beginPath(); c.roundRect(x + u * 6, y + u * 5, u * 88, u * 41, u * 2); c.fill(); c.fillStyle = o.m[4]; c.fillRect(x + u * 6, y + u * 34, u * 88, u * 5); c.fillStyle = o.m[3]; c.fillRect(x + u * 6, y + u * 39, u * 88, u * 4);
      c.fillStyle = '#23222a'; c.textAlign = 'left'; let tam = u * 7; do { c.font = `700 ${tam}px ${letraGrande()}`; tam -= 1; } while (tam > 9 && c.measureText(o.titulo).width > u * 72); c.fillText(o.titulo, x + u * 19, y + u * 14.5); c.strokeStyle = '#23222a44'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + u * 19, y + u * 17); c.lineTo(x + u * 90, y + u * 17); c.stroke(); c.font = `800 ${u * 8}px ${letraGrande()}`; c.fillText('A', x + u * 9.5, y + u * 14.5);
      const vy = y + u * 28; c.fillStyle = '#0d0d10'; c.beginPath(); c.roundRect(x + u * 21, vy - u * 9, u * 58, u * 18, u * 9); c.fill(); c.save(); c.beginPath(); c.roundRect(x + u * 21, vy - u * 9, u * 58, u * 18, u * 9); c.clip();
      // El área de cinta se conserva: lo que pierde un carrete lo gana el otro.
      const r0 = 6.5; const rm = 21; const area = (z) => Math.sqrt(r0 * r0 + (rm * rm - r0 * r0) * z); const r1 = area(1 - q); const r2 = area(q); if (t.suena && !t.quieto) { g1 -= (dt * 13) / r1; g2 -= (dt * 13) / r2; } if (inicio) { g1 = q * 40; g2 = q * 40; }
      for (const [cx, r] of [[31, r1], [69, r2]]) { const z = c.createRadialGradient(x + u * cx, vy, 0, x + u * cx, vy, u * r); z.addColorStop(0, '#54382a'); z.addColorStop(0.9, '#3b241a'); z.addColorStop(1, '#6b4a38'); c.fillStyle = z; c.beginPath(); c.arc(x + u * cx, vy, u * r, 0, TAU); c.fill(); c.strokeStyle = '#0002'; c.lineWidth = 1; for (let i = 8; i < r; i += 1.4) { c.beginPath(); c.arc(x + u * cx, vy, u * i, 0, TAU); c.stroke(); } } c.restore();
      for (const [cx, g] of [[31, g1], [69, g2]]) { c.fillStyle = '#f2f2f0'; c.beginPath(); c.arc(x + u * cx, vy, u * 5.4, 0, TAU); c.fill(); c.fillStyle = '#17171a'; c.beginPath(); c.arc(x + u * cx, vy, u * 3.9, 0, TAU); c.fill(); c.fillStyle = '#f2f2f0'; for (let i = 0; i < 6; i++) { c.save(); c.translate(x + u * cx, vy); c.rotate(g + (i / 6) * TAU); c.fillRect(-u * 0.6, -u * 4.4, u * 1.2, u * 1.9); c.restore(); } }
      c.fillStyle = '#2a2a2f'; c.beginPath(); c.moveTo(x + u * 20, y + al); c.lineTo(x + u * 24, y + u * 50); c.lineTo(x + u * 76, y + u * 50); c.lineTo(x + u * 80, y + al); c.fill(); c.fillStyle = '#0b0b0d'; for (const [k, r] of [[30, 1.8], [42, 1.3], [58, 1.3], [70, 1.8]]) { c.beginPath(); c.arc(x + u * k, y + u * 58, u * r, 0, TAU); c.fill(); } for (const [k, z] of [[3, 3], [97, 3], [3, 61], [97, 61]]) { c.fillStyle = '#6b6c73'; c.beginPath(); c.arc(x + u * k, y + u * z, u * 1.2, 0, TAU); c.fill(); c.strokeStyle = '#1c1c20'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + u * (k - 0.8), y + u * z); c.lineTo(x + u * (k + 0.8), y + u * z); c.stroke(); }
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `600 17px ${letraTexto()}`; if (d) c.fillText(`${reloj(t.ms)} · ${reloj(d)}`, w / 2, y + al + 40); c.textAlign = 'start';
    },
  };
}

function hacerCuerdas(o) {
  const N = 12; const e = new Float32Array(N); const golpe = golpeador(); let antesX = null; let previo = 0;
  return {
    toque(x, y, w, h) { const i = Math.floor((x / w) * N); if (antesX !== null && Math.abs(i - antesX) < N) for (let j = Math.min(i, antesX); j <= Math.max(i, antesX); j++) if (j >= 0 && j < N) e[j] = Math.max(e[j], 1); antesX = i; }, suelta() { antesX = null; },
    pintar(c, w, h, t) {
      const dt = Math.min(60, t.ahora - (previo || t.ahora)) / 1000; previo = t.ahora; const pega = golpe(t); const f = c.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#3a2214'); f.addColorStop(0.5, '#6d4426'); f.addColorStop(1, '#3a2214'); c.fillStyle = f; c.fillRect(0, 0, w, h);
      c.globalAlpha = 0.13; c.strokeStyle = '#1a0d05'; c.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = (i / 46) * w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 14 * Math.sin(i), h * 0.3, x - 12 * Math.cos(i * 1.7), h * 0.7, x + 8 * Math.sin(i * 2.3), h); c.stroke(); } c.globalAlpha = 1;
      const bx = w / 2; const by = h * 0.5; const br = Math.min(w * 0.36, h * 0.24); c.fillStyle = '#120a05'; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); for (const [k, g, s] of [[1.05, 6, o.m[4]], [1.13, 2, '#e8c98f'], [1.18, 5, o.m[3]], [1.24, 2, '#e8c98f']]) { c.strokeStyle = s; c.lineWidth = g; c.beginPath(); c.arc(bx, by, br * k, 0, TAU); c.stroke(); }
      c.fillStyle = '#241309'; c.fillRect(0, h - 96, w, 26); c.fillStyle = '#efe6d2'; c.fillRect(0, h - 100, w, 5); c.fillRect(0, 66, w, 5);
      for (let i = 0; i < N; i++) {
        const q = i / (N - 1); const b = t.b ? t.b[Math.min(15, Math.round(q * 15))] : q < 0.5 ? t.g * (1 - q * 0.8) * (pega ? 1.4 : 0.7) : t.a * (0.4 + q * 0.7); if (t.suena) e[i] = Math.max(e[i], Math.min(1, b)); if (t.quieto) e[i] = 0.4; const am = e[i] * (9 - q * 4); e[i] *= Math.exp(-dt * (2.2 + q * 2)); const x = ((i + 0.5) / N) * w; const g = 4.6 - q * 3.4; const y0 = 69; const y1 = h - 98; const fase = t.ahora / 1000 * (26 + q * 60);
        // Una cuerda que vibra se ve como un huso: se pinta el recorrido y encima la cuerda.
        if (am > 0.4) { c.fillStyle = con(i % 2 ? o.m[3] : o.m[4], 0.3); c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + am * 2, (y0 + y1) / 2, x, y1); c.quadraticCurveTo(x - am * 2, (y0 + y1) / 2, x, y0); c.fill(); } const d = Math.sin(fase) * am * 2;
        c.strokeStyle = '#0006'; c.lineWidth = g; c.beginPath(); c.moveTo(x + 3, y0); c.quadraticCurveTo(x + 3 + d, (y0 + y1) / 2, x + 3, y1); c.stroke(); c.strokeStyle = i < 5 ? '#d8b06a' : '#f3f3f0'; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + d, (y0 + y1) / 2, x, y1); c.stroke(); if (i < 5) { c.setLineDash([1.4, 1.4]); c.strokeStyle = '#7a5626'; c.stroke(); c.setLineDash([]); }
      }
    },
  };
}

function hacerLadera(o) {
  let casas = null; let llave = ''; const golpe = golpeador(); let onda = null; let lunaY = 0;
  const armar = (w, h) => {
    const az = semilla(`${o.k}ladera`); const l = []; const [p1, p2] = [az() * 6, az() * 6]; const cresta = (x) => h * (0.3 + 0.09 * Math.sin(x / w * 3.1 + p1) + 0.05 * Math.sin(x / w * 7.3 + p2)); const filas = Math.floor(h / 19);
    for (let f = 0; f < filas; f++) { const y = h * 0.24 + (f / filas) * h * 0.8; const z = 0.55 + (f / filas) * 0.95; for (let x = -10 + az() * 14; x < w + 10; ) { const an = (13 + az() * 15) * z; const al = (11 + az() * 12) * z; if (y > cresta(x) + 12 && az() > 0.07) { const v = []; const nv = an > 20 ? 2 : 1; for (let i = 0; i < nv; i++) v.push([(i + 0.5) / nv, az(), az()]); l.push({ x, y: y + az() * 7, an, al, v, tono: az(), techo: az() < 0.4, q: x / w, alto: (y - h * 0.24) / (h * 0.8) }); } x += an + 1 + az() * 4 * z; } }
    const orden = l.flatMap((k) => k.v).sort((a, b) => a[2] - b[2]); orden.slice(0, Math.min(o.veces, orden.length * 0.5)).forEach((v) => { v.push(1); }); return { l, cresta };
  };
  return {
    toque(x, y) { onda = { x, y, t: performance.now() }; },
    pintar(c, w, h, t) {
      const q = `${w | 0}|${h | 0}`; if (q !== llave) { llave = q; casas = armar(w, h); } if (golpe(t)) lunaY = 1; lunaY *= 0.94;
      const f = c.createLinearGradient(0, 0, 0, h * 0.6); f.addColorStop(0, o.m[0]); f.addColorStop(1, o.m[2]); c.fillStyle = f; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffffb0'; const az = semilla('cielo'); for (let i = 0; i < 60; i++) { const s = 0.5 + az() * 0.9; c.globalAlpha = 0.25 + az() * 0.6; c.fillRect(az() * w, az() * h * 0.32, s, s); } c.globalAlpha = 1;
      const lx = w * 0.78; const ly = h * 0.15; const r = Math.min(w, h) * 0.055; const g = c.createRadialGradient(lx, ly, r * 0.8, lx, ly, r * (3 + lunaY * 2)); g.addColorStop(0, '#fff3cf55'); g.addColorStop(1, '#fff3cf00'); c.fillStyle = g; c.fillRect(0, 0, w, h * 0.5); c.fillStyle = '#fbf1d3'; c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.fill(); c.fillStyle = '#0000000f'; for (const [a, b, z] of [[-0.3, -0.2, 0.22], [0.25, 0.2, 0.3], [0.1, -0.45, 0.14]]) { c.beginPath(); c.arc(lx + a * r, ly + b * r, z * r, 0, TAU); c.fill(); }
      c.fillStyle = '#0a0c14'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, casas.cresta(x)); c.lineTo(w, h); c.fill();
      const bv = (z) => (t.b ? t.b[Math.min(15, Math.floor(z * 16))] : z < 0.5 ? t.g * (1 - z * 0.7) : t.a * (0.5 + z * 0.6)); const TONOS = ['#3b2a26', '#2c3140', '#40332a', '#27383a']; const tO = onda ? (t.ahora - onda.t) / 1000 : 9; const calor = ['#ffd27a', '#ffb44d', '#fff0c9', o.m[3]];
      for (const k of casas.l) { c.fillStyle = TONOS[Math.floor(k.tono * 4)]; c.fillRect(k.x, k.y - k.al, k.an, k.al + 14); c.fillStyle = '#0005'; c.fillRect(k.x + k.an * 0.8, k.y - k.al, k.an * 0.2, k.al + 14); if (k.techo) { c.fillStyle = '#5a2f24'; c.beginPath(); c.moveTo(k.x - 1, k.y - k.al); c.lineTo(k.x + k.an / 2, k.y - k.al - k.an * 0.22); c.lineTo(k.x + k.an + 1, k.y - k.al); c.fill(); }
        for (const v of k.v) { let b = Math.max(0, bv(k.q) * 1.5 - (1 - k.alto) * 0.45 - v[1] * 0.75) * 2.2; if (v[3]) b = Math.max(b, 0.75); if (tO < 1.6) { const d = Math.hypot(k.x - onda.x, k.y - onda.y); b = Math.max(b, 1 - Math.abs(d - tO * 420) / 60); } const s = k.an * (k.v.length > 1 ? 0.2 : 0.3); const vx = k.x + k.an * v[0] - s / 2; const vy = k.y - k.al * 0.7; c.fillStyle = '#11131a'; c.fillRect(vx, vy, s, s * 1.25); if (b > 0.05) { b = Math.min(1, b); c.globalAlpha = b; c.fillStyle = calor[Math.floor(v[2] * 4)]; c.fillRect(vx, vy, s, s * 1.25); c.globalAlpha = b * 0.16; c.beginPath(); c.arc(vx + s / 2, vy + s / 2, s * 1.9, 0, TAU); c.fill(); c.globalAlpha = 1; } } }
    },
  };
}

function hacerAurora(o) {
  const az = semilla(`${o.k}aurora`); const est = Array.from({ length: 150 }, () => [az(), az() * 0.75, 0.4 + az() * 1.3, az() * 6]); const picos = Array.from({ length: 14 }, () => az()); const fugaces = []; let fase = az() * 50; let previo = 0; let sg = 0; let sa = 0; const cols = [o.m[3], '#3DF5A6', o.m[4]];
  return {
    toque(x, y, w, h) { if (!fugaces.length || performance.now() - fugaces.at(-1).t > 160) fugaces.push({ x: x / w, y: y / h, t: performance.now() }); },
    pintar(c, w, h, t) {
      const dt = Math.min(60, t.ahora - (previo || t.ahora)) / 1000; previo = t.ahora; sg += (t.g - sg) * Math.min(1, dt * 5); sa += (t.a - sa) * Math.min(1, dt * 6); if (!t.quieto) fase += dt * (0.12 + sg * 0.75);
      const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#03060f'); f.addColorStop(0.75, '#0a1830'); f.addColorStop(1, '#132a3f'); c.fillStyle = f; c.fillRect(0, 0, w, h); for (const [x, y, r, p] of est) { c.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t.ahora / 1400 + p)); c.fillStyle = '#fff'; c.fillRect(x * w, y * h, r, r); } c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
      const paso = Math.max(3, w / 130); cols.forEach((col, k) => { const [r, g, b] = rgb(col); for (let x = 0; x < w; x += paso) { const u = x / w; const p = Math.sin(u * 4.2 + fase + k * 2.1) * 0.5 + Math.sin(u * 9.7 - fase * 1.3 + k) * 0.25 + Math.sin(u * 23 + fase * 2.1 + k * 5) * 0.09; const y = h * (0.4 + k * 0.07 + p * (0.09 + sg * 0.08)); const al = h * (0.2 + 0.13 * Math.sin(u * 31 + fase * 3 + k) + sa * 0.26); const br = (0.16 + sa * 0.42) * (0.55 + 0.45 * Math.sin(u * 47 - fase * 4 + k * 3)) * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.02)); if (br <= 0.004) continue; const z = c.createLinearGradient(0, y - al, 0, y + h * 0.03); z.addColorStop(0, `rgba(${r},${g},${b},0)`); z.addColorStop(0.75, `rgba(${r},${g},${b},${br.toFixed(3)})`); z.addColorStop(0.95, `rgba(${(r + 255) >> 1},255,${(b + 200) >> 1},${(br * 1.2).toFixed(3)})`); z.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = z; c.fillRect(x, y - al, paso + 0.6, al + h * 0.03); } });
      for (let i = fugaces.length - 1; i >= 0; i--) { const s = fugaces[i]; const e = (t.ahora - s.t) / 900; if (e > 1) { fugaces.splice(i, 1); continue; } const x = s.x * w + e * w * 0.45; const y = s.y * h + e * h * 0.16; const z = c.createLinearGradient(x - w * 0.16, y - h * 0.057, x, y); z.addColorStop(0, '#fff0'); z.addColorStop(1, `rgba(255,255,255,${1 - e})`); c.strokeStyle = z; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * 0.16, y - h * 0.057); c.lineTo(x, y); c.stroke(); }
      c.globalCompositeOperation = 'source-over'; const lago = h * 0.82; c.fillStyle = '#050a14'; c.beginPath(); c.moveTo(0, lago); picos.forEach((p, i) => c.lineTo((i / 13) * w, lago - h * (0.03 + p * 0.11))); c.lineTo(w, lago); c.fill();
      // El lago refleja el cielo, más oscuro y partido por el viento.
      c.save(); c.beginPath(); c.rect(0, lago, w, h - lago); c.clip(); c.fillStyle = '#061222'; c.fillRect(0, lago, w, h); c.globalAlpha = 0.42; const z = c.getTransform().a; for (let y = 0; y < h - lago; y += 4) c.drawImage(c.canvas, 0, (lago - y * 3.1 - 4) * z, w * z, 4 * z, Math.sin(y * 0.5 + fase * 4) * (1 + sg * 5), lago + y, w, 4.5); c.restore(); c.globalAlpha = 1;
    },
  };
}
Object.assign(HACER, { vinilo: hacerVinilo, agua: hacerAgua, agujas: hacerAgujas, casete: hacerCasete, cuerdas: hacerCuerdas, ladera: hacerLadera, aurora: hacerAurora });
