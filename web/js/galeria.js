// Galería: obras hechas con tus escuchas, y los actos de escucha. Devuelven HTML o pintan un lienzo; no cambian el estado.
import { enLista, esc, num, plural, claveDia, horaDe, reloj, sumar } from './base.js';
import { S, datos, todasLasObras, obraDe, pistasDe } from './estado.js';
import { analizar, describir, familiaDe, FAMILIAS } from './identidad.js';
import { desdePeriodo, estratosDe } from './metricas.js';
import { ACTOS, claveDe } from './actos.js';
import { ESCENAS } from './escenas.js';
import { CON_LENTE } from './escenas3.js';
import { CON_ELENCO } from './elenco.js';
import { hayLente } from './lente.js';
import { R, actual } from './reproductor.js';
import { boton, soloIcono, periodo, ruta, gruposBib } from './vistas.js';
import { dueloActivo, posDuelo, largoDuelo } from './versus.js';
import { icono, cifraCapas, comoImagen, letraGrande, letraTexto } from './arte.js';
import { caratula } from './esteticas.js';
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


/** Cada escucha es un signo: a lo ancho el tiempo, a lo alto la hora del día. */
export function pintarTiempo(c, w, h) {
  const desde = desdePeriodo(S.ajustes.periodo) || S.escuchas[0]?.t || 0; const l = S.escuchas.filter((e) => !e.s && e.t >= desde); const ini = Math.min(desde, l[0]?.t ?? desde); const tramo = Math.max(864e5, Date.now() - ini);
  const izq = w * 0.12; const util = w - izq - w * 0.03; const alto = h * 0.94; const r0 = Math.max(1.1, Math.min(w / 62, (w / 9) / Math.sqrt(Math.max(1, l.length) / 2)));
  c.font = `500 ${Math.max(11, w / 34)}px ${letraTexto()}`; c.fillStyle = colorCss('--suave'); c.textBaseline = 'middle';
  for (const x of [0, 6, 12, 18]) { const y = h * 0.03 + (x / 24) * alto; c.fillText(horaDe(x), 0, y); c.globalAlpha = 0.18; c.fillRect(izq, y, util, 1); c.globalAlpha = 1; }
  for (const e of l) { const d = new Date(e.t); const f = familiaDe(analizar(e).tipo); const y = h * 0.03 + ((d.getHours() + d.getMinutes() / 60) / 24) * alto; const x = izq + ((e.t - ini) / tramo) * util; const r = r0 * (0.65 + Math.min(1, (e.d || 180000) / 300000) * 0.6); c.fillStyle = c.strokeStyle = colorDe(f); (FORMAS[f] || FORMAS.otra)(c, x, y, r); }
}
let coloresFam = {}; const colorDe = (f) => coloresFam[f] ||= colorCss(`--f-${f}`);
/** Tu día como un ritmo en círculo: 24 pulsos, y los golpes son las horas en que más suena música. */
export function pintarClave(c, w, h, en = -1) {
  const { horas } = datos().resumen; const k = claveDe(horas); if (!k) return; const cx = w / 2; const cy = h / 2; const R = Math.min(w, h) * 0.36; const max = Math.max(...horas); const p = (i, r) => [cx + Math.cos((i / 24) * Math.PI * 2 - Math.PI / 2) * r, cy + Math.sin((i / 24) * Math.PI * 2 - Math.PI / 2) * r];
  c.fillStyle = colorCss('--accion'); c.globalAlpha = 0.2; c.beginPath(); k.golpes.forEach((g, i) => c[i ? 'lineTo' : 'moveTo'](...p(g, R))); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = colorCss('--accion'); c.lineWidth = Math.max(2, w / 130); c.lineJoin = 'round'; c.stroke();
  for (let i = 0; i < 24; i++) { const g = k.golpes.includes(i); const r = w * (0.007 + 0.024 * (horas[i] / max)) * (i === en ? 1.7 : 1); c.fillStyle = i === en ? colorCss('--tinta') : g ? colorCss('--contra') : colorCss('--suave'); c.beginPath(); c.arc(...p(i, R), r, 0, 7); c.fill(); }
  c.font = `600 ${Math.max(12, w / 30)}px ${letraTexto()}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 24; i++) if (k.golpes.includes(i) || i % 6 === 0) { c.fillStyle = colorCss(k.golpes.includes(i) ? '--tinta' : '--suave'); c.fillText(i, ...p(i, R * 1.2)); } c.textAlign = 'start';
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
  c.fillStyle = colorCss('--tinta'); c.font = `800 84px ${letraGrande()}`; c.fillText(obra === 'clave' ? 'Mi clave' : 'Mi partitura', 70, 1180);
  c.fillStyle = colorCss('--suave'); c.font = `500 36px ${letraTexto()}`; c.fillText(`${plural(r.n, 'escucha', 'escuchas')} en ${nombrePeriodo().replace('toda tu', 'toda mi')}`, 70, 1236); c.fillText('Like Music', 70, 1296);
  return new Promise((ok) => L.toBlob(ok, 'image/png'));
}

export function vGaleria() {
  const { resumen: r } = datos(); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Galería</h1></header>${periodo()}`;
  if (r.n < 10) return `${cab}<section class="vacio"><cara-de quien="surco"></cara-de><h2>Todavía no hay obra</h2><p>Con diez escuchas en este periodo se dibujan solas.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>`;
  const k = claveDe(r.horas); const fam = [...r.familias].sort((a, b) => b[1] - a[1]);
  return `${cab}<div class="dos galeria"><section><h2>Tu partitura</h2><p class="entrada">Cada signo es una escucha. A lo ancho pasa el tiempo; a lo alto, la hora del día. La forma dice qué versión era.</p><canvas data-obra="tiempo" role="img" aria-label="Partitura de ${plural(r.n, 'escucha', 'escuchas')} en ${nombrePeriodo()}"></canvas>
  <ul class="leyenda signos">${fam.map(([f, n]) => `<li><i class="f-${f} s-${f}"></i>${FAMILIAS[f]} <b>${num(n)}</b></li>`).join('')}</ul><p class="acciones">${boton('compartir-obra', 'Compartir', { ic: 'compartir', d: { o: 'tiempo' } })}</p></section>
  ${k ? `<section><h2>Tu clave</h2><p class="entrada">Tu día como un ritmo de 24 pulsos. Los golpes son las horas en que más pones música: ${enLista(k.golpes.map(String))}.</p><canvas data-obra="clave" class="redonda" role="img" aria-label="Ritmo de 24 pulsos con golpes a las ${k.golpes.map(horaDe).join(', ')}"></canvas><p class="patron" aria-label="Intervalos en horas">${k.intervalos.map((x) => `<b>${x}</b>`).join('')}</p><p class="acciones">${boton('oir-clave', 'Oír mi clave', { ic: 'play', clase: 'principal' })}${boton('compartir-obra', 'Compartir', { ic: 'compartir', d: { o: 'clave' } })}</p></section>` : ''}</div>
  <section><h2>Museo del año</h2><p class="entrada">Doce salas, una por mes, con la canción que mandó en cada una.</p><a class="btn" href="#/museo">Entrar al museo</a></section>
  <section><h2>Actos de escucha</h2><p class="entrada">Pequeñas propuestas para oír de otra manera. Sale una cada día.</p><a class="btn" href="#/actos">Ver los actos</a></section>
  <details class="origen"><summary>De dónde vienen estas obras</summary><p>La partitura parte de la notación gráfica del siglo XX, que escribía la música con formas. La clave parte de la geometría del ritmo de Godfried Toussaint, que dibuja los ritmos como puntos en un círculo; la clave son, por ejemplo, tiene cinco golpes en dieciséis pulsos. Los actos parten de las <i>Sonic Meditations</i> de Pauline Oliveros, piezas escritas en palabras para cualquier persona. Los dibujos y los textos son propios.</p></details>`;
}

