// Radio del mundo: un globo propio con las emisoras que transmiten por internet. El directorio es Radio Browser, abierto y hecho por voluntarios.
import { tapa, temaR } from './temas.js';
import { $, ES_ANDROID, IDIOMA, esc, duracionLarga, num, sinMover } from './base.js';
import { S, guardarAjustes, obraDe, todasLasObras } from './estado.js';
import { LISTA_S, SENTIRES } from './sentimiento.js';
import { filaSono, montarDial, sonadas, vDial, vSono } from './dial.js';
import { llave } from './identidad.js';
import { COSTAS } from './mundo.js';
import { mineralDe, icono, portada } from './arte.js';
import { portadaDe } from './catalogo.js';
import { R, actual, agachar, alCambiar, alternar, irA, tocar } from './reproductor.js';
import { larga, montarLargas } from './larga.js';
import { boton, soloIcono, ruta } from './vistas.js';

const SEDES = ['de1', 'de2', 'fi1', 'at1', 'all']; const RAD = Math.PI / 180; let sede = Math.floor(Math.random() * 4);
/** Pregunta al directorio. Tiene varias sedes: si una no contesta, sigue la otra. */
async function pedirRadio(camino, x = {}) { let error; for (let i = 0; i < SEDES.length; i++) { const n = (sede + i) % SEDES.length; try { const r = await fetch(`https://${SEDES[n]}.api.radio-browser.info/json/${camino}?${new URLSearchParams(x)}`, { signal: AbortSignal.timeout(20000) }); if (r.ok) { sede = n; return await r.json(); } error = new Error(`radio ${r.status}`); } catch (e) { error = e; if (navigator.onLine === false) break; } } throw error; }
const BASE_R = { hidebroken: true, order: 'clickcount', reverse: true };
let paises = null; const pais = (c) => { try { paises ||= new Intl.DisplayNames([IDIOMA], { type: 'region' }); return c ? paises.of(c) : ''; } catch { return c; } };
/** El nombre sin la ficha técnica: muchas traen la licencia y las frecuencias entre paréntesis. */
export const nombreEmisora = (t) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); const c = s.replace(/\s*[([][^)\]]*(?:[mk]hz|\bH[JK][A-Z]{2}\b)[^)\]]*[)\]]/gi, '').replace(/\s+-\s+H[JK][A-Z]{2}\b.*$/, '').trim(); return (c.length > 2 ? c : s).slice(0, 70); };
const limpiaEm = (x) => { const url = x.url_resolved || x.url; return { id: x.stationuuid, url, ...(x.url && x.url !== url ? { url2: x.url } : {}), ti: nombreEmisora(x.name), ar: [x.state, pais(x.countrycode)].filter((y, i, l) => y && l.indexOf(y) === i).join(', ').slice(0, 60), c: x.countrycode, lat: x.geo_lat, lon: x.geo_long, tags: String(x.tags || '').split(',').slice(0, 4).join(', '), kb: x.bitrate || 0, n: x.clickcount || 0, al: '' }; };
// Android abre todas. Un navegador no puede oír las que transmiten sin cifrar y, a veces, tampoco las que van por pedacitos.
const abreHls = ES_ANDROID || (typeof document !== 'undefined' && !!document.createElement('audio').canPlayType('application/vnd.apple.mpegurl'));
const sirve = (x) => x.name?.trim() && (ES_ANDROID ? /^https?:/ : /^https:/).test(x.url_resolved || x.url || '') && (abreHls || !x.hls);
/** Quita repetidas: la misma dirección, o el mismo nombre en el mismo país. Queda la más sintonizada, que viene primero. */
export function unicas(l) { const ya = new Set(); return l.filter((e) => { const a = e.url.replace(/^https?:|#.*$/g, ''); const b = [llave(e.ti), e.c].join('|'); if (ya.has(a) || ya.has(b)) return false; ya.add(a); ya.add(b); return true; }); }
const pedirEmisoras = async (x) => (await pedirRadio('stations/search', { ...BASE_R, ...x })).filter(sirve).map(limpiaEm);

/** Abre web/emisoras.json: cada lugar es la distancia al anterior en una cuadrícula de un cuarto de grado, y cuántas emisoras tiene. */
export function abrirEmisoras(d) { let k = 0; return { ...d, lugares: d.lugares.split(' ').filter(Boolean).map((x) => { const [a, n] = x.split('.'); k += parseInt(a, 36); const lat = (Math.floor(k / 1441) - 360) / 4; const lon = ((k % 1441) - 720) / 4; return { lat, lon, n: n ? parseInt(n, 36) : 1, v: enTres(lat, lon), l: null }; }) }; }
let DIR = null; const directorio = () => (DIR ||= abrirEmisoras(JSON.parse($('#emisoras')?.textContent || '{"total":0,"paises":{},"lugares":""}')));
const HUSOS = { Bogota: 'CO', Mexico_City: 'MX', Monterrey: 'MX', Lima: 'PE', Santiago: 'CL', Buenos_Aires: 'AR', Caracas: 'VE', Guayaquil: 'EC', La_Paz: 'BO', Asuncion: 'PY', Montevideo: 'UY', Panama: 'PA', Costa_Rica: 'CR', Guatemala: 'GT', Santo_Domingo: 'DO', Madrid: 'ES', Sao_Paulo: 'BR', Lisbon: 'PT', Paris: 'FR', Rome: 'IT', Berlin: 'DE', Amsterdam: 'NL', Brussels: 'BE', Jakarta: 'ID', London: 'GB', New_York: 'US', Chicago: 'US', Los_Angeles: 'US', Toronto: 'CA' };
const miPais = () => { const o = Intl.DateTimeFormat().resolvedOptions(); const c = HUSOS[o.timeZone?.split('/').pop()] || o.locale.split('-').pop(); return directorio().paises[c] ? c : ''; };

const G = { lat: 6, lon: -75, z: 1, vx: 0, vy: 0, elegido: null, busca: '', buscando: false, hallados: null };
/** Cuántos kilómetros caben en la mira: de lejos, una región; de cerca, una ciudad. */
const alcanceKm = () => Math.round(Math.max(40, Math.min(260, 260 / G.z)));
/** Trae las emisoras de la mira. Se piden una vez y quedan mientras la app esté abierta. */
function traerLugar(g) { const km = alcanceKm(); if (g.pide && g.km / km < 1.7 && km / g.km < 1.7) return g.pide; g.km = km; const mia = g.pide = pedirEmisoras({ geo_lat: g.lat, geo_long: g.lon, geo_distance: km * 1000, limit: 400 }).then((l) => { if (g.pide === mia) { g.l = unicas(l); g.mal = false; } return g.l || []; }).catch((e) => { if (g.pide === mia) { g.pide = null; g.mal = true; } throw e; }); return mia; }
let relojLugar = 0; const verLugar = (g, espera = 0) => { clearTimeout(relojLugar); relojLugar = setTimeout(() => traerLugar(g).catch(() => {}).then(() => { if (G.elegido === g) pintarPanel(); }), espera); };

const esFav = (e) => S.ajustes.radio.favs.some((x) => x.id === e.id); const sonandoYa = (e) => actual()?.id === e.id;
export const filaEm = (e, i, de) => { const ya = sonandoYa(e); return `<li class="fila"${ya ? ' data-suena' : ''}><button type="button" class="toca" data-a="radio-tocar" data-de="${de}" data-i="${i}"><i class="onda${ya && R.sonando && !R.cargando ? ' viva' : ''}" aria-hidden="true"><b></b><b></b><b></b></i><span class="txt"><strong>${esc(e.ti)}</strong><small>${ya && R.cargando ? 'Sintonizando…' : ya && R.error ? esc(R.error) : `${esc(e.ar)}${e.tags ? ` · ${esc(e.tags)}` : ''}`}</small></span></button>${soloIcono('radio-fav', esFav(e) ? 'gustado' : 'gusta', esFav(e) ? 'Quitar de tus emisoras' : 'Guardar emisora', { de, i }, esFav(e) ? 'activo' : '')}</li>`; };
const apagada = () => `<header class="cab"><h1>Radio</h1></header><section class="vacio"><cara-de quien="onda"></cara-de><h2>Internet está apagado en Like Music</h2><p>Enciende «Reconocer canciones en línea» en Ajustes.</p></section>`;
const GENEROS_R = [['salsa', 'Salsa'], ['vallenato', 'Vallenato'], ['reggaeton', 'Reguetón'], ['cumbia', 'Cumbia'], ['bachata', 'Bachata'], ['merengue', 'Merengue'], ['regional mexican', 'Regional mexicana'], ['tango', 'Tango'], ['rock', 'Rock'], ['pop', 'Pop'], ['jazz', 'Jazz'], ['blues', 'Blues'], ['soul', 'Soul'], ['funk', 'Funk'], ['hip hop', 'Hip hop'], ['reggae', 'Reggae'], ['classical', 'Clásica'], ['electronic', 'Electrónica'], ['house', 'House'], ['techno', 'Techno'], ['ambient', 'Ambient'], ['lounge', 'Lounge'], ['metal', 'Metal'], ['folk', 'Folk'], ['country', 'Country'], ['flamenco', 'Flamenco'], ['1960s', 'Años 60'], ['1970s', 'Años 70'], ['1980s', 'Años 80'], ['1990s', 'Años 90'], ['news', 'Noticias'], ['sports', 'Deportes'], ['culture', 'Cultura'], ['children', 'Para niños'], ['christian', 'Cristiana']];
/** Géneros y países de la radio, para el buscador: a dónde llevan, su nombre y qué son. */
export const sitiosRadio = () => [...GENEROS_R.map(([t, n]) => [`#/emisoras/${encodeURIComponent(`t:${t}`)}`, n, 'Radio por género']), ...Object.entries(directorio().paises).map(([c, n]) => [`#/emisoras/${c}`, pais(c), `${num(n)} emisoras`])];
const generosR = () => `<nav class="corrida" aria-label="Géneros de radio">${GENEROS_R.map(([t, n]) => `<a class="btn" href="#/emisoras/${encodeURIComponent(`t:${t}`)}">${n}</a>`).join('')}</nav>`;

// ---- Prenderla de un toque ----
/** Qué géneros piden los sentimientos. Los primeros son los más seguros. */
const RADIO_S = { alegria: ['salsa', 'merengue', 'tropical'], euforia: ['reggaeton', 'edm', 'house'], ternura: ['love songs', 'romantica', 'ballads'], deseo: ['bachata', 'soul', 'rnb'], nostalgia: ['oldies', 'boleros', 'vallenato'], tristeza: ['blues', 'ballads', 'sad'], rabia: ['metal', 'punk'], miedo: ['darkwave', 'gothic', 'dark ambient'], esperanza: ['gospel', 'indie'], orgullo: ['hip hop', 'rap', 'corridos'], calma: ['ambient', 'chillout', 'lounge'], libertad: ['classic rock', 'reggae', 'country'], foco: ['lofi', 'classical', 'piano', 'instrumental'], 'leer-dulce': ['piano', 'classical', 'classical piano'], 'leer-sombra': ['dark ambient', 'ambient', 'drone'], 'leer-viaje': ['soundtrack', 'film music', 'classical'] };
const VECINOS_R = new Set('CO MX AR CL PE VE EC BO PY UY PA CR GT SV HN NI DO CU PR ES'.split(' '));
/** Reparte las emisoras para que salgan primero las que más se oyen, las del país y las del mismo idioma, sin que sea siempre la misma. l: emisoras; mio: el país; az: el azar. Pura. */
export function barajarR(l, mio, az = Math.random) { return unicas(l).map((e) => { const p = Math.sqrt(e.n + 1) * (e.c === mio ? 3 : VECINOS_R.has(mio) && VECINOS_R.has(e.c) ? 1.7 : 1); return [az() ** (1 / p), e]; }).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 40); }
/** Los géneros de lo que más oyes, como los llama la radio. */
function misTags() { const m = new Map(); const l = [...todasLasObras().values()].sort((a, b) => b.n - a.n).slice(0, 150); for (const o of l) for (const g of S.catalogo[o.k]?.generos || []) { const q = llave(g); const t = GENEROS_R.find(([x, n]) => q.includes(llave(x)) || q.includes(llave(n)))?.[0]; if (t) m.set(t, (m.get(t) || 0) + o.n); } return [...m].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]); }
const SINT = { va: '', quedan: 0 };
/** Si la primera no contesta, sigue la otra sin que haya que hacer nada. Solo cuando la escogió la app. */
export function otraEmisora() { if (!SINT.quedan || !actual()?.url || !R.cola[R.i + 1]) return false; SINT.quedan--; setTimeout(() => irA(R.i + 1), 300); return true; }
export const radioDe = (que, avisar, pintar) => prenderPor(que, avisar, pintar);
async function prenderPor(que, avisar, pintar) {
  if (SINT.va) return; SINT.va = que; pintar(); const mio = miPais(); const tags = que === 'mia' ? misTags() : RADIO_S[que]; const pide = tags?.length ? tags.map((tag) => ({ tag, limit: 120 })) : [mio ? { countrycode: mio, limit: 80 } : { limit: 80 }]; if (que === 'mia' && tags.length && mio) pide.push({ tag: tags[0], countrycode: mio, limit: 60 });
  const l = barajarR((await Promise.all(pide.map((x) => pedirEmisoras(x).catch(() => [])))).flat(), mio); SINT.va = ''; if (!l.length) { avisar('El directorio de emisoras no respondió. Revisa tu conexión.'); return pintar(); } ponerEmisora(l, 0); SINT.quedan = 4; avisar(`${l[0].ti}${l[0].ar ? `, ${l[0].ar}` : ''}`); pintar();
}
const prende = (que, n, col) => `<button type="button" data-a="${que === 'mia' ? 'radio-para-mi' : 'radio-sentir'}" data-s="${que}" aria-busy="${SINT.va === que}"${col ? ` style="--c:${col[1]};--d:${col[0]}"` : ''}>${col ? '<i></i>' : icono('radio')}<span>${SINT.va === que ? 'Buscando…' : n}</span></button>`;
/** La fila de un toque: una para ti, o la que le queda a como te sientes. */
export const vPrender = () => `<nav class="prende-r corrida" aria-label="Prender la radio">${prende('mia', 'Una para mí')}${prende('foco', 'Concentrarme', ['#2A3F5F', '#A9D3E8'])}${LISTA_S.map((k) => prende(k, SENTIRES[k].n, SENTIRES[k].luz)).join('')}</nav>`;
const diaR = (t) => { const d = new Date(); const e = new Date(t); const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(e.getFullYear(), e.getMonth(), e.getDate())) / 864e5); return n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : e.toLocaleDateString(IDIOMA, { weekday: 'long', day: 'numeric', month: 'long' }); };
export const vHaSonado = () => vSono(diaR, `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Lo que ha sonado</h1></header>`);
export function montarRadio() { const l = R.cola; if (actual()?.url) montarDial({ l, i: R.i, ir: (i) => { SINT.quedan = 0; irA(i); }, bajito: agachar }); else montarDial({ l: [], i: 0 }); }

