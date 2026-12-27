// Puentes con otros servicios: abrirlos con la cuenta de siempre, saber qué suena en ellos y manejarlos.
import { ES_ANDROID } from './base.js';
import { S, agregarEscuchas, guardarAjustes, invalidar, obraDe } from './estado.js';
import { cuenta } from './metricas.js';
import { pareceMusica, analizar } from './identidad.js';
import { R, actual, posAhora, buscar, alternar, avanzar, desdeNativo, posNativa } from './reproductor.js';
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
  lastfm: { n: 'Last.fm' }, aire: { n: 'En el ambiente' }, radio: { n: 'Radio' },
  // Ya no se conecta, pero quien trajo escuchas de ahí las conserva con su nombre.
  lb: { n: 'ListenBrainz' },
};
const POR_PAQUETE = Object.fromEntries(Object.entries(SERVICIOS).filter(([, s]) => s.pkg).map(([k, s]) => [s.pkg, k]));
/** Aplicaciones que usan controles multimedia pero no son música: apagadas de entrada. */
const NO_MUSICA = /netflix|disney|hbo|primevideo|avod|whatsapp|telegram|facebook|podcast|audible|audiobook|castbox|ivoox|plex|vlc|mxtech|com\.twitter|snapchat|gallery/i;
/** Un navegador dice el título de la página y el sitio: solo cuenta cuando parece una canción. */
export const NAVEGADOR = /chrome|firefox|browser|opera|brave|emmx|duckduckgo|vivaldi|sbrowser/i;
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
      const local = x.app === 'local' || x.app === 'radio';
      if (x.app === 'radio-tiempo') { sumarRadio(x.nombre, x.ti, x.d); cambio = true; continue; }
      if (!local && !S.ajustes.apps[x.app]) { S.ajustes.apps[x.app] = { n: x.nombre, si: !NO_MUSICA.test(x.app) }; cambio = true; }
      if (!local && !appActiva(x.app)) continue;
      const f = local ? x.app : fuenteDe(x.app);
      if (f === 'youtube' && S.ajustes.soloMusicaYT && !pareceMusica(x.ti, x.ar)) continue;
      const n = local || x.app === 'radio' ? x : nombreExterno(x); if (!n) continue;
      buenas.push({ id: `a:${x.t}:${x.id}`, t: x.t, d: x.d, dur: x.dur, ti: n.ti, ar: n.ar, al: x.al, f, ...(x.app === 'radio' ? { em: x.nombre } : {}), via: 'escucha', ...(cuenta(x.d, x.dur) ? {} : { s: 1 }) });
    }
    if (cambio) await guardarAjustes();
    total += (await agregarEscuchas(buenas)).entran;
    window.LMAndroid.confirmar(filas[filas.length - 1].id); // solo se borran del registro nativo cuando ya están guardadas aquí
  }
  return total;
}
export async function traerBiblioteca(lista) {
  S.pistas = lista.map((p) => ({ ...p, id: `a${p.id}`, nid: p.id })); OYENTES.pistas?.();
  invalidar(); await db.vaciar('pistas'); await db.guardarVarias('pistas', S.pistas);
}
/** Las páginas que dan un reproductor oficial para usarlo adentro de otra: esas suenan aquí mismo en la web. */
export const puedeAqui = (s) => !ES_ANDROID && !window.LM_ENLACE && ['youtube', 'ytmusic', 'spotify', 'apple', 'deezer', 'soundcloud'].includes(s) && (location.protocol === 'https:' || location.hostname === 'localhost');
/** En la web, lo que suena en otra página llega por dos caminos: la ventanita de aquí ('aqui') y la extensión del navegador ('nave'). Cada uno trae sus canciones y a quién se le pide pausar. */
const CAMINOS = {}; let alExterna = () => {};
export function ponerExternas(de, lista, orden = null) { const ya = performance.now(); CAMINOS[de] = { orden, l: lista.map((x) => ({ ...x, de, visto: ya })) }; const huella = (l) => l.map((x) => `${x.app}|${x.ti}|${x.sonando}|${x.dur > 0}`).join('/'); const era = huella(S.externas); S.externas = Object.values(CAMINOS).flatMap((c) => c.l).sort((a, b) => b.sonando - a.sonando); [S.externa = null] = S.externas; if (era !== huella(S.externas)) alExterna('externa'); }
/** Otros archivos anotan aquí qué hacer con los avisos de Android que les tocan. */
export const OYENTES = {};
export function conectarNativo(repintar) {
  if (!ES_ANDROID) { alExterna = repintar; return; }
  window.LMEvento = async (e) => {
    if (OYENTES[e.k]) OYENTES[e.k](e); else if (e.k === 'estado') desdeNativo(e); else if (e.k === 'pos') posNativa(e);
    else if (e.k === 'externa') {
      const huella_ = (l) => l.map((x) => `${x.app}|${x.ti}|${x.sonando}`).join('/'); const era = huella_(S.externas); const ya = performance.now();
      S.externas = (e.todas || []).flatMap((x) => { const n = appActiva(x.app) && nombreExterno(x); return n ? [{ ...x, ...n, visto: ya }] : []; }).sort((a, b) => b.sonando - a.sonando); [S.externa = null] = S.externas; if (era !== huella_(S.externas)) repintar('externa');
    } else if (e.k === 'biblioteca') { await traerBiblioteca(e.pistas); repintar('biblioteca'); } else if (e.k === 'permisos') { S.permisos = e; repintar('permisos'); } else if (e.k === 'registro') { if (await drenarNativo()) repintar('escucha'); } else if (e.k === 'atras') repintar('atras');
  };
  window.LMAndroid.listo();
}

