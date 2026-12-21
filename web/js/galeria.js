// Galería: obras hechas con tus escuchas, y los actos de escucha. Devuelven HTML o pintan un lienzo; no cambian el estado.
import { esc, num, plural, claveDia } from './base.js';
import { S, datos, todasLasObras, pistasDe } from './estado.js';
import { analizar, familiaDe, FAMILIAS } from './identidad.js';
import { desdePeriodo } from './metricas.js';
import { ACTOS, claveDe } from './actos.js';
import { ESCENAS } from './escenas.js';
import { R, actual } from './reproductor.js';
import { boton, soloIcono, periodo, ruta, gruposBib } from './vistas.js';
import { icono } from './arte.js';
import { nombrePeriodo } from './relatos.js';

const FORMAS = {
  original: (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
  video: (c, x, y, r) => { c.beginPath(); c.moveTo(x - r, y - r * 1.1); c.lineTo(x + r * 1.2, y); c.lineTo(x - r, y + r * 1.1); c.fill(); },
  reedicion: (c, x, y, r) => { c.lineWidth = r * 0.6; c.beginPath(); c.arc(x, y, r * 0.85, 0, 7); c.stroke(); },
  envivo: (c, x, y, r) => { for (const d of [-1, 0, 1]) c.fillRect(x + d * r * 0.95 - r * 0.25, y - r * (d ? 1 : 1.5), r * 0.5, r * (d ? 2 : 3)); },
  colaboracion: (c, x, y, r) => { for (const d of [-0.75, 0.75]) { c.beginPath(); c.arc(x + d * r, y, r * 0.65, 0, 7); c.fill(); } },
  recopilatorio: (c, x, y, r) => c.fillRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8),
  otra: (c, x, y, r) => c.fillRect(x - r, y - r * 0.2, r * 2, r * 0.4),
};
const colorCss = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const horaCorta = (h) => `${h % 12 || 12} ${h < 12 ? 'a. m.' : 'p. m.'}`;

