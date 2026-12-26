// Lo que se ve mientras se mezcla o se compone: la pista de baile del modo DJ, la banda del estudio y los retos de cada uno. Todo dibujado, sin imágenes.
import { $, esc } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { icono } from './arte.js';

const fijo = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
/** La pista de baile. e: { t, f (0 a 1 dentro del golpe), n (número del golpe), g, a, animo, cruce, colores: [uno, dos, tinta, fondo] }. */
export function pintarPublico(x, w, h, e) {
  const [uno, dos, tinta, fondo] = e.colores; const salto = Math.pow(1 - e.f, 2) * e.animo; x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  // Luces: las de A salen de la izquierda y las de B de la derecha; mandan según la barra.
  for (let i = 0; i < 6; i++) { const lado = i < 3 ? 0 : 1; const fuerza = lado ? e.cruce : 1 - e.cruce; const de = lado ? w * (0.68 + (i - 3) * 0.13) : w * (0.06 + i * 0.13); const giro = Math.sin(e.t / (1700 + i * 210) + i * 1.9 + (e.n >> 2)) * w * 0.28; x.globalAlpha = (0.05 + 0.3 * e.g * fuerza) * (0.4 + e.animo * 0.6); x.fillStyle = lado ? dos : uno; x.beginPath(); x.moveTo(de - 3, 0); x.lineTo(de + 3, 0); x.lineTo(de + giro + w * 0.09, h); x.lineTo(de + giro - w * 0.09, h); x.fill(); }
  // La cabina, con sus dos platos.
  x.globalAlpha = 1; const cy = h * 0.42; const cw = Math.min(150, w * 0.3); x.fillStyle = tinta; x.fillRect(w / 2 - cw / 2, cy, cw, h * 0.16); x.beginPath(); x.arc(w / 2, cy - h * 0.11 - salto * 3, h * 0.075, 0, 7); x.fill(); x.fillRect(w / 2 - h * 0.1, cy - h * 0.05 - salto * 2, h * 0.2, h * 0.07);
  x.lineWidth = 3; x.strokeStyle = tinta; x.beginPath(); x.arc(w / 2, cy - h * 0.11 - salto * 3, h * 0.1, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); for (const [s, c] of [[-1, uno], [1, dos]]) { x.fillStyle = c; x.beginPath(); x.ellipse(w / 2 + s * cw * 0.3, cy + 2, cw * 0.14, 4, 0, 0, 7); x.fill(); }
  // La gente: más cuando la mezcla va bien. Cada quien baila a su manera.
  for (let fila = 0; fila < 3; fila++) {
    const r = h * (0.045 + fila * 0.016); const y0 = h * (0.72 + fila * 0.13); const cuantos = Math.ceil(w / (r * 3.1)); x.fillStyle = tinta; x.globalAlpha = 0.45 + fila * 0.27;
    for (let i = 0; i < cuantos; i++) { const q = fijo(i + fila * 57); if (q > 0.25 + e.animo * 0.8) continue; const px = ((i + 0.5 + (fijo(i * 3 + fila) - 0.5) * 0.7) / cuantos) * w; const suyo = q < 0.5 ? salto : Math.pow(e.f, 2) * e.animo; const y = y0 - suyo * r * 1.5; x.beginPath(); x.arc(px, y, r, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, y + r * 2.7, r * 1.65, r * 1.9, 0, Math.PI, 0); x.lineTo(px + r * 1.65, h); x.lineTo(px - r * 1.65, h); x.fill();
      if (q < e.animo * 0.45) { const alza = r * (2 + e.a * 2.2 + suyo); x.lineWidth = r * 0.62; x.lineCap = 'round'; x.strokeStyle = tinta; x.beginPath(); for (const s of [-1, 1]) { x.moveTo(px + s * r * 1.35, y + r * 1.6); x.lineTo(px + s * r * (1.5 + Math.sin(e.t / 260 + i) * 0.4), y - alza); } x.stroke(); } }
  } x.globalAlpha = 1;
}

