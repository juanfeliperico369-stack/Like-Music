// La disquera: encuentra una canción en el canal oficial de quien la canta, sin llaves ni extensiones. El reproductor de YouTube dice qué videos trae una lista, y YouTube entrega el título de cada uno a cualquier página.
import { $, ES_ANDROID, IDIOMA, WEB } from './base.js';
import { S } from './estado.js';
import { db } from './almacen.js';
import { analizar, limpiar, llave, llaveArtista, nombreCanal } from './identidad.js';

const CASA_D = 'https://www.youtube-nocookie.com'; const PUENTE = 'fJ9rUzIMcZQ'; // un video cualquiera que siempre está: abre el reproductor y, ya abierto, se le pide la lista
const MES_D = 30 * 864e5; const SEMANA_D = 7 * 864e5; const NO_CANCION = /\b(entrevista|interview|behind the scenes|detr[aá]s de c[aá]maras|making of|as[ií] se hizo|teaser|tr[aá]iler|preview|adelanto|snippet|recap|podcast|cap[ií]tulo|episod\w+|karaoke|reacci[oó]n|reaction|tutorial|unboxing|anuncio|commercial|lanzamiento|rueda de prensa|tour dates|full album|[aá]lbum completo|disco completo|mix de|megamix|playlist|shorts?)\b|#\w/i;
const RANGO = { original: 6, sencillo: 6, video: 6, extendida: 5, letra: 4, remaster: 4, deluxe: 4, regrabada: 3, colaboracion: 3, acustica: 1, envivo: 1 };
/** De los títulos de un canal, el video de esta canción: primero el oficial de la versión de siempre; en vivo solo si no hay otra. [id, puntos] o null. Puro. */
export function elegirVideo(lista, k, nombre, vetados = new Set()) {
  const kt = k.slice(k.indexOf('|') + 1); let mejor = null;
  for (const [id, ti] of lista) { if (!ti || vetados.has(id) || NO_CANCION.test(ti)) continue; const a = analizar({ ti, ar: nombre, f: 'youtube' }); if (a.obra.slice(a.obra.indexOf('|') + 1) !== kt) continue; const p = (RANGO[a.tipo] || 0) + (/official (music )?video|v[ií]deo oficial/i.test(ti) ? 1.5 : /official audio|audio oficial|cover audio/i.test(ti) ? 1 : 0); if (p && (!mejor || p > mejor[1])) mejor = [id, p]; }
  return mejor;
}
/** Las canciones de un canal, en su orden y sin repetir. Quedan por fuera entrevistas, avances y fiestas en vivo. Puro. */
export function cancionesDeCanal(lista, nombre, recientes = false) {
  const quien = llaveArtista(nombre); const r = new Map();
  for (const [id, ti] of lista) { if (!ti || NO_CANCION.test(ti)) continue; const a = analizar({ ti, ar: nombre, f: 'youtube' }); if (!RANGO[a.tipo] || RANGO[a.tipo] < 3 || a.titulo.length > 70 || a.titulo.split(' ').length > 9 || recientes && !/official|oficial|lyric|letra|visualizer|audio/i.test(ti)) continue; const suya = llaveArtista(a.artista) === quien; const k = suya ? a.obra : `${quien}|${a.obra.slice(a.obra.indexOf('|') + 1)}`; if (!k.endsWith('|') && !r.has(k)) r.set(k, { k, ti: a.titulo, ar: nombre, id }); }
  return [...r.values()];
}

