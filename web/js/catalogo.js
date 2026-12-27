// Reconocimiento a partir del título: MusicBrainz (ediciones y años), Wikipedia (datos).
import { S, obraDe } from './estado.js';
import { db } from './almacen.js';
import { IDIOMA, espera } from './base.js';
import { llave, llaveArtista, tipoAlbum, analizar } from './identidad.js';

let turno = Promise.resolve();
/** MusicBrainz pide máximo una consulta por segundo: todas pasan por esta fila. */
function enFila(fn) { const p = turno.then(fn, fn); turno = p.then(() => espera(1100), () => espera(1100)); return p; }
async function pedir(url, intentos = 3) {
  for (let i = 0; ; i++) {
    const corte = new AbortController(); const reloj = setTimeout(() => corte.abort(), 15000);
    try {
      const r = await fetch(url, { signal: corte.signal });
      if (r.ok) return await r.json();
      if (i + 1 >= intentos || ![429, 500, 502, 503].includes(r.status)) throw new Error(`HTTP ${r.status}`);
    } catch (e) { if (i + 1 >= intentos) throw e; } finally { clearTimeout(reloj); }
    await espera(1500 * (i + 1));
  }
}
const comillas = (s) => `"${s.replace(/[\\"]/g, ' ')}"`;
const anioDe = (f) => +(String(f || '').slice(0, 4)) || 0;

function tipoLanzamiento(rg, titulo) {
  const sec = rg['secondary-types'] || [];
  if (sec.includes('Live')) return 'envivo';
  if (sec.includes('Soundtrack')) return 'banda';
  if (sec.includes('Compilation') || sec.includes('DJ-mix') || sec.includes('Mixtape/Street')) return 'recopilatorio';
  if (rg['primary-type'] === 'Single' || rg['primary-type'] === 'EP') return 'sencillo';
  return tipoAlbum(titulo) || 'original';
}

/** «fechas» trae el primer año real de cada álbum: la búsqueda de grabaciones a veces solo muestra la reedición. */
export function leerMusicBrainz(respuestas, kObra, fechas = new Map()) {
  const [ka, kt] = kObra.split('|');
  const eds = new Map(); const ids = []; const generos = new Map(); let dur = 0; let grabaciones = 0;
  for (const rec of respuestas.flatMap((r) => r.recordings || [])) {
    const credito = (rec['artist-credit'] || [])[0]?.name || '';
    if (ka !== '?' && llaveArtista(credito) !== ka) continue;
    if (analizar({ ti: rec.title, ar: credito }).obra.split('|')[1] !== kt) continue;
    grabaciones++; if (rec.id && !ids.includes(rec.id)) ids.push(rec.id);
    if (rec.length && !dur) dur = rec.length;
    for (const t of rec.tags || []) if (t.count > 0) generos.set(t.name, (generos.get(t.name) || 0) + t.count);
    for (const rel of rec.releases || []) {
      const rg = rel['release-group']; if (!rg || (rel.status && rel.status !== 'Official')) continue;
      const varios = /various/i.test(rel['artist-credit']?.[0]?.name || '');
      const a = fechas.get(rg.id) || anioDe(rel.date);
      const previo = eds.get(rg.id);
      if (previo) { if (a && (!previo.a || a < previo.a)) previo.a = a; continue; }
      eds.set(rg.id, { id: rg.id, t: rg.title || rel.title, a, k: varios ? 'recopilatorio' : tipoLanzamiento(rg, rg.title || rel.title), v: varios ? 1 : 0 });
    }
  }
  const ediciones = [...eds.values()].sort((x, y) => (x.a || 9999) - (y.a || 9999));
  const conAnio = ediciones.filter((e) => e.a);
  const album = conAnio.find((e) => e.k === 'original');
  const sencillo = conAnio.find((e) => e.k === 'sencillo');
  const original = album && (!sencillo || album.a <= sencillo.a + 3) ? album : sencillo || album || conAnio[0] || null;
  const salida = Math.min(...[album?.a, sencillo?.a].filter(Boolean));
  return { ediciones: ediciones.slice(0, 80), original: original && { t: original.t, a: original.a, id: original.id, k: original.k }, anio: Number.isFinite(salida) ? salida : original?.a || 0, dur, grabaciones, ...(ids.length ? { mb: ids.slice(0, 25) } : {}), generos: [...generos].sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]) };
}

