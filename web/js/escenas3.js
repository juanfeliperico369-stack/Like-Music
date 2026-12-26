// Escenas para estar adentro: un concierto, una ventana con lluvia, una fogata, el mar de noche, un bosque, el cielo y la órbita.
import { HACER, ESCENAS, semilla } from './escenas.js';
import { golpeador } from './pulso.js';
import { crearLente } from './lente.js';

const ADENTRO = {
  viaje: { n: 'Viaje', d: 'Cada parte de la canción te lleva a otro lugar: lo tranquilo al agua, lo fuerte al concierto. La misma canción hace siempre el mismo viaje.', de: 'Lo poco conocido: una canción se reconoce mejor por sus cambios que por su comienzo. Aquí cada cambio es una parada.' },
  carretera: { n: 'Carretera', d: 'Vas de copiloto en una carretera de noche. La energía de la música es la velocidad y los golpes encienden los postes. Toca para hacer cambio de luces.', de: 'Lo poco conocido: las luces naranja de las carreteras son de sodio, y con ellas casi no se distinguen los colores.' },
  concierto: { n: 'Concierto', d: 'Estás entre el público. Los focos y la gente siguen la música. Mueve el celular para mirar alrededor y toca para encender celulares.', de: 'Lo poco conocido: el humo de los conciertos es para la luz. Sin él, un rayo no se ve de lado.' },
  lluvia: { n: 'Lluvia', d: 'Una ventana de noche frente a la ciudad. Las luces laten con los golpes. Limpia el vidrio con el dedo.', de: 'Lo poco conocido: cada gota es un lente y muestra la ciudad al revés. Aquí también.' },
  fogata: { n: 'Fogata', d: 'El bajo levanta la llama y los golpes sueltan chispas. Toca un lado para soplar.', de: 'Lo poco conocido: el amarillo del fuego es hollín encendido; al enfriarse se vuelve rojo.' },
  mar: { n: 'Mar', d: 'El bajo mueve las olas y los golpes encienden el agua. Toca el mar para que brille. El bote llega a la otra orilla cuando termina la canción.', de: 'Parte del plancton que brilla cuando algo lo mueve. En Colombia se ve cerca de Barú, en noches oscuras.' },
  bosque: { n: 'Bosque', d: 'Luciérnagas entre la niebla. Cada una prende a su ritmo hasta que un golpe las pone de acuerdo. Toca para despertarlas.', de: 'Lo poco conocido: hay luciérnagas que de verdad se sincronizan y prenden miles a la vez.' },
  vuelo: { n: 'Vuelo', d: 'Sobre un mar de nubes al amanecer. La energía es la velocidad y el sol sube con la canción. Toca una nube para abrir un claro.', de: 'Lo poco conocido: una nube blanca y liviana pesa cientos de toneladas. Flota porque el agua va repartida en gotas diminutas.' },
  orbita: { n: 'Órbita', d: 'La Tierra de noche desde una estación. El bajo levanta la aurora y los golpes encienden tormentas. Amanece cuando termina la canción.', de: 'Lo poco conocido: desde la estación espacial se ven unos dieciséis amaneceres cada día.' },
};
Object.assign(ESCENAS, ADENTRO);
export const CON_LENTE = Object.keys(ADENTRO);
const aLuz = (s) => [1, 3, 5].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 1.6);

