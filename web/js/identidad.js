// El corazón de Like Music: reconoce que «Billie Jean - 2012 Remaster», «Michael Jackson - Billie Jean
// (Official Video)» y «Billie Jean» son UNA canción (obra) en tres versiones distintas.
import { sumar } from './base.js';

// Tipos de versión. «familia» decide el color; así nunca hay más de seis colores y un gris.
export const TIPOS = {
  original: { nombre: 'Original', familia: 'original' },
  sencillo: { nombre: 'Sencillo', familia: 'original' },
  extendida: { nombre: 'Extendida', familia: 'original' },
  video: { nombre: 'Video', familia: 'video' },
  letra: { nombre: 'Video con letra', familia: 'video' },
  remaster: { nombre: 'Remasterizada', familia: 'reedicion' },
  deluxe: { nombre: 'Edición especial', familia: 'reedicion' },
  regrabada: { nombre: 'Regrabada', familia: 'reedicion' },
  envivo: { nombre: 'En vivo', familia: 'envivo' },
  acustica: { nombre: 'Acústica', familia: 'envivo' },
  colaboracion: { nombre: 'Colaboración', familia: 'colaboracion' },
  remix: { nombre: 'Remix', familia: 'colaboracion' },
  recopilatorio: { nombre: 'Recopilatorio', familia: 'recopilatorio' },
  banda: { nombre: 'Banda sonora', familia: 'recopilatorio' },
  demo: { nombre: 'Demo', familia: 'otra' },
  instrumental: { nombre: 'Instrumental', familia: 'otra' },
  karaoke: { nombre: 'Karaoke', familia: 'otra' },
  cover: { nombre: 'Cover', familia: 'otra' },
  velocidad: { nombre: 'Velocidad alterada', familia: 'otra' },
  idioma: { nombre: 'Otro idioma', familia: 'otra' },
};
export const FAMILIAS = {
  original: 'Original', video: 'Video', reedicion: 'Reedición', envivo: 'En vivo',
  colaboracion: 'Colaboración o remix', recopilatorio: 'Recopilatorio', otra: 'Otra',
};
export const familiaDe = (tipo) => (TIPOS[tipo] || TIPOS.original).familia;