/** La banda del estudio: cada músico se mueve cuando de verdad suena lo suyo. toques: milisegundos del último golpe de cada vía. */
export function pintarBanda(x, w, h, e) {
  const [uno, dos, tinta, fondo] = e.colores; x.fillStyle = fondo; x.fillRect(0, 0, w, h); const piso = h * 0.86; x.fillStyle = tinta; x.globalAlpha = 0.16; x.fillRect(0, piso, w, h - piso); x.globalAlpha = 1; const u = Math.min(h / 9, w / 34); const l = ['bajo', 'ac', 'bat', 'mel', 'clips'];
  l.forEach((via, i) => {
    const hay = e.hay[via]; const k = hay ? Math.exp(-(e.t - (e.toques[via] || -1e6)) / 170) : 0; const cx = (w * (i + 0.5)) / 5; const y = piso - k * u * 0.7; const c = i % 2 ? dos : uno; const alfa = hay ? 1 : 0.22; x.globalAlpha = alfa * (0.1 + k * 0.4); x.fillStyle = c; x.beginPath(); x.moveTo(cx - u * 0.6, 0); x.lineTo(cx + u * 0.6, 0); x.lineTo(cx + u * 3, piso); x.lineTo(cx - u * 3, piso); x.fill(); x.globalAlpha = alfa; x.fillStyle = tinta; x.strokeStyle = tinta; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = u * 0.55;
    const cab = y - u * 5.6 + (via === 'bat' ? u * 0.8 : 0); x.beginPath(); x.arc(cx + Math.sin(e.t / 500 + i) * u * 0.15 * (hay ? 1 : 0), cab, u * 0.85, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx, cab + u); x.lineTo(cx, y - u * 2); x.stroke(); if (via !== 'bat') { x.beginPath(); x.moveTo(cx - u * 0.8, piso); x.lineTo(cx, y - u * 2); x.lineTo(cx + u * 0.8, piso); x.stroke(); }
    x.fillStyle = c; x.strokeStyle = tinta;
    if (via === 'bat') { const b = u * (1.55 + k * 0.25); x.beginPath(); x.arc(cx, piso - u * 1.6, b, 0, 7); x.fill(); x.fillRect(cx - u * 3, piso - u * 2.6, u * 1.5, u * 1.2); x.fillRect(cx + u * 1.5, piso - u * 2.6, u * 1.5, u * 1.2); x.lineWidth = u * 0.3; x.beginPath(); x.moveTo(cx - u * 0.3, cab + u * 1.6); x.lineTo(cx - u * 2.2, piso - u * (2.8 + (1 - k) * 2)); x.moveTo(cx + u * 0.3, cab + u * 1.6); x.lineTo(cx + u * 2.2, piso - u * (2.8 + k * 2)); x.stroke(); }
    if (via === 'bajo') { x.lineWidth = u * 0.42; x.strokeStyle = c; x.beginPath(); x.moveTo(cx - u * 1.4, y - u * 2.1); x.lineTo(cx + u * 2.4, y - u * 4.7); x.stroke(); x.beginPath(); x.ellipse(cx - u * 0.9, y - u * 2.4, u * 1.15, u * 0.8, -0.6, 0, 7); x.fill(); x.lineWidth = u * 0.4; x.strokeStyle = tinta; x.beginPath(); x.moveTo(cx, cab + u * 1.5); x.lineTo(cx - u * (0.8 + k * 0.5), y - u * 2.4); x.stroke(); }
    if (via === 'ac') { x.fillRect(cx - u * 2.2, y - u * 3, u * 4.4, u * 0.8); x.fillStyle = fondo; for (let q = 1; q < 7; q++) x.fillRect(cx - u * 2.2 + (q * u * 4.4) / 7 - 1, y - u * 3, 1.5, u * 0.5); x.lineWidth = u * 0.4; x.beginPath(); for (const s of [-1, 1]) { x.moveTo(cx, cab + u * 1.4); x.lineTo(cx + s * u * 1.2, y - u * (3.1 + (s > 0 ? k : 0) * 0.8)); } x.stroke(); }
    if (via === 'mel') { x.strokeStyle = c; x.lineWidth = u * 0.5; x.beginPath(); x.moveTo(cx + u * 0.7, cab + u * 0.4); x.lineTo(cx + u * 2.5, cab + u * (1.4 - k * 1.4)); x.stroke(); x.beginPath(); x.moveTo(cx + u * 2.3, cab + u * (1.3 - k * 1.4)); x.lineTo(cx + u * 3.4, cab + u * (0.5 - k * 1.4)); x.lineTo(cx + u * 3.4, cab + u * (2.4 - k * 1.4)); x.fill(); }
    if (via === 'clips') { x.strokeStyle = c; x.lineWidth = u * 0.28; x.beginPath(); x.moveTo(cx + u * 1.3, piso); x.lineTo(cx + u * 1.3, cab + u * 0.6); x.stroke(); x.beginPath(); x.arc(cx + u * 1.3, cab + u * 0.3, u * 0.5, 0, 7); x.fill(); }
    if (hay && k > 0.05 && !e.quieto) { x.globalAlpha = k * 0.8; x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.arc(cx, cab, u * (1.4 + (1 - k) * 2.4), 0, 7); x.stroke(); }
  }); x.globalAlpha = 1;
}
/** Prepara un lienzo a la medida de su caja. */
export function medirLienzo(c) { const z = Math.min(2, devicePixelRatio || 1); const w = c.clientWidth; const h = c.clientHeight; if (!w) return null; if (c.width !== Math.round(w * z) || c.height !== Math.round(h * z)) { c.width = Math.round(w * z); c.height = Math.round(h * z); } const x = c.getContext('2d'); x.setTransform(z, 0, 0, z, 0, 0); return [x, w, h]; }

