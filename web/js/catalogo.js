// Reconocimiento a partir del título: MusicBrainz (ediciones y años), Wikipedia (datos), iTunes (respaldo y búsqueda).
import { S } from './estado.js';
import { db } from './almacen.js';
import { espera } from './base.js';
import { llave, llaveArtista, llaveAlbum, tipoAlbum, analizar } from './identidad.js';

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
  const eds = new Map(); const generos = new Map(); let dur = 0; let grabaciones = 0;
  for (const rec of respuestas.flatMap((r) => r.recordings || [])) {
    const credito = (rec['artist-credit'] || [])[0]?.name || '';
    if (ka !== '?' && llaveArtista(credito) !== ka) continue;
    if (analizar({ ti: rec.title, ar: credito }).obra.split('|')[1] !== kt) continue;
    grabaciones++;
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
  return { ediciones: ediciones.slice(0, 80), original: original && { t: original.t, a: original.a, id: original.id, k: original.k }, anio: Number.isFinite(salida) ? salida : original?.a || 0, dur, grabaciones, generos: [...generos].sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]) };
}

export async function buscarEnTienda(q, limite = 25) {
  const r = await pedir(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=${limite}&country=CO`, 2);
  return (r.results || []).filter((x) => x.trackName).map((x) => ({ ti: x.trackName, ar: x.artistName, al: x.collectionName || '', a: anioDe(x.releaseDate), arte: (x.artworkUrl100 || '').replace('100x100', '300x300'), genero: x.primaryGenreName, dur: x.trackTimeMillis }));
}

// ---- Wikipedia ----
const SENALES = [
  [/r[eé]cord|guinness|record[- ]breaking/i, 3], [/primer[ao]?\b|first/i, 2], [/grammy|premio|award/i, 2],
  [/inspir|bas[oó] en|based on|acerca de|se refiere/i, 3], [/origin(al|almente|ally)|en un principio|iba a/i, 2],
  [/demanda|pol[eé]mica|controver|censur|prohib|lawsuit|banned/i, 3], [/grab(ó|ada|ación)|tomas?\b|recorded|take\b|mezcl/i, 2],
  [/bajo|guitarra|bater[ií]a|sintetizador|sampl|estudio|bass|drum|guitar/i, 2], [/n[uú]mero uno|number one|billboard|lista/i, 1],
  [/millones|million/i, 1], [/seg[uú]n|declar[oó]|afirm[oó]|coment[oó]|dijo|claimed|said/i, 2], [/curios|an[eé]cdota|sorprend|insist/i, 4],
];
const OMITIR = /^(v[eé]ase tambi[eé]n|referencias|enlaces externos|notas|bibliograf[ií]a|lista de canciones|listas|posicionamiento|certificaciones|sucesi[oó]n|cr[eé]ditos|personal|actuaciones|presentaciones|interpretaciones en vivo|formatos|see also|references|external links|track listing|charts|certifications|credits|notes)/i;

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
  for (const idioma of ['es', 'en']) {
    const api = `https://${idioma}.wikipedia.org/w/api.php?format=json&origin=*&action=query`;
    const q = `${titulo} ${artista} ${idioma === 'es' ? 'canción' : 'song'}`;
    const b = await pedir(`${api}&list=search&srlimit=6&srsearch=${encodeURIComponent(q)}`);
    const kt = llave(titulo); const ka = llaveArtista(artista);
    const hit = (b.query?.search || []).find((x) => {
      const t = llave(x.title.replace(/\s*\([^)]*\)$/, '')); const aparte = x.title.match(/\(([^)]*)\)$/)?.[1] || '';
      if (t !== kt || /[aá]lbum|pel[ií]cula|film|serie|desambiguaci|disambiguation/i.test(aparte)) return false;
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
/** Busca una obra en los catálogos y la guarda. Con «datos» también trae Wikipedia. */
export function identificar(k, titulo, artista, { datos = false, forzar = false } = {}) {
  const ya = S.catalogo[k];
  if (!forzar && ya && (!datos || ya.wiki !== undefined) && !((ya.falta || ya.aprox) && Date.now() - ya.cuando > 7 * 864e5)) return Promise.resolve(ya);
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
      } catch { cat = null; }
      if (!cat?.original) {
        try {
          const [ka, kt] = k.split('|');
          const t = (await buscarEnTienda(`${titulo} ${artista}`)).filter((x) => { const o = analizar({ ti: x.ti, ar: x.ar }).obra.split('|'); return o[1] === kt && (ka === '?' || o[0] === ka); });
          const porAnio = new Map(); for (const x of t) if (x.a) porAnio.set(x.a, (porAnio.get(x.a) || 0) + 1);
          // La tienda mezcla años de reediciones y hasta errores: vale el más repetido y se marca como aproximado.
          const mejor = t.filter((x) => x.a).sort((a, b) => porAnio.get(b.a) - porAnio.get(a.a) || a.a - b.a)[0];
          if (mejor) cat = { ...(cat || { ediciones: [], grabaciones: 0, generos: [] }), arte: mejor.arte, anio: mejor.a, dur: mejor.dur, aprox: true, generos: [mejor.genero].filter(Boolean), ediciones: [...new Map(t.map((x) => [llaveAlbum(x.al), { t: x.al.replace(/\s+-\s+(Single|EP)$/i, ''), a: x.a, k: tipoAlbum(x.al) || 'original' }])).values()] };
        } catch { if (!cat) throw new Error('sin conexión con los catálogos'); }
      }
      cat ||= { ediciones: [], generos: [], falta: true };
      if (!cat.original && !cat.arte) cat.falta = true;
      if (ya?.wiki) cat.wiki = ya.wiki;
    }
    if (datos && cat.wiki === undefined) {
      try { cat.wiki = await wikipedia(titulo, artista); } catch { /* se intentará de nuevo al volver a abrir la ficha */ }
    }
    cat.k = k; cat.cuando = Date.now();
    S.catalogo[k] = cat;
    await db.guardar('catalogo', cat);
    return cat;
  })().finally(() => enCurso.delete(clave));
  enCurso.set(clave, p);
  return p;
}
export const portadaDe = (cat, t = 250) => (cat?.original?.id ? `https://coverartarchive.org/release-group/${cat.original.id}/front-${t}` : cat?.arte || '');
