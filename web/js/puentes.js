// Puentes con otros servicios: enlaces, YouTube en la app, Spotify (cuenta propia) y el oído de Android.
import { ES_ANDROID, espera, huella } from './base.js';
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
  lastfm: { n: 'Last.fm' }, lb: { n: 'ListenBrainz' },
};
const POR_PAQUETE = Object.fromEntries(Object.entries(SERVICIOS).filter(([, s]) => s.pkg).map(([k, s]) => [s.pkg, k]));
/** Aplicaciones que usan controles multimedia pero no son música: apagadas de entrada. */
const NO_MUSICA = /chrome|firefox|browser|opera|brave|netflix|disney|hbo|primevideo|avod|whatsapp|telegram|instagram|facebook|tiktok|musically|twitch|podcast|audible|audiobook|castbox|ivoox|plex|vlc|mxtech|com\.twitter|snapchat|gallery/i;
export const fuenteDe = (pkg) => POR_PAQUETE[pkg] || `app:${pkg}`;
export const appActiva = (pkg) => S.ajustes.apps[pkg]?.si ?? !NO_MUSICA.test(pkg);
export function nombreFuente(f) { if (SERVICIOS[f]) return SERVICIOS[f].n; if (f?.startsWith('app:')) return S.ajustes.apps[f.slice(4)]?.n || f.slice(4); return f || ''; }

