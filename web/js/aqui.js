// Las otras páginas de música, aquí adentro. Cada servicio ofrece un reproductor oficial para otras páginas: Like Music lo abre en una ventanita, le habla con mensajes y cuenta lo que suena, igual que Android con las apps.
// Lo que suena en una pestaña aparte lo cuenta la extensión del navegador (carpeta extension/), que llega por el mismo canal.
import { $, ES_ANDROID, IDIOMA, esc, plural } from './base.js';
import { S, agregarEscuchas, guardarAjustes, obraDe, todasLasObras } from './estado.js';
import { db } from './almacen.js';
import { analizar, limpiar, llave, llaveArtista } from './identidad.js';
import { cuenta } from './metricas.js';
import { Contador, R, pausar } from './reproductor.js';
import { NAVEGADOR, SERVICIOS, fuenteDe, mandoExterno, ponerExternas, puedeAqui } from './puentes.js';
import { boton, ruta, soloIcono } from './vistas.js';
import { icono } from './arte.js';
import { codigosDe, loDeArtista, vetarVideo } from './disquera.js';
import { laBase } from './trivia.js';
import { buscarEnWikidata, deWikidata, hallarVideo, idYouTube, recordarVideos } from './video.js';
import { alFondo, encolar, sacarSiguiente } from './fila.js';

