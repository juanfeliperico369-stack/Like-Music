// El video de lo que suena. Se ve con el reproductor oficial de YouTube, entero y sin nada encima; Like Music solo encuentra cuál es, lo abre en el mismo punto y devuelve la canción a su app cuando terminas.
import { $, ES_ANDROID, IDIOMA, esc, espera } from './base.js';
import { S, guardarAjustes, obraDe, pistasDe } from './estado.js';
import { db } from './almacen.js';
import { limpiar, llaveArtista } from './identidad.js';
import { fichaDe } from './cultura.js';
import { Contador, R, alternar, buscar, pausar } from './reproductor.js';
import { SERVICIOS, abrirEn, enFoco, mandoExterno, posFoco } from './puentes.js';
import { boton, soloIcono } from './vistas.js';
import { laBase } from './trivia.js';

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
/** Pregunta en Wikidata por una canción con video y comprueba que la cante quien debe. */
async function buscarEnWikidata(ti, ar) {
  const quien = llaveArtista(ar); if (!quien) return ''; const t = limpiar(ti).replace(/[":]/g, ' ');
  for (const q of [`${t} ${limpiar(ar).split(/[,&;]/)[0].replace(/[":]/g, ' ')}`, t]) {
    const ids = ((await pedirWd({ action: 'query', list: 'search', srsearch: `${q} haswbstatement:P1651`, srlimit: 8, srprop: '' })).query?.search || []).map((x) => x.title).filter((x) => /^Q\d+$/.test(x)); if (!ids.length) continue;
    const { entities: e } = await pedirWd({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims' }); const canta = ids.map((id) => [id, cualesDe(e[id], 'P175').map((v) => v.id)]); const art = [...new Set(canta.flatMap((x) => x[1]))].slice(0, 40); if (!art.length) continue;
    const { entities: n } = await pedirWd({ action: 'wbgetentities', ids: art.join('|'), props: 'labels|aliases', languages: 'mul|en|es' }); const llama = (id) => [...Object.values(n[id]?.labels || {}), ...Object.values(n[id]?.aliases || {}).flat()].some((x) => llaveArtista(x.value) === quien);
    const buena = canta.find(([, l]) => l.some(llama)); if (buena) return cualesDe(e[buena[0]], 'P1651')[0] || '';
  }
  return '';
}
/** Dónde está el video, de lo más seguro a lo más lejano: el que escogiste, el que ya viste, la base propia y Wikidata. */
async function hallarVideo(k, ti, ar) {
  const mio = S.ajustes.videos[k]; if (mio) return [mio, 'tuyo']; const m = await losVistos(); if (m[k]) return [m[k], 'visto']; const b = fichaDe(laBase(), k)?.video; if (b) return [b, 'base'];
  if (!S.ajustes.enLinea || S.ajustes.ejemplo) return ['', '']; const w = await buscarEnWikidata(ti, ar); if (w) { m[k] = w; db.guardar('varios', m, 'videos').catch(() => {}); } return [w, 'wikidata'];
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
  const va = n === 1; if (va === V.va) return; V.va = va; if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'despierta', si: va }));
  if (va) { if (V.de === 'ext' && S.externa?.sonando) mandoExterno('pausar', V.app); if (R.sonando) pausar(); V.cuenta ||= new Contador({ ti: V.ti, ar: V.ar, f: 'youtube' }); V.empezo = true; } V.cuenta?.suena(va); if (n === 0 && V.cuenta) { V.cuenta.cerrar(V.dur); V.cuenta = null; }
}
const FALLAS_YT = { 101: 'Quien subió este video no deja verlo fuera de YouTube.', 150: 'Quien subió este video no deja verlo fuera de YouTube.', 100: 'Ese video ya no está en YouTube.', 2: 'Ese enlace no abre un video.' };
function fallaVideo(n) { if (!V) return; V.marco?.remove(); V.marco = null; V.estado = 'falla'; V.dice = FALLAS_YT[n] || 'YouTube no abrió el video aquí.'; pintarPie(); }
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
  if (V.estado === 'buscando') return '<p class="nota" role="status">Buscando el video…</p>'; const enYT = (t, clase = '') => boton('video-buscar', t, { ic: 'afuera', clase });
  const vuelve = V.de && V.de !== 'nada' ? boton('video-seguir', V.de === 'ext' ? `Seguir en ${esc(V.nombreApp)}` : 'Seguir con la canción', { ic: 'play', clase: V.estado === 'listo' ? 'principal' : '' }) : '';
  if (V.estado === 'listo') return `<p class="acciones">${vuelve}${boton('video-otro', 'No es este', { clase: 'leve' })}</p>`;
  if (V.estado === 'falla') return `<p class="entrada">${V.dice}</p><p class="acciones">${boton('video-abrir', 'Verlo en YouTube', { ic: 'afuera', clase: 'principal' })}${vuelve}${boton('video-otro', 'Poner otro', { clase: 'leve' })}</p>`;
  return `<p class="entrada">${S.ajustes.enLinea ? 'Todavía no sabemos cuál es su video.' : 'La consulta en internet está apagada, así que solo se buscó en lo que ya tienes.'}</p><p>Búscalo en YouTube y ${ES_ANDROID ? 'toca Compartir → Like Music' : 'pega aquí su enlace'}. Queda guardado para la próxima.</p><p class="acciones">${enYT('Buscarlo en YouTube', 'principal')}${vuelve}</p>${formaVideo()}`;
}
const formaVideo = () => '<form data-f="video" class="enlinea"><label class="oculto" for="enlace-video">Enlace del video</label><input id="enlace-video" name="url" inputmode="url" placeholder="Pega el enlace del video" required autocomplete="off"><button>Ver</button></form>';
function pintarPie() { const n = $('#pie-video'); if (n) n.innerHTML = pie(); $('#caja-video')?.classList.toggle('sin', V.estado !== 'listo'); }
/** El video no se vuelve a armar cada vez que la pantalla se refresca: solo si cambió la canción. */
export async function pintarVideo(vista, k, nombres) {
  if (V && V.k === k && $('#caja-video')) return; cerrarVideo(); const f = enFoco(); if (!k) k = f && f.tipo !== 'radio' || f?.cancion ? f.k : ''; const suyo = f?.k === k;
  if (!k) { vista.innerHTML = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Video</h1></header><section class="vacio"><h2>No hay nada sonando</h2><p>${ES_ANDROID ? 'Pon una canción en cualquier app y aquí ves su video.' : 'Pon una canción y aquí ves su video.'}</p></section>`; return; }
  const { ti, ar } = suyo && f.tipo !== 'local' ? f.p : nombres(k);
  V = { k, ti, ar, id: '', estado: 'buscando', dice: '', de: !suyo ? 'nada' : f.tipo, app: f?.app || '', nombreApp: f?.nombre || '', desde: 0, parado: 0, durCancion: suyo ? f.dur : 0, pos: 0, dur: 0, va: false, empezo: false, cuenta: null, marco: null, nombre: '', habla: false }; const mio = V; if (suyo && f.tipo !== 'radio' && f.suena) V.desde = V.parado = Math.max(0, posFoco()); if (!pistasDe(k).length && V.de === 'local') V.de = 'nada';
  vista.innerHTML = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Video</h1></header><div id="caja-video" class="sin"></div><section class="titulos-v"><h2>${esc(ti)}</h2><p>${esc(ar || '')}</p></section><div id="pie-video">${pie()}</div>
  <details class="nota-v"><summary>Por qué desde YouTube</summary><p>Spotify, Amazon y las demás apps no le entregan su video a nadie, ni a Android. YouTube sí ofrece un reproductor para otras apps: por eso el video siempre sale de allá, aunque la canción esté sonando en otra parte. Puede traer anuncios de YouTube, y la vista le cuenta al artista.</p><p>Lo poco conocido: muchos videos no duran lo mismo que la canción. Traen escenas al comienzo o cortes para la imagen, y por eso a veces no caen en el mismo segundo.</p></details>`;
  let id = ''; try { [id] = await hallarVideo(k, ti, ar); } catch { /* sin conexión: se puede pegar el enlace */ } if (V !== mio) return; V.id = id; if (id) { if (suyo && f.suena && V.desde) V.desde = Math.max(0, posFoco()); ponerMarco(); } else V.estado = 'no'; pintarPie();
}
export function cerrarVideo() { if (!V) return; const v = V; V = null; v.marco?.remove(); v.cuenta?.cerrar(v.dur); if (v.va && ES_ANDROID) window.LMAndroid.orden('{"o":"despierta","si":false}'); }
// YouTube no permite que su video suene con la pantalla apagada o detrás de otra app.
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && V?.va) aYT('pauseVideo'); });
export const videoAbierto = () => !!V;

