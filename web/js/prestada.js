// Las otras apps, disfrutadas desde aquí. Lo que suena en YouTube, en Spotify o en otra tiene el mismo reproductor que tus archivos; un enlace pegado suena de una, y cada app tiene su página con lo que tú oyes en ella.
import { ES_ANDROID, esc, num, plural, reloj, veces } from './base.js';
import { S, guardarAjustes, obraDe, pistasDe, todasLasObras } from './estado.js';
import { icono, portada, tonoDe } from './arte.js';
import { barraT, tapa, temaR } from './temas.js';
import { SERVICIOS, enFoco, posFoco, puedeAqui } from './puentes.js';
import { arteObra, boton, ruta, soloIcono } from './vistas.js';
import { azarDe } from './cultura.js';
import { vToca } from './toca.js';
import { PEGADO } from './buscador.js';
import { vFila } from './fila.js';
import { datosEnlace, enCaja, enlaceDe, enlaceLista, ponerEnlace, ponerListaYT, ponerMezcla } from './aqui.js';
import { arteFoco } from './mando.js';

const DE_VIDEO = new Set(['youtube', 'ytmusic']);
/** Lo que manda en la pantalla: lo que suena en otra app o, en la web, lo que está abriendo la ventanita. */
export const prestado = () => { const f = enFoco(); if (f?.tipo === 'ext') { const c = enCaja(); return c && c.app === f.app && c.p.ti === f.p.ti ? { ...f, s: c.s } : f; } return f ? null : enCaja(); };
/** El reproductor de lo ajeno: los mismos temas, la misma barra y los mismos caminos que con un archivo tuyo. */
export function vPrestada(f) {
  const { k } = f; const { ti, ar } = f.p; const o = todasLasObras().get(k); const t = temaR(); const mio = pistasDe(k)[0]; const pos = Math.min(posFoco() || 0, f.dur || 0); const v = f.dur ? ((pos / f.dur) * 100).toFixed(2) : 0; const sitio = f.s ? '<div id="aqui-sitio"></div>' : ''; const pantalla = DE_VIDEO.has(f.s);
  const hoja = pantalla ? sitio : `<a class="a-tema" href="#/temas" aria-label="Cambiar el tema del reproductor">${tapa(t, k, arteFoco(f), ar)}</a>`; const g = S.ajustes.gustan[k];
  return `<div class="escena" data-t="${t}" style="${tonoDe(k)}"><header class="cab">${soloIcono('volver', 'atras', 'Volver')}<button type="button" class="a-mano" data-a="alcance">${icono('lupa')}<span>Buscar</span></button><a class="ic" href="#/escena/${S.ajustes.escena || 'vinilo'}" aria-label="Escenas" title="Escenas">${icono('escena')}</a><a class="ic" href="${ruta('cancion', k)}?info" aria-label="Información">${icono('info')}</a></header>
  <div class="sonando ajena" data-p="${pantalla ? 'video' : ''}" style="--v:${v}%;--n:${v};--ini:${(pos / 1000).toFixed(1)}"><div class="sonido">${hoja}<div class="titulos"><div><h1${ti.length > 22 ? ' class="larga"' : ''}>${esc(ti)}</h1><p>${esc(ar || '')}</p></div>${soloIcono('gusta', g ? 'gustado' : 'gusta', 'Me gusta', { k }, g ? 'activo' : '')}</div>
  <p class="nota">${esc(f.nombre)}${o?.n ? ` · ${veces(o.n)}` : ''}</p>${f.dur ? `<div class="avance-t">${barraT(t, k)}<input id="avance-mando" type="range" min="0" max="${Math.round(f.dur)}" value="${Math.round(pos)}" ${f.mueve ? '' : 'disabled'} aria-label="Avance"></div><div class="tiempos"><span id="mpos">${reloj(pos)}</span><span>${reloj(f.dur)}</span></div>` : ''}
  ${f.dur || f.suena ? `<div class="mandos grandes">${soloIcono('foco-ant', 'ant', 'Anterior')}${soloIcono('foco-alternar', f.suena ? 'pausa' : 'play', f.suena ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('foco-sig', 'sig', 'Siguiente')}</div>` : ''}${pantalla ? '' : sitio}
  <nav class="cabos" aria-label="De esta canción"><a href="#/letra">${icono('letra')}<b>Letra</b></a><a href="#/karaoke">${icono('voz')}<b>Karaoke</b></a><a href="#/cine">${icono('escena')}<b>Cine</b></a><button type="button" data-a="jugar">${icono('jugar')}<b>Jugar</b></button><a href="#/siente">${icono('sentir')}<b>Qué siente</b></a><a href="#/temas">${icono('caras')}<b>Temas</b></a>${pantalla ? '' : `<a href="${ruta('video', k)}">${icono('video')}<b>Video</b></a>`}<a href="#/jam">${icono('jam')}<b>Jam</b></a><button type="button" data-a="locutor" aria-pressed="${!!S.ajustes.locutor?.si}">${icono('voz')}<b>Locutor</b></button>${ES_ANDROID ? `<button type="button" data-a="abrir-app" data-app="${esc(f.app)}">${icono('afuera')}<b>${esc(f.nombre)}</b></button>` : ''}</nav>
  ${mio ? `<p class="acciones centro">${boton('voz-mia', 'Seguir con tu archivo', { ic: 'biblioteca', d: { k, aqui: '1' } })}</p>` : ''}</div>
  ${vFila('ext')}</div></div>`;
}

// ---- Pegar un enlace ----
const PG = { q: '', x: null, pinta: null }; const dicePagina = (s) => (s === 'youtube' ? 'YouTube' : SERVICIOS[s].n);
/** La tarjeta de un enlace pegado en el buscador. El nombre llega solo mientras tanto. */
function vPegado(q, pinta) {
  if (!/^(https?:|spotify:|www\.|[\w.]+\.[a-z]{2,3}\/)/i.test(q)) return ''; const lista = enlaceLista(q); const una = enlaceDe(q); if (!lista && !una) return /^(https?:|spotify:)/i.test(q) ? '<section class="bloque"><h2>Ese enlace no es de música</h2><p>Sirven los de canciones de YouTube, Spotify, Apple Music, Deezer y SoundCloud, y las listas de YouTube y Spotify.</p></section>' : '';
  if (PG.q !== q) { PG.q = q; PG.x = null; const [s, id] = una || lista; if (una || s === 'spotify') datosEnlace(s, id).catch(() => null).then((x) => { if (PG.q !== q) return; PG.x = x?.ti ? x : { ti: '', ar: '' }; pinta(); }); else PG.x = { ti: 'Lista de YouTube', ar: '' }; }
  const s = (una || lista)[0]; if (!PG.x) return `<section class="bloque" aria-live="polite"><h2>${dicePagina(s)}</h2><p class="nota" role="status">Buscando cuál es…</p></section>`; const { ti, ar } = PG.x; const k = obraDe({ ti: ti || '?', ar, al: '', f: 'ext' });
  if (!ti) return `<section class="bloque"><h2>No se pudo saber cuál es</h2><form data-f="pegada" class="apilado"><label>Canción<input name="ti" required maxlength="200" autocomplete="off"></label><label>Artista<input name="ar" maxlength="120" autocomplete="off"></label><button class="principal">Oír</button></form></section>`;
  return `<section class="bloque pegada"><div class="arriba">${portada(k, arteObra(k), 'media')}<div class="txt"><p class="sobre">${dicePagina(s)}</p><h2>${esc(ti)}</h2>${ar ? `<p>${esc(ar)}</p>` : ''}</div></div><p class="acciones">${boton('oir-pegado', una ? 'Oír' : 'Poner la lista', { ic: 'play', clase: 'principal' })}${una && lista?.[0] === 'youtube' ? boton('oir-pegado', 'Poner toda la lista', { d: { l: '1' } }) : ''}</p></section>`;
}
const PR = { avisar() {}, andarA() {}, buscar() {}, salir() {} };
export function iniciarPrestada(x) { Object.assign(PR, x); PEGADO.mira = vPegado; }
/** Lo pegado, puesto a sonar. En Android lo de YouTube se ve aquí y lo demás se abre en su app. */
async function oirPegado(q, x, entera = false) {
  const una = enlaceDe(q); const lista = enlaceLista(q); const nombre = x?.ti ? x : { ti: '', ar: '' };
  if (ES_ANDROID || !puedeAqui((una || lista)?.[0])) { if (una?.[0] === 'youtube' && nombre.ti) { const k = obraDe({ ...nombre, al: '', f: 'youtube' }); S.ajustes.videos[k] = una[1]; await guardarAjustes(); S.vistaSuelta = { k, ...nombre }; return PR.andarA(ruta('video', k)); } return PR.salir((una || lista)[0], q); }
  if (lista && (entera || !una)) { if (lista[0] === 'spotify') await ponerEnlace('spotify', lista[1], nombre); else await ponerListaYT(lista[1], lista[2]); } else if (una && nombre.ti) await ponerEnlace(una[0], una[1], nombre); else return; PR.andarA('#/sonando');
}
/** Pegar con un toque: lo copiado se lee y suena. */
async function pegarYOir() {
  let q = ''; try { q = (await navigator.clipboard.readText()).trim(); } catch { /* sin permiso: se escribe a mano */ } const uno = enlaceDe(q) || enlaceLista(q); if (!uno) { PR.buscar(''); return PR.avisar(q ? 'Lo que copiaste no es un enlace de música.' : 'Pega el enlace en el buscador.'); } const x = uno[2] !== undefined && !enlaceDe(q) ? { ti: 'Lista de YouTube', ar: '' } : await datosEnlace(uno[0], uno[1]).catch(() => null); if (!x?.ti) return PR.buscar(q); return oirPegado(q, x);
}

// ---- La página de cada app ----
const deApp = (s) => { const m = new Map(); for (const e of S.escuchas) if (!e.s && (e.f === s || (s === 'youtube' && e.f === 'ytmusic'))) { const k = obraDe(e); const x = m.get(k) || { k, n: 0, u: 0 }; x.n++; x.u = Math.max(x.u, e.t); m.set(k, x); } const o = todasLasObras(); return [...m.values()].flatMap((x) => { const y = o.get(x.k); return y ? [{ ...x, ti: y.titulo, ar: y.artista }] : []; }); };
const DICE_APP = { youtube: 'El video se ve completo. Aquí le pones letra, karaoke, escenas y juegos.', ytmusic: 'Suena con el reproductor de YouTube. Aquí le pones letra, karaoke, escenas y juegos.', spotify: 'Con tu sesión de Spotify abierta en este navegador suena la canción entera; sin ella, 30 segundos.', apple: 'Apple Music no avisa cuándo suena: la canción se suma con un toque.', deezer: 'Con tu sesión de Deezer abierta en este navegador suena la canción entera.', soundcloud: 'Suena la canción entera, con letra, escenas y juegos.' };
export function vDeApp(s) {
  const x = SERVICIOS[s]; if (!x || !puedeAqui(s)) return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(x?.n || 'Tus apps')}</h1></header><section class="vacio"><h2>Esta se abre en su propia app</h2><a class="btn" href="#/mando">Ir al Mando</a></section>`;
  const l = deApp(s); const mas = [...l].sort((a, b) => b.n - a.n || b.u - a.u); const fila = (y) => `<li class="fila"><button type="button" class="toca" data-a="abrir-en" data-s="${s}" data-k="${esc(y.k)}">${portada(y.k, arteObra(y.k))}<span class="txt"><strong>${esc(y.ti)}</strong><small>${esc(y.ar)}</small></span><small class="cuando">${num(y.n)}</small></button></li>`; const primera = (S.ajustes.casa || 'youtube') === s;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(x.n)}</h1></header><p class="entrada">${DICE_APP[s]}</p>
  <p class="acciones">${todasLasObras().size > 2 ? boton('app-mezcla', 'Poner lo mío', { ic: 'play', clase: 'principal', d: { s } }) : ''}${boton('pegar-oir', 'Pegar un enlace', { ic: 'enlace' })}<a class="btn" href="#/buscar">${icono('lupa')}Buscar</a></p>
  ${mas.length ? `<section><h2>Lo que más oyes ahí</h2><ul class="lista">${mas.slice(0, 12).map(fila).join('')}</ul>${mas.length > 12 ? `<p class="nota">${plural(mas.length, 'canción', 'canciones')} en total.</p>` : ''}</section>` : vToca()}
  <label class="casilla"><span><strong>Que todo suene aquí primero</strong><small>Al tocar «Escuchar» en cualquier canción, se busca en ${esc(x.n)}.</small></span><input type="checkbox" data-casa="${s}" ${primera ? 'checked' : ''}></label>
  <p class="acciones">${boton('abrir-servicio', `Ir a la página de ${x.n}`, { ic: 'afuera', clase: 'leve', d: { s } })}</p>`;
}
/** Una mezcla de lo tuyo para esa app: lo que más oyes en ella, revuelto; si no alcanza, lo que más oyes en todas. */
function mezclaApp(s) { const az = azarDe(`${s}${Math.floor(Date.now() / 36e5)}`); const l = deApp(s); const ya = new Set(l.map((x) => x.k)); if (l.length < 25) for (const o of [...todasLasObras().values()].sort((a, b) => b.n - a.n)) { if (l.length >= 40) break; if (!ya.has(o.k) && o.artista) l.push({ k: o.k, ti: o.titulo, ar: o.artista, n: o.n / 3 }); } return l.filter((x) => x.ar).map((x) => [Math.log2(2 + x.n) * (0.3 + az()), x]).sort((a, b) => b[0] - a[0]).slice(0, 30).map((x) => x[1]); }
export const cambioPrestada = (t) => { if (!t.dataset.casa) return false; S.ajustes.casa = t.checked ? t.dataset.casa : 'youtube'; guardarAjustes(); return true; };
export const accionesPrestada = {
  'oir-pegado': (d) => oirPegado(PG.q, PG.x, !!d.l), 'pegar-oir': pegarYOir,
  'app-mezcla': async (d) => { const l = mezclaApp(d.s); if (!l.length) return PR.avisar('Pon algo de música primero.'); PR.andarA('#/sonando'); await ponerMezcla(l, d.s); },
};
export const formaPegada = (f) => oirPegado(PG.q, { ti: f.ti.trim(), ar: (f.ar || '').trim() });