/** Título y artista limpios de lo que suena en otra app, o null si no parece música. */
export function nombreExterno(x) {
  if (!NAVEGADOR.test(x.app)) return { ti: x.ti, ar: x.ar }; const sitio = !x.ar || /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(x.ar); if (!sitio) return { ti: x.ti, ar: x.ar };
  const t = x.ti.replace(/^\(\d+\)\s*/, '').replace(/\s+[-|·•]\s+(YouTube( Music)?|Spotify|SoundCloud|Deezer|TIDAL|Apple Music)$/i, ''); if (!/\s[-–—]\s/.test(t) && !pareceMusica(t, '')) return null; const a = analizar({ ti: t, ar: '', f: 'youtube' }); return a.artista ? { ti: a.titulo, ar: a.artista } : null;
}
/** Tiempo de radio por emisora: cuenta aunque la emisora no diga qué canción pone. */
export function sumarRadio(id, n, ms) { const r = S.ajustes.radio; const x = r.tiempo[id] ||= { n, ms: 0 }; x.n = n || x.n; x.ms += ms; }

/** Android maneja la app que esté sonando con sus controles de siempre; en la web se le pide a la ventanita o a la extensión. */
export function mandoExterno(orden, app = '', x = {}) { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: `ext-${orden}`, app, ...x })); else { const e = S.externas.find((y) => y.app === app) || S.externa; CAMINOS[e?.de]?.orden?.(orden, x, e); } }

// ---- Lo que está sonando, venga de donde venga ----
/** Una sola respuesta para la letra, el karaoke, las escenas y el mando: { tipo, k, p, dur, suena, mueve }. */
/** El archivo con su título y su artista limpios: «Beto - Otra» se muestra como Otra, de Beto. */
const limpios = new WeakMap(); const limpio = (p) => { let x = limpios.get(p); if (!x || x.de !== `${p.ti}|${p.ar}`) { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); limpios.set(p, x = { de: `${p.ti}|${p.ar}`, p: { ...p, ti: a.titulo || p.ti, ar: a.artista || p.ar } }); } return x.p; };
export function enFoco() {
  const p = actual(); const e = S.externa;
  if (e && (!p || (e.sonando && !R.sonando))) { const f = fuenteDe(e.app); const q = { id: `ext:${e.app}:${e.ti}`, ti: e.ti, ar: e.ar, al: e.al, dur: e.dur, ajena: true }; return { tipo: 'ext', app: e.app, nombre: e.nombre, p: q, k: obraDe({ ti: e.ti, ar: e.ar, al: e.al, f: f === 'youtube' ? f : 'ext' }), dur: e.dur, suena: e.sonando, mueve: e.mueve }; }
  if (!p) return null; if (!p.url) return { tipo: 'local', p: limpio(p), k: obraDe({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }), dur: R.dur, suena: R.sonando, mueve: true };
  const c = R.radio?.ti ? R.radio : null; return { tipo: 'radio', emisora: p, nombre: p.ti, p: { id: `radio:${p.id}:${c?.ti || ''}`, ti: c?.ti || p.ti, ar: c?.ar || p.ar, al: '', dur: c?.dur || 0, ajena: true }, k: c ? obraDe({ ti: c.ti, ar: c.ar, al: '', f: 'radio' }) : `radio|${p.id}`, dur: c?.dur || 0, desde: !!c?.vio, suena: R.sonando, mueve: false, cancion: !!c };
}
export function posFoco() { const f = enFoco(); if (!f) return 0; if (f.tipo === 'radio') return R.radio?.t0 ? Math.max(0, performance.now() - R.radio.t0) : 0; if (f.tipo !== 'ext') return posAhora(); const e = S.externa; return e.pos + (e.sonando ? (performance.now() - e.visto) * (e.vel > 0 ? e.vel : 1) : 0); }
export function buscarFoco(ms) { const f = enFoco(); if (!f?.mueve) return; if (f.tipo === 'ext') { mandoExterno('buscar', f.app, { ms: Math.round(ms) }); S.externa.pos = ms; S.externa.visto = performance.now(); } else buscar(ms); }
export function alternarFoco() { const f = enFoco(); if (f?.tipo === 'ext') mandoExterno('alternar', f.app); else alternar(); }
export function avanzarFoco(n) { const f = enFoco(); if (f?.tipo === 'ext') mandoExterno(n > 0 ? 'siguiente' : 'anterior', f.app); else avanzar(n); }
