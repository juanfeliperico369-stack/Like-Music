// Reconocer solo: título, artista y álbum de los archivos mal nombrados, y la letra de lo que suena. Consulta LRCLIB, un catálogo abierto de letras.
import { S, guardarAjustes, invalidar } from './estado.js';
import { db } from './almacen.js';
import { analizar, llave, llaveArtista, limpiarArchivo } from './identidad.js';
import { espera } from './base.js';

const SITIO = 'https://lrclib.net/api/search?';
export const pedirLibre = async (x) => { const r = await fetch(SITIO + new URLSearchParams(x), { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(`LRCLIB ${r.status}`); const l = await r.json(); return Array.isArray(l) ? l : []; };
const palabras = (s) => new Set(llave(s).split(' ').filter((w) => w.length > 1 || /\d/.test(w)));

/** De los resultados, el que de verdad es esta canción; null si no hay seguridad. dur en milisegundos.
 *  Acepta cuando el título está completo en el texto y además coincide la duración o el artista también aparece. */
export function elegirNombre(resultados, texto, dur = 0) {
  const todo = palabras(texto); const cuenta_ = new Map();
  for (const r of resultados) {
    const ti = analizar({ ti: r.trackName || '', ar: r.artistName || '', f: 'spotify' }); const pt = palabras(ti.titulo); if (!pt.size || !ti.artista) continue; if (![...pt].every((w) => todo.has(w))) continue;
    const pa = palabras(ti.artista); const conArtista = pa.size > 0 && [...pa].every((w) => todo.has(w)); const cerca = dur > 0 && Math.abs(r.duration * 1000 - dur) < 4000; const sobra = [...todo].filter((w) => !pt.has(w) && !pa.has(w)).length;
    if (!cerca && !conArtista) continue; const v = (conArtista ? 6 : 0) + (cerca ? 3 : 0) - Math.min(4, sobra); const k = ti.obra; let x = cuenta_.get(k); if (!x) cuenta_.set(k, x = { v: -9, n: 0, conArtista, dur: Math.round((r.duration || 0) * 1000), ti: ti.titulo, ar: ti.artista, al: r.albumName || '' }); x.n++; if (v > x.v) Object.assign(x, { v, conArtista, al: r.albumName && r.albumName !== 'null' ? r.albumName : x.al });
  }
  const l = [...cuenta_.values()].sort((a, b) => b.v - a.v || b.n - a.n); if (!l.length) return null; const [a, b] = l;
  // Solo por duración hay homónimas: tiene que ganar claro.
  if (!a.conArtista && (a.v < 2 || (b && b.n * 2 > a.n))) return null; return { ti: a.ti, ar: a.ar, al: a.al, dur: a.dur };
}
/** ¿Vale la pena preguntar por este archivo? Sin artista, o con el nombre de un archivo en vez del de una canción. */
export const dudosa = (p) => { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return !p.ar || !a.artista || /kbps|\.(com|net|mp3)|official|oficial|"|_/i.test(p.ti); };

let nombres_ = null; const leerNombres = async () => (nombres_ ||= (await db.leer('varios', 'nombres').catch(() => null)) || {});
const vestirPista = (p, n) => { if (!n?.ti || p.ti0 !== undefined) return false; Object.assign(p, { ti0: p.ti, ar0: p.ar, ti: n.ti, ar: n.ar, al: p.al || n.al || '' }); return true; };
/** Pone los nombres ya encontrados. En Android la biblioteca llega cruda cada vez. */
export async function ponerNombres() { const m = await leerNombres(); let n = 0; for (const p of S.pistas) if (vestirPista(p, m[p.id])) n++; if (n) { S.pistas = S.pistas.slice(); invalidar(); } return n; }
async function guardarNombre(p, n) {
  const m = await leerNombres(); m[p.id] = n; await db.guardar('varios', m, 'nombres'); if (!n.ti) return; const antes = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }).obra; vestirPista(p, n); const ahora = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }).obra;
  // Lo que ya se había contado con el nombre malo pasa a la canción buena; se puede deshacer con «Deshacer uniones».
  if (antes !== ahora && !S.ajustes.uniones[antes] && !S.ajustes.uniones[ahora]) { S.ajustes.uniones[antes] = ahora; await guardarAjustes(); } invalidar();
}
/** Busca un archivo. Devuelve el nombre nuevo o null. */
export async function reconocerPista(p) {
  const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); const textos = [...new Set([`${a.titulo} ${a.artista}`.trim(), limpiarArchivo(p.fn || '')].filter((x) => llave(x).length > 1))]; let n = null;
  for (const t of textos) { const q = t.replace(/[([][^)\]]*[)\]]/g, ' ').replace(/["|]/g, ' ').replace(/\s+-\s+/g, ' ').trim(); if (!q) continue; n = elegirNombre(await pedirLibre({ q }), `${t} ${p.ar || ''}`, p.dur); if (n) break; if (!a.artista && t === textos[0]) { await espera(400); n = elegirNombre(await pedirLibre({ track_name: q }), t, p.dur); if (n) break; } await espera(400); }
  await guardarNombre(p, n || { t: Date.now() }); return n;
}
let buscandoNombres = false;
/** Recorre la biblioteca de a poco. alHallar(cuántas) se llama cada tanto y al final. */
export async function reconocerBiblioteca(alHallar) {
  if (buscandoNombres || !S.ajustes.enLinea || !S.ajustes.reconocer || !navigator.onLine || S.ajustes.ejemplo) return; buscandoNombres = true; let n = 0; let fallas = 0;
  try {
    const m = await leerNombres(); await ponerNombres(); const mes = Date.now() - 30 * 864e5;
    for (const p of S.pistas.slice()) { if (m[p.id] && (m[p.id].ti || m[p.id].t > mes)) continue; if (!dudosa(p)) continue; if (document.hidden) break; try { if (await reconocerPista(p)) { n++; if (n % 5 === 0) { S.pistas = S.pistas.slice(); alHallar(n, false); } } fallas = 0; } catch { if (++fallas > 2) break; } await espera(900); }
    if (n) { S.pistas = S.pistas.slice(); alHallar(n, true); }
  } finally { buscandoNombres = false; }
}
/** La persona escribió el nombre bueno: vale más que el encontrado. */
export async function corregirPistas(ps, ti, ar) { const m = await leerNombres(); for (const p of ps) { m[p.id] = { ti, ar, al: p.al || '', mia: 1 }; Object.assign(p, { ti0: p.ti0 ?? p.ti, ar0: p.ar0 ?? p.ar, ti, ar }); } await db.guardar('varios', m, 'nombres'); S.pistas = S.pistas.slice(); invalidar(); }

// ---- Letra ----
/** El mejor resultado para esta grabación: con tiempos primero y de duración parecida. */
export function elegirLetra(l, { ti, ar, dur = 0 }) {
  const kt = llave(ti); const ka = llaveArtista(ar || ''); const buenas = l.filter((r) => { const a = analizar({ ti: r.trackName || '', ar: r.artistName || '', f: 'spotify' }); const t = llave(a.titulo); return (t === kt || t.startsWith(`${kt} `) || kt.startsWith(`${t} `)) && (!ka || llaveArtista(a.artista) === ka || llave(a.artista).includes(ka) || ka.includes(llaveArtista(a.artista))); });
  const v = (r) => { const d = dur ? Math.abs(r.duration * 1000 - dur) : 3000; return (r.syncedLyrics && d < 6000 ? 0 : r.plainLyrics ? 1e6 : 2e6) + d; };
  const r = buenas.sort((a, b) => v(a) - v(b))[0]; if (!r) return null; if (r.instrumental) return { instrumental: true };
  const d = dur ? Math.abs(r.duration * 1000 - dur) : 0; const x = r.syncedLyrics && d < 6000 ? r.syncedLyrics : r.plainLyrics || (r.syncedLyrics || '').replace(/\[[\d:.]+\]\s?/g, ''); return x ? { x } : null;
}
export async function letraEnLinea(p) {
  const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: p.ajena ? 'spotify' : 'local' }); if (!a.artista) return null; const base = { ti: a.titulo, ar: a.artista, dur: p.dur || 0 };
  const r = elegirLetra(await pedirLibre({ track_name: a.titulo, artist_name: a.artista.split(/,| & | y | x /)[0] }), base); if (r) return r; return elegirLetra(await pedirLibre({ q: `${a.titulo} ${a.artista}` }), base);
}