/** Cada escucha es un signo: a lo ancho el tiempo, a lo alto la hora del día. */
export function pintarTiempo(c, w, h) {
  const desde = desdePeriodo(S.ajustes.periodo) || S.escuchas[0]?.t || 0; const l = S.escuchas.filter((e) => !e.s && e.t >= desde); const ini = Math.min(desde, l[0]?.t ?? desde); const tramo = Math.max(864e5, Date.now() - ini);
  const izq = w * 0.12; const util = w - izq - w * 0.03; const alto = h * 0.94; const r0 = Math.max(1.1, Math.min(w / 62, (w / 9) / Math.sqrt(Math.max(1, l.length) / 2)));
  c.font = `500 ${Math.max(11, w / 34)}px system-ui,sans-serif`; c.fillStyle = colorCss('--suave'); c.textBaseline = 'middle';
  for (const x of [0, 6, 12, 18]) { const y = h * 0.03 + (x / 24) * alto; c.fillText(horaCorta(x), 0, y); c.globalAlpha = 0.18; c.fillRect(izq, y, util, 1); c.globalAlpha = 1; }
  for (const e of l) { const d = new Date(e.t); const f = familiaDe(analizar(e).tipo); const y = h * 0.03 + ((d.getHours() + d.getMinutes() / 60) / 24) * alto; const x = izq + ((e.t - ini) / tramo) * util; const r = r0 * (0.65 + Math.min(1, (e.d || 180000) / 300000) * 0.6); c.fillStyle = c.strokeStyle = colorDe(f); (FORMAS[f] || FORMAS.otra)(c, x, y, r); }
}
let coloresFam = {}; const colorDe = (f) => coloresFam[f] ||= colorCss(`--f-${f}`);
/** Tu día como un ritmo en círculo: 24 pulsos, y los golpes son las horas en que más suena música. */
export function pintarClave(c, w, h, en = -1) {
  const { horas } = datos().resumen; const k = claveDe(horas); if (!k) return; const cx = w / 2; const cy = h / 2; const R = Math.min(w, h) * 0.36; const max = Math.max(...horas); const p = (i, r) => [cx + Math.cos((i / 24) * Math.PI * 2 - Math.PI / 2) * r, cy + Math.sin((i / 24) * Math.PI * 2 - Math.PI / 2) * r];
  c.fillStyle = colorCss('--accion'); c.globalAlpha = 0.2; c.beginPath(); k.golpes.forEach((g, i) => c[i ? 'lineTo' : 'moveTo'](...p(g, R))); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = colorCss('--accion'); c.lineWidth = Math.max(2, w / 130); c.lineJoin = 'round'; c.stroke();
  for (let i = 0; i < 24; i++) { const g = k.golpes.includes(i); const r = w * (0.007 + 0.024 * (horas[i] / max)) * (i === en ? 1.7 : 1); c.fillStyle = i === en ? colorCss('--tinta') : g ? colorCss('--contra') : colorCss('--suave'); c.beginPath(); c.arc(...p(i, R), r, 0, 7); c.fill(); }
  c.font = `600 ${Math.max(12, w / 30)}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 24; i++) if (k.golpes.includes(i) || i % 6 === 0) { c.fillStyle = colorCss(k.golpes.includes(i) ? '--tinta' : '--suave'); c.fillText(i, ...p(i, R * 1.2)); } c.textAlign = 'start';
}
/** Pinta los lienzos de la galería que estén en pantalla. */
export function pintarGaleria(raiz, en = -1) {
  coloresFam = {};
  for (const l of raiz.querySelectorAll('canvas[data-obra]')) { const w = l.clientWidth; if (!w) continue; const z = Math.min(2, devicePixelRatio || 1); const h = l.clientHeight; l.width = w * z; l.height = h * z; const c = l.getContext('2d'); c.scale(z, z); if (l.dataset.obra === 'clave') pintarClave(c, w, h, en); else pintarTiempo(c, w, h); }
}
/** Cartel 1080×1350 de una obra de la galería. */
export async function cartelObra(obra) {
  const L = document.createElement('canvas'); L.width = 1080; L.height = 1350; const c = L.getContext('2d'); c.fillStyle = colorCss('--fondo'); c.fillRect(0, 0, 1080, 1350); coloresFam = {}; const { resumen: r } = datos();
  c.save(); c.translate(70, 70); if (obra === 'clave') pintarClave(c, 940, 980); else pintarTiempo(c, 940, 980); c.restore(); c.textAlign = 'start'; c.textBaseline = 'alphabetic';
  c.fillStyle = colorCss('--tinta'); c.font = '800 84px "Roboto Condensed","Arial Narrow",sans-serif-condensed,sans-serif'; c.fillText(obra === 'clave' ? 'Mi clave' : 'Mi partitura', 70, 1180);
  c.fillStyle = colorCss('--suave'); c.font = '500 36px system-ui,sans-serif'; c.fillText(`${plural(r.n, 'escucha', 'escuchas')} en ${nombrePeriodo().replace('toda tu', 'toda mi')}`, 70, 1236); c.fillText('Like Music', 70, 1296);
  return new Promise((ok) => L.toBlob(ok, 'image/png'));
}

export function vGaleria() {
  const { resumen: r } = datos(); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Galería</h1></header>${periodo()}`;
  if (r.n < 10) return `${cab}<section class="vacio"><h2>Todavía no hay obra</h2><p>Con diez escuchas en este periodo se dibujan solas.</p></section>`;
  const k = claveDe(r.horas); const fam = [...r.familias].sort((a, b) => b[1] - a[1]);
  return `${cab}<div class="dos galeria"><section><h2>Tu partitura</h2><p class="entrada">Cada signo es una escucha. A lo ancho pasa el tiempo; a lo alto, la hora del día. La forma dice qué versión era.</p><canvas data-obra="tiempo" role="img" aria-label="Partitura de ${plural(r.n, 'escucha', 'escuchas')} en ${nombrePeriodo()}"></canvas>
  <ul class="leyenda signos">${fam.map(([f, n]) => `<li><i class="f-${f} s-${f}"></i>${FAMILIAS[f]} <b>${num(n)}</b></li>`).join('')}</ul><p class="acciones">${boton('compartir-obra', 'Compartir', { ic: 'compartir', d: { o: 'tiempo' } })}</p></section>
  ${k ? `<section><h2>Tu clave</h2><p class="entrada">Tu día como un ritmo de 24 pulsos. Los golpes son las horas en que más pones música: ${new Intl.ListFormat('es').format(k.golpes.map(String))}.</p><canvas data-obra="clave" class="redonda" role="img" aria-label="Ritmo de 24 pulsos con golpes a las ${k.golpes.map(horaCorta).join(', ')}"></canvas><p class="patron" aria-label="Intervalos en horas">${k.intervalos.map((x) => `<b>${x}</b>`).join('')}</p><p class="acciones">${boton('oir-clave', 'Oír mi clave', { ic: 'play', clase: 'principal' })}${boton('compartir-obra', 'Compartir', { ic: 'compartir', d: { o: 'clave' } })}</p></section>` : ''}</div>
  <section><h2>Actos de escucha</h2><p class="entrada">Pequeñas propuestas para oír de otra manera. Sale una cada día.</p><a class="btn" href="#/actos">Ver los actos</a></section>
  <details class="origen"><summary>De dónde vienen estas obras</summary><p>La partitura parte de la notación gráfica del siglo XX, que escribía la música con formas. La clave parte de la geometría del ritmo de Godfried Toussaint, que dibuja los ritmos como puntos en un círculo; la clave son, por ejemplo, tiene cinco golpes en dieciséis pulsos. Los actos parten de las <i>Sonic Meditations</i> de Pauline Oliveros, piezas escritas en palabras para cualquier persona. Los dibujos y los textos son propios.</p></details>`;
}

