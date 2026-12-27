// El video de lo que suena. Se ve con el reproductor oficial de YouTube, entero y sin nada encima; Like Music solo encuentra cuál es, lo abre en el mismo punto y devuelve la canción a su app cuando terminas.
import { $, ES_ANDROID, IDIOMA, esc, espera } from './base.js';
import { S, guardarAjustes, obraDe, obraDePista, pistasDe } from './estado.js';
import { db } from './almacen.js';
import { limpiar, llaveArtista } from './identidad.js';
import { fichaDe } from './cultura.js';
import { Contador, R, alternar, buscar, irA, pausar } from './reproductor.js';
import { SERVICIOS, abrirEn, enFoco, mandoExterno, posFoco } from './puentes.js';
import { boton, soloIcono, ruta } from './vistas.js';
import { icono, tonoDe } from './arte.js';
import { laBase } from './trivia.js';
import { hallarEnCanal, vetado, vetarVideo } from './disquera.js';
import { SIGUE, anotarOida, ponerItem, sacarSiguiente, vFila } from './fila.js';

const YT_CASA = 'https://www.youtube-nocookie.com'; const ESPERA_YT = 9000; const PIDE_VIDEO = 'lm-video-pedido'; const DURA_PEDIDO = 30 * 60000;
/** El código de un video en cualquiera de las formas en que YouTube escribe sus enlaces. */
export function idYouTube(t) { return String(t || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})(?![\w-])/i)?.[1] || ''; }