let guardada = null; const laDisquera = async () => (guardada ||= { canales: {}, listas: {}, vetados: {}, ...(await db.leer('varios', 'disquera').catch(() => null)) });
const guardarDQ = async () => { const d = await laDisquera(); for (const [k, t] of Object.entries(d.vetados)) if (Date.now() - t > MES_D) delete d.vetados[k]; const l = Object.entries(d.listas).sort((a, b) => b[1].t - a[1].t); if (l.length > 60) d.listas = Object.fromEntries(l.slice(0, 60)); await db.guardar('varios', d, 'disquera').catch(() => {}); };
/** ¿Se puede preguntar desde aquí? La vista previa y un archivo suelto no tienen cómo. */
export const hayDisquera = () => !!S.ajustes.enLinea && !S.ajustes.ejemplo && !window.LM_ENLACE && (ES_ANDROID || location.protocol === 'https:' || location.hostname === 'localhost');
const enWikidata = async (q) => { const r = await fetch(`https://www.wikidata.org/w/api.php?format=json&origin=*&${new URLSearchParams(q)}`, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('red'); return r.json(); };
let propios = null; let trayendo = null;
/** La lista propia de canales: más de dieciocho mil artistas, del más conocido al menos. Se baja una vez por semana y se busca aquí mismo. */
export const cargarCanales = () => (trayendo ||= (async () => {
  const g = await db.leer('varios', 'canales').catch(() => null); let l = g?.l; if (!l || Date.now() - g.t > SEMANA_D) try { const r = await fetch(ES_ANDROID ? `${WEB}canales.json` : 'canales.json', { signal: AbortSignal.timeout(25000) }); if (r.ok) { l = (await r.json()).l; db.guardar('varios', { t: Date.now(), l }, 'canales').catch(() => {}); } } catch { /* se usa la que haya */ }
  if (!Array.isArray(l)) { trayendo = null; return null; } const m = new Map(); let i = 0; for (const [n, ...c] of l) { const k = llave(n).replace(/^the /, ''); if (k && !m.has(k)) m.set(k, { k, n, c, i: i++ }); if (i % 900 === 0) await new Promise((ok) => setTimeout(ok)); } return propios = m;
})());
export const losCanales = () => propios;
/** Los canales oficiales de un artista: de la lista propia o, si no está, de Wikidata y de MusicBrainz. */
async function canalesDe(ar) {
  const k = llaveArtista(ar); if (!k) return null; const b = (await cargarCanales())?.get(k); if (b) return { nombre: b.n, l: b.c };
  const d = await laDisquera(); const ya = d.canales[k]; if (ya && Date.now() - ya.t < (ya.l.length ? MES_D : SEMANA_D)) return ya.l.length ? ya : null;
  const n = limpiar(ar).split(/[,&;]/)[0].replace(/[":]/g, ' ').trim(); const ids = ((await enWikidata({ action: 'query', list: 'search', srsearch: `${n} haswbstatement:P2397`, srlimit: 6, srprop: '' })).query?.search || []).map((x) => x.title).filter((x) => /^Q\d+$/.test(x)); let r = { t: Date.now(), nombre: n, l: [] };
  if (ids.length) { const { entities: e } = await enWikidata({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims|labels|aliases', languages: 'mul|es|en' }); const id = ids.find((x) => [...Object.values(e[x]?.labels || {}), ...Object.values(e[x]?.aliases || {}).flat()].some((y) => llaveArtista(y.value) === k)); if (id) { const g = e[id].labels || {}; r = { t: Date.now(), nombre: (g.es || g.mul || g.en)?.value || n, l: (e[id].claims.P2397 || []).filter((c) => c.rank !== 'deprecated').map((c) => c.mainsnak.datavalue?.value).filter((c) => /^UC[\w-]{22}$/.test(c || '')).map((c) => c.slice(2)).slice(0, 3) }; } }
  if (!r.l.length) r.l = await enMusicBrainz(n, k).catch(() => []); d.canales[k] = r; guardarDQ(); return r.l.length ? r : null;
}
async function enMusicBrainz(n, k) {
  const pide = async (u) => { const r = await fetch(`https://musicbrainz.org/ws/2/artist${u}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('red'); return r.json(); };
  const a = ((await pide(`?${new URLSearchParams({ fmt: 'json', limit: 4, query: `artist:"${n}"` })}`)).artists || []).find((x) => llaveArtista(x.name) === k); if (!a) return []; await new Promise((ok) => setTimeout(ok, 1100)); // MusicBrainz pide ir de a una por segundo
  return ((await pide(`/${a.id}?fmt=json&inc=url-rels`)).relations || []).map((x) => x.url?.resource.match(/youtube\.com\/channel\/UC([\w-]{22})/)?.[1]).filter(Boolean).slice(0, 3);
}
/** Los códigos de una lista, contados por el reproductor oficial. UULP: lo más visto del canal; UU: lo más reciente. */
export function codigosDe(lista) {
  return new Promise((listo) => {
    const m = document.createElement('iframe'); let caja = $('#aqui .aq-caja:empty'); const mia = !caja; if (mia) { caja = document.createElement('div'); caja.className = 'dq-caja'; document.body.append(caja); } m.title = 'Buscando en YouTube'; m.width = 300; m.height = 200; m.referrerPolicy = 'strict-origin-when-cross-origin'; m.src = `${CASA_D}/embed/${PUENTE}?${new URLSearchParams({ enablejsapi: 1, playsinline: 1, hl: IDIOMA, origin: location.origin, widget_referrer: location.origin })}`; let reloj = 0; let n = 0; const dileD = (x) => m.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...x }), CASA_D);
    const fin = (l) => { clearInterval(reloj); clearTimeout(tope); removeEventListener('message', oye); if (mia) caja.remove(); else m.remove(); listo(l.filter((x) => /^[\w-]{11}$/.test(x))); }; const tope = setTimeout(() => fin([]), 5500); let fallas = 0;
    const oye = (e) => { if (e.origin !== CASA_D || e.source !== m.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d.event === 'onError' && ++fallas > 1) return fin([]); const l = d.info?.playlist; if (Array.isArray(l) && l.length) fin(l); };
    addEventListener('message', oye); m.onload = () => { clearInterval(reloj); reloj = setInterval(() => { dileD({ event: 'listening' }); if (n++ % 6 === 2) dileD({ event: 'command', func: 'cuePlaylist', args: [{ listType: 'playlist', list: lista }] }); }, 200); }; caja.append(m);
  });
}
const tituloDe = async (id) => { try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(7000) }); return r.ok ? (await r.json()).title || '' : r.status < 429 ? '' : null; } catch { return null; } };
/** Lee los títulos de a tandas. `sirve(lista)` puede parar la espera; lo que falte se termina atrás y queda guardado. */
async function leerLista(lista, sirve) {
  const d = await laDisquera(); const ya = d.listas[lista]; if (ya && Date.now() - ya.t < MES_D) return sirve(ya.l); const ids = await codigosDe(lista); if (!ids.length) { d.listas[lista] = { t: Date.now() - MES_D + 864e5, l: ya?.l || [] }; await guardarDQ(); return null; } // no contestó: se vuelve a intentar mañana
  const l = []; let fallas = 0; const tanda = async (i) => { const t = await Promise.all(ids.slice(i, i + 25).map(async (id) => [id, await tituloDe(id)])); for (const x of t) if (x[1] === null) fallas++; else l.push(x); };
  const resto = async (i) => { for (; i < ids.length && fallas < 20; i += 25) await tanda(i); if (fallas < 20) { d.listas[lista] = { t: Date.now(), l: l.filter((x) => x[1]) }; await guardarDQ(); } };
  for (let i = 0; i < ids.length && fallas < 20; i += 25) { await tanda(i); const r = sirve(l); if (r) { resto(i + 25); return r; } } await resto(ids.length); return null;
}
/** Varios canales a la vez: vale la primera respuesta que sirva, sin esperar a los que no contestan. */
const primeraBuena = (l) => new Promise((listo) => { let faltan = l.length; for (const p of l) p.catch(() => null).then((r) => { if (r) listo(r); else if (!--faltan) listo(null); }); });
/** El video de una canción en el canal de quien la canta, o vacío. */
export async function hallarEnCanal(k, ar) {
  if (!hayDisquera()) return ''; const quienes_ = [ar, ...limpiar(ar).split(/\s*(?:[,&;]|\by\b|\band\b|\bfeat\.?|\bft\.?|\bcon\b)\s*/i)].map((x) => x.trim()).filter((x, i, l) => x.length > 1 && l.findIndex((y) => llaveArtista(y) === llaveArtista(x)) === i).slice(0, 3); const no = new Set(Object.keys((await laDisquera()).vetados)); let vivo = null;
  for (const q of quienes_) { const c = await canalesDe(q).catch(() => null); if (!c) continue; for (const pre of ['UULP', 'UU']) { const r = await primeraBuena(c.l.map((x) => leerLista(pre + x, (l) => { const v = elegirVideo(l, k, c.nombre, no); if (v && v[1] < 3) vivo ||= v; return v && v[1] >= 3 ? v : null; }))); if (r) return r[0]; } } return vivo?.[0] || '';
}
/** Lo más visto de un artista, como lista para oír. */
export async function loDeArtista(ar) {
  if (!hayDisquera()) return []; const c = await canalesDe(ar); if (!c) return []; const n = nombreCanal(c.nombre); let corta = [];
  for (const pre of ['UULP', 'UU']) { const l = await primeraBuena(c.l.map((x) => leerLista(pre + x, (y) => { const z = cancionesDeCanal(y, n, pre === 'UU'); if (z.length > corta.length) corta = z; return z.length >= 12 ? z : null; }))); if (l) return l; } return corta;
}
/** Un video que su dueño no deja sonar fuera de YouTube no se vuelve a proponer en un mes. */
export async function vetarVideo(id) { const d = await laDisquera(); if (id) { d.vetados[id] = Date.now(); await guardarDQ(); } }
export const vetado = async (id) => Date.now() - ((await laDisquera()).vetados[id] || 0) < MES_D;