const fraseActo = (a, o) => esc(a.d).replace('%s', `<strong>${esc(o.titulo)}</strong>`);
export function tarjetaActo() {
  const x = S.ajustes.acto; const a = x && ACTOS.find((y) => y.id === x.id); const o = x && todasLasObras().get(x.k); if (!a || !o) return '';
  const hecho = S.ajustes.actos[x.dia]; const suena = gruposBib().mapa.has(o.k);
  return `<section class="acto"><p class="sobre">Acto de hoy</p><h2>${a.t}</h2><p>${fraseActo(a, o)}</p><p class="acciones">${a.id === 'versiones' && pistasDe(o.k).length > 1 ? `<a class="btn" href="${ruta('versus', o.k)}">Ponerlas cara a cara</a>` : suena ? boton('tocar-obra', 'Empezar', { ic: 'play', clase: 'principal', d: { k: o.k } }) : boton('otros-servicios', 'Abrir en otra app', { ic: 'afuera', clase: 'principal', d: { k: o.k } })}${boton('acto-hecho', hecho ? 'Hecho' : 'Lo hice', { ic: hecho ? 'ok' : '', d: { dia: x.dia } })}</p></section>`;
}
export function vActos() {
  const h = S.ajustes.actos; const cuantos = Object.keys(h).length; const por = new Map(); for (const id of Object.values(h)) por.set(id, (por.get(id) || 0) + 1);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Actos de escucha</h1></header>${tarjetaActo() || '<p class="entrada">Cuando tengas algunas escuchas, aquí sale un acto distinto cada día.</p>'}
  <section><h2>Todos</h2><p class="entrada">${cuantos ? `Has hecho ${plural(cuantos, 'acto', 'actos')}; te ${ACTOS.length - por.size === 1 ? 'falta' : 'faltan'} ${ACTOS.length - por.size} por descubrir.` : 'Se descubren al hacerlos.'}</p><ul class="actos">${ACTOS.map((a) => `<li class="${por.has(a.id) ? 'hecho' : ''}"><strong>${a.t}</strong><small>${por.has(a.id) ? `${esc(a.d.replace('%s', 'una canción'))}` : 'Sin descubrir'}</small></li>`).join('')}</ul></section>`;
}

/** Primero las que se viven por dentro; si el celular no puede con ellas, no salen. */
const ordenEscenas = () => { const l = Object.entries(ESCENAS); const d = (x) => CON_LENTE.includes(x[0]) && x[0] !== 'viaje'; const g = (x) => CON_ELENCO.includes(x[0]); return [...l.filter((x) => x[0] === 'viaje'), ...l.filter(g), ...(hayLente() ? l.filter(d) : []), ...l.filter((x) => x[0] !== 'viaje' && !g(x) && !d(x))]; };
/** Escenario a pantalla completa. */
export function vEscena(id) {
  const p = enFoco(); const e = ESCENAS[id]; if (!p || !e) return '<section class="vacio"><cara-de quien="surco"></cara-de><h1>No hay nada sonando</h1><p>Pon una canción aquí o en otra app y vuelve a la escena.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>';
  return `<div class="tablas" data-escena="${id}"><canvas id="lienzo" role="img" aria-label="${e.n}: ${e.d}"></canvas><header>${soloIcono('volver', 'atras', 'Volver')}<span class="aire"></span>${id === 'luz' ? boton('borrar-luz', 'Borrar mi luz', { clase: 'leve' }) : soloIcono('jugar', 'jugar', 'Jugar con esta canción')}${soloIcono('alcance', 'lupa', 'Buscar en tu música')}${navigator.vibrate ? `<button type="button" class="ic" data-a="sentir" aria-pressed="${!!S.ajustes.sentir}" aria-label="Sentir los golpes" title="Sentir los golpes">${icono('sentir')}</button>` : ''}${soloIcono('sobre-escena', 'info', 'Qué es esta escena', { id })}${soloIcono('video-escena', 'video', 'Crear un video')}${soloIcono('compartir-escena', 'compartir', 'Compartir una imagen')}</header>
  <p id="pie-escena" class="pie"></p><footer><div class="corrida" role="group" aria-label="Escenas">${ordenEscenas().map(([k, x]) => `<a href="${ruta('escena', k)}" class="btn"${k === id ? ' aria-current="true"' : ''}>${x.n}</a>`).join('')}</div>${mandoEscena()}</footer></div>`;
}
export const mandoEscena = () => `<button type="button" class="ic central" id="mando-escena" data-a="foco-alternar" aria-label="${enFoco()?.suena ? 'Pausar' : 'Reproducir'}">${icono(enFoco()?.suena ? 'pausa' : 'play')}</button>`;
export const hoyClave = () => claveDia(Date.now());

// ---- Museo del año ----
const MESES_MUSEO = [...Array(12)].map((_, m) => new Date(2024, m, 1).toLocaleDateString('es-CO', { month: 'long' }));
/** La canción que mandó en cada mes de un año, con sus versiones. */
export function salasDe(anio) {
  const meses = [...Array(12)].map(() => new Map());
  for (const e of S.escuchas) { if (e.s) continue; const d = new Date(e.t); if (d.getFullYear() !== anio) continue; const k = obraDe(e); const m = meses[d.getMonth()]; let x = m.get(k); if (!x) m.set(k, x = { k, n: 0, tipos: new Map() }); x.n++; sumar(x.tipos, analizar(e).tipo); }
  return meses.map((m, i) => { const x = [...m.values()].sort((a, b) => b.n - a.n)[0]; return x ? { mes: MESES_MUSEO[i], i, k: x.k, n: x.n, titulo: todasLasObras().get(x.k)?.titulo || '', artista: todasLasObras().get(x.k)?.artista || '', versiones: [...x.tipos].map(([tipo, n]) => ({ tipo, n })), semilla: `${x.k}·${anio}-${i}` } : null; });
}
const anioMuseo = (k) => (/^\d{4}$/.test(k) ? +k : new Date(S.escuchas.at(-1)?.t || Date.now()).getFullYear());
export function vMuseo(k) {
  const anio = anioMuseo(k); const salas = salasDe(anio); const hay = salas.filter(Boolean); const primero = new Date(S.escuchas[0]?.t || Date.now()).getFullYear();
  const paso = (d, t, c) => `<a class="ic paso ${c}" href="${ruta('museo', String(anio + d))}" aria-label="${t}">${icono('atras')}</a>`;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Museo de ${anio}</h1>${anio > primero ? paso(-1, 'Año anterior', '') : ''}${anio < new Date().getFullYear() ? paso(1, 'Año siguiente', 'sigue') : ''}</header>
  ${hay.length ? `<p class="entrada">Cada mes pinta un cuadro con la canción que más sonó. Toca uno para llevártelo.</p><ol class="museo">${hay.map((s) => `<li><button type="button" data-a="compartir-sala" data-anio="${anio}" data-m="${s.i}" aria-label="${s.mes}: ${esc(s.titulo)}, ${plural(s.n, 'vez', 'veces')}. Compartir"><span class="cuadro">${caratula(s.semilla)}</span><small>${s.mes}</small><strong>${esc(s.titulo)}</strong>${cifraCapas(s.n, estratosDe(s.versiones))}</button></li>`).join('')}</ol><p class="acciones">${boton('compartir-museo', 'Compartir el año entero', { ic: 'compartir', clase: 'principal', d: { anio } })}</p>` : '<section class="vacio"><cara-de quien="surco"></cara-de><h2>Salas vacías</h2><p>No hay escuchas guardadas de este año.</p></section>'}`;
}
/** Cartel 1080×1350 con los doce cuadros. */
export async function cartelMuseo(anio) {
  const L = document.createElement('canvas'); L.width = 1080; L.height = 1350; const c = L.getContext('2d'); c.fillStyle = colorCss('--fondo'); c.fillRect(0, 0, 1080, 1350); const salas = salasDe(anio); const lado = 300; const alto = 265;
  c.fillStyle = colorCss('--tinta'); c.font = `800 96px ${letraGrande()}`; c.fillText(`Mi ${anio}`, 60, 130);
  for (let i = 0; i < 12; i++) { const s = salas[i]; const x = 60 + (i % 3) * 330; const y = 175 + Math.floor(i / 3) * 280; c.save(); c.beginPath(); c.roundRect(x, y, lado, alto - 65, 18); c.fillStyle = colorCss('--campo'); c.fill(); c.clip(); const img = s && await comoImagen(caratula(s.semilla)); if (img) c.drawImage(img, x, y - 30, lado, lado); c.restore(); c.fillStyle = colorCss('--suave'); c.font = `600 24px ${letraTexto()}`; c.fillText(MESES_MUSEO[i], x, y + alto - 34); if (s) { c.fillStyle = colorCss('--tinta'); c.font = `600 26px ${letraTexto()}`; let t = s.titulo; while (t.length > 3 && c.measureText(t === s.titulo ? t : `${t}…`).width > lado) t = t.slice(0, -1); c.fillText(t === s.titulo ? t : `${t.trim()}…`, x, y + alto - 5); } }
  c.fillStyle = colorCss('--suave'); c.font = `600 32px ${letraTexto()}`; c.fillText('Like Music', 60, 1318);
  return new Promise((ok) => L.toBlob(ok, 'image/png'));
}

