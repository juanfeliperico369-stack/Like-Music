// Historiales de otros servicios: Spotify, YouTube / YouTube Music (Takeout), Last.fm (CSV) y copias de Like Music.
import { huella } from './base.js';
import { cuenta } from './metricas.js';
import { limpiar, pareceMusica } from './identidad.js';

const crear = (f, t, d, ti, ar, al) => ({ id: `i:${f}:${t}:${huella(`${ti}|${ar}`).toString(36)}`, t, d, ti, ar, al: al || '', f, via: 'importe', ...(d && !cuenta(d) ? { s: 1 } : {}) });

export function leerSpotify(filas) {
  const r = [];
  for (const x of filas) {
    const ti = x.master_metadata_track_name || x.trackName; const ar = x.master_metadata_album_artist_name || x.artistName;
    if (!ti || !ar) continue; // pódcast y videos sin música
    const d = x.ms_played ?? x.msPlayed ?? 0; if (d < 3000) continue;
    const fin = Date.parse(x.ts || `${String(x.endTime).replace(' ', 'T')}:00Z`); if (!fin) continue;
    r.push(crear('spotify', fin - d, d, ti, ar, x.master_metadata_album_album_name));
  }
  return r;
}

const QUITAR = /^(watched|has visto|viste|se ha visto|visto|assistiu a|ouviste|listened to|has escuchado|escuchaste)\s+/i;
/** El video de cada canción, tal como venía en el historial; app.js lo guarda con video.js. */
export const VIDEOS_LEIDOS = [];
export function leerYouTube(filas, soloMusica = true) {
  const r = [];
  for (const x of filas) {
    const canal = x.subtitles?.[0]?.name; if (!canal || !x.title || !x.titleUrl) continue;
    const ti = limpiar(x.title.replace(QUITAR, '')); const t = Date.parse(x.time); if (!t || /^https?:/.test(ti)) continue;
    const esMusic = /youtube music/i.test(x.header || '') || /music\.youtube/.test(x.titleUrl);
    if (!esMusic && soloMusica && !pareceMusica(ti, canal)) continue;
    const id = x.titleUrl.match(/[?&]v=([\w-]{11})(?![\w-])/)?.[1]; if (id && !esMusic) VIDEOS_LEIDOS.push({ ti, ar: canal, id });
    r.push(crear(esMusic ? 'ytmusic' : 'youtube', t, 0, ti, canal, ''));
  }
  return r;
}

