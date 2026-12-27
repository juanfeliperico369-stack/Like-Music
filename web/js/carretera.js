// El cine de carretera: un paisaje que rueda con la canción mientras el carro anda. Está hecho para sentirse de reojo: sin caras, sin letra, sin historia que seguir y sin destellos. Los colores son los del sentimiento y la luz, la de la hora.
import { $, sinMover } from './base.js';
import { S } from './estado.js';
import { SENTIRES, sentidoDe } from './sentimiento.js';
import { nivelEn, pulsoDe, pulsoListo, vivoAhora } from './pulso.js';
import { R } from './reproductor.js';
import { enFoco, posFoco } from './puentes.js';

const hexC = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const junC = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
const rgbC = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${a})`;
/** Los colores del viaje: { cielo, borde, lejos, cerca, astro, noche }. El sentimiento pone el tono y la hora pone cuánta luz hay, para no encandilar. Pura. */
export function paletaViaje(sentir, hora) {
  const [bajo, alto] = (SENTIRES[sentir] || SENTIRES.libertad).luz.map((x) => (typeof x === 'string' ? hexC(x) : x)); const h = ((hora % 24) + 24) % 24; const dia = Math.max(0, Math.min(1, h < 12 ? (h - 5.2) / 1.6 : (18.8 - h) / 1.6)); const noche = 1 - dia; const luz = 0.3 + 0.5 * dia; const negro = [5, 8, 20];
  return { cielo: junC(negro, bajo, luz * 0.8), borde: junC(negro, junC(bajo, alto, 0.62), 0.5 + 0.3 * dia), lejos: junC(negro, bajo, 0.34 + 0.2 * dia), cerca: junC(negro, bajo, 0.05), astro: junC(alto, [255, 250, 238], 0.45), noche };
}
/** A dónde lleva cada sentimiento. */
const LUGARES = { ciudad: ['euforia', 'orgullo', 'deseo'], mar: ['calma', 'libertad', 'esperanza', 'alegria'], bosque: ['tristeza', 'miedo', 'nostalgia'] };
export const lugarViaje = (sentir) => Object.keys(LUGARES).find((k) => LUGARES[k].includes(sentir)) || 'sierra';
/** El filo de una montaña en un punto x del camino: de 0 a 1, siempre el mismo para el mismo lugar. Pura. */
export function filoEn(x, n = 0) { const p = (i) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); }; const capa_ = (q) => { const i = Math.floor(q); const f = q - i; const u = f * f * (3 - 2 * f); return p(i) * (1 - u) + p(i + 1) * u; }; return capa_(x) * 0.62 + capa_(x * 2.3 + 9) * 0.27 + capa_(x * 5.1 + 31) * 0.11; }
/** La luz nunca salta: sube y baja a lo sumo un tanto por segundo. Eso es lo que impide un destello. Pura. */
export const luzSuave = (va, quiere, dt) => va + Math.max(-0.5 * dt, Math.min(0.7 * dt, quiere - va));

let CA = null;
export const enCarretera = () => !!CA;
export function apagarCarretera() { if (!CA) return; cancelAnimationFrame(CA.raf); CA = null; }
/** Enciende el paisaje en su lienzo. Si ya rodaba, sigue por donde iba aunque la pantalla se haya vuelto a pintar. */
export function encenderCarretera() {
  const n = $('#carretera'); if (!n) return apagarCarretera(); if (CA) { CA.n = n; CA.c = n.getContext('2d', { alpha: false }); CA.w = 0; CA.sucio = true; return undefined; }
  CA = { n, c: n.getContext('2d', { alpha: false }), raf: 0, antes: 0, va: 0, luz: 0.3, aire: 0, golpe: 0, col: null, w: 0, h: 0, sucio: true };
  const paso = (t) => { if (!CA) return; if (!CA.n.isConnected) { apagarCarretera(); return; } CA.raf = requestAnimationFrame(paso); if (document.hidden || t - CA.antes < 32) return; const dt = Math.min(0.1, (t - (CA.antes || t)) / 1000); CA.antes = t; rodar(CA, dt); };
  CA.raf = requestAnimationFrame(paso); return undefined;
}
function rodar(a, dt) {
  const f = enFoco(); const suena = !!f?.suena; const quieto = sinMover(); const p = f?.tipo === 'local' ? R.cola[R.i] : null; const pulso = p ? pulsoListo(p) : null; if (p && !pulso && a.pide !== p.id) { a.pide = p.id; pulsoDe(p); }
  const x = !suena ? { g: 0, a: 0, m: 0 } : pulso ? nivelEn(pulso, posFoco()) : vivoAhora() || { g: 0.3, a: 0.2, m: 0.25 };
  a.luz = luzSuave(a.luz, suena ? 0.25 + x.g * 0.45 + (x.m || 0) * 0.3 : 0.15, dt); a.aire += ((x.a || 0) - a.aire) * Math.min(1, dt * 1.5); a.golpe += (x.g - a.golpe) * Math.min(1, dt * 3);
  const sen = f ? sentidoDe(f.k) : null; const e = sen?.e ?? 0.5; const quiere = suena && !quieto ? 0.045 + e * 0.05 + a.luz * 0.05 : 0; a.vel = (a.vel || 0) + (quiere - (a.vel || 0)) * Math.min(1, dt * 0.8); a.va += a.vel * dt;
  if (quieto && !a.sucio && a.clave === f?.k) return; a.clave = f?.k; a.sucio = false;
  // Al cambiar de lugar, el horizonte baja, cambia y vuelve a subir: nada aparece de golpe.
  const va = lugarViaje(sen?.a); a.lugar ||= va; const cambia = a.lugar !== va; a.sube = Math.max(0, Math.min(1, (a.sube ?? 1) + (cambia ? -dt : dt) * 0.45)); if (cambia && (a.sube <= 0 || quieto)) a.lugar = va; if (quieto) a.sube = 1;
  const d = new Date(); const meta = paletaViaje(sen?.a, d.getHours() + d.getMinutes() / 60); if (!a.col) a.col = meta; else for (const k of ['cielo', 'borde', 'lejos', 'cerca', 'astro']) a.col[k] = junC(a.col[k], meta[k], Math.min(1, dt * 0.35)); a.col.noche = meta.noche; pintarViaje(a);
}
/** Un cuadro del paisaje. */
export function pintarViaje(a) {
  const { c, n } = a; const w = Math.round((n.clientWidth || 400) * 0.75); const h = Math.round((n.clientHeight || 800) * 0.75); if (a.w !== w || a.h !== h) { n.width = w; n.height = h; a.w = w; a.h = h; }
  const { cielo, borde, lejos, cerca, astro, noche } = a.col; const L = a.luz; const suelo = h * 0.62; const g = c.createLinearGradient(0, 0, 0, suelo); g.addColorStop(0, rgbC(cielo)); g.addColorStop(0.55, rgbC(junC(cielo, borde, 0.35 + L * 0.2))); g.addColorStop(1, rgbC(junC(borde, astro, L * 0.28))); c.fillStyle = g; c.fillRect(0, 0, w, h);
  // Las estrellas no titilan con la música: casi no se mueven.
  if (noche > 0.05) { c.fillStyle = rgbC(astro, 0.55 * noche); for (let i = 0; i < 46; i++) { const x = (((filoEn(i * 7.3, 5) * 2.4 - a.va * 0.02) % 1) + 1) % 1; const y = filoEn(i * 3.9, 8) ** 1.6 * suelo * 0.8; const r = 0.6 + (i % 4) * 0.35; c.fillRect(x * w, y, r * 1.6, r * 1.6); } }
  const ax = w * 0.83; const ay = suelo * (0.36 + 0.04 * Math.sin(a.va * 0.3)); const R0 = Math.min(w, h) * 0.1; const halo = c.createRadialGradient(ax, ay, R0 * 0.6, ax, ay, R0 * (4 + L * 3)); halo.addColorStop(0, rgbC(astro, 0.22 + L * 0.2)); halo.addColorStop(1, rgbC(astro, 0)); c.fillStyle = halo; c.fillRect(0, 0, w, h); c.fillStyle = rgbC(astro, 0.85); c.beginPath(); c.arc(ax, ay, R0, 0, 7); c.fill();
  // Cuatro filas de horizonte. La de atrás casi no se mueve; la de adelante es la que da la sensación de ir andando.
  for (let k = 0; k < 4; k++) {
    const { lugar = 'sierra', sube = 1 } = a; const llano = lugar === 'mar' && k > 0 && k < 3; if (llano && k === 2) continue; const q = k / 3; const base = suelo + h * 0.13 * k * (lugar === 'mar' && k === 3 ? 1.12 : 1); const alto = h * (0.25 - 0.045 * k) * sube * (lugar === 'mar' ? 0.55 : lugar === 'ciudad' && k ? 0.5 : 1); const esc = 2.2 + k * 0.7; const corre = a.va * (0.35 + k * k * 0.75) + k * 17; const col = junC(junC(lejos, borde, (1 - q) * 0.4), cerca, q ** 0.8); const sitio = (x) => ((x - corre) / esc) * w;
    if (llano) {
      // El mar: la luz del astro se riega en el agua y las olas la mueven despacio.
      const y0 = suelo - h * 0.02; const ag = c.createLinearGradient(0, y0, 0, h); ag.addColorStop(0, rgbC(junC(borde, astro, 0.12 + L * 0.2))); ag.addColorStop(0.5, rgbC(lejos)); ag.addColorStop(1, rgbC(cerca)); c.fillStyle = ag; c.fillRect(0, y0, w, h - y0);
      for (let i = 0; i < 26; i++) { const z = (i + 0.5) / 26; const an = w * (0.03 + z * 0.22) * (0.5 + 0.5 * filoEn(a.va * 1.6 + i * 3.1, 40)); c.fillStyle = rgbC(astro, (0.34 - z * 0.26) * (0.5 + L)); c.fillRect(ax - an / 2 + Math.sin(a.va * 3 + i * 1.7) * w * 0.02 * z, y0 + z * z * (h - y0) * 0.8, an, Math.max(1.5, h * 0.004)); } continue;
    }
    c.beginPath(); c.moveTo(0, h); const filo = (x) => base - filoEn((x / w) * esc + corre, k) * alto; for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, filo(x)); c.lineTo(w + 8, h); c.closePath(); c.fillStyle = rgbC(col); c.fill();
    if (lugar === 'ciudad' && k && k < 3) {
      const paso = 0.13 - k * 0.012; const i0 = Math.floor(corre / paso) - 1; for (let i = i0; i < i0 + esc / paso + 3; i++) {
        const an = paso * (0.55 + 0.4 * filoEn(i * 3.3, k + 50)); const x = sitio(i * paso); const aw = (an / esc) * w; const ah = h * (0.05 + 0.2 * filoEn(i * 7.7, k + 60) ** 1.7) * sube; const y = base - alto * 0.45 - ah; c.fillStyle = rgbC(col); c.fillRect(x, y, aw, h * 0.3 + ah); if (noche < 0.25) continue; c.fillStyle = rgbC([255, 214, 140], (0.3 + a.aire * 0.35) * noche);
        for (let r = 0; r < 14; r++) for (let v = 0; v < 3; v++) { const yy = y + h * 0.012 * (r + 0.7); if (yy < y + ah && filoEn(i * 13 + r * 5.3 + v * 2.9, 70) > 0.6) c.fillRect(x + aw * (0.18 + v * 0.27), yy, Math.max(1.5, aw * 0.1), 2); }
      }
    }
    if (lugar === 'bosque' && k > 0) { const paso = 0.05 + (3 - k) * 0.006; const i0 = Math.floor(corre / paso) - 1; c.fillStyle = rgbC(col); for (let i = i0; i < i0 + esc / paso + 3; i++) { const s = filoEn(i * 4.1, k + 80); if (s < 0.3) continue; const x = sitio(i * paso + s * paso * 0.5); const y = base - filoEn(i * paso + s * paso * 0.5, k) * alto + 3; const ah = h * (0.03 + 0.055 * s) * (0.7 + k * 0.25) * sube; for (let m = 0; m < 3; m++) { const an = ah * (0.34 - m * 0.08); const yy = y - ah * m * 0.28; c.beginPath(); c.moveTo(x - an, yy); c.lineTo(x, yy - ah * 0.48); c.lineTo(x + an, yy); c.fill(); } } }
    if (k < 3) { const nb = c.createLinearGradient(0, base - alto * 0.3, 0, base + h * 0.12); nb.addColorStop(0, rgbC(borde, 0)); nb.addColorStop(1, rgbC(borde, 0.16 + L * 0.16)); c.fillStyle = nb; c.fillRect(0, base - alto * 0.3, w, h * 0.12 + alto * 0.3); }
    // Luces de casas en las laderas, como las de un valle de noche.
    if (lugar === 'sierra' && (k === 1 || k === 2) && noche > 0.3) { const paso = 0.115; const i0 = Math.floor(corre / paso); c.fillStyle = rgbC([255, 208, 130], (0.35 + a.aire * 0.4) * noche); for (let i = i0; i < i0 + esc / paso + 2; i++) { const s = filoEn(i * 5.7, k + 20); if (s < 0.45) continue; const y = base - filoEn(i * paso, k) * alto * (0.25 + 0.5 * filoEn(i * 2.1, 30 + k)); c.fillRect(sitio(i * paso), y, 2, 2); } }
  }
  // La vía: una sola línea que respira con el bajo.
  const y = h * 0.955; c.fillStyle = rgbC(astro, 0.16 + a.golpe * 0.3); const largo = w * 0.16; const off = ((a.va * 2.6 * w) % (largo * 2)); for (let x = -off; x < w; x += largo * 2) c.fillRect(x, y, largo, Math.max(2, h * 0.005));
}
export const conCarretera = () => S.ajustes.carretera !== false;
