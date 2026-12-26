// Temas del reproductor: catorce maneras de ver la carátula de lo que suena, cada una con su barra. Y la forma de las carátulas en las listas.
// Todo es CSS sobre las mismas piezas: la pantalla de sonar y las muestras se dibujan igual. --v y --n llevan el avance de la canción.
import { esc } from './base.js';
import { analizar } from './identidad.js';
import { S, obraDePista, todasLasObras } from './estado.js';
import { icono, portada, tonoDe } from './arte.js';
import { R, actual } from './reproductor.js';
import { semilla } from './escenas.js';

/** Nombre, qué se ve y cuál barra lleva. */
export const TEMAS = {
  lamina: ['Lámina', 'La carátula, y ya', 'linea'], vinilo: ['Vinilo', 'La aguja llega al centro cuando se acaba', 'surco'], casete: ['Casete', 'La cinta pasa de un carrete al otro', 'cuentas'], orbita: ['Órbita', 'Un planeta da una vuelta por canción', 'linea'],
  pared: ['Pared entera', 'La carátula se toma la pantalla', 'onda'], cubo: ['Cubo', 'Cuatro caras que giran', 'barras'], mascara: ['Máscaras', 'Las dos caras del Alma de la fiesta', 'onda'], microfono: ['Micrófono', 'La carátula detrás de la rejilla', 'barras'],
  radio: ['Radio vieja', 'La aguja recorre el dial', 'dial'], boleta: ['Boleta', 'El código se llena mientras suena', 'dial'], instantanea: ['Instantánea', 'Una foto pegada con cinta', 'cuentas'], persiana: ['Persiana', 'Cinco tiras que suben y bajan', 'barras'],
  flor: ['Flor', 'Doce pétalos que giran despacio', 'surco'], ventanal: ['Ventanal', 'Un arco de vidrio y su luz en el piso', 'linea'],
};
export const temaR = () => (TEMAS[S.ajustes.marco] ? S.ajustes.marco : 'lamina');
const poli_ = (n, f) => `polygon(${Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; const r = f(i / n, a); return `${(50 + Math.cos(a) * r).toFixed(1)}% ${(50 + Math.sin(a) * r).toFixed(1)}%`; }).join(',')})`;
const PETALOS = poli_(96, (t) => 44.5 + 5 * Math.abs(Math.sin(t * Math.PI * 12)) ** 0.7);
/** La forma de las carátulas pequeñas. */
export const SILUETAS = {
  propia: ['La de la estética', ''], cuadro: ['Cuadrada', 'inset(0)'], redonda: ['Redonda', 'circle(50%)'], hexagono: ['Hexágono', 'polygon(50% 0,94% 25%,94% 75%,50% 100%,6% 75%,6% 25%)'], flor: ['Flor', poli_(72, (t) => 42 + 8 * Math.abs(Math.sin(t * Math.PI * 6)) ** 0.8)], pua: ['Púa', poli_(60, (t, a) => 46 + 4 * Math.sin(3 * a))],
  boleta: ['Boleta', 'polygon(0 0,100% 0,100% 38%,93% 41%,90% 50%,93% 59%,100% 62%,100% 100%,0 100%,0 62%,7% 59%,10% 50%,7% 41%,0 38%)'], arco: ['Arco', 'inset(0 8% 0 8% round 50% 50% 6% 6%/42% 42% 6% 6%)'], rombo: ['Rombo', 'polygon(50% 0,100% 50%,50% 100%,0 50%)'], sello: ['Estampilla', poli_(120, (t, a) => Math.min(50 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), 70) - (Math.sin(t * Math.PI * 2 * 30) > 0 ? 3 : 0))],
};
export const recorteDe = () => { const f = SILUETAS[S.ajustes.forma]; return f?.[1] ? `;--recorte:${f[1]}` : ''; };