let vistos_ = null; const losVistos = async () => (vistos_ ||= (await db.leer('varios', 'videos').catch(() => null)) || {});
/** El historial de YouTube trae el enlace de cada video: el más reciente de cada canción queda anotado. */
export async function anotarVideos(filas) {
  const m = await losVistos(); let n = 0; for (const { ti, ar, id } of filas) { if (!id) continue; const k = obraDe({ ti, ar, f: 'youtube' }); if (k[0] !== '?' && !m[k]) { m[k] = id; n++; } } if (n) await db.guardar('varios', m, 'videos'); return n;
}
const WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&'; const pedirWd = async (q) => { const r = await fetch(WD + new URLSearchParams(q), { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('red'); return r.json(); };
const cualesDe = (e, p) => (e?.claims?.[p] || []).filter((c) => c.rank !== 'deprecated').map((c) => c.mainsnak.datavalue?.value).filter(Boolean);
/** Los videos que ya se saben: de la lista de un artista a la memoria de siempre. */
export async function recordarVideos(l) { const m = await losVistos(); for (const { k, id } of l) m[k] ||= id; await db.guardar('varios', m, 'videos').catch(() => {}); }
/** Pregunta en Wikidata por una canción con video y comprueba que la cante quien debe. */
export async function buscarEnWikidata(ti, ar, dato = 'P1651') {
  const quien = llaveArtista(ar); if (!quien) return ''; const t = limpiar(ti).replace(/[":]/g, ' ');
  for (const q of [`${t} ${limpiar(ar).split(/[,&;]/)[0].replace(/[":]/g, ' ')}`, t]) {
    const ids = ((await pedirWd({ action: 'query', list: 'search', srsearch: `${q} haswbstatement:${dato}`, srlimit: 8, srprop: '' })).query?.search || []).map((x) => x.title).filter((x) => /^Q\d+$/.test(x)); if (!ids.length) continue;
    const { entities: e } = await pedirWd({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims' }); const canta = ids.map((id) => [id, cualesDe(e[id], 'P175').map((v) => v.id)]); const art = [...new Set(canta.flatMap((x) => x[1]))].slice(0, 40); if (!art.length) continue;
    const { entities: n } = await pedirWd({ action: 'wbgetentities', ids: art.join('|'), props: 'labels|aliases', languages: 'mul|en|es' }); const llama = (id) => [...Object.values(n[id]?.labels || {}), ...Object.values(n[id]?.aliases || {}).flat()].some((x) => llaveArtista(x.value) === quien);
    const buena = canta.find(([, l]) => l.some(llama)); if (buena) return cualesDe(e[buena[0]], dato)[0] || '';
  }
  return '';
}
/** Al revés: de un código de otra página, qué canción es y quién la canta. */
export async function deWikidata(dato, id) {
  const [x] = (await pedirWd({ action: 'query', list: 'search', srsearch: `haswbstatement:"${dato}=${id}"`, srlimit: 1, srprop: '' })).query?.search || []; if (!x) return null; const { entities: e } = await pedirWd({ action: 'wbgetentities', ids: x.title, props: 'claims|labels', languages: 'mul|en|es' }); const [quien] = cualesDe(e[x.title], 'P175').map((v) => v.id); const nombre = (y) => (y?.labels?.mul || y?.labels?.en || y?.labels?.es)?.value || ''; const ti = nombre(e[x.title]); if (!quien) return { ti, ar: '' };
  const { entities: q } = await pedirWd({ action: 'wbgetentities', ids: quien, props: 'labels', languages: 'mul|en|es' }); return { ti, ar: nombre(q[quien]) };
}
/** Dónde está el video, de lo más seguro a lo más lejano: el que escogiste, el que ya viste, la base propia y Wikidata. */
export async function hallarVideo(k, ti, ar) {
  const mio = S.ajustes.videos[k]; if (mio) return [mio, 'tuyo']; const m = await losVistos(); if (m[k] && !(await vetado(m[k]))) return [m[k], 'visto']; const b = fichaDe(laBase(), k)?.video; if (b && !(await vetado(b))) return [b, 'base'];
  if (!S.ajustes.enLinea || S.ajustes.ejemplo) return ['', '']; const w = await hallarEnCanal(k, ar).catch(() => '') || await buscarEnWikidata(ti, ar).then(async (x) => (await vetado(x) ? '' : x)); if (w) { m[k] = w; db.guardar('varios', m, 'videos').catch(() => {}); } return [w, 'wikidata'];
}

// ---- El reproductor: se maneja con mensajes, sin cargar código de nadie en la página ----
let V = null; const aYT = (func, args = []) => V?.marco?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }), YT_CASA);
if (typeof document !== 'undefined') addEventListener('message', (e) => {
  if (e.origin !== YT_CASA || !V?.marco || e.source !== V.marco.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (!V.habla) { V.habla = true; aYT('addEventListener', ['onStateChange']); aYT('addEventListener', ['onError']); }
  if (d.event === 'onError') return fallaVideo(+d.info); const i = typeof d.info === 'object' && d.info ? d.info : {}; if (d.event === 'onStateChange') i.playerState = +d.info;
  if (Number.isFinite(i.currentTime)) V.pos = i.currentTime * 1000; if (i.duration) V.dur = i.duration * 1000; if (i.videoData?.title) V.nombre = i.videoData.title; if (i.playerState !== undefined) estadoVideo(i.playerState);
});
/** Suena uno solo: apenas arranca el video se calla lo demás, y ese rato cuenta como escucha. */
function estadoVideo(n) {
  const va = n === 1; if (n === 3 || (va === V.va && n !== 0)) return; V.va = va; const m = $('[data-a=video-pausa]'); if (m) { m.innerHTML = icono(va ? 'pausa' : 'play'); m.setAttribute('aria-label', va ? 'Pausar' : 'Reproducir'); } if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'despierta', si: va }));
  if (va) { if ((V.de === 'ext' || !ES_ANDROID) && S.externa?.sonando) mandoExterno('pausar', ES_ANDROID ? V.app : S.externa.app); if (R.sonando) pausar(); V.cuenta ||= new Contador({ ti: V.ti, ar: V.ar, f: 'youtube' }); V.empezo = true; } V.cuenta?.suena(va); if (n === 0) { if (V.cuenta) { V.cuenta.cerrar(V.dur); V.cuenta = null; } if (V.empezo) seguirVideo(1); }
}
/** La que viene en la cola de tus archivos, contando las que ya se vieron en video. */
const deLaCola = (n) => { if (V.de !== 'local') return null; const i = V.salto + n; const p = R.cola[R.i + i]; if (!p || R.i + i < 0) return null; const { ti, ar } = PV.nombres(obraDePista(p)); return { k: obraDePista(p), ti, ar, salto: i }; };
let PV = { nombres: () => ({}), avisar() {}, irCine() {}, mover() {} };
export const iniciarVideo = (x) => Object.assign(PV, x);
/** El video se acabó o tocaron «Siguiente»: busca una que se pueda ver y entra sin cerrar el reproductor. */
export async function seguirVideo(n = 1) {
  const mio = V; if (!mio || mio.buscando) return; mio.buscando = true; const antes = mio.vistas || []; anotarOida(mio.k); try {
    if (n < 0) { const x = antes.at(-1); if (x) { await entrarVideo(x, antes.slice(0, -1)); return; } const y = deLaCola(-1); if (y) { const [id] = await hallarVideo(y.k, y.ti, y.ar).catch(() => ['']); if (V === mio && id) await entrarVideo({ ...y, id }, []); } else aYT('seekTo', [0, true]); return; }
    let salto = 0; for (let i = 0; i < 8 && V === mio; i++) {
      const c = SIGUE.l.length ? null : deLaCola(salto + 1); if (c) salto++; const x = c || sacarSiguiente(true); if (!x) break; const [id] = await hallarVideo(x.k, x.ti, x.ar).catch(() => ['']); if (V !== mio) return;
      if (id) { await entrarVideo({ ...x, id }, [...antes, { k: mio.k, ti: mio.ti, ar: mio.ar, id: mio.id, salto: mio.salto }].slice(-30)); return; }
      if (x.u && (pistasDe(x.k).length || S.externa?.pide)) { PV.avisar(`${x.ti} no tiene video: sigue el sonido.`); ponerItem(x); PV.irCine(); return; } PV.avisar(`${x.ti} no tiene video conocido. Sigue la próxima.`);
    } if (V === mio) { mio.estado = 'fin'; pintarPie(); }
  } finally { mio.buscando = false; }
}
/** Cambia de canción dentro del mismo marco: no hay pantalla en negro ni hay que volver a tocar «play». */
async function entrarVideo(x, vistas) {
  V.cuenta?.cerrar(V.dur); V.va = false; Object.assign(V, { k: x.k, ti: x.ti, ar: x.ar || '', id: x.id, salto: x.salto ?? V.salto, vistas, cuenta: null, pos: 0, dur: 0, desde: 0, parado: 0, durCancion: 0, nombre: '', empezo: false, estado: 'listo' }); const t = $('.titulos-v'); if (t) t.innerHTML = titulosV(); if (V.marco && V.habla) aYT('loadVideoById', [x.id]); else ponerMarco(); pintarPie(); vestirSala(); const n = $('#siguen'); if (n) n.outerHTML = vFila('video'); PV.mover(ruta('video', x.k));
}
const titulosV = () => `<h2>${esc(V.ti)}</h2><p>${esc(V.ar || '')}</p>`;
/** La luz de la sala sale de los colores de la canción. No toca el video: lo rodea. */
function vestirSala() { const n = $('.sala-v'); if (n) n.style.cssText = tonoDe(V.k); }
function mandosV() { return `<div class="mandos">${soloIcono('video-ant', 'ant', 'Video anterior')}${soloIcono('video-pausa', V.va ? 'pausa' : 'play', V.va ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('video-sig', 'sig', 'Video siguiente')}</div>`; }
const FALLAS_YT = { 101: 'Quien subió este video no deja verlo fuera de YouTube.', 150: 'Quien subió este video no deja verlo fuera de YouTube.', 100: 'Ese video ya no está en YouTube.', 2: 'Ese enlace no abre un video.' };
function fallaVideo(n) { if (!V) return; if ([100, 101, 150].includes(n) && !V.empezo) { const mio = V; const era = V.id; vetarVideo(era).then(() => (V === mio && (mio.otra = (mio.otra || 0) + 1) < 3 ? hallarVideo(mio.k, mio.ti, mio.ar) : [''])).then(([id]) => { if (V !== mio || !id || id === era) return; V.id = id; V.estado = 'listo'; ponerMarco(); pintarPie(); }).catch(() => {}); } if (n && V.vistas.length && !V.empezo) { seguirVideo(1); return; } V.marco?.remove(); V.marco = null; V.estado = 'falla'; V.dice = FALLAS_YT[n] || 'YouTube no abrió el video aquí.'; pintarPie(); }
function ponerMarco() {
  const caja = $('#caja-video'); if (!caja || !V.id) return; V.marco?.remove(); V.habla = false; V.va = false;
  // Suelto o en la vista previa, YouTube no acepta el marco: se dice de una y se ofrece abrirlo allá.
  if (window.LM_ENLACE || location.protocol !== 'https:' && location.hostname !== 'localhost') { V.estado = 'falla'; V.dice = 'Aquí no se puede mostrar. En la app y en la página web sí.'; return; }
  const m = document.createElement('iframe'); m.title = `Video de ${V.ti}`; m.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; m.allowFullscreen = true; m.referrerPolicy = 'strict-origin-when-cross-origin';
  m.src = `${YT_CASA}/embed/${V.id}?${new URLSearchParams({ enablejsapi: 1, playsinline: 1, rel: 0, autoplay: 1, hl: IDIOMA, start: Math.floor(V.desde / 1000), origin: location.origin, widget_referrer: location.origin })}`;
  const mio = V; m.onload = async () => { for (let i = 0; i < ESPERA_YT / 300 && V === mio && mio.marco === m && !mio.habla; i++) { m.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT_CASA); await espera(300); } if (V === mio && mio.marco === m && !mio.habla) fallaVideo(0); };
  caja.replaceChildren(m); V.marco = m; V.estado = 'listo';
}
function pie() {
  if (V.estado === 'fin') return `<p class="entrada">Se acabó la lista. Agrega canciones abajo, o deja que siga sola.</p>`;
  if (V.estado === 'buscando') return '<p class="nota busca" role="status">Buscando el video…</p>'; const enYT = (t, clase = '') => boton('video-buscar', t, { ic: 'afuera', clase });
  const vuelve = V.de && V.de !== 'nada' ? boton('video-seguir', V.de === 'ext' ? `Seguir en ${esc(V.nombreApp)}` : 'Seguir con la canción', { ic: 'play', clase: V.estado === 'listo' ? 'principal' : '' }) : '';
  if (V.estado === 'listo') return `${mandosV()}<p class="acciones centro"><button type="button" data-a="video-luces" aria-pressed="${!!S.ajustes.oscuras}">${icono('escena')}<span>Apagar las luces</span></button>${vuelve}${boton('video-otro', 'No es este', { clase: 'leve' })}</p>`;
  if (V.estado === 'falla') return `<p class="entrada">${V.dice}</p><p class="acciones">${boton('video-abrir', 'Verlo en YouTube', { ic: 'afuera', clase: 'principal' })}${vuelve}${boton('video-otro', 'Poner otro', { clase: 'leve' })}</p>`;
  return `<p class="entrada">${S.ajustes.enLinea ? 'Todavía no sabemos cuál es su video.' : 'La consulta en internet está apagada, así que solo se buscó en lo que ya tienes.'}</p><p>Búscalo en YouTube y ${ES_ANDROID ? 'toca Compartir → Like Music' : 'pega aquí su enlace'}. Queda guardado para la próxima.</p><p class="acciones">${enYT('Buscarlo en YouTube', 'principal')}${vuelve}</p>${formaVideo()}`;
}
const formaVideo = () => '<form data-f="video" class="enlinea"><label class="oculto" for="enlace-video">Enlace del video</label><input id="enlace-video" name="url" inputmode="url" placeholder="Pega el enlace del video" required autocomplete="off"><button>Ver</button></form>';
function pintarPie() { const n = $('#pie-video'); if (n) n.innerHTML = pie(); $('#caja-video')?.classList.toggle('sin', V.estado !== 'listo'); }
/** El video no se vuelve a armar cada vez que la pantalla se refresca: solo si cambió la canción. */
export async function pintarVideo(vista, k, nombres) {
  if (V && V.k === k && $('#caja-video')) return; cerrarVideo(); const f = enFoco(); if (!k) k = f && f.tipo !== 'radio' || f?.cancion ? f.k : ''; const suyo = f?.k === k;
  if (!k) { vista.innerHTML = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Video</h1></header><section class="vacio"><cara-de quien="rebobina"></cara-de><h2>No hay nada sonando</h2><p>${ES_ANDROID ? 'Pon una canción en cualquier app y aquí ves su video.' : 'Pon una canción y aquí ves su video.'}</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>`; return; }
  const { ti, ar } = suyo && f.tipo !== 'local' ? f.p : nombres(k);
  V = { k, ti, ar, id: '', estado: 'buscando', dice: '', salto: 0, vistas: [], de: !suyo ? 'nada' : f.tipo, app: f?.app || '', nombreApp: f?.nombre || '', desde: 0, parado: 0, durCancion: suyo ? f.dur : 0, pos: 0, dur: 0, va: false, empezo: false, cuenta: null, marco: null, nombre: '', habla: false }; const mio = V; if (suyo && f.tipo !== 'radio' && f.suena) V.desde = V.parado = Math.max(0, posFoco()); if (!pistasDe(k).length && V.de === 'local') V.de = 'nada';
  vista.innerHTML = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Video</h1></header><div class="sala-v" style="${tonoDe(k)}"${S.ajustes.oscuras ? ' data-oscura' : ''}><div class="halo" aria-hidden="true"></div><div id="caja-video" class="sin"></div></div><div class="junto-v"><div><section class="titulos-v">${titulosV()}</section><div id="pie-video">${pie()}</div></div>${vFila('video')}</div>
  <details class="nota-v"><summary>Por qué desde YouTube</summary><p>Spotify, Amazon y las demás apps no le entregan su video a nadie, ni a Android. YouTube sí ofrece un reproductor para otras apps: por eso el video siempre sale de allá, aunque la canción esté sonando en otra parte. Puede traer anuncios de YouTube, y la vista le cuenta al artista.</p><p>Lo poco conocido: muchos videos no duran lo mismo que la canción. Traen escenas al comienzo o cortes para la imagen, y por eso a veces no caen en el mismo segundo.</p></details>`;
  let id = ''; try { [id] = await hallarVideo(k, ti, ar); } catch { /* sin conexión: se puede pegar el enlace */ } if (V !== mio) return; V.id = id; if (id) { if (suyo && f.suena && V.desde) V.desde = Math.max(0, posFoco()); ponerMarco(); } else V.estado = 'no'; pintarPie();
}
export function cerrarVideo() { if (!V) return; const v = V; V = null; v.marco?.remove(); v.cuenta?.cerrar(v.dur); if (v.va && ES_ANDROID) window.LMAndroid.orden('{"o":"despierta","si":false}'); }
// YouTube no permite que su video suene con la pantalla apagada o detrás de otra app.
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && V?.va) aYT('pauseVideo'); });
export const videoAbierto = () => !!V;
/** Qué video hay y en qué va, para el Jam. */
export const loDelVideo = () => (V ? { k: V.k, ti: V.ti, ar: V.ar, pos: V.pos || 0, dur: V.dur || 0, suena: !!V.va } : null);