/** Un enlace compartido se queda con la canción que lo estaba pidiendo. Devuelve su llave, o vacío si nadie lo pidió. */
export async function videoPedido(texto) {
  const id = idYouTube(texto); if (!id) return ''; let x = null; try { x = JSON.parse(localStorage.getItem(PIDE_VIDEO)); localStorage.removeItem(PIDE_VIDEO); } catch { /* nada pedido */ } if (!x?.k || Date.now() - x.t > DURA_PEDIDO) return '';
  S.ajustes.videos[x.k] = id; await guardarAjustes(); if (V?.k === x.k) cerrarVideo(); return x.k;
}
export const accionesVideo = ({ volver, repintarVideo, avisar }) => ({ acciones: {
  'video-seguir': () => {
    const v = V; if (!v) return; aYT('pauseVideo'); v.cuenta?.suena(false); const cuadra = v.empezo && v.dur && v.durCancion && Math.abs(v.dur - v.durCancion) < 4000; const ms = Math.round(cuadra ? v.pos : v.parado); // si duran distinto, vuelve a donde iba
    if (v.de === 'ext') { if (ms) mandoExterno('buscar', v.app, { ms }); mandoExterno('seguir', v.app); } else { if (ms) buscar(ms); if (!R.sonando) alternar(); } volver();
  },
  'video-abrir': () => { const v = V; if (v?.id) { const u = `https://www.youtube.com/watch?v=${v.id}`; if (ES_ANDROID) window.LMAndroid.abrirEn(SERVICIOS.youtube.pkg, '', u, '', ''); else window.open(u, '_blank', 'noopener'); } },
  'video-buscar': () => { if (!V) return; try { localStorage.setItem(PIDE_VIDEO, JSON.stringify({ k: V.k, t: Date.now() })); } catch { /* se puede pegar a mano */ } abrirEn('youtube', `${V.ti} ${V.ar || ''} video`, V.ti, V.ar); },
  'video-otro': () => { V.marco?.remove(); V.marco = null; V.cuenta?.suena(false); V.va = false; V.estado = 'no'; $('#caja-video').replaceChildren(); pintarPie(); },
}, formas: { video: async (d) => { const id = idYouTube(d.url); if (!id) return avisar('Ese enlace no es de un video de YouTube.'); if (!V) return; S.ajustes.videos[V.k] = id; await guardarAjustes(); document.activeElement?.blur(); cerrarVideo(); $('#caja-video')?.remove(); repintarVideo(); } } });
