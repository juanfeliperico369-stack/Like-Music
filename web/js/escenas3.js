// Escenas para estar adentro: un concierto, una ventana con lluvia, una fogata, el mar de noche, un bosque, el cielo y la órbita.
import { $ } from './base.js';
import { HACER, ESCENAS, semilla } from './escenas.js';
import { compasero, detallista, golpeador } from './pulso.js';
import { intensas } from './acceso.js';
import { crearLente } from './lente.js';

const ADENTRO = {
  viaje: { n: 'Viaje', d: 'La app aprende la canción y le arma su camino: lugares, bailes, actores y cambios en el golpe. Pide «Otra toma» y lo cuenta de otra manera.', de: 'Lo poco conocido: una canción se reconoce mejor por sus cambios que por su comienzo. Aquí cada cambio es una parada.' },
  carretera: { n: 'Carretera', d: 'Vas de copiloto en una carretera de noche. La energía de la música es la velocidad y los golpes encienden los postes. Toca para hacer cambio de luces.', de: 'Lo poco conocido: las luces naranja de las carreteras son de sodio, y con ellas casi no se distinguen los colores.' },
  concierto: { n: 'Concierto', d: 'Estás entre el público. Los focos y la gente siguen la música. Mueve el celular para mirar alrededor y toca para encender celulares.', de: 'Lo poco conocido: el humo de los conciertos es para la luz. Sin él, un rayo no se ve de lado.' },
  tunel: { n: 'Túnel', d: 'Aros de luz que cruzas justo en cada golpe; el primero de cada compás es el más grueso. Cuando la canción toma aire se ve la salida, y al reventar sales a la luz.', de: 'Lo poco conocido: el cerebro anticipa el golpe. Por eso se siente mejor llegar al aro a tiempo que verlo prender después.' },
  ciudad: { n: 'Ciudad', d: 'Una avenida mojada a la velocidad de la canción. Los postes pasan en el golpe, y hay torres que se llenan hasta donde llega la música.', de: 'Lo poco conocido: en el cine mojan las calles antes de filmar de noche. El asfalto seco se traga la luz.' },
  vitral: { n: 'Vitral', d: 'Vidrios de colores que se repiten en espejo. Cada parte de la canción arma otro rosetón, y cada golpe lo cruza de adentro hacia afuera.', de: 'Lo poco conocido: el azul de los vitrales góticos salía del cobalto, y el rojo era una capa finísima de cobre sobre vidrio claro. Todo rojo era casi negro.' },
  lluvia: { n: 'Lluvia', d: 'Una ventana de noche frente a la ciudad. Las luces laten con los golpes. Limpia el vidrio con el dedo.', de: 'Lo poco conocido: cada gota es un lente y muestra la ciudad al revés. Aquí también.' },
  fogata: { n: 'Fogata', d: 'El bajo levanta la llama y los golpes sueltan chispas. Toca un lado para soplar.', de: 'Lo poco conocido: el amarillo del fuego es hollín encendido; al enfriarse se vuelve rojo.' },
  mar: { n: 'Mar', d: 'El bajo mueve las olas y los golpes encienden el agua. Toca el mar para que brille. El bote llega a la otra orilla cuando termina la canción.', de: 'Parte del plancton que brilla cuando algo lo mueve. En Colombia se ve cerca de Barú, en noches oscuras.' },
  bosque: { n: 'Bosque', d: 'Luciérnagas entre la niebla. Cada una prende a su ritmo hasta que un golpe las pone de acuerdo. Toca para despertarlas.', de: 'Lo poco conocido: hay luciérnagas que de verdad se sincronizan y prenden miles a la vez.' },
  vuelo: { n: 'Vuelo', d: 'Sobre un mar de nubes al amanecer. La energía es la velocidad y el sol sube con la canción. Toca una nube para abrir un claro.', de: 'Lo poco conocido: una nube blanca y liviana pesa cientos de toneladas. Flota porque el agua va repartida en gotas diminutas.' },
  voyager: { n: 'Voyager', d: 'Acompañas a la sonda que lleva música grabada en oro. Pasa por Júpiter, Saturno y Neptuno, y al final de la canción sale al espacio entre las estrellas.', de: 'Lo poco conocido: el 18 de noviembre de 2026 la Voyager 1 quedó a un día luz de aquí. En su disco van Bach, Chuck Berry y un canto navajo.' },
  nebulosa: { n: 'Nebulosa', d: 'Nubes de gas que respiran con el bajo. Cada platillo prende estrellas y cada estallido, una supernova.', de: 'Lo poco conocido: el gas de una nebulosa es más tenue que el mejor vacío de un laboratorio. Se ve porque mide años luz.' },
  umbral: { n: 'Umbral', d: 'Un corredor de luz que se abre a los lados, hacia donde no hay mapa. La velocidad es la energía de la canción.', de: 'Lo poco conocido: en 1968 este efecto se hacía cuadro a cuadro, moviendo la cámara frente a una ranura de luz. Un solo cuadro tomaba minutos.' },
  aceite: { n: 'Aceite', d: 'Colores líquidos que se funden y se separan, como en los conciertos psicodélicos. La nota que suena escoge el color.', de: 'Lo poco conocido: en los sesenta esto se hacía en vivo, con aceite, agua y tintes entre dos vidrios de reloj sobre un proyector.' },
  nada: { n: 'La nada', d: 'Casi todo es oscuridad. Una sola luz respira y cada golpe la hace ondular. Para las canciones que piden silencio.', de: 'Lo poco conocido: en una sala sin ningún eco la gente termina oyendo su propio corazón.' },
  seda: { n: 'Seda', d: 'Una tela tibia que se pliega con el bajo y brilla con la voz. Para lo lento y lo cercano.', de: 'Lo poco conocido: la seda brilla porque su hilo es triangular y parte la luz como un prisma.' },
  pasillo: { n: 'Pasillo', d: 'Un corredor con la luz mala. Cuando la canción toma aire, alguien se acerca.', de: 'Lo poco conocido: en el cine de miedo el susto lo hace el silencio de antes, no el ruido.' },
  orbita: { n: 'Órbita', d: 'La Tierra de noche desde una estación. El bajo levanta la aurora y los golpes encienden tormentas. Amanece cuando termina la canción.', de: 'Lo poco conocido: desde la estación espacial se ven unos dieciséis amaneceres cada día.' },
  aurora: { n: 'Aurora', d: 'Cortinas de luz sobre un lago helado. El bajo las ondula, los agudos las vuelven hilos y cada golpe les enciende el borde. Toca el cielo para moverlas.', de: 'Lo poco conocido: el verde y el rojo salen del mismo oxígeno. A cien kilómetros brilla verde; más arriba, donde casi no hay aire, le alcanza el tiempo para brillar rojo.' },
  medusas: { n: 'Medusas', d: 'Bajo el agua, entre medusas que nadan en el compás. La canción te lleva de la luz de la superficie hasta lo hondo, donde solo alumbran ellas. Toca una para encenderla.', de: 'Lo poco conocido: hay medusas desde antes que los árboles y los dinosaurios. No tienen cerebro ni corazón: todo el cuerpo late.' },
  paramo: { n: 'Páramo', d: 'Caminas entre frailejones al amanecer. La energía de la canción levanta la niebla y los golpes abren las flores. Toca la neblina para apartarla.', de: 'Lo poco conocido: un frailejón crece cerca de un centímetro al año, así que uno de tu tamaño tiene más de cien. Sus hojas atrapan el agua de la niebla, y de los páramos sale buena parte del agua que toma Colombia.' },
};
Object.assign(ESCENAS, ADENTRO);
export const CON_LENTE = Object.keys(ADENTRO);
const NADA_U = [0, 0, 0, 0]; const aLuz = (s) => [1, 3, 5].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 1.6);