/** Un enlace compartido se queda con la canción que lo estaba pidiendo. Devuelve su llave, o vacío si nadie lo pidió. */
export async function videoPedido(texto) {
  const id = idYouTube(texto); if (!id) return ''; let x = null; try { x = JSON.parse(localStorage.getItem(PIDE_VIDEO)); localStorage.removeItem(PIDE_VIDEO); } catch { /* nada pedido */ } if (!x?.k || Date.now() - x.t > DURA_PEDIDO) return '';
  S.ajustes.videos[x.k] = id; await guardarAjustes(); if (V?.k === x.k) cerrarVideo(); return x.k;
}
export const accionesVideo = ({ volver, repintarVideo, avisar }) => ({ acciones: {
  'video-seguir': () => {
    const v = V; if (!v) return; aYT('pauseVideo'); v.cuenta?.suena(false); const cuadra = v.empezo && v.dur && v.durCancion && Math.abs(v.dur - v.durCancion) < 4000; const ms = Math.round(cuadra ? v.pos : v.parado); // si duran distinto, vuelve a donde iba
    if (v.de === 'ext') { if (ms) mandoExterno('buscar', v.app, { ms }); mandoExterno('seguir', v.app); } else { if (v.salto) irA(R.i + v.salto); else { if (ms) buscar(ms); if (!R.sonando) alternar(); } } volver();
  },
  'video-sig': () => seguirVideo(1), 'video-ant': () => seguirVideo(-1), 'video-pausa': () => aYT(V?.va ? 'pauseVideo' : 'playVideo'), 'video-luces': () => { S.ajustes.oscuras = !S.ajustes.oscuras; guardarAjustes(); $('.sala-v')?.toggleAttribute('data-oscura', S.ajustes.oscuras); document.documentElement.toggleAttribute('data-luces', S.ajustes.oscuras); pintarPie(); },
  'video-abrir': () => { const v = V; if (v?.id) { const u = `https://www.youtube.com/watch?v=${v.id}`; if (ES_ANDROID) window.LMAndroid.abrirEn(SERVICIOS.youtube.pkg, '', u, '', ''); else window.open(u, '_blank', 'noopener'); } },
  'video-buscar': () => { if (!V) return; try { localStorage.setItem(PIDE_VIDEO, JSON.stringify({ k: V.k, t: Date.now() })); } catch { /* se puede pegar a mano */ } abrirEn('youtube', `${V.ti} ${V.ar || ''} video`, V.ti, V.ar); },
  'video-otro': () => { V.marco?.remove(); V.marco = null; V.cuenta?.suena(false); V.va = false; V.estado = 'no'; $('#caja-video').replaceChildren(); pintarPie(); },
}, formas: { video: async (d) => { const id = idYouTube(d.url); if (!id) return avisar('Ese enlace no es de un video de YouTube.'); if (!V) return; S.ajustes.videos[V.k] = id; await guardarAjustes(); document.activeElement?.blur(); cerrarVideo(); $('#caja-video')?.remove(); repintarVideo(); } } });
