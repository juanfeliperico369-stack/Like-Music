// Puentes con otros servicios: enlaces, el reproductor oficial de YouTube y el oído de Android.
import { ES_ANDROID } from './base.js';
import { S, agregarEscuchas, guardarAjustes, invalidar } from './estado.js';
import { cuenta } from './metricas.js';
import { pareceMusica } from './identidad.js';
import { Contador, pausar, desdeNativo } from './reproductor.js';
import { db } from './almacen.js';

const q = encodeURIComponent;
export const SERVICIOS = {
  local: { n: 'Mis archivos' },
  spotify: { n: 'Spotify', pkg: 'com.spotify.music', url: (t) => `https://open.spotify.com/search/${q(t)}` },
  ytmusic: { n: 'YouTube Music', pkg: 'com.google.android.apps.youtube.music', url: (t) => `https://music.youtube.com/search?q=${q(t)}` },
  youtube: { n: 'YouTube', pkg: 'com.google.android.youtube', url: (t) => `https://www.youtube.com/results?search_query=${q(t)}` },
  deezer: { n: 'Deezer', pkg: 'deezer.android.app', url: (t) => `https://www.deezer.com/search/${q(t)}` },
  apple: { n: 'Apple Music', pkg: 'com.apple.android.music', url: (t) => `https://music.apple.com/co/search?term=${q(t)}` },
  tidal: { n: 'Tidal', pkg: 'com.aspiro.tidal', url: (t) => `https://listen.tidal.com/search?q=${q(t)}` },
  soundcloud: { n: 'SoundCloud', pkg: 'com.soundcloud.android', url: (t) => `https://soundcloud.com/search?q=${q(t)}` },
  amazon: { n: 'Amazon Music', pkg: 'com.amazon.mp3', url: (t) => `https://music.amazon.com/search/${q(t)}` },
  lastfm: { n: 'Last.fm' }, aire: { n: 'En el ambiente' },
  // Ya no se conecta, pero quien trajo escuchas de ahí las conserva con su nombre.
  lb: { n: 'ListenBrainz' },
};
const POR_PAQUETE = Object.fromEntries(Object.entries(SERVICIOS).filter(([, s]) => s.pkg).map(([k, s]) => [s.pkg, k]));
/** Aplicaciones que usan controles multimedia pero no son música: apagadas de entrada. */
const NO_MUSICA = /chrome|firefox|browser|opera|brave|netflix|disney|hbo|primevideo|avod|whatsapp|telegram|instagram|facebook|tiktok|musically|twitch|podcast|audible|audiobook|castbox|ivoox|plex|vlc|mxtech|com\.twitter|snapchat|gallery/i;
export const fuenteDe = (pkg) => POR_PAQUETE[pkg] || `app:${pkg}`;
export const appActiva = (pkg) => S.ajustes.apps[pkg]?.si ?? !NO_MUSICA.test(pkg);
export function nombreFuente(f) { if (SERVICIOS[f]) return SERVICIOS[f].n; if (f?.startsWith('app:')) return S.ajustes.apps[f.slice(4)]?.n || f.slice(4); return f || ''; }

export function abrirEn(servicio, texto, ti = '', ar = '') {
  const s = SERVICIOS[servicio];
  if (ES_ANDROID) window.LMAndroid.abrirEn(s.pkg, texto, s.url(texto), ti, ar); else window.open(s.url(texto), '_blank', 'noopener');
}