/** Canciones que casan con lo escrito, sin repetir versiones. Pesa el parecido y en cuántos discos salió: así la conocida va antes que un homenaje. */
export function leerBusqueda(r) {
  const vistos = new Map();
  for (const rec of r.recordings || []) {
    const ar = (rec['artist-credit'] || [])[0]?.name || ''; if (!rec.title || !ar) continue;
    const a = analizar({ ti: rec.title, ar }); const y = vistos.get(a.obra); const d = (rec.releases || []).length;
    if (y) { y.discos += d; y.a = Math.min(y.a || 9999, anioDe(rec['first-release-date']) || 9999) % 9999; } else vistos.set(a.obra, { k: a.obra, ti: a.titulo, ar, a: anioDe(rec['first-release-date']), p: rec.score || 0, discos: d });
  }
  const peso = (x) => x.p + 18 * Math.log2(1 + x.discos); return [...vistos.values()].sort((x, y) => peso(y) - peso(x));
}
export async function buscarEnCatalogo(q) {
  const limpio = q.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, ' ').trim(); if (!limpio) return [];
  return leerBusqueda(await enFila(() => pedir(`https://musicbrainz.org/ws/2/recording?fmt=json&dismax=true&limit=100&query=${encodeURIComponent(limpio)}`, 2)));
}

// ---- Wikipedia ----
const SENALES = [
  [/r[eé]cord|guinness|record[- ]breaking/i, 3], [/primer[ao]?\b|primeir|first/i, 2], [/grammy|pr[eê]mio|award/i, 2],
  [/inspir|bas[oó] en|based on|acerca de|se refiere|basead/i, 3], [/origin(al|almente|ally)|en un principio|iba a/i, 2],
  [/demanda|pol[eé]mica|controver|censur|prohib|lawsuit|banned/i, 3], [/grab(ó|ada|ación)|tomas?\b|gravad|recorded|take\b|mezcl/i, 2],
  [/bajo|guitarra|bater[ií]a|sintetizador|sampl|estudio|bass|drum|guitar/i, 2], [/n[uú]mero uno|number one|billboard|lista/i, 1],
  [/millones|milh[oõ]es|million/i, 1], [/seg[uú]n|declar[oó]|afirm[oó]|coment[oó]|dijo|disse|afirmou|segundo|claimed|said/i, 2], [/curios|an[eé]cdota|sorprend|insist/i, 4],
];
const OMITIR = /^(v[eé]ase tambi[eé]n|referencias|enlaces externos|notas|bibliograf[ií]a|lista de canciones|listas|posicionamiento|certificaciones|sucesi[oó]n|cr[eé]ditos|personal|actuaciones|presentaciones|interpretaciones en vivo|formatos|ver tamb[eé]m|refer[eê]ncias|liga[cç][oõ]es externas|lista de faixas|faixas|tabelas|desempenho|cr[eé]ditos|posi[cç][oõ]es|see also|references|external links|track listing|charts|certifications|credits|notes)/i;