/** Lo que comparten todas: el tiempo que corre con la música, los golpes que se apagan y los últimos toques. */
function hacerAdentro(n, o, propio = {}) {
  const az = semilla(o.k + n); const lente = crearLente(n); const golpe = golpeador(); const N = az(); const C = o.m.map(aLuz); const toques = []; let antes = 0; let T = N * 60; let g = 0; let a = 0; let b = 0; const I = [0, 0];
  return {
    suelta() { propio.suelta?.(); }, soltar() { lente.soltar(); },
    toque(x, y, w, h, t) { propio.toque?.(x, y, w, h); const u = toques.at(-1); if (u && performance.now() - u.t < 220) return; toques.push({ x: x / w, y: 1 - y / h, t: performance.now() }); if (toques.length > 4) toques.shift(); },
    pintar(c, w, h, t) {
      const dt = Math.min(70, t.ahora - (antes || t.ahora)) / 1000; antes = t.ahora; const pega = golpe(t); if (pega) b = 1; else b *= Math.exp(-dt * 4.2);
      g += (t.g - g) * Math.min(1, dt * (t.g > g ? 16 : 5)); a += (t.a - a) * Math.min(1, dt * 9); if (!t.quieto) T += dt * (t.suena ? 1 : 0.35); if (t.quieto) { g = 0.55; a = 0.4; b = 0.35; } I[0] += ((t.ix || 0) - I[0]) * Math.min(1, dt * 7); I[1] += ((t.iy || 0) - I[1]) * Math.min(1, dt * 7);
      const P = new Float32Array(16); toques.forEach((x, i) => P.set([x.x, x.y, (t.ahora - x.t) / 1000, 1], i * 4)); const extra = propio.cada?.({ w, h, dt, pega, t, g }) || {}; const largo_ = t.dur || (t.pulso ? t.pulso.n * 50 : 0);
      const v = { T: T % 3600, G: g, A: a, B: b, Q: largo_ ? Math.min(1, t.ms / largo_) : 0.5, N, V: extra.V || 0, D: extra.D || 0, I, P, C0: C[0], C1: C[1], C2: C[2], C3: C[3], C4: C[4] };
      if (!lente.pintar(c, w, h, t.ahora, v, extra.dibujos, t.nitido || (t.quieto && c.canvas.width >= 1000))) { c.fillStyle = o.m[0]; c.fillRect(0, 0, w, h); if (!propio.aviso) { propio.aviso = true; o.sinLente?.(); } }
    },
  };
}
const hacerFogata = (o) => hacerAdentro('fogata', o);
const hacerMar = (o) => hacerAdentro('mar', o);
const hacerBosque = (o) => hacerAdentro('bosque', o);
const hacerOrbita = (o) => hacerAdentro('orbita', o);
/** Se avanza más rápido cuando la música tiene más energía, sin saltos. */
function hacerCarretera(o, n = 'carretera') { let D = semilla(o.k + 'via')() * 4000; let v = 14; return hacerAdentro(n, o, { cada: ({ dt, t, g }) => { v += ((t.suena ? 15 + g * 24 : 7) - v) * Math.min(1, dt * 0.6); if (!t.quieto) D += v * dt; return { D: D % 60000 }; } }); }
/** Destello blanco del concierto y relámpago de la lluvia: máximo uno cada varios segundos, para no molestar a quien es sensible a la luz. */
const destello = (cada, umbral) => { let v = 0; let ultimo = 0; return ({ dt, pega, t, g }) => { v *= Math.exp(-dt * 5); if (pega && g > umbral && t.ahora - ultimo > cada) { ultimo = t.ahora; v = 1; } return v; }; };
function hacerConcierto(o) { const luz = destello(5000, 0.72); return hacerAdentro('concierto', o, { cada: (x) => ({ V: luz(x) }) }); }