export function vRadio() {
  if (!S.ajustes.enLinea) return apagada();
  const r = S.ajustes.radio; const top = Object.values(r.tiempo).sort((a, b) => b.ms - a.ms).slice(0, 5).filter((x) => x.ms > 60000); const d = directorio(); const mio = miPais();
  return `<div class="radio"><header class="cab"><h1>Radio</h1>${boton('radio-azar', 'Sorpréndeme', { ic: 'azar' })}</header>
  <form data-f="radio" class="enlinea"><label class="oculto" for="rq">Buscar emisora</label><input id="rq" name="q" type="search" placeholder="Emisora, país o género" value="${esc(G.busca)}" autocomplete="off" enterkeyhint="search"><button>Buscar</button></form>
  ${vPrender()}
  <div class="mundo"><canvas id="globo" tabindex="0" role="application" aria-label="Globo con emisoras. Arrastra para girar; con el teclado, las flechas."></canvas><div class="acerca">${soloIcono('radio-zoom', 'mas', 'Acercar', { z: 1.5 })}<button type="button" class="ic" data-a="radio-zoom" data-z=".667" aria-label="Alejar"><b>−</b></button></div></div>
  <div id="cerca">${panelRadio()}</div>
  <section><h2>Todas las emisoras</h2><p class="nota">${num(d.total)} emisoras de ${num(Object.keys(d.paises).length)} países.</p><p class="acciones">${mio ? `<a class="btn principal" href="#/emisoras/${mio}">${esc(pais(mio))} · ${num(d.paises[mio])}</a>` : ''}<a class="btn" href="#/emisoras">Todos los países</a></p>${generosR()}</section>
  <div class="dos"><section><h2>Tus emisoras</h2><ul class="lista simple">${r.favs.map((e, i) => filaEm(e, i, 'f')).join('') || '<li class="nota">Guarda las que te gusten con el corazón.</li>'}</ul><details class="propia"><summary>Agregar una que no aparece</summary><form data-f="radio-propia" class="apilado"><label>Nombre<input name="ti" required maxlength="70" autocomplete="off"></label><label>Dirección del sonido<input name="url" type="url" required placeholder="https://" autocomplete="off" inputmode="url"></label><p class="nota">Es el enlace que termina en .mp3, .aac, .m3u o parecido. Suele estar en la página de la emisora.</p><button>Agregar</button></form></details></section>
  <section>${r.recientes.length ? `<h2>Las últimas que oíste</h2><ul class="lista simple">${r.recientes.slice(0, 6).map((e, i) => filaEm(e, i, 'r')).join('')}</ul>` : ''}${top.length ? `<h2>Tu tiempo de radio</h2><ul class="lista simple">${top.map((x) => `<li class="fila"><span class="quieta"><span class="txt"><strong>${esc(x.n)}</strong></span><small class="cuando">${duracionLarga(x.ms)}</small></span></li>`).join('')}</ul>` : ''}</section></div>
  ${(() => { const l = sonadas(S.escuchas, '', 4); return l.length ? `<section><h2>Lo que ha sonado</h2><ul class="lista simple">${l.map((e) => filaSono(e)).join('')}</ul><p class="acciones"><a class="btn" href="#/sono">Ver todo</a></p></section>` : ''; })()}
  ${ES_ANDROID ? `<section class="bloque"><h2>Antena FM</h2><p>${S.fm ? 'Tu celular trae radio FM. Conecta unos audífonos de cable: el cable es la antena.' : 'Este celular no muestra una app de radio FM. Android no deja que otras apps usen esa antena.'}</p>${S.fm ? boton('abrir-app', 'Abrir la radio FM', { d: { app: S.fm } }) : ''}</section>` : ''}
  <p class="nota">Emisoras de <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>. Mapa de Natural Earth. ${ES_ANDROID ? 'Cuando la emisora dice qué canción pone, se suma a tus escuchas.' : 'La app de Android abre más emisoras y suma las canciones que anuncian.'}</p></div>`;
}
/** El nombre de una zona: la ciudad o el departamento si todas son de ahí; si no, el país. */
const nombreLugar = (l) => { const d = l.slice(0, 10); const { ar, c } = d[0] || {}; return !d.length ? 'Radio' : ar && d.every((e) => e.ar === ar) ? ar : pais(d.map((e) => e.c).sort((a, b) => d.filter((e) => e.c === b).length - d.filter((e) => e.c === a).length)[0] || c) || 'Radio'; };
function panelRadio() {
  if (G.buscando) return '<p class="nota busca" role="status">Buscando…</p>'; if (G.hallados) return `<h2>Resultados</h2>${G.hallados.length ? larga(G.hallados, (e, i) => filaEm(e, i, 'b'), { clase: 'lista simple' }) : `<p class="nota">${G.mal ? 'El directorio de emisoras no respondió. Revisa tu conexión.' : 'Ninguna emisora con ese nombre.'}</p>`}${boton('radio-limpiar', 'Volver al globo', { clase: 'leve' })}`;
  const g = G.elegido; if (!g) return '<p class="nota">Gira el mundo hasta dejar una ciudad en el centro.</p>';
  if (g.mal) return `<p class="nota" role="status">El directorio de emisoras no respondió. Revisa tu conexión.</p>${boton('radio-otra-vez', 'Volver a intentar')}`; if (!g.l) return `<p class="nota busca" role="status">Buscando las emisoras de aquí…</p>`; if (!g.l.length) return '<p class="nota">Las emisoras de este punto solo se pueden oír en la app de Android.</p>';
  return `<h2>${esc(nombreLugar(g.l))}</h2><ul class="lista simple">${g.l.slice(0, 10).map((e, i) => filaEm(e, i, 'c')).join('')}</ul>${g.l.length > 10 ? `<p class="acciones"><a class="btn" href="#/emisoras/${encodeURIComponent(`l:${g.lat},${g.lon},${g.km}`)}">Ver las ${num(g.l.length)}</a></p>` : ''}`;
}
const pintarPanel = () => { const n = $('#cerca'); if (n) { n.innerHTML = panelRadio(); montarLargas(n); } };