/** Parte el artículo en lo que casi todos saben (la entrada) y lo que está escondido más abajo. */
export function separarDatos(texto, titulo) {
  const partes = texto.split(/\n?(={2,5})\s*([^=\n]+?)\s*\1\n?/);
  const frases = (t) => t.replace(/\[\d+\]|\u200b/g, '').replace(/\s+/g, ' ').split(/(?<=[.!?»”"])(?<!\b\p{Lu}\.)\s+(?=[«"“¿¡\p{Lu}\d])/u).map((f) => f.trim());
  const sabido = [];
  let largo = 0;
  for (const f of frases(partes[0])) { if (largo > 420) break; if (f) { sabido.push(f); largo += f.length; } }
  const candidatas = [];
  let omitir = false;
  for (let i = 1; i < partes.length; i += 3) {
    const nivel = partes[i].length; const seccion = partes[i + 1]; const cuerpo = partes[i + 2] || '';
    if (nivel === 2) omitir = OMITIR.test(seccion);
    if (omitir || OMITIR.test(seccion)) continue;
    for (const f of frases(cuerpo)) {
      if (f.length < 60 || f.length > 340 || !/[.!?»”"]$/.test(f)) continue;
      if ((f.match(/"/g) || []).length % 2 || /\b\p{Lu}\.$/u.test(f)) continue; // cita o frase partida
      // Una frase que empieza señalando a otra no se entiende sola.
      if (/^(est[aeo]s?|es[ao]s?|sin embargo|adem[aá]s|tambi[eé]n|por (ello|eso|otro)|as[ií]|luego|despu[eé]s|this|these|however|also|he|she|it|they)\b/i.test(f)) continue;
      let p = 0; for (const [re, n] of SENALES) if (re.test(f)) p += n;
      if (f.toLowerCase().includes(titulo.toLowerCase())) p += 1.5;
      if (p >= 3) candidatas.push({ f, p, seccion });
    }
  }
  const porSeccion = new Map(); const raros = [];
  for (const c of candidatas.sort((a, b) => b.p - a.p)) {
    if (raros.length >= 6) break;
    const n = porSeccion.get(c.seccion) || 0; if (n >= 2) continue;
    porSeccion.set(c.seccion, n + 1); raros.push({ t: c.f, s: c.seccion });
  }
  return { sabido: sabido.join(' '), raros };
}

async function wikipedia(titulo, artista) {
  for (const idioma of new Set([IDIOMA, 'en'])) {
    const api = `https://${idioma}.wikipedia.org/w/api.php?format=json&origin=*&action=query`;
    const q = `${titulo} ${artista} ${{ es: 'canción', pt: 'canção', en: 'song', fr: 'chanson', it: 'canzone', de: 'Lied', nl: 'lied', ca: 'cançó', id: 'lagu' }[idioma]}`;
    const b = await pedir(`${api}&list=search&srlimit=6&srsearch=${encodeURIComponent(q)}`);
    const kt = llave(titulo); const ka = llaveArtista(artista);
    const hit = (b.query?.search || []).find((x) => {
      const t = llave(x.title.replace(/\s*\([^)]*\)$/, '')); const aparte = x.title.match(/\(([^)]*)\)$/)?.[1] || '';
      if (t !== kt || /[aáâ]lbum|pel[ií]cula|film|s[eé]rie|d[ei]sambigua|disambiguation|homonymie|begriffskl/i.test(aparte)) return false;
      return llave(x.snippet.replace(/<[^>]+>/g, '')).includes(ka) || llave(aparte).includes(ka);
    });
    if (!hit) continue;
    const r = await pedir(`${api}&prop=extracts&explaintext=1&exsectionformat=wiki&pageids=${hit.pageid}`);
    const texto = r.query?.pages?.[hit.pageid]?.extract || '';
    if (texto.length < 120) continue;
    return { ...separarDatos(texto, titulo), idioma, url: `https://${idioma}.wikipedia.org/?curid=${hit.pageid}` };
  }
  return null;
}

const enCurso = new Map();
/** ¿Ya se buscó en Wikipedia para el idioma de ahora? Lo guardado antes de la 2.0 está en español. */
export const wikiAlDia = (cat) => cat?.wiki !== undefined && (cat.wl || 'es') === IDIOMA;
/** Busca una obra en los catálogos y la guarda. Con «datos» también trae Wikipedia. */
export function identificar(k, titulo, artista, { datos = false, forzar = false } = {}) {
  const ya = S.catalogo[k];
  if (!forzar && ya && (!datos || wikiAlDia(ya)) && !((ya.falta || ya.aprox) && Date.now() - ya.cuando > 7 * 864e5)) return Promise.resolve(ya);
  if (!S.ajustes.enLinea || !navigator.onLine || !titulo) return Promise.resolve(ya || null);
  const clave = `${k}|${datos}`;
  if (enCurso.has(clave)) return enCurso.get(clave);
  const p = (async () => {
    let cat = !forzar && ya && !ya.falta && !ya.aprox ? { ...ya } : null;
    if (!cat) {
      const base = `recording:${comillas(titulo)}${artista && k[0] !== '?' ? ` AND artist:${comillas(artista.split(/\s*(?:,|;|\sfeat)/i)[0])}` : ''}`;
      const url = (q) => `https://musicbrainz.org/ws/2/recording?fmt=json&limit=100&query=${encodeURIComponent(q)}`;
      try {
        const estudio = await enFila(() => pedir(url(`${base} AND status:official AND primarytype:album AND NOT secondarytype:compilation AND NOT secondarytype:live AND NOT secondarytype:"dj-mix"`)));
        const todo = await enFila(() => pedir(url(base))).catch(() => ({}));
        cat = leerMusicBrainz([estudio, todo], k);
        if (cat.ediciones.length) {
          const fechas = new Map();
          try {
            const q = `rgid:(${cat.ediciones.map((e) => e.id).join(' OR ')})`;
            const g = await enFila(() => pedir(`https://musicbrainz.org/ws/2/release-group?fmt=json&limit=100&query=${encodeURIComponent(q)}`));
            for (const x of g['release-groups'] || []) if (anioDe(x['first-release-date'])) fechas.set(x.id, anioDe(x['first-release-date']));
          } catch { /* quedan los años de las reediciones, marcados como aproximados */ }
          cat = leerMusicBrainz([estudio, todo], k, fechas);
          if (!fechas.size) cat.aprox = true;
        }
        // Segundo intento, más abierto: el título o el artista pueden venir mal escritos en el archivo.
        if (!cat.original) { const otra = await enFila(() => pedir(url(`${llave(titulo)} ${k[0] !== '?' ? llaveArtista(artista) : ''}`.trim()).replace('fmt=json', 'fmt=json&dismax=true'))).catch(() => ({})); const c2 = leerMusicBrainz([otra], k); if (c2.original) cat = { ...c2, aprox: true }; }
      } catch { throw new Error('sin conexión con el catálogo'); }
      cat ||= { ediciones: [], generos: [], falta: true };
      if (!cat.original) cat.falta = true;
      if (ya?.wiki) { cat.wiki = ya.wiki; cat.wl = ya.wl; }
    }
    if (datos && !wikiAlDia(cat)) {
      try { cat.wiki = await wikipedia(titulo, artista); cat.wl = IDIOMA; } catch { /* se intentará de nuevo al volver a abrir la ficha */ }
    }
    cat.k = k; cat.cuando = Date.now();
    S.catalogo[k] = cat;
    await db.guardar('catalogo', cat);
    return cat;
  })().finally(() => enCurso.delete(clave));
  enCurso.set(clave, p);
  return p;
}
/** Lo que AcousticBrainz midió de una canción, promediado entre sus grabaciones: de 0 a 1, alegre, triste, agresiva, relajada y de fiesta. Pura. */
export function leerMedidas(r) {
  const q = { h: 0, s: 0, g: 0, r: 0, p: 0, n: 0 }; const de = { h: ['mood_happy', 'happy'], s: ['mood_sad', 'sad'], g: ['mood_aggressive', 'aggressive'], r: ['mood_relaxed', 'relaxed'], p: ['mood_party', 'party'] };
  for (const x of Object.values(r || {})) { const a = (x?.['0'] || x)?.highlevel; if (!a?.mood_sad?.all) continue; q.n++; for (const [k, [m, c]] of Object.entries(de)) q[k] += +a[m]?.all?.[c] || 0; } if (!q.n) return null; for (const k of Object.keys(de)) q[k] = Math.round((q[k] / q.n) * 100) / 100; return q;
}
const grabacionesEn = (titulo, artista, k, limite) => `https://musicbrainz.org/ws/2/recording?fmt=json&limit=${limite}&query=${encodeURIComponent(`recording:${comillas(titulo)}${artista && k[0] !== '?' ? ` AND artist:${comillas(artista.split(/\s*(?:,|;|\sfeat)/i)[0])}` : ''}`)}`;
/** Los códigos de las grabaciones de una canción, o null si no se pudo saber. */
export async function grabacionesDe(k, titulo, artista) { const cat = await identificar(k, titulo, artista); if (!cat || cat.falta) return cat ? [] : null; if (!cat.mb) { cat.mb = leerMusicBrainz([await enFila(() => pedir(grabacionesEn(titulo, artista, k, 50)))], k).mb || []; await db.guardar('catalogo', cat); } return cat.mb; }
/** Lo mismo con una sola pregunta y de la que dura más parecido a la que menos, para no esperar la ficha completa. */
export async function grabacionesComo(k, titulo, artista, dur) { const l = await enFila(() => pedir(grabacionesEn(titulo, artista, k, 100))); const lejos = (x) => (x.length ? Math.abs(x.length - dur) : 9000); return leerMusicBrainz([{ ...l, recordings: [...(l.recordings || [])].sort((a, b) => lejos(a) - lejos(b)) }], k).mb || []; }
/** Las que conoce ListenBrainz: responde rápido y sin fila, con la grabación más usada de cada canción. */
export async function grabacionesRapido(k, titulo, artista) { const l = await pedir(`https://labs.api.listenbrainz.org/recording-search/json?${new URLSearchParams({ query: `${titulo} ${artista}` })}`, 1); return [...new Set((Array.isArray(l) ? l : []).filter((x) => x.recording_mbid && obraDe({ ti: x.recording_name, ar: x.artist_credit_name, al: '', f: 'ext' }) === k).map((x) => x.recording_mbid))]; }
const midiendo_ = new Map();
/** Las medidas de una canción, guardadas o recién pedidas. Solo viajan los códigos de MusicBrainz: ni quién eres ni qué oyes. */
export function medidasDe(k, titulo, artista) {
  const ya = S.catalogo[k]; if (ya?.an !== undefined) return Promise.resolve(ya.an || null); if (!S.ajustes.enLinea || !S.ajustes.reconocer || S.ajustes.ejemplo || !navigator.onLine || !titulo) return Promise.resolve(null); if (midiendo_.has(k)) return midiendo_.get(k);
  const p = (async () => { const ids = await grabacionesDe(k, titulo, artista); const cat = S.catalogo[k]; if (!ids || !cat) return null; const an = ids.length ? leerMedidas(await pedir(`https://acousticbrainz.org/api/v1/high-level?map_classes=true&recording_ids=${ids.slice(0, 25).join(';')}`, 2)) : null; cat.an = an || 0; await db.guardar('catalogo', cat); return an; })().catch(() => null).finally(() => setTimeout(() => midiendo_.delete(k), 60000)); midiendo_.set(k, p); return p;
}
export const portadaDe = (cat, t = 250) => (cat?.original?.id ? `https://coverartarchive.org/release-group/${cat.original.id}/front-${t}` : '');