const fraseActo = (a, o) => esc(a.d).replace('%s', `<strong>${esc(o.titulo)}</strong>`);
export function tarjetaActo() {
  const x = S.ajustes.acto; const a = x && ACTOS.find((y) => y.id === x.id); const o = x && todasLasObras().get(x.k); if (!a || !o) return '';
  const hecho = S.ajustes.actos[x.dia]; const suena = gruposBib().mapa.has(o.k);
  return `<section class="acto"><p class="sobre">Acto de hoy</p><h2>${a.t}</h2><p>${fraseActo(a, o)}</p><p class="acciones">${a.id === 'versiones' && pistasDe(o.k).length > 1 ? `<a class="btn" href="${ruta('cara', o.k)}">Ponerlas cara a cara</a>` : suena ? boton('tocar-obra', 'Empezar', { ic: 'play', clase: 'principal', d: { k: o.k } }) : boton('otros-servicios', 'Abrir en otra app', { ic: 'afuera', clase: 'principal', d: { k: o.k } })}${boton('acto-hecho', hecho ? 'Hecho' : 'Lo hice', { ic: hecho ? 'ok' : '', d: { dia: x.dia } })}</p></section>`;
}
export function vActos() {
  const h = S.ajustes.actos; const cuantos = Object.keys(h).length; const por = new Map(); for (const id of Object.values(h)) por.set(id, (por.get(id) || 0) + 1);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Actos de escucha</h1></header>${tarjetaActo() || '<p class="entrada">Cuando tengas algunas escuchas, aquí sale un acto distinto cada día.</p>'}
  <section><h2>Todos</h2><p class="entrada">${cuantos ? `Has hecho ${plural(cuantos, 'acto', 'actos')}; te ${ACTOS.length - por.size === 1 ? 'falta' : 'faltan'} ${ACTOS.length - por.size} por descubrir.` : 'Se descubren al hacerlos.'}</p><ul class="actos">${ACTOS.map((a) => `<li class="${por.has(a.id) ? 'hecho' : ''}"><strong>${a.t}</strong><small>${por.has(a.id) ? `${esc(a.d.replace('%s', 'una canción'))}` : 'Sin descubrir'}</small></li>`).join('')}</ul></section>`;
}

/** Escenario a pantalla completa. */
export function vEscena(id) {
  const p = actual(); const e = ESCENAS[id]; if (!p || !e) return '<section class="vacio"><h1>No hay nada sonando</h1><p>Pon una canción de tu biblioteca y vuelve a la escena.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>';
  return `<div class="tablas" data-escena="${id}"><canvas id="lienzo" role="img" aria-label="${e.n}: ${e.d}"></canvas><header>${soloIcono('volver-escena', 'atras', 'Volver a la canción')}<span class="aire"></span>${id === 'luz' ? boton('borrar-luz', 'Borrar mi luz', { clase: 'leve' }) : ''}${soloIcono('sobre-escena', 'info', 'Qué es esta escena', { id })}${soloIcono('compartir-escena', 'compartir', 'Compartir una imagen')}</header>
  <p id="pie-escena" class="pie"></p><footer><div class="corrida" role="group" aria-label="Escenas">${Object.entries(ESCENAS).map(([k, x]) => `<a href="${ruta('escena', k)}" class="btn"${k === id ? ' aria-current="true"' : ''}>${x.n}</a>`).join('')}</div>${mandoEscena()}</footer></div>`;
}
export const mandoEscena = () => `<button type="button" class="ic central" id="mando-escena" data-a="alternar" aria-label="${R.sonando ? 'Pausar' : 'Reproducir'}">${icono(R.sonando ? 'pausa' : 'play')}</button>`;
export const hoyClave = () => claveDia(Date.now());