/** Mientras la tarjeta arma el lugar: los colores de la canción, respirando. */
function amanece(c, w, h, m, ahora, g) { c.fillStyle = m[0]; c.fillRect(0, 0, w, h); const r = Math.max(w, h) * (0.42 + 0.05 * Math.sin(ahora / 700) + g * 0.12); const l = c.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, r); l.addColorStop(0, `${m[3]}99`); l.addColorStop(0.5, `${m[2]}55`); l.addColorStop(1, `${m[0]}00`); c.fillStyle = l; c.fillRect(0, 0, w, h); }
/** Lo que comparten todas: el tiempo que corre con la música, los golpes que se apagan y los últimos toques. */
export function hacerAdentro(n, o, propio = {}) {
  const az = semilla(o.k + n); const lente = crearLente(n); const golpe = golpeador(); const compas = compasero(); const fino = detallista(); const N = az(); let F = 0; let H = Math.floor(az() * 900); let L = 0.35; let Fa = null; const C = o.m.map(aLuz); const toques = []; let antes = 0; let T = N * 60; let g = 0; let a = 0; let b = 0; const I = [0, 0];
  return {
    get golpe() { return b; }, suelta() { propio.suelta?.(); }, soltar() { lente.soltar(); },
    toque(x, y, w, h, t) { propio.toque?.(x, y, w, h); const u = toques.at(-1); if (u && performance.now() - u.t < 220) return; toques.push({ x: x / w, y: 1 - y / h, t: performance.now() }); if (toques.length > 4) toques.shift(); },
    pintar(c, w, h, t) {
      const dt = Math.min(70, t.ahora - (antes || t.ahora)) / 1000; antes = t.ahora; const pega = golpe(t); const cayo = Math.floor(F); F = t.quieto ? 0.12 : compas(t, pega); if (Fa !== null) H += ((F - Fa + 6) % 4) - 2; Fa = F;
      // El golpe medido manda; donde la mezcla lo tapa, el compás lo sostiene con la fuerza que haya.
      if (pega) b = 1; else b *= Math.exp(-dt * 4.6); if (!t.liso && t.suena && t.pulso?.rej && Math.floor(F) !== cayo) b = Math.max(b, 0.25 + t.g * 0.6);
      g += (t.g - g) * Math.min(1, dt * (t.g > g ? 26 : 6)); a += (t.a - a) * Math.min(1, dt * 16); L += (t.g * 0.7 + t.a * 0.3 - L) * Math.min(1, dt * 0.35); const mo = momentoEn(t.pulso?.momentos, t.ms); if (!t.quieto) T += dt * (t.suena ? 1 : 0.35); if (t.quieto) { g = 0.55; a = 0.4; b = 0.35; } I[0] += ((t.ix || 0) - I[0]) * Math.min(1, dt * 7); I[1] += ((t.iy || 0) - I[1]) * Math.min(1, dt * 7);
      const P = new Float32Array(16); toques.forEach((x, i) => P.set([x.x, x.y, (t.ahora - x.t) / 1000, 1], i * 4)); const z = fino(t, dt); const extra = propio.cada?.({ w, h, dt, pega, t, g, b, F, T, z, mo }) || {}; const largo_ = t.dur || (t.pulso ? t.pulso.n * 50 : 0);
      const v = { T: T % 3600, G: g, A: a, B: b, Q: largo_ ? Math.min(1, t.ms / largo_) : 0.5 - 0.5 * Math.cos(T / 76), Z: [z.m, z.caja, z.plato, z.hue], J: z.hay, S: intensas() && !t.liso ? 1 : 0, N, V: extra.V || 0, D: extra.D ?? mo.parte, F, H: ((H % 4096) + 4096) % 4096, K: t.liso ? mo.K * 0.4 : mo.K, E: t.liso ? mo.E * 0.35 : mo.E, L: t.suena ? L : 0.5, M: extra.M || 0, W: w / h, I, P, U: o.velo?.luz.u || NADA_U, U1: o.velo?.luz.a || C[0], U2: o.velo?.luz.b || C[4], C0: C[0], C1: C[1], C2: C[2], C3: C[3], C4: C[4] };
      const salio = lente.pintar(c, w, h, t.ahora, v, extra.dibujos, t.nitido || (t.quieto && c.canvas.width >= 1000)); if (salio === 'espera') return amanece(c, w, h, o.m, t.ahora, g);
      if (!salio) { c.fillStyle = o.m[0]; c.fillRect(0, 0, w, h); if (!propio.aviso) { propio.aviso = true; o.sinLente?.(); } }
    },
  };
}
/** Qué tan cerca está el próximo estallido (K, de 0 a 1), cuánto queda del último (E) y cuántos cambios van. Pura. */
export function momentoEn(l, ms) { let K = 0; let E = 0; let parte = 0; for (const x of l || []) { if (ms >= x.t) { parte++; E = x.tipo === 'estallido' ? Math.exp(-(ms - x.t) / 9000) * (0.55 + 0.45 * x.f) : 0; } else if (x.tipo === 'estallido') { const q = 1 - (x.t - ms) / 8000; if (q > 0) K = Math.max(K, q * q); } } return { K, E, parte }; }
/** La letra en la pantalla del concierto: se escribe en un lienzo y la sombra la prende bombillo por bombillo. */
function letreroDe() {
  const c = document.createElement('canvas'); let va = ''; const d = { lienzo: c, v: 0 }; let M = 0; const poner = (x, w, h) => {
    const alta = h > w * 1.45; c.width = 768; c.height = Math.round(768 / (alta ? 0.58 / 0.46 : 0.62 / 0.32)); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); d.v++; if (!x?.w.length) return; const letra = getComputedStyle($('.sub.grande') || document.body).getPropertyValue('--panel') || '"LM Prensa","Arial Black",sans-serif';
    // Quien canta tapa la parte de abajo: la letra vive arriba.
    const W = c.width * 0.92; const Hh = c.height * (alta ? 0.64 : 0.58); const ws = x.w.map((s) => s.toUpperCase()); let z = 190; let filas; const armar = () => { g.font = `400 ${z}px ${letra}`; filas = [[]]; let an = 0; const e = z * 0.26; ws.forEach((s, i) => { const l = g.measureText(s).width; if (an && an + e + l > W) { filas.push([]); an = 0; } filas.at(-1).push([i, l]); an += (an ? e : 0) + l; }); return filas.length * z * 1.02 <= Hh && ws.every((_, i) => filas.some((f) => f.some(([j, l]) => j === i && l <= W))); }; while (!armar() && z > 34) z -= 6;
    g.textBaseline = 'middle'; const e = z * 0.26; const y0 = c.height * 0.05 + (Hh - filas.length * z * 1.02) / 2; filas.forEach((f, j) => { let px = (c.width - f.reduce((s, [, l]) => s + l, 0) - e * (f.length - 1)) / 2; for (const [i, l] of f) { g.fillStyle = i < x.ya ? '#fff' : '#2a2a2a'; g.fillText(ws[i], px, y0 + (j + 0.5) * z * 1.02 + z * 0.05); px += l + e; } });
  };
  return (x, w, h, dt) => { const k = x?.w.length ? `${x.w.join(' ')}|${x.ya}|${h > w * 1.45}` : ''; if (k !== va && k) { va = k; poner(x, w, h); } else if (!d.v) poner(null, w, h); M += ((k ? 1 : 0) - M) * Math.min(1, dt * (k ? 14 : 5)); if (!k && M < 0.02) va = ''; return { dibujos: { X1: d }, M }; };
}
const hacerTunel = (o) => hacerAdentro('tunel', o);
const hacerCiudad = (o) => hacerAdentro('ciudad', o);
const hacerVitral = (o) => hacerAdentro('vitral', o);
const hacerFogata = (o) => hacerAdentro('fogata', o);
const hacerMar = (o) => hacerAdentro('mar', o);
const hacerBosque = (o) => hacerAdentro('bosque', o);
const hacerOrbita = (o) => hacerAdentro('orbita', o);
/** Se avanza más rápido cuando la música tiene más energía, sin saltos. */
function hacerCarretera(o, n = 'carretera') { let D = semilla(o.k + 'via')() * 4000; let v = 14; return hacerAdentro(n, o, { cada: ({ dt, t, g }) => { v += ((t.suena ? 15 + g * 24 : 7) - v) * Math.min(1, dt * 0.6); if (!t.quieto) D += v * dt; return { D: D % 60000 }; } }); }
/** Destello blanco del concierto y relámpago de la lluvia: máximo uno cada varios segundos, para no molestar a quien es sensible a la luz. */
const destello = (cada, umbral) => { let v = 0; let ultimo = 0; return ({ dt, pega, t, g }) => { v *= Math.exp(-dt * 5); if (pega && g > umbral && t.ahora - ultimo > cada) { ultimo = t.ahora; v = 1; } return v; }; };
function hacerConcierto(o) { const luz = destello(5000, 0.72); const panel = letreroDe(); return hacerAdentro('concierto', o, { cada: (x) => ({ V: luz(x), ...panel(o.letrero, x.w, x.h, x.dt) }) }); }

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
for (const id of ['aurora', 'medusas', 'voyager', 'nebulosa', 'umbral', 'nada', 'seda']) HACER[id] = (o) => hacerAdentro(id, o);
/** El color líquido puede encenderse con el golpe; solo con «Luces intensas» y nunca más de dos veces por segundo. */
HACER.aceite = (o) => { const luz = destello(500, 0.4); return hacerAdentro('aceite', o, { cada: (x) => ({ V: luz(x) }) }); };
HACER.pasillo = (o) => { let v = 0; return hacerAdentro('pasillo', o, { cada: ({ dt, mo }) => { v += (mo.K - v) * Math.min(1, dt * 1.4); return { V: v }; } }); };
Object.assign(HACER, { tunel: hacerTunel, ciudad: hacerCiudad, vitral: hacerVitral, concierto: hacerConcierto, lluvia: hacerLluvia, fogata: hacerFogata, mar: hacerMar, carretera: hacerCarretera, bosque: hacerBosque, orbita: hacerOrbita, vuelo: (o) => hacerCarretera(o, 'vuelo'), paramo: (o) => hacerCarretera(o, 'paramo') });