export function abrirEn(servicio, texto) {
  const s = SERVICIOS[servicio];
  if (ES_ANDROID) window.LMAndroid.abrirEn(s.pkg, texto, s.url(texto)); else window.open(s.url(texto), '_blank', 'noopener');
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
export function conectarNativo(repintar) {
  if (!ES_ANDROID) return;
  window.LMEvento = async (e) => {
    if (e.k === 'estado') desdeNativo(e);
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

// ---- Spotify con la cuenta de cada quien (PKCE, sin servidor ni secretos) ----
const PERMISOS = 'user-read-recently-played user-read-playback-state user-modify-playback-state';
const regreso = () => location.origin + location.pathname;
export const regresoSpotify = regreso;
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const spotifyDisponible = () => !ES_ANDROID && location.protocol.startsWith('http') && !!crypto?.subtle;
export async function entrarSpotify(cliente) {
  const v = b64(crypto.getRandomValues(new Uint8Array(48))); const estado = b64(crypto.getRandomValues(new Uint8Array(12)));
  const reto = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  sessionStorage.lmSpotify = JSON.stringify({ v, estado, cliente });
  location.href = `https://accounts.spotify.com/authorize?${new URLSearchParams({ client_id: cliente, response_type: 'code', redirect_uri: regreso(), scope: PERMISOS, code_challenge_method: 'S256', code_challenge: reto, state: estado })}`;
}
async function ficha(datos) {
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(datos) });
  if (!r.ok) throw new Error('Spotify no aceptó la conexión. Vuelve a conectar la cuenta.');
  const j = await r.json(); const antes = await db.leer('varios', 'spotify');
  const f = { acceso: j.access_token, refresco: j.refresh_token || antes?.refresco, vence: Date.now() + (j.expires_in - 60) * 1000, cliente: datos.client_id };
  await db.guardar('varios', f, 'spotify'); return f;
}
export async function volverDeSpotify() {
  const u = new URLSearchParams(location.search); const g = sessionStorage.lmSpotify; if (!g || !(u.has('code') || u.has('error'))) return false;
  sessionStorage.removeItem('lmSpotify'); history.replaceState(null, '', location.pathname + location.hash);
  const { v, estado, cliente } = JSON.parse(g);
  if (u.get('state') !== estado || !u.get('code')) throw new Error('No se completó la conexión con Spotify.');
  await ficha({ grant_type: 'authorization_code', code: u.get('code'), redirect_uri: regreso(), client_id: cliente, code_verifier: v }); return true;
}
export const cuentaSpotify = () => db.leer('varios', 'spotify');
export const salirSpotify = () => db.borrar('varios', 'spotify');
async function api(ruta, op = {}) {
  let f = await cuentaSpotify(); if (!f) return null;
  if (Date.now() > f.vence) f = await ficha({ grant_type: 'refresh_token', refresh_token: f.refresco, client_id: f.cliente });
  const r = await fetch(`https://api.spotify.com/v1${ruta}`, { ...op, headers: { Authorization: `Bearer ${f.acceso}` } });
  if (r.status === 204 || r.status === 202) return {};
  if (!r.ok) throw new Error(r.status === 403 ? 'Spotify pide una cuenta Premium para esto.' : r.status === 429 ? 'Spotify pide esperar un momento.' : `Spotify respondió ${r.status}.`);
  return r.json().catch(() => ({}));
}
export async function sincronizarSpotify() {
  const r = await api('/me/player/recently-played?limit=50'); if (!r) return null;
  // Spotify da cuándo terminó y la duración de la canción, no cuánto se escuchó: el tiempo es el de la canción.
  const l = (r.items || []).filter((x) => x.track).map((x) => { const fin = Date.parse(x.played_at); const d = x.track.duration_ms || 0; return { id: `s:${fin}`, t: fin - d, d, dur: d, ti: x.track.name, ar: x.track.artists.map((a) => a.name).join(', '), al: x.track.album?.name || '', f: 'spotify', via: 'cuenta' }; });
  return agregarEscuchas(l);
}
export async function sonandoSpotify() {
  const r = await api('/me/player'); if (!r?.item || r.item.type !== 'track') return null;
  return { app: 'com.spotify.music', nombre: 'Spotify', web: true, ti: r.item.name, ar: r.item.artists.map((a) => a.name).join(', '), al: r.item.album?.name || '', sonando: r.is_playing, pos: r.progress_ms, dur: r.item.duration_ms };
}
// ---- ListenBrainz: lectura pública por nombre de usuario, sin llaves ----
const DE_LB = [[/spotify/i, 'spotify'], [/music\.youtube/i, 'ytmusic'], [/youtu/i, 'youtube'], [/deezer/i, 'deezer'], [/apple/i, 'apple'], [/tidal/i, 'tidal'], [/soundcloud/i, 'soundcloud'], [/amazon/i, 'amazon'], [/last\.?fm/i, 'lastfm']];
export function leerListenBrainz(l) {
  return l.filter((x) => x.listened_at && x.track_metadata?.track_name).map((x) => {
    const m = x.track_metadata; const i = m.additional_info || {}; const de = [i.music_service, i.music_service_name, i.origin_url, i.submission_client].filter(Boolean).join(' ');
    // El tiempo escuchado no viene: suma veces, no horas, igual que YouTube y Last.fm.
    return { id: `b:${x.listened_at}:${x.recording_msid || huella(m.track_name)}`, t: x.listened_at * 1000, d: 0, dur: i.duration_ms || (i.duration || 0) * 1000, ti: m.track_name, ar: m.artist_name || '', al: m.release_name || '', f: DE_LB.find(([re]) => re.test(de))?.[1] || 'lb', via: 'lb' };
  });
}
let trayendoLb = false;
/** Primero lo nuevo y después lo viejo. Guarda por dónde va, así una descarga cortada sigue donde quedó. */
export async function traerListenBrainz(progreso = () => {}) {
  const c = S.ajustes.lb; if (!c || trayendoLb) return null; trayendoLb = true;
  const pagina = async (max) => {
    for (let i = 0; ; i++) {
      const r = await fetch(`https://api.listenbrainz.org/1/user/${q(c.u)}/listens?count=1000${max ? `&max_ts=${max}` : ''}`).catch(() => null);
      if (r?.ok) return (await r.json()).payload.listens;
      if (r?.status === 404) throw new Error('ListenBrainz no conoce ese usuario.');
      if (i >= 3) throw new Error('ListenBrainz no respondió. Lo que alcanzó a llegar ya quedó guardado.');
      await espera(r?.status === 429 ? 10000 : 2000 * (i + 1));
    }
  };
  let entran = 0; let vistas = 0;
  const bajar = async (desde, hasta, alPasar) => {
    for (let max = desde; ;) {
      const l = await pagina(max); if (!l.length || S.ajustes.lb !== c) return;
      entran += (await agregarEscuchas(leerListenBrainz(l.filter((x) => x.listened_at > hasta)))).entran; vistas += l.length;
      max = l[l.length - 1].listened_at; progreso(vistas); await alPasar(max, l[0].listened_at); if (max <= hasta) return;
    }
  };
  try {
    const tope = c.nuevo || 0; let primera = 0;
    // «nuevo» solo avanza al terminar: si se corta a mitad, la próxima vez se repasa y las repetidas se descartan.
    if (tope) { await bajar(0, tope, async (_, a) => { primera ||= a; }); if (primera > tope) c.nuevo = primera; }
    if (!c.completo) { await bajar(c.viejo || 0, 0, async (min, a) => { c.nuevo ||= a; c.viejo = min; await guardarAjustes(); }); if (S.ajustes.lb === c) c.completo = true; }
    await guardarAjustes(); return { entran, vistas };
  } finally { trayendoLb = false; }
}
export async function mandoExterno(orden) {
  if (ES_ANDROID) return window.LMAndroid.orden(JSON.stringify({ o: `ext-${orden}` }));
  const m = { alternar: S.externa?.sonando ? ['PUT', 'pause'] : ['PUT', 'play'], siguiente: ['POST', 'next'], anterior: ['POST', 'previous'] }[orden];
  return api(`/me/player/${m[1]}`, { method: m[0] });
}
