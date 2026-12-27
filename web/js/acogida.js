// Bienvenida, escogencia de estética y privacidad. El texto de privacidad también sale como página pública (tools/construir.mjs).
import { ES_ANDROID, IDIOMA, esc } from './base.js';
import { S } from './estado.js';
import { conAmbiente } from './acceso.js';
import { cifraCapas, leyendaCapas, icono, portada } from './arte.js';
import { ESTETICAS } from './esteticas.js';
import { PRIVACIDAD, VIGENTE } from './privacidad.js';

const boton1 = (a, txt, clase = '', extra = '') => `<button type="button" class="${clase}" data-a="${a}" ${extra}>${txt}</button>`;
/** Muestra de una estética: usa sus propios colores aunque la app lleve otra puesta. */
function muestraE(e, breve) {
  const claves = Object.keys(ESTETICAS); const x = ESTETICAS[e] || { n: 'Cambiante', d: 'Cada artista trae la suya. La app se viste de lo que suena y tus listas mezclan todas.', noche: true };
  const arte = ESTETICAS[e] ? portada('tu|canción', '', '', e) : `<span class="cuatro">${[0, 3, 5, 6].map((i) => claves[i]).map((c) => portada('tu|canción', '', '', c)).join('')}</span>`;
  return `<button type="button" class="e-muestra${x.noche ? ' oscuro' : ' dia'}" data-e="${ESTETICAS[e] ? e : 'neon'}" data-a="estetica" data-cual="${e}" aria-pressed="${S.ajustes.estetica === e}" aria-label="${esc(x.n)}${breve ? '' : `. ${esc(x.d)}`}">${arte}<span class="cual"><strong>${x.n}</strong>${breve ? '' : `<small>${x.d}</small>`}</span></button>`;
}
export const filaEsteticas = () => `<div class="e-fila" role="group" aria-label="Estética">${[...Object.keys(ESTETICAS), 'cambia'].map((e) => muestraE(e, true)).join('')}</div>`;
export function vEstetica() {
  return `<header class="cab"><button type="button" class="ic" data-a="volver" aria-label="Volver">${icono('atras')}</button><h1>Estética</h1></header><p class="entrada">Cambia la letra, las formas, los números y las carátulas dibujadas. Tu música y tus cuentas quedan igual.</p><section class="esteticas" role="group" aria-label="Estética">${[...Object.keys(ESTETICAS), 'cambia'].map((e) => muestraE(e)).join('')}</section>
  <section><label class="casilla"><span><strong>Luz</strong><small>Cada estética tiene su versión de día y de noche.</small></span><select data-c="tema">${[['propia', 'La suya'], ['auto', 'Como el sistema'], ['claro', 'De día'], ['oscuro', 'De noche']].map(([v, n]) => `<option value="${v}" ${S.ajustes.tema === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="casilla"><span><strong>Carátulas de los discos</strong><small>Usa las fotos de los álbumes cuando existan. Apagado, todo va con dibujos de Like Music.</small></span><input type="checkbox" data-c="fotos" ${S.ajustes.fotos ? 'checked' : ''}></label>
  <label class="casilla"><span><strong>Luces de fondo</strong><small>El color de la canción se mueve detrás de la app mientras suena.</small></span><input type="checkbox" data-c="ambiente" ${conAmbiente() ? 'checked' : ''}></label></section>`;
}

// ---- Idioma ----
export const IDIOMAS = [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['it', 'Italiano'], ['de', 'Deutsch'], ['nl', 'Nederlands'], ['ca', 'Català'], ['id', 'Bahasa Indonesia']];
export const LLAVE_IDIOMA = 'lm-idioma';
const elegido = () => { try { return localStorage.getItem(LLAVE_IDIOMA) || ''; } catch { return ''; } };
/** En Puentes, Ajustes. Lo aplica el cargador al abrir (tools/construir.mjs). */
export const selectorIdioma = () => `<label class="casilla"><span><strong>Idioma</strong><small>Cambia los textos de la app. Los títulos de tus canciones quedan como están.</small></span><select data-c="idioma">${[['', 'Como el sistema'], ...IDIOMAS].map(([v, n]) => `<option value="${v}" ${elegido() === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
const filaIdiomas = () => `<div class="idiomas" role="group" aria-label="Idioma">${IDIOMAS.map(([v, n]) => boton1('idioma', n, '', `data-i="${v}" lang="${v}" aria-pressed="${v === IDIOMA}"`)).join('')}</div>`;

// ---- Bienvenida: una sola idea, contada con las manos ----
export const JUNTAR = [['original', 68, 'La original'], ['video', 31, 'El video oficial'], ['reedicion', 17, 'La remasterizada'], ['envivo', 9, 'La del concierto']];
export function vPresenta(toca = '') {
  const van = S.juntas ||= [0]; const pares = JUNTAR.filter((_, i) => van.includes(i)).map(([f, n]) => [f, n]); const n = pares.reduce((a, x) => a + x[1], 0); const lista = van.length === JUNTAR.length;
  return `<section class="presenta"><p class="anfitrion"><cara-de quien="mr"></cara-de><span>Hola, soy Mr Music. Te muestro la idea en un momento.</span></p><h1>Tu canción favorita tiene muchas versiones</h1><p class="entrada">Cada app cuenta la suya por aparte. ${lista ? 'Aquí ya suman juntas.' : 'Tócalas para juntarlas.'}</p>
  <div class="numeral">${cifraCapas(n, pares)}<em>veces</em></div>${leyendaCapas(pares)}
  <div class="juntar" role="group" aria-label="Versiones">${JUNTAR.map(([, m, t], i) => boton1('juntar', `${t}${van.includes(i) ? '' : ` +${m}`}`, '', `data-i="${i}" aria-pressed="${van.includes(i)}"`)).join('')}</div>
  <p class="remate" aria-live="polite">${lista ? 'Eso hace Like Music con toda tu música: una canción, un solo número y cada capa a la vista.' : ''}</p>
  <p class="acciones">${boton1('empezar', 'Empezar', 'principal')}${boton1('poner-ejemplo', 'Ver un ejemplo', 'leve')}</p></section>${toca}
  <section><h2>¿Cómo la quieres ver?</h2>${filaEsteticas()}</section>${filaIdiomas()}
  <p class="nota">Todo queda guardado en este dispositivo, sin registro. <a href="#/cuenta">Ya la uso en otro equipo</a> · <a href="#/privacidad">Cómo cuidamos tus datos</a></p>`;
}

export function vPrivacidad() {
  return `<header class="cab"><button type="button" class="ic" data-a="volver" aria-label="Volver">${icono('atras')}</button><h1>Tus datos</h1></header><p class="nota">Vigente desde el ${VIGENTE}.</p>${PRIVACIDAD.map(([h, ps]) => `<section><h2>${h}</h2>${ps.map((p) => `<p class="lectura">${p}</p>`).join('')}</section>`).join('')}
  <section><h2>Borrar todo</h2><p class="lectura">Quita de este dispositivo tus escuchas, listas, letras, recuerdos y ajustes, y deja Like Music como recién instalada. Tus archivos de música no se tocan.</p><p class="acciones">${boton1('borrar-app', 'Borrar todo', 'peligro')}</p></section>`;
}