// ---- Retos: uno a la vez, sin reloj y sin castigo ----
/** Los del modo DJ miran cómo está la mesa; los del estudio cuentan toques de un botón. */
export const RETOS_T = {
  dj: [['dos', 'Pon una canción en cada plato.'], ['igual', 'Iguala las dos y déjalas sonar juntas.'], ['bajos', 'Quítale los bajos a una mientras suena la otra.'], ['cruza', 'Lleva la barra de un lado al otro con las dos igualadas.'], ['lazo', 'Repite 4 golpes de una mientras la otra sigue.'], ['casan', 'Junta dos canciones cuyos tonos casen.'], ['graba', 'Graba medio minuto de mezcla.']],
  est: [['est-paso', 'Pinta ocho golpes a tu gusto.', 8], ['est-suerte', 'Prueba otra vuelta de acordes.', 1], ['est-inventar', 'Pide una melodía inventada.', 1], ['est-captar', 'Toca tú y que quede grabado.', 1], ['est-oir', 'Graba tu voz encima.', 1], ['est-sec-parte', 'Cambia el orden de tu canción en «Armar».', 1], ['est-hacer', 'Descarga tu primera canción.', 1]],
};
export const retoVivo = (tipo, hechos) => RETOS_T[tipo].find(([id]) => !hechos.includes(id)) || null;
/** Qué retos del DJ se cumplen con la mesa como está. Pura. */
export function retosDeMesa({ lados, vias, cruce, orilla, graba, casan }) { const [a, b] = lados; const r = []; if (!a?.listo || !b?.listo) return r; r.push('dos'); const juntas = a.suena && b.suena; const pegadas = a.pegado || b.pegado; if (juntas && pegadas) r.push('igual'); if (juntas && vias && (vias[0].eq[0] <= -20) !== (vias[1].eq[0] <= -20)) r.push('bajos'); if (juntas && pegadas && ((orilla === 0 && cruce > 0.95) || (orilla === 1 && cruce < 0.05))) r.push('cruza'); if (juntas && (a.lazo?.n === 4 || b.lazo?.n === 4)) r.push('lazo'); if (casan === 2) r.push('casan'); if (graba >= 30000) r.push('graba'); return r; }
const RET = { cuenta: {}, avisar() {} };
export const iniciarRetos = (avisar) => { RET.avisar = avisar; };
const hechosDe = (tipo) => ((S.ajustes.retosT ||= {})[tipo] ||= []);
export function vReto(tipo) { if (S.ajustes.retosT?.no) return ''; const x = retoVivo(tipo, hechosDe(tipo)); const n = hechosDe(tipo).length; const de = RETOS_T[tipo].length; return `<p class="mision" id="mision" data-de="${tipo}"><i aria-hidden="true">${icono(x ? 'trivia' : 'gustado')}</i><span><small>${x ? `Reto ${n + 1} de ${de}` : 'Todos los retos, hechos'}</small>${x ? esc(x[1]) : 'Ya sabes todo lo que hace falta. Ahora, a jugar.'}${x?.[2] > 1 ? ` <b>${RET.cuenta[x[0]] || 0} de ${x[2]}</b>` : ''}</span><button type="button" class="leve" data-a="retos-no">Ocultar</button></p>`; }
export function pintarReto() { const n = $('#mision'); if (n) n.outerHTML = vReto(n.dataset.de); }
export function cumplirReto(tipo, id) { const l = hechosDe(tipo); if (S.ajustes.retosT.no || l.includes(id) || retoVivo(tipo, l)?.[0] !== id) return false; l.push(id); guardarAjustes(); pintarReto(); const s = retoVivo(tipo, l); RET.avisar(s ? `¡Hecho! Ahora: ${s[1]}` : '¡Hecho! Terminaste todos los retos.'); return true; }
/** Un toque en el estudio: suma para el reto que va. */
export function contarReto(a) { const x = retoVivo('est', S.ajustes.retosT?.est || []); if (!x || x[0] !== a) return; const n = RET.cuenta[a] = (RET.cuenta[a] || 0) + 1; if (n >= x[2]) cumplirReto('est', a); else pintarReto(); }
export const accionesRetos = { 'retos-no': () => { (S.ajustes.retosT ||= {}).no = true; guardarAjustes(); $('#mision')?.remove(); RET.avisar('Retos ocultos. Mr Music los guarda por si los quieres de vuelta.'); } };