/** La carátula vestida. `pie` va escrito en la foto instantánea. */
export function tapa(id, k, url = '', pie = '') {
  const p = (c = '') => portada(k, url, c); const d = {
    lamina: () => p('enorme'), vinilo: () => `<i class="t-plato"></i><i class="t-gira">${p()}</i><svg class="t-brazo" viewBox="0 0 40 120" aria-hidden="true"><circle cx="28" cy="14" r="11"/><path d="M28 14V74L15 104"/><path class="t-aguja" d="M18 96 8 112l8 5 9-17z"/></svg>`,
    casete: () => `<i class="t-cuerpo">${p()}<i class="t-visor"><i class="t-rollo"><b></b></i><i class="t-rollo t-dos"><b></b></i></i><i class="t-boca"></i></i>`, orbita: () => `<i class="t-anillo"></i>${p()}<i class="t-luna"></i>`, pared: () => p(), cubo: () => `<i class="t-cubo">${[0, 1, 2, 3].map((i) => `<i style="--i:${i}">${p()}</i>`).join('')}</i>`,
    mascara: () => `<i class="t-atras"></i><i class="t-frente">${p()}</i>`, microfono: () => `<i class="t-pie"></i><i class="t-capsula">${p()}<i class="t-reja"></i></i>`, radio: () => `<i class="t-mueble">${p()}<i class="t-tela"></i><i class="t-dial"><b></b></i><i class="t-perilla"></i><i class="t-perilla t-dos"></i></i>`,
    boleta: () => `<i class="t-papel">${p()}<i class="t-talon"><b></b></i></i>`, instantanea: () => `<i class="t-foto">${p()}<small>${esc(pie)}</small></i><i class="t-pega"></i>`, persiana: () => `<i class="t-tiras">${[0, 1, 2, 3, 4].map((i) => `<i style="--i:${i}">${p()}</i>`).join('')}</i>`,
    flor: () => `<i class="t-petalos" style="clip-path:${PETALOS}"><i>${p()}</i></i>`, ventanal: () => `<i class="t-arco">${p()}<i class="t-plomo"></i></i><i class="t-piso"></i>`,
  };
  return `<div class="tapa" data-m="${id}"${id === 'lamina' ? '' : ' aria-hidden="true"'}>${d[id]()}</div>`;
}
/** El dibujo de la barra: un solo trazo, distinto en cada canción. Va dos veces, apagado y encendido hasta donde va el avance. Pura. */
export function trazoBarra(cual, k) {
  const az = semilla(`${k}barra`); const alto = (i, n) => { const t = i / n; return (0.2 + 0.8 * Math.abs(Math.sin(t * 9 + az() * 1.4)) * (0.45 + az() * 0.55)) * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.15))); };
  if (cual === 'barras') return Array.from({ length: 58 }, (_, i) => { const h = 2 + alto(i, 58) * 15; return `M${(3 + i * 5.5).toFixed(1)} ${(20 - h).toFixed(1)}V${(20 + h).toFixed(1)}`; }).join('');
  if (cual === 'cuentas') return Array.from({ length: 34 }, (_, i) => `M${(5 + i * 9.4).toFixed(1)} 20h.01`).join('');
  if (cual === 'dial') return Array.from({ length: 61 }, (_, i) => `M${(2 + i * 5.27).toFixed(1)} ${i % 10 ? (i % 5 ? 24 : 19) : 12}V32`).join('');
  if (cual === 'surco') { let d = 'M0 20'; for (let i = 0; i < 80; i++) d += `q1 ${((i % 2 ? 1 : -1) * alto(i, 80) * 24).toFixed(1)} 4 0`; return d; }
  let d = 'M0 20'; const h = Array.from({ length: 41 }, (_, i) => 1 + alto(i, 41) * 15); for (let i = 0; i < 40; i++) d += `Q${i * 8 + 4} ${(20 - h[i]).toFixed(1)} ${i * 8 + 8} ${(20 - h[i + 1] * 0.35).toFixed(1)}`; d += 'L320 20'; for (let i = 39; i >= 0; i--) d += `Q${i * 8 + 4} ${(20 + h[i]).toFixed(1)} ${i * 8} ${(20 + h[i] * 0.35).toFixed(1)}`; return `${d}z`;
}
export const barraT = (id, k) => { const c = TEMAS[id][2]; if (c === 'linea') return ''; const s = `<svg viewBox="0 0 320 40" preserveAspectRatio="none"><path d="${trazoBarra(c, k)}"/></svg>`; return `<i class="t-barra" data-b="${c}" aria-hidden="true">${s}${s}</i>`; };
/** Lo que mueve los dibujos: dónde va la canción y si está sonando. */
export const avanceT = () => { const v = R.dur ? (R.pos / R.dur) * 100 : 0; return `--v:${v.toFixed(2)}%;--n:${v.toFixed(2)};--ini:${(R.pos || 0).toFixed(1)}`; };
export function moverTema(v = R.dur ? (R.pos / R.dur) * 100 : 0) { const n = document.querySelector('.sonando'); if (!n) return; n.style.setProperty('--v', `${v.toFixed(2)}%`); n.style.setProperty('--n', v.toFixed(2)); }

/** La canción de las muestras: la que suena, la que más oyes o una de ejemplo. */
function deMuestra() { const p = actual(); if (p && !p.url) { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return { k: obraDePista(p), ti: a.titulo, ar: a.artista }; } const o = [...todasLasObras().values()].sort((a, b) => b.n - a.n)[0]; return o ? { k: o.k, ti: o.titulo, ar: o.artista } : { k: 'alma de la fiesta', ti: 'Like Music', ar: 'Infinite Tree' }; }
export function vTemas(arteObra) {
  const m = deMuestra(); const url = arteObra(m.k, 500); const ya = temaR(); const f = SILUETAS[S.ajustes.forma] ? S.ajustes.forma : 'propia'; const punto = (n, c = '') => `<b class="${c}">${icono(n)}</b>`;
  return `<header class="cab"><button type="button" class="ic" data-a="volver" aria-label="Volver">${icono('atras')}</button><h1>Temas del reproductor</h1></header><p class="entrada">Toca uno y queda puesto. Así se verá la carátula de lo que suene.</p>
  <ul class="temas-f">${Object.entries(TEMAS).map(([id, [n, d]], i) => `<li><button type="button" class="tema-b" data-a="poner-marco" data-id="${id}" aria-pressed="${id === ya}"><span class="escena tema-p" data-t="${id}" style="${tonoDe(m.k)};--v:${28 + ((i * 17) % 50)}%;--n:${28 + ((i * 17) % 50)};--ini:0" aria-hidden="true">${tapa(id, m.k, url, m.ar)}<span class="tema-ti"><strong>${esc(m.ti)}</strong><small>${esc(m.ar)}</small></span>${barraT(id, m.k) || '<i class="t-linea"></i>'}<span class="tema-m">${punto('ant')}${punto('pausa', 'medio')}${punto('sig')}</span></span><strong>${n}</strong><small>${d}</small></button></li>`).join('')}</ul>
  <section><h2>La forma en las listas</h2><div class="formas-f" role="group" aria-label="La forma en las listas">${Object.entries(SILUETAS).map(([id, [n, c]]) => `<button type="button" data-a="poner-forma" data-id="${id}" aria-pressed="${id === f}"><i${c ? ` style="clip-path:${c}"` : ''}>${portada(m.k, arteObra(m.k))}</i><span>${n}</span></button>`).join('')}</div></section><p class="acciones"><a class="btn" href="#/estetica">Cambiar la estética de toda la app</a></p>`;
}
