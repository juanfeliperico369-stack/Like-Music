// Toca y suena: mezclas que arrancan con un toque, sin historial, sin cuenta y sin escoger nada. Salen de la base propia; las primeras siempre traen video conocido, para que no haya espera.
import { ES_ANDROID, esc } from './base.js';
import { S } from './estado.js';
import { analizar } from './identidad.js';
import { azarDe } from './cultura.js';
import { hayBase, laBase } from './trivia.js';
import { hayDisquera } from './disquera.js';
import { puedeAqui } from './puentes.js';
import { icono, portada } from './arte.js';

const G_ = (re) => (s) => re.test(s.genero); const Y_ = (a, z) => (s) => s.anio >= a && s.anio <= z; const ES_ = (s) => s.idioma === 'español'; const DE_ = (l) => { const x = new Set(l.split('|')); return (s) => s.ar.some((a) => x.has(a.n)); };
/** Nombre, qué trae y cómo se reconoce una canción que va ahí. */
export const TOCA = {
  colombia: ['Colombia', 'Shakira, Juanes, Carlos Vives, Karol G', (s) => s.ar.some((a) => a.pais === 'Colombia')],
  ahora: ['En español, de ahora', 'Lo de los últimos años', (s) => ES_(s) && s.anio >= 2016],
  reggaeton: ['Reguetón', 'Para mover los muebles', (s) => ES_(s) && /regg|reguet|urbano|trap/i.test(s.genero)],
  caribe: ['Salsa, merengue y bachata', 'Rubén Blades, Marc Anthony, Juan Luis Guerra, Aventura', (s) => /salsa|merengue|bachata|bolero|son cubano|mambo/i.test(s.genero) || DE_('Rubén Blades|Willie Colón|Marc Anthony|Jerry Rivera|Juan Luis Guerra|Romeo Santos|Aventura|Prince Royce|Celia Cruz|Joe Arroyo')(s)],
  rockes: ['Rock en español', 'Soda Stereo, Maná, Aterciopelados, Héroes del Silencio', (s) => ES_(s) && /rock|new wave/i.test(s.genero) || DE_('Soda Stereo|Gustavo Cerati|Enanitos Verdes|Los Prisioneros|Héroes del Silencio|Maná|Los Fabulosos Cadillacs|Aterciopelados|Hombres G|Mecano|Charly García|Los Auténticos Decadentes|Caifanes|Café Tacuba|Andrés Calamaro|Miguel Mateos|Bersuit Vergarabat|La Oreja de Van Gogh|Juanes')(s)],
  baladas: ['Baladas para cantar', 'En español y a todo pulmón', (s) => ES_(s) && /balad|pop latino/i.test(s.genero) && s.anio < 2016],
  ochenta: ['Los ochenta', 'Sintetizadores y hombreras', Y_(1980, 1989)], noventa: ['Los noventa', 'De la grabadora al CD', Y_(1990, 1999)], dosmil: ['Los dos mil', 'Lo que sonaba en el bus', Y_(2000, 2009)],
  rock: ['Rock de siempre', 'Guitarras de antes de 1995', (s) => /rock|metal/i.test(s.genero) && s.anio < 1995], electronica: ['Electrónica', 'Para no quedarse quieto', G_(/house|techno|electr|trance|eurodance|synth/i)],
  rap: ['Hip hop', 'Rimas y bajos', G_(/hip.?hop|\brap\b/i)], soul: ['Soul, funk y disco', 'La pista de los setenta y sus nietos', G_(/soul|funk|disco|r&b|rhythm/i)], jazz: ['Jazz y swing', 'Para la noche', G_(/jazz|swing|bossa/i)],
};
/** Una mezcla distinta cada vez: las conocidas salen más, no se repite artista cerca y las dos primeras ya tienen video. Pura. */
export function mezclaDe(canciones, sirve, semilla, n = 40) {
  const az = azarDe(semilla); const van = canciones.filter(sirve); const buenas = van.filter((s) => s.video || s.fama > 9); const l = (buenas.length > 60 ? buenas : van).map((s) => [s, Math.pow(az(), 1 / (1 + Math.min(60, s.fama) / 12 + (s.video ? 2 : 0)))]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); const r = []; const quedan = l.slice(0, n * 3);
  while (r.length < n && quedan.length) { const cerca = new Set(r.slice(-3).flatMap((s) => s.ar.map((a) => a.k))); let i = quedan.findIndex((s) => !s.ar.some((a) => cerca.has(a.k)) && (r.length > 1 || s.video)); if (i < 0) i = 0; r.push(...quedan.splice(i, 1)); }
  return r.map((s) => ({ k: analizar({ ti: s.t, ar: s.ar[0].n }).obra, ti: s.t, ar: s.ar.map((a) => a.n).slice(0, 3).join(', ') }));
}
export const hayToca = () => hayBase() && hayDisquera() && (ES_ANDROID || puedeAqui('youtube')) && !S.ajustes.ejemplo;
export const vToca = () => (hayToca() ? `<section class="toca-ya"><h2>Toca y suena</h2><ul>${Object.entries(TOCA).map(([id, [n, d]]) => `<li><button type="button" data-a="toca-mezcla" data-id="${id}">${portada(`toca-${id}`)}<span class="txt"><strong>${n}</strong><small>${esc(d)}</small></span>${icono('play')}</button></li>`).join('')}</ul></section>` : '');
/** La mezcla lista para la fila. */
export const armarToca = (id) => (TOCA[id] ? mezclaDe(laBase()?.canciones || [], TOCA[id][2], `${id}${Date.now()}`) : []);