// ---- Cara a cara ----
export const caraDe = (p) => { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return { version: a.version, t: describir(a).replace(/^(?:La versión|The|A versão) /, '').replace(/^./, (x) => x.toUpperCase()), f: familiaDe(a.tipo) }; };
/** estado: { ciego, orden:[0,1], error, revelado } */
export function vVersus(k, pistas, e) {
  const titulo = gruposBib().mapa.get(k)?.titulo || ''; const d = dueloActivo(); const listo = d?.listo; const oculto = e.ciego && !e.revelado;
  if (pistas.length < 2) return `<section class="vacio"><cara-de quien="surco"></cara-de><h1>Falta una versión</h1><p>El cara a cara necesita dos archivos de la misma canción en tu biblioteca.</p><a class="btn" href="${ruta('cancion', k)}">Volver a la canción</a></section>`;
  const lado = (pos) => { const i = e.orden[pos]; const c = caraDe(e.par[i]); const sale = listo && d.cual === i; return `<button type="button" class="lado l${pos}" data-a="versus-pasar" data-i="${i}" aria-pressed="${!!sale}" ${listo ? '' : 'disabled'}><strong>${oculto ? (pos ? 'B' : 'A') : esc(c.t)}</strong><small>${sale ? (d.suena ? 'Sonando' : 'Lista') : 'Toca para pasar aquí'}</small></button>`; };
  return `<div class="tablas versus"><header>${soloIcono('volver', 'atras', 'Volver')}<b>${esc(titulo)}</b>${pistas.length > 2 ? boton('versus-elegir', 'Versiones', { clase: 'leve' }) : ''}<button type="button" data-a="versus-ciego" aria-pressed="${e.ciego}">A ciegas</button></header>
  <div class="lados">${lado(0)}${lado(1)}</div>
  <footer><p class="nota" role="status">${e.error ? esc(e.error) : !listo ? 'Escuchando las dos versiones para encajarlas…' : d.mapa.seguro ? 'Encajadas por el sonido y al mismo volumen.' : 'No encajan solas: cambian en el mismo segundo.'}</p><input id="avance-versus" type="range" min="0" max="${Math.round(largoDuelo() * 1000) || 1}" value="${Math.round(posDuelo() * 1000)}" aria-label="Avance" ${listo ? '' : 'disabled'}><div class="tiempos"><span id="vpos">${reloj(posDuelo() * 1000)}</span><span>${oculto ? '' : reloj(largoDuelo() * 1000)}</span></div>
  <div class="fila-versus">${boton('versus-prefiero', 'Prefiero esta', { ic: 'gusta' })}<button type="button" class="ic central" data-a="versus-alternar" aria-label="${d?.suena ? 'Pausar' : 'Reproducir'}" ${listo ? '' : 'disabled'}>${icono(d?.suena ? 'pausa' : 'play')}</button></div></footer></div>`;
}