/** La ciudad de la ventana, inventada para cada canción: a la izquierda nítida, a la derecha como se ve por el vidrio empañado. */
function ciudad(o) {
  const n_ = 'ciudad';   const L = document.createElement('canvas'); const S_ = 640; L.width = S_ * 2; L.height = S_; const c = L.getContext('2d'); const az = semilla(o.k + n_); const [, m1, m2, m3, m4] = o.m;
  const f = c.createLinearGradient(0, 0, 0, S_); f.addColorStop(0, '#070a16'); f.addColorStop(0.45, m1); f.addColorStop(0.62, '#2a2433'); f.addColorStop(1, '#08080c'); c.fillStyle = f; c.fillRect(0, 0, S_, S_); const CALOR = ['#ffd38a', '#ffe9c4', '#ffb35c', '#cfe3ff', m4];
  for (let z = 0; z < 3; z++) for (let x = -20; x < S_; ) { const an = 34 + az() * 46 + z * 10; const al = (150 + az() * 190) * (1 - z * 0.24); const y = S_ * (0.7 + z * 0.06) - al; c.fillStyle = ['#141624', '#0e101b', '#090a12'][z]; c.fillRect(x, y, an, S_); c.save(); c.globalAlpha = 0.5 + z * 0.22; for (let j = y + 9; j < S_ * 0.76; j += 11) for (let i = x + 6; i < x + an - 8; i += 10) if (az() < 0.36) { c.fillStyle = CALOR[Math.floor(az() * 4)]; c.globalAlpha = (0.35 + az() * 0.65) * (0.55 + z * 0.22); c.fillRect(i, j, 5, 6); } c.restore(); if (az() < 0.4) { c.fillStyle = '#ff4030'; c.beginPath(); c.arc(x + an / 2, y - 3, 2.6, 0, Math.PI * 2); c.fill(); } x += an + az() * 10; }
  c.globalCompositeOperation = 'lighter'; const foco = (x, y, r, col, k) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(0.5, `${col}${k}`); q.addColorStop(1, `${col}00`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const luces = []; for (let i = 0; i < 44; i++) { const y = S_ * (0.7 + az() ** 1.4 * 0.27); luces.push([az() * S_, y, 6 + (y / S_ - 0.68) * 74 * (0.5 + az() * 0.8), ['#ffb35c', '#ffcf8f', '#ff5a3c', '#fff0d0', m3, m4, m3][Math.floor(az() * 7)]]); } for (const [x, y, r, col] of luces) { foco(x, y, r, col, '55'); c.globalAlpha = 0.35; foco(x, Math.min(S_, y + r * 2.6), r * 1.3, col, '22'); c.globalAlpha = 1; }
  // Letreros de neón con los colores de la canción.
  for (let i = 0; i < 3; i++) { const x = 40 + az() * 520; const y = S_ * (0.42 + az() * 0.2); const col = i % 2 ? m3 : m4; c.globalAlpha = 0.5; foco(x + 14, y + 40, 90, col, '30'); c.globalAlpha = 1; c.fillStyle = col; c.fillRect(x, y, 7, 78); c.fillRect(x + 15, y + 6, 14, 10); c.fillRect(x + 15, y + 26, 14, 10); c.fillRect(x + 15, y + 46, 14, 10); } c.globalCompositeOperation = 'source-over';
  // Empañado: la misma ciudad reducida varias veces, con cada luz convertida en un disco como la ve una cámara desenfocada.
  const p = document.createElement('canvas'); let lado = S_; let de = L; for (const k of [160, 40]) { const q = document.createElement('canvas'); q.width = q.height = k; const g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(de, 0, 0, lado, lado, 0, 0, k, k); de = q; lado = k; } p.width = p.height = 160; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(de, 0, 0, 160, 160); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(p, S_, 0, S_, S_);
  c.save(); c.beginPath(); c.rect(S_, 0, S_, S_); c.clip(); c.globalCompositeOperation = 'lighter'; for (const [x, y, r, col] of luces) { c.globalAlpha = 0.2; c.fillStyle = col; c.beginPath(); c.arc(S_ + x, y - 10, r * 1.15 + 8, 0, Math.PI * 2); c.fill(); c.globalAlpha = 0.16; c.strokeStyle = col; c.lineWidth = 2; c.stroke(); } c.restore(); return L;
}
function hacerLluvia(o) {
  const luz = destello(14000, 0.7); const X1 = { lienzo: ciudad(o), v: 1 }; const mano = document.createElement('canvas'); mano.width = 96; mano.height = 192; const m = mano.getContext('2d'); m.fillStyle = '#000'; m.fillRect(0, 0, 96, 192); const X2 = { lienzo: mano, v: 1 }; let antesM = null; let seca = 0; let hubo = false;
  return hacerAdentro('lluvia', o, {
    suelta() { antesM = null; },
    toque(x, y, w, h) { const a = [(x / w) * 96, (y / h) * 192]; const de = antesM || [a[0] - 0.1, a[1]]; m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineWidth = 12; m.shadowColor = '#fff'; m.shadowBlur = 5; m.beginPath(); m.moveTo(...de); m.lineTo(...a); m.stroke(); m.shadowBlur = 0; antesM = a; X2.v++; hubo = true; seca = 0; },
    cada(x) { seca += x.dt; if (hubo && seca > 0.35) { seca = 0; m.fillStyle = 'rgba(0,0,0,.022)'; m.fillRect(0, 0, 96, 192); X2.v++; } return { V: luz(x), dibujos: { X1, X2 } }; },
  });
}
Object.assign(HACER, { concierto: hacerConcierto, lluvia: hacerLluvia, fogata: hacerFogata, mar: hacerMar, carretera: hacerCarretera, bosque: hacerBosque, orbita: hacerOrbita, vuelo: (o) => hacerCarretera(o, 'vuelo') });