// ---- Android: lo que suena en cualquier aplicación ----
export async function drenarNativo() {
  if (!ES_ANDROID) return 0;
  let total = 0;
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    const filas = JSON.parse(window.LMAndroid.escuchas(500)); if (!filas.length) break;
    const buenas = []; let cambio = false;
    for (const x of filas) {
      const local = x.app === 'local';
      if (!local && !S.ajustes.apps[x.app]) { S.ajustes.apps[x.app] = { n: x.nombre, si: !NO_MUSICA.test(x.app) }; cambio = true; }
      if (!local && !appActiva(x.app)) continue;
      const f = local ? 'local' : fuenteDe(x.app);
      if (f === 'youtube' && S.ajustes.soloMusicaYT && !pareceMusica(x.ti, x.ar)) continue;
      buenas.push({ id: `a:${x.t}:${x.id}`, t: x.t, d: x.d, dur: x.dur, ti: x.ti, ar: x.ar, al: x.al, f, via: 'escucha', ...(cuenta(x.d, x.dur) ? {} : { s: 1 }) });
    }
    if (cambio) await guardarAjustes();
    total += (await agregarEscuchas(buenas)).entran;
    window.LMAndroid.confirmar(filas[filas.length - 1].id); // solo se borran del registro nativo cuando ya están guardadas aquí
  }
  return total;
}
export async function traerBiblioteca(lista) {
  S.pistas = lista.map((p) => ({ ...p, id: `a${p.id}`, nid: p.id }));
  invalidar(); await db.vaciar('pistas'); await db.guardarVarias('pistas', S.pistas);
}
/** Otros archivos anotan aquí qué hacer con los avisos de Android que les tocan. */
export const OYENTES = {};
export function conectarNativo(repintar) {
  if (!ES_ANDROID) return;
  window.LMEvento = async (e) => {
    if (OYENTES[e.k]) OYENTES[e.k](e); else if (e.k === 'estado') desdeNativo(e);
    else if (e.k === 'externa') { const era = S.externa && `${S.externa.ti}|${S.externa.sonando}`; S.externa = e.ti && appActiva(e.app) ? e : null; if (era !== (S.externa && `${S.externa.ti}|${S.externa.sonando}`)) repintar('externa'); } else if (e.k === 'biblioteca') { await traerBiblioteca(e.pistas); repintar('biblioteca'); } else if (e.k === 'permisos') { S.permisos = e; repintar('permisos'); } else if (e.k === 'registro') { if (await drenarNativo()) repintar('escucha'); } else if (e.k === 'atras') repintar('atras');
  };
  window.LMAndroid.listo();
}

// ---- YouTube dentro de la app (reproductor oficial incrustado, siempre visible) ----
export const YT = { id: '', titulo: '', canal: '', activo: false };
let yt = null; let cYT = null; let apiYT = null;
export function idYouTube(s) {
  s = s.trim(); if (/^[\w-]{11}$/.test(s)) return s;
  try { const u = new URL(/^https?:/.test(s) ? s : `https://${s}`); if (/(^|\.)youtu\.be$/.test(u.hostname)) return u.pathname.slice(1, 12); if (!/(^|\.)youtube\.com$/.test(u.hostname)) return ''; return u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1] || ''; } catch { return ''; }
}
function cargarApiYT() {
  return apiYT ||= new Promise((ok, mal) => {
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { apiYT = null; s.remove(); mal(new Error('No se pudo conectar con YouTube.')); }; document.head.append(s);
  });
}
export async function abrirYouTube(id, nodo, avisar) {
  const api = await cargarApiYT(); await cerrarYouTube(); pausar();
  Object.assign(YT, { id, activo: true, titulo: '', canal: '' });
  nodo.innerHTML = '<div id="yt-marco"></div>';
  const nuevo = () => { const d = yt.getVideoData?.() || {}; YT.titulo = d.title || ''; YT.canal = d.author || ''; cYT = new Contador({ ti: YT.titulo, ar: YT.canal, f: 'youtube' }); };
  yt = new api.Player('yt-marco', { videoId: id, width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin },
    events: {
      onStateChange: async (e) => {
        if (e.data === 1) { pausar(); if (!cYT) nuevo(); cYT.suena(true); avisar(); } else cYT?.suena(false);
        if (e.data === 0 && cYT) { const c = cYT; cYT = null; await c.cerrar(yt.getDuration() * 1000); }
      },
      onError: (e) => avisar([101, 150].includes(e.data) ? 'El dueño de este video no permite verlo fuera de YouTube.' : 'YouTube no pudo reproducir este video.'),
    } });
}
export async function cerrarYouTube() { const c = cYT; cYT = null; const d = yt?.getDuration?.() || 0; try { yt?.destroy(); } catch { /* ya no existe */ } yt = null; YT.activo = false; if (c) await c.cerrar(d * 1000); }
if (typeof window !== 'undefined') window.addEventListener('lm-toca-local', () => { try { yt?.pauseVideo?.(); } catch { /* cargando */ } });

/** Android maneja la app que esté sonando con sus controles de siempre; una página web no puede. */
export function mandoExterno(orden) { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: `ext-${orden}` })); }