// ---- Todas las emisoras de un país, de un género o de un lugar ----
const EM = { k: null, l: [], fin: false, mal: false, filtro: '', paises: '' };
const filtradas = () => { const q = llave(EM.filtro).split(' ').filter(Boolean); return q.length ? EM.l.filter((e) => { const t = llave(`${e.ti} ${e.ar} ${e.tags}`); return q.every((x) => t.includes(x)); }) : EM.l; };
async function traerLista(k) {
  Object.assign(EM, { k, l: [], fin: false, mal: false, filtro: '' }); const x = k.startsWith('t:') ? { tag: k.slice(2) } : k.startsWith('l:') ? { geo_lat: k.slice(2).split(',')[0], geo_long: k.split(',')[1], geo_distance: Math.min(400, +k.split(',')[2] || 40) * 1000 } : { countrycode: k };
  try { for (let de = 0; EM.k === k; de += 1000) { const l = await pedirRadio('stations/search', { ...BASE_R, ...x, limit: 1000, offset: de }); if (EM.k !== k) return; EM.l = unicas(EM.l.concat(l.filter(sirve).map(limpiaEm))); if (l.length < 1000) EM.fin = true; pintarLista(); if (EM.fin) return; } } catch { if (EM.k !== k) return; EM.mal = true; pintarLista(); }
}
const cuerpoLista = () => { const l = filtradas(); return `<p class="nota" role="status">${EM.mal ? 'El directorio de emisoras no respondió. Revisa tu conexión.' : EM.fin ? `${num(l.length)} emisoras, de la más a la menos sintonizada.` : `Van ${num(l.length)} emisoras…`}</p>${EM.mal ? boton('radio-otra-vez', 'Volver a intentar') : ''}${larga(l, (e, i) => filaEm(e, i, 'e'), { clase: 'lista simple' })}`; };
const cuerpoPaises = () => { const { paises: p } = directorio(); const q = llave(EM.paises); const l = Object.entries(p).map(([c, n]) => [c, n, pais(c)]).filter((x) => !q || llave(x[2]).includes(q)).sort((a, b) => a[2].localeCompare(b[2], IDIOMA)); return larga(l, ([c, n, t]) => `<li class="fila"><a class="toca" href="#/emisoras/${c}"><span class="txt"><strong>${esc(t)}</strong></span><small class="cuando">${num(n)}</small></a></li>`, { clase: 'lista simple', letra: (x) => x[2] }); };
function pintarLista() { const n = $('#emis'); if (n) { n.innerHTML = n.dataset.k ? cuerpoLista() : cuerpoPaises(); montarLargas(n); } }
export function filtrarEmisoras(q) { if ($('#emis')?.dataset.k) EM.filtro = q; else EM.paises = q; pintarLista(); }
export function vEmisoras(k) {
  if (!S.ajustes.enLinea) return apagada(); if (k && !/^(?:[A-Z]{2}|t:.{1,40}|l:-?[\d.]+,-?[\d.]+,\d+)$/.test(k)) k = '';
  if (k && EM.k !== k) traerLista(k); const t = !k ? 'Países' : k.startsWith('t:') ? GENEROS_R.find(([x]) => x === k.slice(2))?.[1] || k.slice(2) : k.startsWith('l:') ? nombreLugar(EM.l) : pais(k);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(t)}</h1></header>${k ? '' : generosR()}<label class="oculto" for="filtro-radio">Filtrar</label><input id="filtro-radio" class="filtro-radio" type="search" placeholder="${k ? 'Filtrar por nombre, ciudad o género' : 'Filtrar países'}" value="${esc(k ? EM.filtro : EM.paises)}" autocomplete="off" enterkeyhint="search"><div id="emis" data-k="${esc(k)}">${k ? cuerpoLista() : cuerpoPaises()}</div>`;
}

/** Dónde está el sol ahora: la línea entre el día y la noche es la de verdad. */
const sol = () => { const d = new Date(); const dia = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5; return [-23.44 * Math.cos(((dia + 10) / 365) * 2 * Math.PI), 180 - (d.getUTCHours() + d.getUTCMinutes() / 60) * 15]; };
let costas3 = null; const enTres = (lat, lon) => { const [a, b] = [lat * RAD, lon * RAD]; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };
export function montarGlobo() {
  const c = $('#globo'); if (!c) return; if (G.nodo === c) { G.sacudir?.(); return; } G.nodo = c; const m = mineralDe('radio'); const x = c.getContext('2d'); costas3 ||= COSTAS.map((r) => r.map(([lon, lat]) => enTres(lat, lon))); const quieto = sinMover(); let w = 0; let h = 0; let ultimoPanel = ''; let sucio = true; let pedidoG = 0;
  // Solo se dibuja cuando algo cambia. La onda de la emisora que suena es una pieza aparte que anima el navegador: así el globo quieto no gasta.
  const mover = () => { pedidoG ||= requestAnimationFrame(paso); }; const cambio = () => { sucio = true; mover(); }; const onda = Object.assign(document.createElement('i'), { className: 'onda-g', hidden: true }); c.after(onda);
  const medida = new ResizeObserver(() => { const r = c.getBoundingClientRect(); const z = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; c.width = w * z; c.height = h * z; x.setTransform(z, 0, 0, z, 0, 0); cambio(); }); medida.observe(c);
  const paso = () => {
    pedidoG = 0; if (!c.isConnected) { medida.disconnect(); if (G.nodo === c) G.nodo = null; return; } if (!w) return;
    if (!toques.size) { G.lon -= G.vx; G.lat = Math.max(-80, Math.min(80, G.lat + G.vy)); G.vx *= 0.93; G.vy *= 0.93; if (Math.abs(G.vx) + Math.abs(G.vy) < 0.02) G.vx = G.vy = 0; } if (G.meta) { const d = ((((G.meta.lon - G.lon) % 360) + 540) % 360) - 180; const k = quieto ? 1 : 0.1; G.lon += d * k; G.lat += (G.meta.lat - G.lat) * k; G.z += (Math.max(G.z, 2.2) - G.z) * k; if (Math.abs(d) + Math.abs(G.meta.lat - G.lat) < 0.15) G.meta = null; sucio = true; }
    if (!sucio && !G.vx && !G.vy) return; sucio = false; let ondea = false; if (G.vx || G.vy || G.meta) cambio();
    const radio = Math.min(w, h) * 0.45 * G.z; const cx = w / 2; const cy = h / 2; const [sa, ca] = [Math.sin(G.lat * RAD), Math.cos(G.lat * RAD)]; const [so, co] = [Math.sin(G.lon * RAD), Math.cos(G.lon * RAD)];
    const ver = ([a, b, d]) => { const p = a * co - d * so; const q = a * so + d * co; return [p, b * ca - q * sa, b * sa + q * ca]; };
    x.clearRect(0, 0, w, h); const f = x.createRadialGradient(cx - radio * 0.4, cy - radio * 0.4, radio * 0.1, cx, cy, radio); f.addColorStop(0, m[2]); f.addColorStop(1, m[0]); x.fillStyle = f; x.beginPath(); x.arc(cx, cy, radio, 0, 7); x.fill(); x.save(); x.clip();
    // Los puntos de atrás se corren al borde: así cada continente se cierra bien.
    x.fillStyle = m[1]; x.strokeStyle = `${m[3]}66`; x.lineWidth = 1; for (const r of costas3) { let algo = false; x.beginPath(); r.forEach((p, i) => { let [a, b, z] = ver(p); if (z < 0) { const l = Math.hypot(a, b) || 1; a /= l; b /= l; } else algo = true; if (i) x.lineTo(cx + a * radio, cy - b * radio); else x.moveTo(cx + a * radio, cy - b * radio); }); if (algo) { x.fill(); x.stroke(); } }
    const s = ver(enTres(...sol())); const l = Math.hypot(s[0], s[1]) || 1e-6; const u = [-s[1] / l, s[0] / l, 0]; let v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]]; if (v[2] < 0) v = v.map((q) => -q); x.beginPath(); for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI; x.lineTo(cx + (u[0] * Math.cos(t) + v[0] * Math.sin(t)) * radio, cy - (u[1] * Math.cos(t) + v[1] * Math.sin(t)) * radio); } for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI; x.lineTo(cx + (-u[0] * Math.cos(t) - (s[0] / l) * Math.sin(t)) * radio * 1.01, cy - (-u[1] * Math.cos(t) - (s[1] / l) * Math.sin(t)) * radio * 1.01); } x.fillStyle = '#00000059'; x.fill();
    let cerca = null; let min = 9; const alcance = 0.075 / G.z + 0.012; const ya = actual()?.url ? actual() : null;
    for (const g of directorio().lugares) { const [a, b, z] = ver(g.v); if (z < 0.02) continue; const px = cx + a * radio; const py = cy - b * radio; if (px < -9 || py < -9 || px > w + 9 || py > h + 9) continue; const d = Math.hypot(a, b); const peso = d / (1 + Math.log2(g.n) * 0.45); if (d < alcance && peso < min) { min = peso; cerca = g; } const suena = ya && Math.abs(g.lat - ya.lat) < 0.13 && Math.abs(g.lon - ya.lon) < 0.13; const q = Math.min(5, 0.95 + Math.sqrt(g.n) * 0.34) * Math.min(1.5, 0.75 + G.z * 0.25); x.globalAlpha = 0.45 + z * 0.55; x.fillStyle = suena ? '#fff' : m[3]; x.beginPath(); x.arc(px, py, suena ? q + 1.5 : q, 0, 7); x.fill(); if (suena && R.sonando) { ondea = true; onda.style.left = `${c.offsetLeft + px}px`; onda.style.top = `${c.offsetTop + py}px`; } } onda.hidden = !ondea || quieto; x.globalAlpha = 1; x.restore();
    x.strokeStyle = `${m[3]}55`; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, radio, 0, 7); x.stroke(); x.strokeStyle = cerca ? m[4] : '#ffffff90'; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, 15, 0, 7); x.stroke(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); x.lineTo(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23); x.stroke(); }
    const k = cerca ? `${cerca.lat}|${cerca.lon}` : ''; if (k !== ultimoPanel && !G.hallados && !G.fijo && !G.meta && Math.abs(G.vx) + Math.abs(G.vy) < 0.5) { ultimoPanel = k; if (cerca) { if (toques.size) navigator.vibrate?.(6); G.elegido = cerca; pintarPanel(); verLugar(cerca, 280); } }
  };
  const toques = new Map(); let antes = null; let lejos = 0; const girar = (dx, dy) => { const k = 90 / (Math.min(w, h) * 0.45 * G.z) * 0.64; G.lon -= dx * k; G.lat = Math.max(-80, Math.min(80, G.lat + dy * k)); G.vx = dx * k; G.vy = dy * k; cambio(); };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); toques.set(e.pointerId, [e.clientX, e.clientY]); antes = [e.clientX, e.clientY]; G.vx = G.vy = 0; G.meta = G.fijo = null; lejos = 0; if (G.hallados) { G.hallados = null; G.busca = ''; pintarPanel(); } };
  c.onpointermove = (e) => { if (!toques.has(e.pointerId)) return; const p = toques.get(e.pointerId); const n = [e.clientX, e.clientY]; if (toques.size === 2) { const o = [...toques.entries()].find(([i]) => i !== e.pointerId)[1]; const q = Math.hypot(n[0] - o[0], n[1] - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1); G.z = Math.max(0.8, Math.min(14, G.z * q)); cambio(); } else { girar(n[0] - p[0], n[1] - p[1]); lejos += Math.hypot(n[0] - p[0], n[1] - p[1]); } toques.set(e.pointerId, n); };
  c.onpointerup = c.onpointercancel = (e) => { toques.delete(e.pointerId); if (lejos < 6 && e.type === 'pointerup') { G.vx = G.vy = 0; const r = c.getBoundingClientRect(); const radio = Math.min(w, h) * 0.45 * G.z; const a = (e.clientX - r.left - w / 2) / radio; const b = -(e.clientY - r.top - h / 2) / radio; const q = a * a + b * b; if (q < 1) { const z = Math.sqrt(1 - q); const [sa, ca] = [Math.sin(G.lat * RAD), Math.cos(G.lat * RAD)]; const y = b * ca + z * sa; const k = z * ca - b * sa; G.meta = { lat: Math.asin(y) / RAD, lon: G.lon + Math.atan2(a, k) / RAD }; const z0 = G.z; G.meta && (G.z = Math.max(z0, 1)); cambio(); } } };
  c.onwheel = (e) => { e.preventDefault(); G.z = Math.max(0.8, Math.min(14, G.z * Math.exp(-e.deltaY / 500))); cambio(); }; c.onkeydown = (e) => { const d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (d) { e.preventDefault(); girar(...d); } }; G.sacudir = cambio; mover();
}
/** Suena una emisora; las demás del mismo sitio quedan en la cola para pasar con «Siguiente». */
function ponerEmisora(l, i) {
  const e = l[i]; if (!e) return; if (sonandoYa(e) && R.sonando) return alternar(); if (l === R.cola) return irA(i); const de = Math.max(0, i - 20); tocar(l.slice(de, de + 60), i - de, false);
  const r = S.ajustes.radio; r.recientes = [e, ...r.recientes.filter((x) => x.id !== e.id)].slice(0, 12); guardarAjustes(); if (!e.id.startsWith('p:')) pedirRadio(`url/${e.id}`).catch(() => {}); // el directorio pide avisar cada vez que alguien sintoniza
}
let paraTodo = [];
export const ponerHalladas = (l) => { paraTodo = l; };
const listaDe = (de) => ({ f: S.ajustes.radio.favs, r: S.ajustes.radio.recientes, b: G.hallados || [], c: G.elegido?.l || [], e: filtradas(), t: paraTodo, q: R.cola })[de] || [];
export const accionesRadio = ({ pintar, avisar }) => ({
  'radio-para-mi': () => prenderPor('mia', avisar, pintar), 'radio-sentir': (d) => RADIO_S[d.s] && prenderPor(d.s, avisar, pintar),
  'radio-tocar': (d) => { SINT.quedan = 0; ponerEmisora(listaDe(d.de), +d.i); pintar(); },
  'radio-fav': (d) => { const e = d.de === 'x' ? actual() : listaDe(d.de)[+d.i]; if (!e?.url) return; const r = S.ajustes.radio; if (esFav(e)) r.favs = r.favs.filter((x) => x.id !== e.id); else r.favs.unshift(e); guardarAjustes(); pintar(); },
  'radio-zoom': (d) => { G.z = Math.max(0.8, Math.min(14, G.z * +d.z)); G.sacudir?.(); }, 'radio-limpiar': () => { G.hallados = null; G.busca = ''; pintar(); },
  'radio-otra-vez': () => { if ($('#emis')) { traerLista(EM.k); return pintar(); } const g = G.elegido; if (g) { g.mal = false; pintarPanel(); verLugar(g); } },
  /** Un lugar cualquiera del mundo: los que tienen más emisoras salen un poco más. */
  'radio-azar': async () => { const { lugares: l } = directorio(); if (!l.length) return; let g = l[0]; let mejor = -1; for (const x of l) { const p = Math.random() ** (1 / Math.sqrt(x.n)); if (p > mejor) { mejor = p; g = x; } } G.hallados = null; G.busca = ''; G.elegido = G.fijo = g; G.meta = { lat: g.lat, lon: g.lon }; G.sacudir?.(); pintarPanel(); try { await traerLugar(g); } catch { return pintarPanel(); } if (!g.l.length) return pintarPanel(); const i = Math.floor(Math.random() * Math.min(8, g.l.length)); ponerEmisora(g.l, i); avisar(`${g.l[i].ti}, ${g.l[i].ar}`); pintar(); },
});
/** Una emisora que no está en el directorio, con la dirección de su sonido. */
export function agregarEmisora({ ti, url }, avisar, pintar) {
  let u; try { u = new URL(url.trim()); } catch { return avisar('Esa dirección no es válida.'); } if (!/^https?:$/.test(u.protocol)) return avisar('Esa dirección no es válida.'); if (u.protocol === 'http:' && !ES_ANDROID) return avisar('El navegador solo abre emisoras con https. En la app de Android sí funciona.');
  const e = { id: `p:${u.href}`, url: u.href, ti: ti.trim().slice(0, 70) || u.hostname, ar: '', c: '', lat: null, lon: null, tags: '', kb: 0, n: 0, al: '' }; const r = S.ajustes.radio; r.favs = [e, ...r.favs.filter((x) => x.id !== e.id)]; guardarAjustes(); ponerEmisora(r.favs, 0); avisar('Emisora agregada.'); pintar();
}
/** Busca por nombre, género, país o ciudad a la vez. Con varias palabras, todas tienen que estar en la ficha. Devuelve las emisoras y si el directorio contestó. */
export async function hallarRadio(q, limit = 400) {
  const k = llave(q); const palabras = k.split(' ').filter(Boolean);
  const cod = Object.keys(directorio().paises).find((c) => llave(pais(c)) === k); const mio = miPais(); let bien = 0; const una = (x) => pedirEmisoras({ limit, ...x }).then((l) => { bien++; return l; }).catch(() => []);
  const nombres = [...new Set([...q.toLowerCase().split(/\s+/), ...palabras])].filter((x) => x.length > 2 || palabras.length === 1).slice(0, 6); const [porNombre, resto] = await Promise.all([Promise.all(nombres.map((name) => una({ name }))), Promise.all([{ tag: q.toLowerCase() }, { state: q }, ...(cod ? [{ countrycode: cod }] : [])].map(una))]);
  // Primero las que tienen todas las palabras; si no hay, las que tienen alguna.
  const todas = porNombre.flat(); const exactas = todas.filter((e) => { const t = llave(`${e.ti} ${e.ar} ${e.tags}`); return palabras.every((x) => t.includes(x)); }).concat(resto.flat()); const l = exactas.length ? exactas : todas; const peso = (e) => (e.n + 1) * (e.c === mio ? 6 : 1) * (llave(e.ti).startsWith(k) ? 4 : 1);
  return { l: unicas(l.sort((a, b) => peso(b) - peso(a))).slice(0, 500), bien: !!bien };
}
export async function buscarRadio(q, pintar) {
  G.busca = q.trim(); if (!G.busca) { G.hallados = null; return pintar(); } const mia = G.busca; G.buscando = true; G.mal = false; pintarPanel(); const { l, bien } = await hallarRadio(mia); if (G.busca !== mia) return;
  G.mal = !bien; G.hallados = l; G.buscando = false; const g = G.hallados.find((e) => Number.isFinite(e.lat)); if (g) G.meta = { lat: g.lat, lon: g.lon }; G.sacudir?.(); pintar();
}
/** El reproductor cuando suena una emisora: ella arriba y, si la dice, la canción que está poniendo. */
export function vEmisora() {
  const e = actual(); const c = R.radio?.ti ? R.radio : null; const k = c ? obraDe({ ti: c.ti, ar: c.ar, al: '', f: 'radio' }) : ''; const g = k && S.ajustes.gustan[k];
  return `<div class="sonido"><a class="caratula a-tema" href="#/temas" aria-label="Cambiar el tema del reproductor">${tapa(temaR(), k || e.ti, k ? portadaDe(S.catalogo[k], 1200) : '', e.ti)}</a><p class="sobre">${R.cargando ? 'Sintonizando…' : R.sonando ? 'En vivo' : 'En pausa'}${e.ar ? ` · ${esc(e.ar)}` : ''}</p><div class="titulos"><div><h1>${esc(c ? c.ti : e.ti)}</h1><p>${esc(c ? c.ar : e.tags || '')}</p></div>${c ? soloIcono('gusta', g ? 'gustado' : 'gusta', 'Me gusta', { k }, g ? 'activo' : '') : ''}</div>${c ? `<p class="nota">${esc(e.ti)}</p>` : ''}<p class="error" id="error">${esc(R.error)}</p>
  <div class="mandos grandes">${soloIcono('radio-fav', esFav(e) ? 'gustado' : 'gusta', 'Guardar emisora', { de: 'x', i: 0 }, esFav(e) ? 'activo' : '')}${soloIcono('anterior', 'ant', 'Emisora anterior')}${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('siguiente', 'sig', 'Emisora siguiente')}<a class="ic" href="#/radio" aria-label="Volver al globo">${icono('radio')}</a></div>
  ${vDial(R.cola, R.i)}
  <nav class="cabos" aria-label="De esta emisora">${c ? `<a href="#/letra">${icono('letra')}<b>Letra</b></a>` : `<a href="#/que-suena">${icono('oido')}<b>¿Qué suena?</b></a>`}<a href="#/cine">${icono('escena')}<b>Cine</b></a><button type="button" data-a="jugar">${icono('jugar')}<b>Jugar</b></button><button type="button" data-a="charla" aria-pressed="${!!S.ajustes.radio.charla}">${icono('bajito')}<b>Menos charla</b></button><a href="#/sonido">${icono('sonido')}<b>Sonido</b></a><button type="button" data-a="mas-cancion">${icono('puntos')}<b>Más</b></button></nav>
  ${c ? `<p class="acciones centro">${boton('deseo-de', S.ajustes.deseos[k] ? 'Ya está en Por oír' : 'Guardar en Por oír', { d: { ti: c.ti, ar: c.ar } })}<a class="btn" href="${ruta('cancion', k)}?info">Información</a><a class="btn" href="#/que-suena">¿Qué suena?</a>${boton('antena-corrige', '¿No es esa?', { clase: 'leve' })}</p>` : ''}</div>${(() => { const l = sonadas(S.escuchas, e.ti, 5); return l.length ? `<section><h2>Lo que ha sonado aquí</h2><ul class="lista simple">${l.map((x) => filaSono(x, false)).join('')}</ul><p class="acciones"><a class="btn" href="#/sono">Ver todo</a></p></section>` : ''; })()}${R.cola.length > 1 ? `<section><h2>Más emisoras</h2><ul class="lista simple">${R.cola.map((x, i) => [x, i]).slice(R.i + 1).concat(R.cola.map((x, i) => [x, i]).slice(0, R.i)).slice(0, 8).map(([x, i]) => filaEm(x, i, 'q')).join('')}</ul></section>` : ''}`;
}
alCambiar((que) => { if (que === 'estado' && G.nodo?.isConnected) G.sacudir?.(); });