/** Letras sencillas y sin comillas raras: la mayoría de los nombres. Se ahorra el camino largo. */
const SENCILLO = /^[\x20-\x5f\x61-\x7e]*$/;
export const limpiar = (s) => (typeof s === 'string' && SENCILLO.test(s) ? (s.includes('  ') ? s.replace(/ +/g, ' ') : s).trim() : aFondo(s));
const aFondo = (s) => String(s ?? '').normalize('NFC')
  .replace(/[\u2018\u2019\u00b4`]/g, "'").replace(/[\u201c\u201d]/g, '"')
  .replace(/[\u2010-\u2015]/g, '-').replace(/[\u200b-\u200f\ufeff]/g, '').replace(/\s+/g, ' ').trim();

export const llave = (s) => {
  if (typeof s === 'string' && SENCILLO.test(s)) return s.toLowerCase().replace(/&/g, ' and ').replace(/['.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() || limpiar(s).toLowerCase();
  const k = limpiar(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/['.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return k || limpiar(s).toLowerCase();
};

// Orden de prioridad: la primera que coincide define el tipo.
const REGLAS = [
  ['karaoke', /\bkaraoke\b|pista para cantar|sing[- ]?along/i],
  ['cover', /\bcover\b|\btribute\b|\btributo\b|made famous by|in the style of|originally performed/i],
  ['velocidad', /\bsped[- ]?up\b|\bspeed up\b|\bslowed\b|\bnightcore\b|\breverb\b|\b8d\b/i],
  ['instrumental', /\binstrumental\b|\ba ?capp?ella\b/i],
  ['demo', /\bdemos?\b|\bouttake\b|alternate take|early version|home recording/i],
  ['regrabada', /taylor'?s version|re-?record(ed|ing)|regrabad[ao]/i],
  ['acustica', /\bacoustic\b|\bac[uú]stic[ao]\b|\bunplugged\b|\bstripped\b/i],
  ['envivo', /\blive\b|\ben vivo\b|\ben directo\b|\bao vivo\b|\bconcert\b|\bconcierto\b|\bsessions?\b|\bsesi[oó]n(es)?\b/i],
  ['sencillo', /\bradio (edit|version|mix)\b|\bsingle (version|edit|mix)\b|\b7["'] ?(version|mix|edit)?|versi[oó]n (single|sencillo)/i],
  ['extendida', /\bextended\b|\bextendida\b|\b12["'] ?(version|mix)?|\bfull length\b|versi[oó]n larga/i],
  ['remix', /\bremix(es|ed)?\b|\brmx\b|\brework\b|\bbootleg\b|\bmash-?up\b|\bdub\b|\bmix\b|\bedit\b|\bvip\b/i],
  ['idioma', /(spanish|english|french|italian|portuguese|german|japanese) version|versi[oó]n en (espa[nñ]ol|ingl[eé]s|portugu[eé]s|italiano|franc[eé]s)/i],
  ['video', /\b(official|oficial) (music )?video|\bmusic video\b|video ?(clip )?oficial\b/i],
  ['remaster', /\bremaster(ed|izad[ao])?\b|\bremasteris[eé]\b/i],
  ['deluxe', /\bdeluxe\b|\bbonus track\b|\banniversary\b|\baniversario\b|\bexpanded\b/i],
  ['letra', /\blyrics?( video)?\b|\bcon letra\b|\bletra\b|\bvisuali[sz]er\b/i],
  ['video', /\b(official|oficial)?\s*(music )?video ?(oficial|official|clip)?\b|\bvideoclip\b|\bshort film\b|\bmv\b|\bm\/v\b/i],
  ['original', /\boriginal( mix| version| recording)?\b|\balbum version\b|versi[oó]n (original|del? [aá]lbum)|\bmono\b|\bstereo\b|\b(official|oficial)? ?audio( oficial| official)?\b|\bofficial\b|\boficial\b/i],
  ['', /^(hd|hq|4k|uhd|1080p|720p|full hd|explicit|clean|expl[ií]cita?|full|completa|\d{4}|.*soundtrack.*|from .*|de la (pel[ií]cula|serie) .*|prod\.? .*)$/i],
];
const clasificar = (txt) => REGLAS.find(([, re]) => re.test(txt));
const FEAT = /^(?:feat\.?|ft\.?|featuring|with|con|junto a)\s+(.+)$/i;
const FEAT_SUELTO = /\s(?:feat\.?|ft\.?|featuring)\s+(.+)$/i;

const ALBUMES = [
  ['envivo', /\blive\b|\ben vivo\b|\ben directo\b|\bunplugged\b|\bconcert\b|\bconcierto\b/i],
  ['recopilatorio', /greatest hits|\bbest of\b|grandes [eé]xitos|\bessential\b|\besencial\b|lo mejor de|number ones|\banthology\b|antolog[ií]a|\bcollection\b|colecci[oó]n|\bhits\b|[eé]xitos|\bcompilation\b|recopilaci[oó]n|the ultimate|\bplaylist\b|now that'?s what|\b\d+ (grandes|s[uú]per) ([eé]xitos|hits)/i],
  ['banda', /soundtrack|banda sonora|motion picture|\bost\b/i],
  ['deluxe', /\bdeluxe\b|\bexpanded\b|\banniversary\b|\baniversario\b|\bspecial edition\b|edici[oó]n especial|collector|\blegacy edition\b|\bcomplete edition\b|\bbonus\b/i],
  ['remaster', /\bremaster/i],
];
export const tipoAlbum = (album) => { const r = album && ALBUMES.find(([, re]) => re.test(album)); return r ? r[0] : ''; };
const ALBUM_ADORNO = /\s*[([][^)\]]*(deluxe|expanded|remaster|anniversary|aniversario|edition|edici[oó]n|bonus|version|explicit)[^)\]]*[)\]]|\s+-\s+(single|ep)$/gi;
export const llaveAlbum = (a) => llave(limpiar(a).replace(ALBUM_ADORNO, ''));

const SEPARA_ARTISTAS = /\s*(?:,|;|\/|\s&\s|\sy\s|\sx\s|\sand\s|\svs\.?\s|\s\+\s|\sfeat\.?\s|\sft\.?\s|\sfeaturing\s|\scon\s|\swith\s)\s*/i;
export const llaveArtista = (a) => llave(limpiar(a).split(SEPARA_ARTISTAS)[0]).replace(/^the /, '');

const DESCONOCIDO = /^(<?unknown>?( artist)?|desconocido|artista desconocido|various artists|varios artistas)$/i;
export const nombreCanal = (c) => {
  let s = limpiar(c).replace(/\s+-\s+(topic|tema)$/i, '');
  if (/vevo$/i.test(s)) s = s.replace(/vevo$/i, '').replace(/([\p{Ll}])([\p{Lu}])/gu, '$1 $2');
  return s.replace(/\s*\b(official|oficial)( (channel|canal|music))?$/i, '').replace(/\s*\bcanal oficial$/i, '').trim();
};
const ES_TEMA = /\s-\s(topic|tema)$/i;
/** Lo que dejan pegado las páginas de descarga: su dirección, la calidad, «(1)». */
export const limpiarArchivo = (t) => { const s = t.replace(/\.(mp3|m4a|flac|ogg|opus|wav|aac|wma|webm|mp4)$/i, '').replace(/_/g, ' ')
  .replace(/[([{]?\b(?:https?:\/\/)?(?:www\.)?[\w-]{3,}\.(?:com|net|org|cc|is|io|tv|co|me|mobi|biz|info|app|to|xyz)\b[)\]}]?\s*[-|:]?\s*/gi, ' ').replace(/\b(?:y2mate|snaptube|vidmate|ytmp3|mp3juices?|tubidy|savefrom|spotdownloader|onlymp3|x2download)\b\s*[-|:]?\s*/gi, ' ')
  .replace(/[([{]?\s*(?:mp3|m4a|aac)?\s*\d{2,3}\s?k(?:bps|b\/s)?\s*[)\]}]?\s*$/i, '').replace(/\s*[([]\d[)\]]\s*$/, '').replace(/\s+-\s+(?:copy|copia)$/i, '').replace(/^\s*\d{1,3}\s*[-.)]\s*/, '').replace(/\s+/g, ' ').replace(/^[\s\-|]+|[\s\-|]+$/g, ''); return s || t; };
/** «"Título" By: Artista», «'Título' Artista» y «Título By: Artista»: así las nombran muchos videos bajados. */
function entreComillas(t) {
  const m = t.match(/^"([^"]{2,})"\s*(?:-|\||:)?\s*(?:by|de|por)?\s*:?\s+(\S.*)$/i) || t.match(/^'(.{2,}?)'\s+(?:-\s+|by:?\s+|de\s+)?(\p{Lu}.*)$/u) || t.match(/^(.{2,}?)\s+By\s?:\s*(\S.*)$/i);
  if (m && !clasificar(m[2].split(/[([|]/)[0].trim() || m[2])) return [m[1].trim(), m[2].trim()]; const s = t.match(/^(["'])(.+)\1$/); return s ? [s[2], ''] : null;
}

const memoria = new Map(); let nuevos_ = 0;
/** Lo ya analizado se guarda entre aperturas: con miles de canciones, volver a leer cada título era lo más lento de abrir la app. */
export function sembrarAnalisis(l) { for (const [k, r] of l || []) if (!memoria.has(k)) memoria.set(k, r); }
/** Lo analizado si hay algo nuevo por guardar, o null. */
export function cosecharAnalisis(minimo = 1) { if (nuevos_ < minimo) return null; nuevos_ = 0; return [...memoria].slice(-20000); }
export function olvidarAnalisis() { memoria.clear(); nuevos_ = 0; }

/** Analiza lo que dice la fuente y devuelve la obra, la versión y sus nombres limpios.
 *  @param {{ti:string, ar?:string, al?:string, f?:string, arch?:boolean}} e */
/** La misma escucha se consulta muchas veces: la segunda ya no arma ni la llave. */
const vistas_ = new WeakMap();
export function analizar(e) { let r = vistas_.get(e); if (!r) vistas_.set(e, r = analizarNueva(e)); return r; }
function analizarNueva(e) {
  const kMemo = `${e.ti}\u0001${e.ar || ''}\u0001${e.al || ''}\u0001${e.f || ''}`;
  const hecho = memoria.get(kMemo);
  if (hecho) return hecho;

  const deVideo = e.f === 'youtube';
  let titulo = limpiar(e.ti);
  let artista = limpiar(e.ar);
  const esTema = ES_TEMA.test(artista);
  artista = nombreCanal(artista);
  if (DESCONOCIDO.test(artista)) artista = '';
  if (!artista) { titulo = limpiarArchivo(titulo); const c = entreComillas(titulo); if (c) { titulo = c[0]; const q = c[1].match(/^(.+?)\s*([([].*)$/); artista = q ? q[1] : c[1]; if (q) titulo += ` ${q[2]}`; } }

  // «Artista - Título»: solo cuando la fuente no separa bien (videos y archivos sin etiquetas).
  if ((deVideo && !esTema) || !artista) {
    let m = titulo.match(/^(.+?)\s+[-|:]\s+(.+)$/) || titulo.match(/^([^"]+?)\s*"([^"]+)"(.*)$/);
    // «Título (From "Película"/Score)»: lo de adentro de un paréntesis no parte el nombre en artista y título.
    if (m && (m[1].match(/[([]/g) || []).length > (m[1].match(/[)\]]/g) || []).length) m = null;
    if (m) {
      const izq = m[1]; const der = (m[2] + (m[3] || '')).trim();
      const kCanal = llaveArtista(artista);
      const primerDer = der.split(/\s*[([|]/)[0];
      if (kCanal && llaveArtista(primerDer) === kCanal && llaveArtista(izq) !== kCanal) titulo = izq + der.slice(primerDer.length);
      else if (!(clasificar(primerDer) && llave(primerDer).split(' ').length <= 3)) { artista = izq; titulo = der; }
    }
  } else if (artista) {
    // Un reproductor local a veces repite el artista en el título.
    const m = titulo.match(/^(.+?)\s+-\s+(.+)$/);
    if (m && llave(m[1]) === llave(artista)) titulo = m[2];
  }

  const marcas = []; const colabs = [];
  const original = titulo;
  const probar = (trozo) => {
    const t = limpiar(trozo);
    const f = t.match(FEAT);
    if (f && !clasificar(t)?.[0]) { colabs.push(...f[1].split(SEPARA_ARTISTAS)); return true; }
    const r = clasificar(t);
    if (!r) return false;
    if (r[0]) marcas.push({ tipo: r[0], txt: t });
    return true;
  };
  titulo = titulo.replace(/\s*[([{]([^()[\]{}]+)[)\]}]/g, (todo, dentro) => (probar(dentro) ? '' : todo));
  // Sufijos «- 2012 Remaster», «| Official Video»
  for (let i = 0; i < 4; i++) {
    const m = titulo.match(/^(.+?)\s+[-|/]\s+([^|]+)$/);
    if (m && probar(m[2])) titulo = m[1]; else break;
  }
  const suelto = titulo.match(FEAT_SUELTO);
  if (suelto) { colabs.push(...suelto[1].split(SEPARA_ARTISTAS)); titulo = titulo.slice(0, suelto.index); }
  titulo = titulo.replace(/\s+(official (music )?video|video oficial|official audio|audio oficial|lyrics?|con letra)$/i, (t) => { probar(t); return ''; });
  titulo = titulo.replace(/^"(.+)"$/, '$1').replace(/[\s\-|]+$/, '').trim() || original;

  const enArtista = artista.match(FEAT_SUELTO);
  if (enArtista) { colabs.push(...enArtista[1].split(SEPARA_ARTISTAS)); artista = artista.slice(0, enArtista.index).trim(); }

  const album = limpiar(e.al).replace(/\s+-\s+(single|ep)$/i, '');
  const orden = REGLAS.map((r) => r[0]);
  marcas.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
  const invitados = [...new Set(colabs.map(limpiar).filter(Boolean))];
  const principal = marcas.find((x) => x.tipo !== 'original');
  const porAlbum = tipoAlbum(e.al);
  let tipo; let detalle = '';
  if (principal) {
    tipo = principal.tipo; detalle = principal.txt;
    if (invitados.length && (tipo === 'video' || tipo === 'letra')) detalle = '';
  } else if (invitados.length) tipo = 'colaboracion';
  else if (porAlbum) tipo = porAlbum;
  else tipo = deVideo && !esTema && !marcas.length ? 'video' : 'original';
  const anio = +(marcas.map((x) => x.txt.match(/\b(19[2-9]\d|20[0-4]\d)\b/)?.[1]).find(Boolean) || 0);

  const kTitulo = llave(titulo);
  const kArtista = llaveArtista(artista);
  // Lo que distingue una versión de otra del mismo tipo: el detalle solo cuando de verdad la identifica.
  const propio = ['remix', 'envivo', 'acustica', 'demo', 'cover', 'idioma', 'extendida', 'velocidad'].includes(tipo) ? llave(detalle) : '';
  const quien = invitados.map(llave).sort().join('+');
  const r = {
    obra: `${kArtista || '?'}|${kTitulo}`, titulo, artista, invitados, tipo, detalle, anio, album,
    version: [tipo, propio, anio || '', quien, ['video', 'letra'].includes(tipo) ? '' : llaveAlbum(album)].join('~'),
  };
  if (memoria.size > 60000) memoria.clear();
  memoria.set(kMemo, r); nuevos_++;
  return r;
}

/** Afina una versión con lo que sabe el catálogo: año, si el álbum es recopilatorio, cuál fue el original. */
export function afinar(v, cat) {
  if (!cat) return v;
  const r = { ...v };
  const ka = llaveAlbum(r.album);
  const ed = ka && cat.ediciones?.find((x) => llaveAlbum(x.t) === ka);
  if (ed) {
    if (r.tipo !== 'deluxe') r.anioAlbum = ed.a; // el año del álbum no es el de su edición especial
    if (['original', 'recopilatorio', 'envivo', 'banda'].includes(r.tipo) && ed.k !== 'sencillo') r.tipo = ed.k;
  }
  if (r.tipo === 'original' && !r.album && cat.original) { r.album = cat.original.t; r.anioAlbum = cat.original.a; r.supuesto = true; }
  if (ed || r.supuesto) {
    const p = v.version.split('~');
    p[0] = r.tipo; p[4] = llaveAlbum(r.album);
    r.version = p.join('~');
  }
  return r;
}

/** Frase completa: «La versión original del álbum Thriller de 1982». */
export function describir(v) {
  const de = (a) => (a ? ` de ${a}` : '');
  const alb = v.album ? ` del álbum ${v.album}${de(v.anioAlbum)}` : '';
  const con = v.invitados?.length ? ` con ${v.invitados.join(', ')}` : '';
  switch (v.tipo) {
    case 'original': return `La versión original${alb}`;
    case 'sencillo': return `La versión del sencillo${de(v.anio)}${con}`;
    case 'extendida': return `La versión extendida${alb}${con}`;
    case 'video': return `La versión del video${con}`;
    case 'letra': return `La versión del video con letra${con}`;
    case 'remaster': return `La versión remasterizada${v.anio ? ` en ${v.anio}` : ''}${alb}${con}`;
    case 'deluxe': return `La versión de la edición especial ${v.album || v.detalle}${de(v.anioAlbum)}${con}`;
    case 'regrabada': return `La versión regrabada${alb}${con}`;
    case 'envivo': return `La versión en vivo${v.album ? alb : v.detalle ? ` («${v.detalle}»)` : ''}${con}`;
    case 'acustica': return `La versión acústica${alb}${con}`;
    case 'colaboracion': return `La versión${con}${alb}`;
    case 'remix': return /^(the )?remix$/i.test(v.detalle) ? `El remix${con}${alb}` : `El remix «${v.detalle}»${con}`;
    case 'recopilatorio': return `La versión del álbum recopilatorio ${v.album}${de(v.anioAlbum)}`;
    case 'banda': return `La versión de la banda sonora ${v.album}${de(v.anioAlbum)}`;
    case 'idioma': return `La versión en otro idioma («${v.detalle}»)`;
    default: return `${TIPOS[v.tipo]?.nombre || 'Versión'}${v.detalle ? ` («${v.detalle}»)` : ''}${con}`;
  }
}

/** ¿Un video de YouTube es música? Se usa para no contar tutoriales ni noticias. */
export function pareceMusica(titulo, canal) {
  if (ES_TEMA.test(canal || '') || /vevo$/i.test(canal || '')) return true;
  if (/\b(podcast|cap[ií]tulo|episod[eio]o?|tutorial|rese[nñ]a|review|gameplay|trailer|tr[aá]iler|noticias|reacci[oó]n|reaction|entrevista|vlog|unboxing|how to|c[oó]mo hacer)\b/i.test(titulo)) return false;
  if (/official (music )?video|video oficial|official audio|audio oficial|lyrics?|\bletra\b|\bfeat\.?\b|\bft\.?\b|remix|en vivo|\blive\b|karaoke|cover|remaster/i.test(titulo)) return true;
  const m = limpiar(titulo).match(/^(.+?)\s+-\s+(.+)$/);
  return !!m && !!canal && (llave(m[1]) === llave(nombreCanal(canal)) || llave(m[2]) === llave(nombreCanal(canal)));
}

/** Las obras sin artista se unen a la única obra con el mismo título, si solo hay una. */
export function unirHuerfanas(cuentas) {
  const porTitulo = new Map();
  for (const k of cuentas.keys()) { const [a, t] = k.split('|'); if (a !== '?') sumar(porTitulo, t); }
  const r = new Map();
  for (const k of cuentas.keys()) {
    const [a, t] = k.split('|');
    if (a === '?' && porTitulo.get(t) === 1) for (const o of cuentas.keys()) if (o !== k && o.endsWith(`|${t}`)) { r.set(k, o); break; }
  }
  return r;
}