const MESES = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
export function fechaTakeout(s) {
  s = s.replace(/[\u202f\u00a0]/g, ' ');
  const h = s.match(/(\d{1,2}):(\d{2}):(\d{2})\s*([ap])?/i); if (!h) return 0;
  const dm = s.match(/(\d{1,2}) (?:de )?([a-z]{3,4})[a-z]*\.? (?:de )?(\d{4})/i); const md = s.match(/([a-z]{3,4})[a-z]*\.? (\d{1,2}), (\d{4})/i);
  const [dia, mes, anio] = dm ? [dm[1], dm[2], dm[3]] : md ? [md[2], md[1], md[3]] : [];
  const m = MESES[mes?.toLowerCase()]; if (m === undefined) return 0;
  let hora = +h[1]; if (h[4]) hora = (hora % 12) + (/p/i.test(h[4]) ? 12 : 0);
  return new Date(+anio, m, +dia, hora, +h[2], +h[3]).getTime();
}
const sinHtml = (s) => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
export function leerYouTubeHtml(html) {
  const filas = [];
  for (const bloque of html.split(/<div class="outer-cell/).slice(1)) {
    const header = sinHtml(bloque.match(/mdl-typography--title">([\s\S]*?)<\/p>/)?.[1] || '');
    const cuerpo = bloque.match(/mdl-typography--body-1">([\s\S]*?)<\/div>/)?.[1] || '';
    const enlaces = [...cuerpo.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)]; if (enlaces.length < 2) continue;
    const t = fechaTakeout(sinHtml(cuerpo.split(/<br\s*\/?>/).filter((x) => x.trim()).pop() || '')); if (!t) continue;
    filas.push({ header, title: sinHtml(enlaces[0][2]), titleUrl: enlaces[0][1], subtitles: [{ name: sinHtml(enlaces[1][2]) }], time: new Date(t).toISOString() });
  }
  return filas;
}

export function leerCsv(texto, coma = ',') {
  const filas = []; let fila = []; let c = ''; let q = false;
  for (let i = 0; i < texto.length; i++) {
    const x = texto[i];
    if (q) { if (x === '"') { if (texto[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true;
    else if (x === coma) { fila.push(c); c = ''; } else if (x === '\n' || x === '\r') { if (x === '\r' && texto[i + 1] === '\n') i++; fila.push(c); if (fila.length > 1) filas.push(fila); fila = []; c = ''; } else c += x;
  }
  if (c || fila.length) { fila.push(c); if (fila.length > 1) filas.push(fila); }
  return filas;
}
export function leerLastfm(texto) {
  const filas = leerCsv(texto.replace(/^\ufeff/, '')); const cab = (filas[0] || []).map((x) => x.trim().toLowerCase());
  const con = cab.includes('artist') && (cab.includes('track') || cab.includes('name'));
  const col = con ? { ar: cab.indexOf('artist'), al: cab.indexOf('album'), ti: cab.includes('track') ? cab.indexOf('track') : cab.indexOf('name'), t: ['uts', 'utc_time', 'date', 'timestamp'].map((x) => cab.indexOf(x)).find((i) => i >= 0) ?? -1 } : { ar: 0, al: 1, ti: 2, t: 3 };
  const r = [];
  for (const f of con ? filas.slice(1) : filas) {
    const c = (f[col.t] || '').trim(); let t = 0;
    if (/^\d{9,10}$/.test(c)) t = +c * 1000; else if (/^\d{13}$/.test(c)) t = +c; else if (c) t = Date.parse(/z|gmt|[+-]\d\d:?\d\d$/i.test(c) ? c : `${c} UTC`);
    if (t && f[col.ti] && f[col.ar]) r.push(crear('lastfm', t, 0, f[col.ti], f[col.ar], f[col.al]));
  }
  return r;
}

/** Guarda un texto comprimido en un ZIP que abre cualquier equipo: una copia queda como en la sexta parte. Devuelve null si el navegador no sabe comprimir. */
export async function enZip(nombre, texto) {
  if (typeof CompressionStream === 'undefined') return null; const b = new TextEncoder().encode(texto); let d; try { d = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch { return null; }
  const T = new Int32Array(256).map((_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; return c; }); let c = -1; for (let i = 0; i < b.length; i++) c = (c >>> 8) ^ T[(c ^ b[i]) & 255];
  const n = new TextEncoder().encode(nombre); const h = new Date(); const pieza = (l) => { const v = new DataView(new ArrayBuffer(l.reduce((s, [k]) => s + k, 0))); let i = 0; for (const [k, x] of l) { if (k === 2) v.setUint16(i, x, true); else v.setUint32(i, x >>> 0, true); i += k; } return v; };
  const suyo = [[2, 20], [2, 0x800], [2, 8], [2, (h.getHours() << 11) | (h.getMinutes() << 5) | (h.getSeconds() >> 1)], [2, ((h.getFullYear() - 1980) << 9) | ((h.getMonth() + 1) << 5) | h.getDate()], [4, ~c], [4, d.length], [4, b.length], [2, n.length], [2, 0]];
  return new Blob([pieza([[4, 0x04034b50], ...suyo]), n, d, pieza([[4, 0x02014b50], [2, 20], ...suyo, [2, 0], [2, 0], [2, 0], [4, 0], [4, 0]]), n, pieza([[4, 0x06054b50], [2, 0], [2, 0], [2, 1], [2, 1], [4, 46 + n.length], [4, 30 + n.length + d.length], [2, 0]])], { type: 'application/zip' });
}
/** Lector de ZIP: índice central + DecompressionStream. No carga el archivo entero en memoria. */
export async function abrirZip(f) {
  const cola = new DataView(await f.slice(Math.max(0, f.size - 65558)).arrayBuffer());
  let p = cola.byteLength - 22; while (p >= 0 && cola.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error('El ZIP está incompleto. Descárgalo otra vez.');
  const n = cola.getUint16(p + 10, true); const tam = cola.getUint32(p + 12, true); const ini = cola.getUint32(p + 16, true);
  if (ini === 0xffffffff) throw new Error('El ZIP es demasiado grande. Descomprímelo y elige los archivos del historial.');
  const d = new DataView(await f.slice(ini, ini + tam).arrayBuffer()); const r = [];
  for (let i = 0, q = 0; i < n; i++) {
    const metodo = d.getUint16(q + 10, true); const comp = d.getUint32(q + 20, true); const ln = d.getUint16(q + 28, true); const pos = d.getUint32(q + 42, true);
    const nombre = new TextDecoder().decode(new Uint8Array(d.buffer, q + 46, ln));
    r.push({ nombre, texto: async () => {
      const cab = new DataView(await f.slice(pos, pos + 30).arrayBuffer()); const a = pos + 30 + cab.getUint16(26, true) + cab.getUint16(28, true);
      const b = f.slice(a, a + comp); return metodo ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : b.text();
    } });
    q += 46 + ln + d.getUint16(q + 30, true) + d.getUint16(q + 32, true);
  }
  return r;
}

/** Una lista de canciones que viene de otra parte: CSV (Exportify, TuneMyMusic, Soundiiz), M3U de cualquier reproductor o un texto con una canción por renglón. Devuelve { n: nombre, l: [{ ti, ar }] }. Pura. */
export function listaAjena(texto, archivo = '') {
  const t = String(texto || '').replace(/^\ufeff/, '').trim(); let n = archivo.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').trim(); const r = []; const pon = (ti, ar) => { ti = String(ti || '').trim(); if (ti && ti.length < 300) r.push({ ti, ar: String(ar || '').trim().slice(0, 200) }); };
  const suelta1 = (x) => { const s = x.replace(/^\s*(?:\d{1,4}[.)]\s+|[-*•]\s+)/, '').trim(); const m = s.match(/^(.+?)\s+[-–—]\s+(.+)$/); if (m) pon(m[2], m[1]); else pon(s, ''); };
  const cab = t.split(/\r?\n/, 1)[0]; const coma = [',', ';', '\t'].map((c) => [cab.split(c).length, c]).sort((a, b) => b[0] - a[0])[0]; const cols = coma[0] > 1 ? leerCsv(cab, coma[1])[0].map((x) => x.trim().toLowerCase()) : []; const cual = (...q) => { for (const re of q) { const i = cols.findIndex((c) => re.test(c)); if (i >= 0) return i; } return -1; };
  const iT = cual(/^(track|song|canci[oó]n|t[ií]tulo|title|nombre)( ?(name|title))?$/, /(track|song) ?(name|title)/, /t[ií]tulo|title/); const iA = cual(/^(artist|artista)( ?name)?(\(s\)|s)?$/, /^artist(?!.*(uri|url|id|genre))/, /artist/);
  if (iT >= 0 && iA >= 0) { const iN = cual(/^playlist( ?name)?$/, /^lista$/); const f = leerCsv(t, coma[1]).slice(1); if (iN >= 0 && f[0]?.[iN]) n = f[0][iN].trim(); for (const x of f) pon(x[iT], (x[iA] || '').split(';')[0]); }
  else if (/^#EXTM3U/i.test(t) || /\.m3u8?$/i.test(archivo)) { let dicho = ''; for (const x of t.split(/\r?\n/)) { const s = x.trim(); if (!s) continue; const p = s.match(/^#PLAYLIST:(.+)/i); if (p) { n = p[1].trim(); continue; } const e = s.match(/^#EXTINF:[^,]*,(.+)/i); if (e) { dicho = e[1]; continue; } if (s[0] === '#') continue; if (dicho) suelta1(dicho); else { let f = s.split(/[\\/]/).pop().replace(/\.[a-z0-9]{2,5}$/i, ''); try { f = decodeURIComponent(f); } catch { /* así se llama */ } suelta1(f.replace(/^\d{1,3}\s*[-._]\s*/, '')); } dicho = ''; } }
  else for (const x of t.split(/\r?\n/)) if (x.trim() && !/^https?:\/\/\S+$/i.test(x.trim())) suelta1(x);
  const ya = new Set(); return { n: n.slice(0, 60), l: r.filter((x) => { const k = `${x.ar}|${x.ti}`.toLowerCase(); return !ya.has(k) && ya.add(k); }).slice(0, 3000) };
}
/** Una lista como M3U: la abre casi cualquier reproductor. Pura. */
export const escribirM3u = (n, l) => ['#EXTM3U', `#PLAYLIST:${n.replace(/\s+/g, ' ')}`, ...l.flatMap((x) => { const t = `${x.ar ? `${x.ar} - ` : ''}${x.ti}`.replace(/\s+/g, ' '); return [`#EXTINF:${x.dur ? Math.round(x.dur / 1000) : -1},${t}`, x.archivo || `${t.replace(/[\\/:*?"<>|]/g, '')}.mp3`]; })].join('\n') + '\n';

const INTERESA = /(like-music.*\.json|streaming_?history.*(audio|music).*\.json|streaminghistory\d+\.json|endsong.*\.json|watch-history\.(json|html)|historial[ _de]*(reproducciones|visualizaciones).*\.(json|html)|\.csv)$/i;
export async function leerHistorial(archivos, soloMusica) {
  const r = { escuchas: [], copia: null, leidos: [], ignorados: [] };
  const uno = async (nombre, texto) => {
    const t = texto.trimStart().replace(/^\ufeff/, '');
    if (/\.csv$/i.test(nombre)) { r.escuchas.push(...leerLastfm(t)); r.leidos.push(nombre); return; }
    if (/^<(!doctype|html)/i.test(t)) { r.escuchas.push(...leerYouTube(leerYouTubeHtml(t), soloMusica)); r.leidos.push(nombre); return; }
    let j; try { j = JSON.parse(t); } catch { r.ignorados.push(nombre); return; }
    if (j?.app === 'Like Music') r.copia = j;
    else if (Array.isArray(j) && j.some((x) => 'ms_played' in x || 'msPlayed' in x)) r.escuchas.push(...leerSpotify(j));
    else if (Array.isArray(j) && j.some((x) => x.titleUrl)) r.escuchas.push(...leerYouTube(j, soloMusica));
    else { r.ignorados.push(nombre); return; }
    r.leidos.push(nombre);
  };
  for (const f of archivos) {
    if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) { for (const e of await abrirZip(f)) if (INTERESA.test(e.nombre)) await uno(e.nombre, await e.texto()); } else await uno(f.name, await f.text());
  }
  return r;
}