const texto_ = (d) => { try { return typeof d === 'string' ? JSON.parse(d) : d || {}; } catch { return {}; } };
const rutaSp = (id) => (id.includes('/') ? id : ['track', id].join('/'));
/** Cómo se habla con cada uno. url: la del reproductor oficial; lee: convierte su mensaje en { va, pos, dur, fin, ti, ar }; orden: lo que entiende. avisa: false si no cuenta nada de lo que hace. */
const CAJAS = {
  youtube: { casa: 'https://www.youtube-nocookie.com', alto: 214, url: (id) => `/embed/${id}?${new URLSearchParams({ enablejsapi: 1, playsinline: 1, rel: 0, autoplay: 1, hl: IDIOMA, origin: location.origin, widget_referrer: location.origin })}`,
    hola: (dile) => { dile(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' })); for (const f of ['onStateChange', 'onError']) dile(JSON.stringify({ event: 'command', func: 'addEventListener', args: [f], id: 1, channel: 'widget' })); },
    lee: (d) => { if (d.event === 'onError') return { falla: +d.info || 1 }; const i = d.info && typeof d.info === 'object' ? d.info : {}; if (i.videoData?.errorCode === 'auth') return { falla: 1 }; const n = d.event === 'onStateChange' ? +d.info : i.playerState; return { ...(n === undefined || n === 3 ? {} : { va: n === 1, fin: n === 0 }), ...(Number.isFinite(i.currentTime) ? { pos: i.currentTime * 1000 } : {}), ...(i.duration ? { dur: i.duration * 1000 } : {}) }; },
    orden: (o, x) => JSON.stringify({ event: 'command', func: { seguir: 'playVideo', pausar: 'pauseVideo', buscar: 'seekTo', volumen: 'setVolume' }[o], args: o === 'buscar' ? [x / 1000, true] : o === 'volumen' ? [Math.round(x * 100)] : [], id: 1, channel: 'widget' }) },
  spotify: { casa: 'https://open.spotify.com', alto: 152, url: (id) => `/embed/${rutaSp(id)}?utm_source=iframe-api`,
    lee: (d, dile) => { if (d.type === 'ready') { dile({ command: 'load_complete_ack' }); dile({ command: 'play' }); return {}; } if (d.type !== 'playback_update' || !d.payload) return {}; const p = d.payload; return { ...(p.isBuffering ? {} : { va: !p.isPaused }), pos: p.position, dur: p.duration, uri: p.playingURI, fin: p.isPaused && p.duration > 0 && p.position >= p.duration - 900 }; },
    orden: (o, x) => (o === 'buscar' ? { command: 'seek', timestamp: x / 1000 } : { command: o === 'seguir' ? 'resume' : 'pause' }) },
  soundcloud: { casa: 'https://w.soundcloud.com', alto: 166, url: (id) => `/player/?url=${encodeURIComponent(`https://soundcloud.com/${id}`)}&auto_play=true&hide_related=true&show_comments=false`,
    lee: (d, dile) => { if (d.method === 'ready') { for (const v of ['play', 'pause', 'finish', 'playProgress']) dile(JSON.stringify({ method: 'addEventListener', value: v })); for (const v of ['getDuration', 'play']) dile(JSON.stringify({ method: v })); return {}; } if (d.method === 'getDuration') return { dur: +d.value || 0 }; const pos = d.value?.currentPosition; const p = Number.isFinite(pos) ? { pos } : {}; return d.method === 'play' || d.method === 'playProgress' ? { va: true, ...p } : d.method === 'pause' ? { va: false, ...p } : d.method === 'finish' ? { va: false, fin: true } : {}; },
    orden: (o, x) => JSON.stringify(o === 'volumen' ? { method: 'setVolume', value: Math.round(x * 100) } : o === 'buscar' ? { method: 'seekTo', value: x } : { method: o === 'seguir' ? 'play' : 'pause' }) },
  deezer: { casa: 'https://widget.deezer.com', alto: 150, ciego: true, url: (id) => `/widget/dark/track/${id}?autoplay=true&tracklist=false`, lee: (d) => (d.action === 'play' ? { va: true } : d.action === 'pause' ? { va: false } : {}) },
  apple: { casa: 'https://embed.music.apple.com', alto: 175, avisa: false, ciego: true, url: (id) => `/${id}`, lee: () => ({}) },
};
CAJAS.ytmusic = CAJAS.youtube; const ORDEN_A = ['youtube', 'spotify', 'apple', 'deezer', 'soundcloud'];
/** De cualquier enlace que se pegue: de qué servicio es y su código. Puro. */
export function enlaceDe(t) {
  const x = String(t || '').trim(); const yt = idYouTube(x); if (yt) return ['youtube', yt]; let m;
  if ((m = x.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(?:embed\/)?track\/(\w{22})/) || x.match(/^spotify:track:(\w{22})$/))) return ['spotify', m[1]]; if ((m = x.match(/deezer\.com\/(?:[\w-]{2,5}\/)?track\/(\d+)/))) return ['deezer', m[1]];
  if ((m = x.match(/music\.apple\.com\/(\w\w)\/(?:album|song)\/(?:[^/?#]+\/)?(\d+)(?:\?(?:[^#]*&)?i=(\d+))?/))) return ['apple', m[3] ? `${m[1]}/album/${m[2]}?i=${m[3]}` : `${m[1]}/${/\/song\//.test(x) ? 'song' : 'album'}/${m[2]}`];
  if ((m = x.match(/(?:^|\/\/|\bon\.|m\.)soundcloud\.com\/([\w-]+\/(?!sets\/?$)[\w-]+)(?:[?#/]|$)/))) return ['soundcloud', m[1]]; return null;
}
/** De un enlace de una lista: el servicio, el código y, si trae una canción de primera, cuál. Puro. */
export function enlaceLista(t) {
  const x = String(t || '').trim(); let m; if (/(?:^|\/\/|\.)(?:youtube\.com|youtu\.be)\//.test(x) && (m = x.match(/[?&]list=([\w-]{12,64})/)) && !/^(WL|LL|LM)/.test(m[1])) return ['youtube', m[1], idYouTube(x)];
  if ((m = x.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(?:embed\/)?(playlist|album|artist)\/(\w{22})/) || x.match(/^spotify:(playlist|album|artist):(\w{22})$/))) return ['spotify', `${m[1]}/${m[2]}`]; return null;
}
const pedir_ = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('red'); return r.json(); };
/** Dónde está la canción en ese servicio. Pregunta solo con el título y el artista, y recuerda la respuesta. */
async function hallarEn(s, k, ti, ar) {
  if (s === 'ytmusic') s = 'youtube'; const mio = S.ajustes.enlaces?.[k]?.[s]; if (mio) return mio; if (s === 'youtube') return (await hallarVideo(k, ti, ar))[0]; if (!S.ajustes.enLinea || !CAJAS[s]) return '';
  const m = (await db.leer('varios', 'enlaces').catch(() => null)) || {}; const c = `${s}:${k}`; if (m[c]) return m[c]; let id = ''; const t = limpiar(ti); const a = limpiar(ar); const quien = llaveArtista(ar);
  if (s === 'spotify') { const [x] = await pedir_(`https://labs.api.listenbrainz.org/spotify-id-from-metadata/json?${new URLSearchParams({ track_name: t, artist_name: a, release_name: '' })}`).catch(() => []); id = x?.spotify_track_ids?.[0] || await buscarEnWikidata(ti, ar, 'P2207').catch(() => ''); }
  else if (s === 'deezer') id = await buscarEnWikidata(ti, ar, 'P2724'); else if (s === 'apple') { const l = (await pedir_(`https://itunes.apple.com/search?${new URLSearchParams({ term: `${t} ${a}`, entity: 'song', limit: 12, country: IDIOMA.split('-')[1] || 'US' })}`)).results || []; const x = l.find((y) => obraDe({ ti: y.trackName, ar: y.artistName, f: 'ext' }) === k) || l.find((y) => llaveArtista(y.artistName) === quien && limpiar(y.trackName).toLowerCase().startsWith(t.toLowerCase())); id = (x && enlaceDe(x.trackViewUrl)?.[1]) || ''; }
  if (id) { m[c] = id; db.guardar('varios', m, 'enlaces').catch(() => {}); } return id;
}

// ---- La ventanita ----
let VT = null; let AQ = { avisar() {}, nombres: () => ({}), pintar() {}, abrirFuera() {} };
const dile = (m) => m && VT?.marco?.contentWindow?.postMessage(m, CAJAS[VT.s].casa);
/** Le cuenta al resto de la app qué suena: de aquí sale lo que mueve la letra, las escenas y el mando. */
function avisarA() { if (!VT?.id || !VT.empezo) return ponerExternas('aqui', []); ponerExternas('aqui', [{ app: SERVICIOS[VT.s].pkg, nombre: SERVICIOS[VT.s].n, ti: VT.ti, ar: VT.ar, al: '', pos: VT.pos, dur: VT.dur, sonando: VT.va, vel: 1, mueve: !CAJAS[VT.s].ciego, pide: true, baja: VT.s === 'spotify' ? 'espera' : '' }], ordenA); }
function ordenA(o, x) { if (!VT) return; const c = CAJAS[VT.s]; if (o === 'volumen') { if (!c.ciego && VT.s !== 'spotify') dile(c.orden(o, x?.v)); return; } if (o === 'mostrar') { VT.chica = false; return pintarA(); } if (o === 'siguiente') return seguirA(); if (o === 'poner') return abrirAqui(VT.s, { k: obraDe({ ti: x.ti, ar: x.ar, f: 'ext' }), ti: x.ti, ar: x.ar }); if (o === 'anterior') o = 'buscar', x = { ms: 0 }; if (o === 'alternar') o = VT.va ? 'pausar' : 'seguir'; if (o === 'pausar' && c.ciego) { if (VT.va || c.avisa === false) { VT.marco.src = 'about:blank'; estadoA({ va: false }); cerrarAqui(); } return; } if (c.orden) dile(c.orden(o, x?.ms)); if (o === 'buscar') { VT.pos = x.ms; avisarA(); } }
function estadoA({ va, pos, dur, fin, falla, uri }) {
  if (uri && VT.coleccion) { const id = String(uri).split(':').pop(); if (/^\w{22}$/.test(id) && id !== VT.pieza) otraPieza(id); if (VT.pieza !== VT.lista) return; }
  if (falla) { if (falla === 1) VT.niega = true; fallaA(falla); return; } // 1: YouTube no quiso con nadie ahora mismo; el video puede estar bien
  const era = VT.va; const ya = performance.now(); if (pos === undefined && era) pos = VT.pos + ya - VT.vio; if (pos !== undefined) VT.pos = pos; VT.vio = ya; if (dur) VT.dur = dur;
  if (va !== undefined && va !== era) { VT.va = va; if (va) { if (R.sonando) pausar(); const e = S.externas.find((x) => x.sonando && x.de !== 'aqui'); if (e) mandoExterno('pausar', e.app); VT.cuenta ||= new Contador({ ti: VT.ti, ar: VT.ar, f: VT.s }); VT.empezo = true; perdidas = 0; } VT.cuenta?.suena(va); }
  // Sin la sesión abierta, Spotify solo entrega un fragmento: se dice, y no pasa por una canción entera.
  const previa = VT.s === 'spotify' && VT.dur > 0 && VT.dur < 31000; if (previa !== VT.previa) { VT.previa = previa; pintarA(); if (previa && !VT.fija) enteraEnOtra(); } if (va !== undefined && va !== era || pos !== undefined && ya - VT.dicho > 900) { VT.dicho = ya; avisarA(); } if (fin && VT.empezo && !VT.acabo && !VT.coleccion) { VT.acabo = true; if (!VT.previa || VT.deLista) seguirA(); }
}
if (typeof window !== 'undefined' && !ES_ANDROID) addEventListener('message', (e) => { if (!VT?.marco || e.source !== VT.marco.contentWindow || e.origin !== CAJAS[VT.s].casa) return; VT.habla = true; estadoA(CAJAS[VT.s].lee(texto_(e.data), dile)); });
const sinYT = new Set(); // canciones que YouTube no quiso poner en esta visita: no se vuelve a intentar
/** Si Spotify solo da el fragmento y la canción está completa en YouTube, se pasa sola. */
async function enteraEnOtra() { const mio = VT; if (sinYT.has(mio.k)) return; const id = await hallarEn('youtube', mio.k, mio.ti, mio.ar).catch(() => ''); if (VT === mio && id) abrirAqui('youtube', mio); }
const cerrarCuenta = () => { if (!VT?.cuenta) return; VT.cuenta.cerrar(VT.previa ? 0 : VT.dur); VT.cuenta = null; };
export function cerrarAqui() { if (!VT) return; cerrarCuenta(); VT = null; mira_?.disconnect(); mira_ = null; $('#aqui')?.remove(); document.documentElement.classList.remove('con-aqui'); ponerExternas('aqui', []); if ($('#aqui-sitio')) AQ.pintar(true); }
/** La próxima de la fila. */
async function seguirA() {
  for (let i = 0; i < 6; i++) { const x = sacarSiguiente(); if (!x) return AQ.avisar('Se acabó la lista.'); await abrirAqui(VT?.s || 'youtube', x); if (!VT || VT.k !== x.k) return; VT.deLista = true; if (VT.estado !== 'no') return; AQ.avisar(`${x.ti} no apareció. Sigue la próxima.`); }
}
let perdidas = 0; // canciones seguidas que no sonaron: a la sexta la lista se detiene
/** La página la tiene pero no la deja sonar aquí: se prueba otro video y después las demás páginas, sin molestar. */
async function fallaA(n) { const mio = VT; if (mio.cae) return; mio.cae = true; await new Promise((ok) => setTimeout(ok, 350)); if (VT !== mio) return; const niega = mio.niega; mio.cae = mio.niega = false; mio.marco?.remove(); mio.marco = null; if (mio.empezo || mio.fija && mio.s !== 'youtube') { mio.estado = 'no'; return pintarA(); } if (n >= 100 && !niega) await vetarVideo(mio.id); mio.vueltas = (mio.vueltas || 0) + 1; mio.estado = 'busca'; mio.habla = false; pintarA(true); let id = !niega && mio.vueltas < 3 && CAJAS[mio.s] === CAJAS.youtube ? await hallarEn('youtube', mio.k, mio.ti, mio.ar).catch(() => '') : ''; if (VT !== mio) return; if (id === mio.id) id = ''; if (!id) { mio.malas.push(mio.s); if (CAJAS[mio.s] === CAJAS.youtube) sinYT.add(mio.k); id = await enOtra(mio); if (VT !== mio) return; } if (!id && mio.deLista && ++perdidas < 6) { AQ.avisar(`${mio.ti} no apareció. Sigue la próxima.`); return seguirA(); } ponerA(id); }
/** Las demás páginas, todas a la vez; gana la primera en el orden de siempre. */
async function enOtra(mio) { const otras = ['youtube', 'spotify', 'deezer', 'apple'].filter((x) => !mio.malas.includes(x) && !(x === 'youtube' && mio.malas.includes('ytmusic'))); const l = await Promise.all(otras.map((x) => hallarEn(x, mio.k, mio.ti, mio.ar).catch(() => ''))); const i = l.findIndex(Boolean); if (i < 0) return ''; if (VT === mio) mio.s = otras[i]; return l[i]; }
function ponerA(id) { VT.id = id; VT.estado = id ? 'listo' : 'no'; pintarA(); if (id) marcoA(); }
/** Una lista de Spotify suena en su propio reproductor, que cuenta en qué canción va: cada una se anota aparte. */
async function otraPieza(id) {
  const mio = VT; cerrarCuenta(); mio.pieza = id; mio.empezo = false; mio.va = false; mio.pos = mio.dur = 0; const x = await datosEnlace('spotify', id).catch(() => null); if (VT !== mio || mio.pieza !== id) return; const { ti, ar } = x || { ti: '', ar: '' }; if (!ti) return; mio.lista = id; Object.assign(mio, { ti, ar, k: obraDe({ ti, ar, al: '', f: 'ext' }), acabo: false }); pintarA();
}
/** De quién es un enlace: el título y el artista, preguntados a la misma página. */
export async function datosEnlace(s, id) {
  if (CAJAS[s] === CAJAS.youtube) { const x = await pedir_(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`); return deTituloYT(x.title, x.author_name); }
  if (s === 'spotify') { const x = await pedir_(`https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/${rutaSp(id)}`)}`); const ti = x.title || ''; if (id.includes('/')) return { ti, ar: '' }; const w = await deWikidata('P2207', id).catch(() => null); return { ti, ar: w?.ar || quienLaCanta(ti) }; }
  if (s === 'soundcloud') { const x = await pedir_(`https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(`https://soundcloud.com/${id}`)}`); const ar = x.author_name || ''; return deTituloYT(String(x.title || '').split(['', 'by', ar].join(' '))[0], ar); }
  if (s === 'apple') { const n = id.match(/i=(\d+)|song\/(\d+)/); if (!n) return { ti: '', ar: '' }; const [x] = (await pedir_(`https://itunes.apple.com/lookup?${new URLSearchParams({ id: n[1] || n[2], country: id.slice(0, 2).toUpperCase() })}`)).results || []; return { ti: x?.trackName || '', ar: x?.artistName || '' }; }
  if (s === 'deezer') return await deWikidata('P2724', id).catch(() => null) || { ti: '', ar: '' }; return { ti: '', ar: '' };
}
/** «Artista - Canción (Official Video)» y el canal, convertidos en título y artista. Puro. */
export function deTituloYT(titulo, canal) { const a = analizar({ ti: titulo || '', ar: String(canal || '').replace(/ - Topic$|VEVO$/i, ''), f: 'youtube' }); return { ti: a.titulo || titulo || '', ar: a.artista || '' }; }
/** Si entre lo tuyo o en la base hay una sola con ese título, es de esa persona o grupo; si hay varias, no se adivina. */
function quienLaCanta(ti) { const t = llave(ti); const mias = new Set([...todasLasObras().values()].filter((o) => o.artista && llave(o.titulo) === t).map((o) => o.artista)); if (mias.size === 1) return [...mias][0]; const l = new Set((laBase()?.canciones || []).filter((x) => x.kt === t).map((x) => x.ar[0].n)); return l.size === 1 ? [...l][0] : ''; }
/** Pone justo lo que se pegó. */
export async function ponerEnlace(s, id, { ti, ar }) { const k = obraDe({ ti, ar, al: '', f: 'ext' }); if (id.includes('/') && s === 'spotify') { cerrarCuenta(); VT = { s, k, ti, ar, id: '', estado: 'busca', pos: 0, dur: 0, va: false, vio: 0, dicho: 0, previa: false, empezo: false, cuenta: null, marco: null, malas: [], fija: true, chica: false, coleccion: true, pieza: '', lista: '' }; pintarA(true); return ponerA(id); } (S.ajustes.enlaces ||= {})[k] = { ...S.ajustes.enlaces[k], [s]: id }; guardarAjustes().catch(() => {}); await abrirAqui(s, { k, ti, ar }, true); }
/** Una lista de YouTube, vuelta fila: suena la primera de una vez y las demás entran a medida que se sabe cómo se llaman. */
export async function ponerListaYT(lista, primera = '') {
  AQ.avisar('Leyendo la lista…'); let ids = await codigosDe(lista); if (!ids.length) return AQ.avisar('YouTube no entregó esa lista. Puede ser privada.'); const d = ids.indexOf(primera); if (d > 0) ids = ids.slice(d); ids = [...new Set(primera ? [primera, ...ids] : ids)].slice(0, 120); const mio = { k: '' }; let n = 0;
  for (let i = 0; i < ids.length; i += 12) {
    const l = (await Promise.all(ids.slice(i, i + 12).map((id) => datosEnlace('youtube', id).then((x) => ({ ...x, id }), () => null)))).filter((x) => x?.ti).map((x) => ({ ...x, k: obraDe({ ti: x.ti, ar: x.ar, al: '', f: 'youtube' }) })); if (!l.length) continue; await recordarVideos(l); n += l.length;
    if (!mio.k) { mio.k = l[0].k; await ponerMezcla(l); if (VT) VT.tanda = lista; } else { if (VT?.tanda !== lista && !VT?.deLista) return; alFondo(l); }
  } if (n) AQ.avisar(`${plural(n, 'canción', 'canciones')} en la fila.`); return n;
}
/** Un artista entero: lo más visto de su canal, una tras otra y cada una contada aparte. */
export async function ponerMezcla(l, s = 'youtube') { perdidas = 0; encolar(l.slice(1)); await abrirAqui(s, l[0]); if (VT?.k === l[0].k) VT.deLista = true; }
export async function ponerArtista(ar) { AQ.avisar(`Buscando lo de ${ar}…`); const l = (await loDeArtista(ar).catch(() => [])).slice(0, 40); if (!l.length) return AQ.avisar(`No encontramos el canal de ${ar}.`); await recordarVideos(l); await ponerMezcla(l); }
/** Un toque y suena: si la canción no está en la página de siempre, se prueba sola con las demás. fija: la persona escogió esa página a mano. */
export async function abrirAqui(s, { k, ti, ar }, fija = false) {
  cerrarCuenta(); const mio = VT = { s, k, ti, ar: ar || '', id: '', estado: 'busca', pos: 0, dur: 0, va: false, vio: 0, dicho: 0, previa: false, empezo: false, cuenta: null, marco: null, malas: [], fija, chica: VT?.chica || false }; pintarA(true); let id = await hallarEn(s, k, ti, ar).catch(() => ''); if (VT !== mio) return;
  if (!id && !fija) { mio.malas.push(s); id = await enOtra(mio); if (VT !== mio) return; } ponerA(id);
}
function marcoA() {
  const c = CAJAS[VT.s]; const m = document.createElement('iframe'); m.title = `${VT.ti}, en ${SERVICIOS[VT.s].n}`; m.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; m.referrerPolicy = 'strict-origin-when-cross-origin'; m.height = c.alto; m.src = c.casa + c.url(VT.id); VT.marco = m; const mio = VT; $('#aqui .aq-caja').replaceChildren(m);
  if (c.hola) m.onload = () => { let n = 0; const r = setInterval(() => { if (VT !== mio || mio.habla || ++n > 25) { clearInterval(r); if (VT === mio && !mio.habla) estadoA({ falla: true }); return; } c.hola(dile); }, 300); };
}
/** Lo que hay en la ventanita, aunque todavía no suene. */
export const enCaja = () => (VT ? { tipo: 'ext', app: SERVICIOS[VT.s].pkg, nombre: SERVICIOS[VT.s].n, s: VT.s, p: { id: `aqui:${VT.k}`, ti: VT.ti, ar: VT.ar, al: '', ajena: true }, k: VT.k, dur: VT.dur, suena: VT.va, mueve: false } : null);
let mira_ = null;
/** En la pantalla «Sonando», la ventanita se acomoda en su sitio dentro de la página. Nunca se cambia de padre: el navegador la volvería a cargar y la canción empezaría de nuevo. */
export function acomodarAqui() {
  const n = $('#aqui'); if (!n) return; const sitio = $('#aqui-sitio'); const era = n.classList.toggle('en-casa', !!sitio); if (!era) { n.style.cssText = ''; mira_?.disconnect(); mira_ = null; return; } const r = sitio.getBoundingClientRect(); const c = `left: ${Math.round(r.left + scrollX)}px; top: ${Math.round(r.top + scrollY)}px; width: ${Math.round(r.width)}px;`; if (n.dataset.c !== c || !n.style.cssText) { n.style.cssText = c; n.dataset.c = c; } const h = `${n.offsetHeight}px`; if (sitio.style.height !== h) sitio.style.height = h; if (!mira_ || mira_.de !== sitio) { mira_?.disconnect(); mira_ = new ResizeObserver(() => acomodarAqui()); mira_.de = sitio; mira_.observe(n); mira_.observe(sitio.closest('.sonando') || sitio); }
}
function pintarA(nueva) {
  let n = $('#aqui'); if (!n) { n = document.createElement('aside'); n.id = 'aqui'; n.setAttribute('aria-label', 'Reproductor de otra página'); document.body.append(n); nueva = true; } document.documentElement.classList.add('con-aqui'); const { s } = VT; const nombre = SERVICIOS[s].n;
  if (nueva) n.innerHTML = '<header></header><div class="aq-caja"></div><div class="aq-pie"></div>'; n.classList.toggle('chica', VT.chica); n.dataset.s = s;
  n.firstChild.innerHTML = `<a class="txt" href="#/sonando"><strong>${esc(VT.ti)}</strong><small>${esc(VT.ar || nombre)}</small></a>${soloIcono('aqui-chica', VT.chica ? 'mas' : 'menos', VT.chica ? 'Agrandar' : 'Achicar')}${soloIcono('aqui-cerrar', 'cerrar', 'Cerrar')}`;
  const pestanas = `<details class="aq-mas"><summary>Cambiar de página</summary><div class="aq-donde" role="group" aria-label="Dónde suena">${ORDEN_A.map((x) => `<button type="button" class="leve" data-a="aqui-en" data-s="${x}" aria-pressed="${x === s || (x === 'youtube' && s === 'ytmusic')}">${SERVICIOS[x].n}</button>`).join('')}</div>${boton('aqui-fuera', `Abrir en ${nombre}`, { ic: 'afuera', clase: 'leve' })}</details>`;
  const cuerpo = VT.estado === 'busca' ? '<p class="nota busca" role="status">Buscando…</p>' : VT.estado === 'no' ? `<p>No la encontramos. Pega su enlace y queda guardada.</p><form data-f="aqui" class="enlinea"><label class="oculto" for="enlace-aqui">Enlace de la canción</label><input id="enlace-aqui" name="url" inputmode="url" placeholder="Enlace de la canción" required autocomplete="off"><button>Poner</button></form>`
    : VT.previa ? `<p class="nota">Sin tu sesión abierta, Spotify solo entrega 30 segundos, y eso no se cuenta. Ábrela en este navegador o escoge otra página.</p>` : CAJAS[s].avisa === false ? `<p class="nota">${esc(nombre)} no avisa cuándo suena. Si la oíste, súmala.</p>${boton('aqui-sumar', 'Sumarla')}` : '';
  n.lastChild.innerHTML = `${cuerpo}${VT.estado === 'listo' && CAJAS[s].avisa !== false ? `<p class="acciones"><a class="btn leve" href="${ruta('escena')}">${icono('escena')}Escenas</a><a class="btn leve" href="${ruta('letra')}">${icono('letra')}Letra</a><button type="button" data-a="locutor" aria-pressed="${!!S.ajustes.locutor?.si}">${icono('voz')}Locutor</button></p>` : ''}${VT.estado === 'busca' ? '' : pestanas}`; acomodarAqui();
}
export const accionesAqui = {
  'aqui-cerrar': cerrarAqui, 'aqui-chica': () => { VT.chica = !VT.chica; pintarA(); }, 'aqui-en': ({ s }) => { S.ajustes.casa = s; guardarAjustes().catch(() => {}); abrirAqui(s, VT, true); },
  'aqui-fuera': () => { const { s, k, ti, ar } = VT; cerrarAqui(); AQ.abrirFuera(s, { k, ti, ar, texto: `${ti} ${ar}`.trim() }); },
  'aqui-sumar': async () => { const { k, ti, ar, s } = VT; const t = Date.now(); const dur = Math.max(0, ...S.escuchas.filter((e) => obraDe(e) === k).map((e) => e.dur || 0)); await agregarEscuchas([{ id: `m:${t}`, t, d: dur || 180000, dur, ti, ar, al: '', f: s, via: 'abrir' }]); AQ.avisar('Sumada.'); AQ.pintar(); },
};
/** El enlace pegado manda sobre lo que la app encuentre, y se recuerda para esa canción. */
export async function formaAqui({ url }) { const x = enlaceDe(url); if (!x || !VT) return AQ.avisar('Ese enlace no es de una canción de YouTube, Spotify, Apple Music, Deezer o SoundCloud.'); (S.ajustes.enlaces ||= {})[VT.k] = { ...S.ajustes.enlaces[VT.k], [x[0]]: x[1] }; await guardarAjustes(); await abrirAqui(x[0], VT, true); }

// ---- La extensión del navegador ----
export const NAVE = { version: '' }; const aNave = (m) => postMessage({ lm: 'pagina', ...m }, location.origin);
const APPS_N = { 'open.spotify.com': 'spotify', 'music.youtube.com': 'ytmusic', 'www.youtube.com': 'youtube', 'm.youtube.com': 'youtube', 'www.deezer.com': 'deezer', 'music.apple.com': 'apple', 'listen.tidal.com': 'tidal', 'tidal.com': 'tidal', 'soundcloud.com': 'soundcloud', 'music.amazon.com': 'amazon', 'www.amazon.com': 'amazon' };
/** De lo que anotó la extensión a una escucha de las de siempre. Puro. */
export function deNave(x) { const s = APPS_N[x.sitio]; if (!s || !x.ti || !(x.d >= 3000)) return null; let { ti, ar } = x; if (s === 'youtube') { const a = analizar({ ti, ar: String(ar || '').replace(/ - Topic$|VEVO$/i, ''), f: 'youtube' }); ti = a.titulo || ti; ar = a.artista || ar; } return { id: `n:${x.id}`, t: +x.t || Date.now(), d: Math.round(x.d), dur: Math.round(x.dur || 0), ti: String(ti).slice(0, 300), ar: String(ar || '').slice(0, 300), al: String(x.al || '').slice(0, 300), f: s, via: 'escucha', ...(cuenta(x.d, x.dur) ? {} : { s: 1 }) }; }
export function iniciarAqui(x) {
  Object.assign(AQ, x); if (ES_ANDROID || typeof window === 'undefined') return;
  addEventListener('lm-toca-local', () => { for (const y of S.externas.filter((z) => z.sonando)) mandoExterno('pausar', y.app); });
  addEventListener('message', async (e) => {
    const d = e.data; if (e.source !== window || e.origin !== location.origin || d?.lm !== 'extension') return; if (d.version && d.version !== NAVE.version) { NAVE.version = String(d.version); AQ.pintar(); }
    if (Array.isArray(d.suena)) ponerExternas('nave', d.suena.flatMap((y) => { const s = APPS_N[y.sitio]; return s && y.ti ? [{ app: SERVICIOS[s].pkg, nombre: SERVICIOS[s].n, ti: String(y.ti), ar: String(y.ar || ''), al: String(y.al || ''), pos: +y.pos || 0, dur: +y.dur || 0, sonando: !!y.va, vel: +y.vel || 1, mueve: true, pide: false, pestana: y.pestana }] : []; }), (o, q, ex) => aNave({ orden: o, ms: q?.ms, v: q?.v, pestana: ex?.pestana }));
    if (Array.isArray(d.escuchas) && d.escuchas.length) { const l = d.escuchas.map(deNave).filter((y) => y && !(y.f === 'youtube' && S.ajustes.soloMusicaYT && !y.ar)); const { entran } = await agregarEscuchas(l); aNave({ guardadas: d.escuchas.map((y) => y.id) }); if (entran) AQ.contadas(entran); }
  }); aNave({ hola: true });
}
const SITIO_X = 'chrome://extensions';
export const vNavegador = () => `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Lo que suena en otras pestañas</h1></header><p class="entrada">Con la extensión, Like Music cuenta Spotify, YouTube Music, YouTube, Deezer, Apple Music, Tidal, SoundCloud y Amazon Music cuando los abres en su propia página, con tu cuenta. También los maneja desde Tus apps y les pone letra y escenas.</p>
  ${NAVE.version ? `<p class="prueba" role="status">La extensión está puesta y contando. Versión ${esc(NAVE.version)}.</p>` : ''}<div class="dos"><section class="bloque"><h2>Ponerla en el computador</h2><ol class="numerados"><li>Baja el archivo y descomprímelo en una carpeta que no vayas a borrar.</li><li>En Chrome, Edge, Brave u Opera abre <b>${SITIO_X}</b> y enciende «Modo de desarrollador».</li><li>Toca «Cargar descomprimida» y escoge la carpeta.</li><li>Recarga esta página y las de música que tengas abiertas.</li></ol><p class="acciones"><a class="btn principal" href="extension.zip" download="Like-Music-extension.zip">${icono('bajar')}Bajar la extensión</a></p></section>
  <section class="bloque"><h2>Qué mira y qué no</h2><p>Solo funciona en esas ocho páginas de música. Lee el título, el artista y el tiempo que la página ya le entrega al navegador para los controles de tu teclado. Todo queda en tu computador hasta que abres Like Music.</p><div class="raro"><h3>Lo poco conocido</h3><p>Las teclas de «play» y «siguiente» del teclado funcionan en la web porque cada página le cuenta al navegador qué suena. Es una norma abierta que se llama Media Session.</p></div></section></div>`;
export const dichoNave = (n) => `${plural(n, 'canción contada', 'canciones contadas')} en otras pestañas.`;
