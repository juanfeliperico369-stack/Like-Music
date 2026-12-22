// Pantallas. Cada función devuelve HTML a partir del estado; ninguna lo cambia.
import { ES_ANDROID, esc, num, veces, plural, reloj, duracionLarga, fechaLarga, haceCuanto } from './base.js';
import { S, datos, resumenAnterior, todasLasObras, obraDePista, obraDe, pistasDe } from './estado.js';
import { describir, familiaDe, FAMILIAS, TIPOS, llave, analizar } from './identidad.js';
import { PERIODOS, hallazgos, fechaDeClave, porEscuchas, resumir, estratosDe, seguirUnion } from './metricas.js';
import { portadaDe } from './catalogo.js';
import { tramoAnterior, cambio, hitos, comoHoy, mezcla, coleccion, MEZCLAS } from './historia.js';
import { barraEstratos, portada, icono, columnas, barras, cifraCapas, leyendaCapas, tonoDe } from './arte.js';
import { R, actual } from './reproductor.js';
import { SERVICIOS, nombreFuente, spotifyDisponible, regresoSpotify, appActiva } from './puentes.js';

const urlsArte = new Map();
export function artePista(p) {
  if (!p) return ''; if (p.nid && ES_ANDROID) return `/arte/${p.nid}`; if (!p.arte) return '';
  if (!urlsArte.has(p.id)) urlsArte.set(p.id, URL.createObjectURL(p.arte)); return urlsArte.get(p.id);
}
import { BANDAS, CURVAS, curvaActual } from './sonido.js';
export const arteObra = (k, t) => artePista(gruposBib().mapa.get(k)?.pistas[0]) || (S.ajustes.enLinea ? portadaDe(S.catalogo[k], t) : '');
export const ruta = (tipo, k) => `#/${tipo}/${encodeURIComponent(k)}`;
export const boton = (a, txt, { ic = '', clase = '', d = {} } = {}) => `<button type="button" class="${clase}" data-a="${a}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${ic ? icono(ic) : ''}<span>${txt}</span></button>`;
export const soloIcono = (a, ic, nombre, d = {}, clase = '') => `<button type="button" class="ic ${clase}" data-a="${a}" aria-label="${esc(nombre)}" title="${esc(nombre)}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${icono(ic)}</button>`;
export const periodo = () => `<div class="periodo" role="group" aria-label="Periodo">${PERIODOS.map(([k, n]) => `<button type="button" data-a="periodo" data-p="${k}" aria-pressed="${S.ajustes.periodo === k}">${n}</button>`).join('')}</div>`;

let memoBib = {};
/** La biblioteca agrupada: una fila por canción aunque haya varios archivos. */
export function gruposBib() {
  if (memoBib.p === S.pistas && memoBib.u === JSON.stringify(S.ajustes.uniones)) return memoBib;
  const mapa = new Map();
  for (const p of S.pistas) { const k = obraDePista(p); let g = mapa.get(k); if (!g) { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); mapa.set(k, g = { k, titulo: a.titulo, artista: a.artista || 'Artista sin identificar', pistas: [] }); } g.pistas.push(p); }
  return memoBib = { p: S.pistas, u: JSON.stringify(S.ajustes.uniones), mapa, lista: [...mapa.values()].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es')) };
}

const frase = (o, conEnlace = true) => { const p = estratosDe(o.versiones); return `<div class="dicho"><span>Escuchaste</span>${conEnlace ? `<h1><a href="${ruta('cancion', o.k)}">${esc(o.titulo)}</a></h1>` : ''}<p>${cifraCapas(o.n, p)}<em>${o.n === 1 ? 'vez' : 'veces'}</em></p></div>${leyendaCapas(p)}`; };
const fraseVersion = (o) => `<p class="mejor"><span>${o.versiones.length > 1 ? 'La versión que más escuchaste fue:' : 'Siempre la misma versión:'}</span> ${esc(describir(o.versiones[0]))}</p>`;
const filaObra = (o, i) => `<li class="fila"><a href="${ruta('cancion', o.k)}">${i === undefined ? '' : `<b class="puesto">${i + 1}</b>`}${portada(o.k, arteObra(o.k))}<span class="txt"><strong>${esc(o.titulo)}</strong><small>${esc(o.artista || 'Artista sin identificar')}</small>${barraEstratos(o.versiones)}</span><span class="cuenta"><b>${num(o.n)}</b><small>${plural(o.versiones.length, 'versión', 'versiones')}</small></span></a></li>`;

function externa() {
  const e = S.externa; if (!e) return '';
  const k = obraDe({ ti: e.ti, ar: e.ar, al: e.al, f: e.app === SERVICIOS.youtube.pkg ? 'youtube' : 'ext' }); const o = todasLasObras().get(k);
  return `<section class="externa"><p class="sobre">${e.sonando ? 'Sonando' : 'En pausa'} en ${esc(e.nombre)}</p><div class="exfila"><a class="txt" href="${ruta('cancion', k)}"><strong>${esc(e.ti)}</strong><small>${esc(e.ar)}${o ? ` · ${veces(o.n)} antes` : ' · primera vez'}</small></a><span class="mandos">${soloIcono('ext', 'ant', 'Anterior', { o: 'anterior' })}${soloIcono('ext', e.sonando ? 'pausa' : 'play', e.sonando ? 'Pausar' : 'Reproducir', { o: 'alternar' })}${soloIcono('ext', 'sig', 'Siguiente', { o: 'siguiente' })}</span></div></section>`;
}

const EJEMPLO = [['original', 68], ['video', 31], ['reedicion', 17], ['envivo', 9]];
function bienvenida() {
  const pasos = ES_ANDROID ? [
    ['Pon tu música del celular', S.pistas.length ? `Listo: ${plural(S.pistas.length, 'canción', 'canciones')} en tu biblioteca.` : 'Like Music lee los audios guardados y junta las versiones de cada canción.', S.pistas.length ? '' : boton('permiso-audio', 'Leer mi música', { clase: 'principal' })],
    ['Cuenta lo que suena en otras apps', S.permisos.oido ? 'Listo: Spotify, YouTube y las demás ya cuentan.' : 'Con un permiso, Like Music anota lo que escuchas en Spotify, YouTube Music, Deezer y otras.', S.permisos.oido ? '' : boton('permiso-oido', 'Activar', { clase: S.pistas.length ? 'principal' : '' })],
    ['Trae tu historial', 'Años de Spotify, YouTube o Last.fm desde el archivo que ellos te entregan.', '<a class="btn" href="#/puentes">Ver cómo</a>'],
  ] : [
    ['Pon tu música', S.pistas.length ? `Listo: ${plural(S.pistas.length, 'canción', 'canciones')} en tu biblioteca.` : 'Elige canciones o una carpeta. No se suben a ninguna parte: se quedan en este navegador.', S.pistas.length ? '' : boton('elegir-audio', 'Elegir archivos', { clase: 'principal' })],
    ['Trae tu historial', 'Años de Spotify, YouTube o Last.fm desde el archivo que ellos te entregan.', '<a class="btn" href="#/puentes">Ver cómo</a>'],
    ['Escucha un video de YouTube aquí', 'Pega el enlace y la escucha también cuenta.', '<a class="btn" href="#/puentes">Pegar enlace</a>'],
  ];
  return `<section class="bienvenida"><h1>Toda tu música, contada en un solo lugar</h1><figure class="muestra">${cifraCapas(125, EJEMPLO)}<figcaption>Un ejemplo: 125 escuchas de una canción. Cada capa es una versión.${leyendaCapas(EJEMPLO)}</figcaption></figure><p class="entrada">La original, el video, la remasterizada y la del recopilatorio son la misma canción. Aquí suman juntas y sabes cuál prefieres.</p><ol class="pasos">${pasos.map(([t, d, b]) => `<li><div><h2>${t}</h2><p>${d}</p></div>${b}</li>`).join('')}</ol><p class="acciones">${boton('poner-ejemplo', 'Probar con un ejemplo', { clase: 'leve' })}</p></section>`;
}

/** Cifras del periodo; con datos del periodo anterior muestra cuánto cambió cada una. */
function cifras(r, filas, clase = '') {
  const a = resumenAnterior();
  return `<dl class="cifras ${clase}">${filas.map(([t, v, campo]) => { const c = a && campo ? cambio(r[campo], a[campo]) : null; return `<div><dt>${t}</dt><dd>${v}${c === null ? '' : `<small class="cambio${c < 0 ? ' baja' : ''}">${c > 0 ? '+' : c < 0 ? '−' : ''}${num(Math.abs(c))} %</small>`}</dd></div>`; }).join('')}</dl>${a ? `<p class="nota">El porcentaje compara con ${S.ajustes.periodo === 'anio' ? 'las mismas fechas del año pasado' : S.ajustes.periodo === '365' ? 'los 12 meses anteriores' : `los ${S.ajustes.periodo} días anteriores`}.</p>` : ''}`;
}
/** Hitos y recuerdos: aparecen solo cuando hay algo que contar. */
function momentos() {
  const obras = todasLasObras(); const h = hitos(obras); const l = [];
  for (const { o, meta } of h.cumplidos.slice(0, 1)) l.push([o.k, `${o.titulo} llegó a ${num(meta)}`, 'Hito cumplido esta semana.']);
  for (const { o, meta, faltan } of h.cerca.slice(0, 2)) l.push([o.k, `${o.titulo}, a ${plural(faltan, 'escucha', 'escuchas')} de ${num(meta)}`, 'Ponla y cumple el hito.']);
  for (const { o, n, hace } of comoHoy(obras).slice(0, 2)) l.push([o.k, `Hace ${plural(hace, 'año', 'años')} sonaba ${o.titulo}`, `Un día como hoy la escuchaste ${veces(n)}.`]);
  return l.length ? `<section><h2>Momentos</h2><ul class="hallazgos">${l.map(([k, t, d]) => `<li><a href="${ruta('cancion', k)}"><strong>${esc(t)}</strong><span>${d}</span></a></li>`).join('')}</ul></section>` : '';
}

const avisoEjemplo = () => (S.ajustes.ejemplo ? `<section class="prueba"><p>Estás viendo un ejemplo con música inventada.</p>${boton('quitar-ejemplo', 'Quitar')}</section>` : '');
export function vInicio(acto = '') {
  if (!S.escuchas.length) return externa() + bienvenida();
  const { resumen: r } = datos(); const o = r.lista[0];
  const rec = S.escuchas.filter((e) => !e.s).slice(-5).reverse();
  return `${externa()}${avisoEjemplo()}${periodo()}${o ? `<section class="heroe">${frase(o)}${fraseVersion(o)}</section>
  ${cifras(r, [['Escuchas', num(r.n), 'n'], ['Tiempo', duracionLarga(r.ms), 'ms'], ['Canciones', num(r.canciones), 'canciones']], 'tres')}${r.n >= 10 ? entradaCorte() : ''}`
    : '<section class="vacio"><h1>Nada en este periodo</h1><p>Elige uno más largo o pon a sonar algo.</p></section>'}
  ${acto}${momentos()}
  <div class="dos"><section><h2>Más escuchadas</h2><ol class="lista">${r.lista.slice(1, 6).map((x, i) => filaObra(x, i + 1)).join('') || '<li class="nota">Con más canciones, aquí sale tu lista.</li>'}</ol>${r.lista.length > 1 ? '<a class="ver" href="#/metricas">Ver todas las métricas</a>' : ''}</section>
  <section><h2>Lo último que sonó</h2><ul class="lista simple">${rec.map((e) => { const a = analizar(e); const k = obraDe(e); return `<li class="fila"><a href="${ruta('cancion', k)}"><i class="punto f-${familiaDe(a.tipo)}" title="${TIPOS[a.tipo].nombre}"></i><span class="txt"><strong>${esc(a.titulo)}</strong><small>${esc(a.artista)} · ${esc(nombreFuente(e.f))}</small></span><small class="cuando">${haceCuanto(e.t)}</small></a></li>`; }).join('')}</ul></section></div>`;
}

const entradaCorte = () => '<a class="al-corte" href="#/corte"><span aria-hidden="true"><i class="f-original"></i><i class="f-video"></i><i class="f-reedicion"></i><i class="f-envivo"></i><i class="f-colaboracion"></i></span><b>El Corte</b><small>Baja por tu música, capa por capa</small></a>';

const TOPE = 150;
const filaBib = (g, i) => { const o = todasLasObras().get(g.k); return `<li class="fila"><button type="button" class="toca" data-a="tocar-bib" data-i="${i}">${portada(g.k, artePista(g.pistas[0]))}<span class="txt"><strong>${esc(g.titulo)}</strong><small>${esc(g.artista)}${o?.n ? ` · ${veces(o.n)}` : ''}</small></span></button><a class="ic" href="${ruta('cancion', g.k)}" aria-label="Información de ${esc(g.titulo)}">${icono('info')}</a>${soloIcono('menu', 'puntos', `Opciones de ${g.titulo}`, { k: g.k })}</li>`; };

/** Lista que se ve ahora en la biblioteca; app.js la usa como cola. */
export function listaVisible() {
  const { lista, mapa } = gruposBib(); const q = llave(S.busqueda || '');
  let l = S.filtroBib === 'gustan' ? Object.keys(S.ajustes.gustan).map((k) => mapa.get(k)).filter(Boolean) : lista;
  if (q && S.busqueda.trim()) l = l.filter((g) => llave(`${g.titulo} ${g.artista} ${g.pistas.map((p) => p.al).join(' ')}`).includes(q));
  return l;
}
export function vBiblioteca() {
  return `<header class="cab"><h1>Biblioteca</h1>${ES_ANDROID ? boton('permiso-audio', 'Actualizar', { clase: 'leve' }) : `${boton('elegir-audio', 'Agregar', { ic: 'mas' })}${boton('elegir-carpeta', 'Carpeta', { clase: 'leve' })}`}</header>
  <label class="buscar">${icono('lupa')}<input id="busca" type="search" placeholder="Canción, artista o álbum" value="${esc(S.busqueda)}" autocomplete="off" enterkeyhint="search"><span class="oculto">Buscar</span></label>
  <div class="pestanas" role="group" aria-label="Ver por">${[['canciones', 'Canciones'], ['artistas', 'Artistas'], ['albumes', 'Álbumes'], ['listas', 'Listas'], ['gustan', 'Me gusta']].map(([k, n]) => `<button type="button" data-a="filtro" data-f="${k}" aria-pressed="${S.filtroBib === k}">${n}</button>`).join('')}</div><div id="resultados">${vResultados()}</div>`;
}
export function vResultados(tope = TOPE) {
  const { lista, mapa } = gruposBib(); const q = S.busqueda.trim() ? llave(S.busqueda) : '';
  const enLinea = q && S.ajustes.enLinea ? `<section class="catalogo"><h2>En el catálogo mundial</h2><div id="tienda">${boton('buscar-tienda', `Buscar «${esc(S.busqueda.trim())}»`, { ic: 'lupa' })}</div></section>` : '';
  if (S.filtroBib === 'listas') {
    return `<h2>Se arman solas</h2><ul class="mezclas">${Object.entries(MEZCLAS).map(([id, m]) => { const ks = mezcla(id, todasLasObras(), lista.map((g) => g.k)); return ks.length ? `<li><a href="${ruta('mezcla', id)}"><span class="abanico">${ks.slice(0, 4).map((k) => portada(k, arteObra(k))).join('')}</span><strong>${m.n}</strong><small>${m.d}</small></a></li>` : ''; }).join('') || '<li class="nota">Aparecen cuando tengas algunas escuchas.</li>'}</ul><h2>Tuyas</h2>${boton('nueva-lista', 'Nueva lista', { ic: 'mas' })}<ul class="lista">${S.ajustes.listas.map((l) => `<li class="fila"><a href="${ruta('lista', l.id)}">${portada(l.id)}<span class="txt"><strong>${esc(l.n)}</strong><small>${plural(l.ks.length, 'canción', 'canciones')}</small></span></a></li>`).join('') || '<li class="nota">Todavía no hay listas.</li>'}</ul>`;
  }
  if (S.filtroBib === 'artistas' || S.filtroBib === 'albumes') {
    const m = new Map(); const esArt = S.filtroBib === 'artistas';
    for (const g of lista) for (const p of esArt ? [g.pistas[0]] : g.pistas) { const n = esArt ? g.artista : p.al || 'Sin álbum'; if (q && !llave(`${n} ${g.artista}`).includes(q)) continue; const k = llave(n); let x = m.get(k); if (!x) m.set(k, x = { n, s: esArt ? '' : g.artista, c: new Set(), p }); x.c.add(g.k); }
    return `<ul class="rejilla">${[...m].sort((a, b) => a[1].n.localeCompare(b[1].n, 'es')).slice(0, 400).map(([k, x]) => `<li><a href="${ruta(esArt ? 'artista-bib' : 'album-bib', k)}">${portada(x.n, artePista(x.p))}<strong>${esc(x.n)}</strong><small>${x.s ? `${esc(x.s)} · ` : ''}${plural(x.c.size, 'canción', 'canciones')}</small></a></li>`).join('') || '<li class="nota">Nada por aquí todavía.</li>'}</ul>`;
  }
  const l = listaVisible();
  const escuchadas = q ? porEscuchas(todasLasObras()).filter((o) => !mapa.has(o.k) && llave(`${o.titulo} ${o.artista}`).includes(q)).slice(0, 30) : [];
  if (!lista.length && !q) return `<section class="vacio"><h2>${S.filtroBib === 'gustan' ? 'Marca canciones con el corazón' : 'Aún no hay música aquí'}</h2><p>${ES_ANDROID ? 'Dale permiso a Like Music para leer los audios del celular.' : 'Agrega archivos MP3, M4A, FLAC, OGG o WAV. En Chrome y Edge de computador también puedes elegir una carpeta entera.'}</p>${ES_ANDROID ? boton('permiso-audio', 'Leer mi música', { clase: 'principal' }) : ''}</section>`;
  return `${l.length ? `<p class="acciones">${boton('tocar-todo', 'Reproducir', { ic: 'play', clase: 'principal' })}${boton('azar-todo', 'Al azar', { ic: 'azar' })}<small>${plural(l.length, 'canción', 'canciones')}</small></p>` : ''}<ul class="lista">${l.slice(0, tope).map(filaBib).join('') || (escuchadas.length ? '' : `<li class="nota">${S.filtroBib === 'gustan' && !q ? 'Las canciones con corazón que tengas en archivos salen aquí.' : 'No hay archivos con ese nombre.'}</li>`)}</ul>${l.length > tope ? boton('mostrar-mas', `Mostrar más (${num(l.length - tope)})`, { d: { n: tope + 300 } }) : ''}
  ${escuchadas.length ? `<h2>En tus escuchas</h2><ul class="lista">${escuchadas.map((o) => filaObra(o)).join('')}</ul>` : ''}${enLinea}`;
}
export const filaGrupo = (g, tipo, k, extra = '') => `<li class="fila">${g.pistas.length ? `<button type="button" class="toca" data-a="tocar-grupo" data-tipo="${tipo}" data-k="${esc(k)}" data-de="${esc(g.k)}">` : `<a href="${ruta('cancion', g.k)}">`}${portada(g.k, arteObra(g.k))}<span class="txt"><strong>${esc(g.titulo)}</strong><small>${esc(g.artista)}${g.pistas.length ? '' : ' · sin archivo aquí'}</small></span>${g.pistas.length ? '</button>' : '</a>'}<a class="ic" href="${ruta('cancion', g.k)}" aria-label="Información de ${esc(g.titulo)}">${icono('info')}</a>${extra}</li>`;
export function vGrupo(tipo, k) {
  const l = tipo === 'lista' ? null : gruposBib().lista.filter((g) => (tipo === 'artista-bib' ? llave(g.artista) === k : g.pistas.some((p) => llave(p.al || 'Sin álbum') === k)));
  const li = tipo === 'lista' ? S.ajustes.listas.find((x) => x.id === k) : null;
  if (tipo === 'lista' && !li) return '<section class="vacio"><h1>Esta lista ya no existe</h1></section>';
  const nombre = li ? li.n : tipo === 'artista-bib' ? l[0]?.artista : l[0]?.pistas.find((p) => llave(p.al || 'Sin álbum') === k)?.al || 'Sin álbum';
  const filas = li ? li.ks.map((x) => gruposBib().mapa.get(x) || (() => { const o = todasLasObras().get(x); return { k: x, titulo: o?.titulo || x.split('|')[1], artista: o?.artista || '', pistas: [] }; })()) : l;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(nombre || '')}</h1>${li ? boton('borrar-lista', 'Borrar lista', { clase: 'leve', d: { id: k } }) : ''}</header>${filas.some((g) => g.pistas.length) ? `<p class="acciones">${boton('tocar-grupo', 'Reproducir', { ic: 'play', clase: 'principal', d: { tipo, k } })}${tipo === 'artista-bib' ? `<a class="btn" href="${ruta('artista', filas[0].k.split('|')[0])}">Ver métricas</a>` : ''}</p>` : ''}
  <ul class="lista">${filas.map((g) => filaGrupo(g, tipo, k, li ? soloIcono('quitar-de-lista', 'cerrar', `Quitar ${g.titulo}`, { id: k, k: g.k }) : '')).join('') || '<li class="nota">Lista vacía. Agrega canciones desde sus opciones.</li>'}</ul>`;
}

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const HORAS = [...Array(24)].map((_, h) => `${h % 12 || 12} ${h < 12 ? 'a. m.' : 'p. m.'}`);
export function vMetricas(tope = 20) {
  const { resumen: r } = datos();
  if (!r.n) return `<header class="cab"><h1>Métricas</h1></header>${periodo()}<section class="vacio"><h2>Sin escuchas en este periodo</h2><p>Cuando suene música, aquí verás qué escuchas, cuándo, desde dónde y en qué versión.</p><a class="btn" href="#/puentes">Conectar mi música</a></section>`;
  const h = hallazgos(r); const v = r.lista.filter((o) => o.versiones.length > 1).length;
  return `<header class="cab"><h1>Métricas</h1>${boton('compartir-resumen', 'Compartir', { ic: 'compartir' })}</header>${periodo()}
  ${cifras(r, [['Escuchas', num(r.n), 'n'], ['Tiempo', duracionLarga(r.ms), 'ms'], ['Canciones', num(r.canciones), 'canciones'], ['Con varias versiones', num(v)], ['Artistas', num(r.artistas.length)], ['Mejor racha', plural(r.racha, 'día', 'días')]])}
  <p class="acciones"><a class="btn" href="#/corte">Ver el Corte</a><a class="btn" href="#/galeria">Galería</a><a class="btn" href="#/calendario">Calendario</a></p>
  ${r.sinDur ? `<p class="nota">${plural(r.sinDur, 'escucha importada no trae', 'escuchas importadas no traen')} duración: suman en veces, no en tiempo.</p>` : ''}
  ${h.length ? `<section><h2>Lo que no se ve a simple vista</h2><ul class="hallazgos">${h.map((x) => `<li><a href="${ruta('cancion', x.k)}"><strong>${esc(x.t)}</strong><span>${esc(x.d)}</span></a></li>`).join('')}</ul></section>` : ''}
  <div class="dos"><section><h2>Canciones</h2><ol class="lista">${r.lista.slice(0, tope).map((o, i) => filaObra(o, i)).join('')}</ol>${r.lista.length > tope ? boton('mas-metricas', 'Mostrar más', { d: { n: tope + 50 } }) : ''}</section>
  <div><section>${barras([...r.familias].sort((a, b) => b[1] - a[1]).map(([f, n]) => ({ t: FAMILIAS[f], n, f })), { titulo: 'Qué versiones prefieres', color: (x) => `f-${x.f}` })}</section>
  <section>${barras([...r.fuentes].sort((a, b) => b[1] - a[1]).map(([f, n]) => ({ t: nombreFuente(f), n })), { titulo: 'Dónde escuchas' })}</section>
  <section>${columnas(r.horas, HORAS, { titulo: 'A qué hora', cada: 6 })}</section><section>${columnas(r.semana, DIAS, { titulo: 'Qué días', cortas: DIAS.map((d) => d.slice(0, 3)) })}</section>
  ${r.decadas.size ? `<section>${barras([...r.decadas].sort((a, b) => a[0] - b[0]).map(([d, n]) => ({ t: `Años ${d}`, n })), { titulo: 'De qué época es tu música' })}</section>` : ''}
  <section><h2>Artistas</h2><ol class="lista simple">${r.artistas.slice(0, 10).map((a, i) => `<li class="fila"><a href="${ruta('artista', a.k)}"><b class="puesto">${i + 1}</b><span class="txt"><strong>${esc(a.nombre)}</strong><small>${plural(a.canciones, 'canción', 'canciones')}</small></span><span class="cuenta"><b>${num(a.n)}</b></span></a></li>`).join('')}</ol></section>
  ${r.albumes.length ? `<section><h2>Álbumes</h2><ol class="lista simple">${r.albumes.slice(0, 10).map((a, i) => `<li class="fila"><span class="quieta"><b class="puesto">${i + 1}</b><span class="txt"><strong>${esc(a.titulo)}</strong><small>${esc(a.artista)}</small></span><span class="cuenta"><b>${num(a.n)}</b></span></span></li>`).join('')}</ol></section>` : ''}</div></div>`;
}
export function vArtista(ka) {
  const suyas = S.escuchas.filter((e) => obraDe(e).split('|')[0] === ka); const obras = new Map([...todasLasObras()].filter(([k]) => k.split('|')[0] === ka)); const r = resumir(suyas, obras, S.catalogo);
  const nombre = r.lista[0]?.artista || ka;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(nombre)}</h1></header><dl class="cifras"><div><dt>Escuchas</dt><dd>${num(r.n)}</dd></div><div><dt>Tiempo</dt><dd>${duracionLarga(r.ms)}</dd></div><div><dt>Canciones</dt><dd>${num(r.canciones)}</dd></div><div><dt>Versiones</dt><dd>${num(r.versiones)}</dd></div></dl><div class="dos"><section><h2>Tus canciones</h2><ol class="lista">${r.lista.slice(0, 100).map(filaObra).join('')}</ol></section><section>${columnas(r.horas, HORAS, { titulo: 'A qué hora', cada: 6 })}${barras([...r.fuentes].map(([f, n]) => ({ t: nombreFuente(f), n })), { titulo: 'Dónde' })}</section></div>`;
}

export function vCancion(k, pestana = 'metricas') {
  const o = todasLasObras().get(k); const cat = S.catalogo[k]; const p = pistasDe(k); const g = gruposBib().mapa.get(k); const x = S.vistaSuelta?.k === k ? S.vistaSuelta : null;
  const titulo = o?.titulo || g?.titulo || x?.ti || k.split('|')[1]; const artista = o?.artista || (g?.pistas[0].ar && g.artista) || x?.ar || '';
  const anio = cat?.anio;
  return `<header class="cab sobre-arte">${soloIcono('volver', 'atras', 'Volver')}<span class="aire"></span>${soloIcono('gusta', S.ajustes.gustan[k] ? 'gustado' : 'gusta', S.ajustes.gustan[k] ? 'Quitar de Me gusta' : 'Me gusta', { k }, S.ajustes.gustan[k] ? 'activo' : '')}${soloIcono('compartir', 'compartir', 'Compartir', { k })}${soloIcono('menu', 'puntos', 'Más opciones', { k })}</header>
  <section class="ficha">${portada(k, arteObra(k, 500), 'grande')}<div><h1>${esc(titulo)}</h1><p class="quien">${artista ? `<a href="${ruta('artista', k.split('|')[0])}">${esc(artista)}</a>` : 'Artista sin identificar'}${anio ? ` · ${anio}${cat.aprox ? ' (aprox.)' : ''}` : ''}</p>
  <p class="acciones">${p.length ? boton('tocar-obra', 'Reproducir', { ic: 'play', clase: 'principal', d: { k } }) : ''}${boton('otros-servicios', 'Abrir en otra app', { ic: 'afuera', d: { k }, clase: p.length ? '' : 'principal' })}</p></div></section>
  <div class="pestanas" role="group" aria-label="Sección"><button type="button" data-a="pestana" data-p="metricas" aria-pressed="${pestana === 'metricas'}">Tus escuchas</button><button type="button" data-a="pestana" data-p="info" aria-pressed="${pestana === 'info'}">${icono('info')} Información</button></div>
  ${pestana === 'info' ? infoCancion(k, titulo, cat, o, artista) : metricasCancion(o, k, p)}`;
}
/** Quién va ganando en los cara a cara de esta canción. */
const marcador = (k) => { const l = Object.values(S.ajustes.duelos[k] || {}).sort((a, b) => b.n - a.n); return l.length ? `<div><dt>Cara a cara</dt><dd>${l.map((x) => `${esc(x.t)}: ${num(x.n)}`).join('<br>')}</dd></div>` : ''; };
export const notasDe = (k) => Object.entries(S.ajustes.notas).filter(([x]) => seguirUnion(x, S.ajustes.uniones) === k).flatMap(([x, l]) => l.map((n) => ({ ...n, k: x }))).sort((a, b) => b.t - a.t);
const recuerdos = (k) => `<section class="recuerdos"><h2>Recuerdos</h2><ul>${notasDe(k).map((x) => `<li><div><p>${esc(x.x)}</p><small>${fechaLarga(x.t)}</small></div>${soloIcono('borrar-nota', 'cerrar', 'Borrar este recuerdo', { k: x.k, t: x.t })}</li>`).join('')}</ul><form data-f="nota" data-k="${esc(k)}" class="enlinea"><label class="oculto" for="nota">Recuerdo</label><input id="nota" name="x" placeholder="¿Qué te trae esta canción?" maxlength="240" required autocomplete="off"><button>Guardar</button></form></section>`;
function metricasCancion(o, k, p) {
  const archivos = p.length ? `<section><h2>En tus archivos</h2><ul class="lista simple">${p.map((x) => { const a = analizar({ ti: x.ti, ar: x.ar, al: x.al, f: 'local' }); return `<li class="fila"><button type="button" class="toca" data-a="tocar-pista" data-id="${esc(x.id)}"><i class="punto f-${familiaDe(a.tipo)}"></i><span class="txt"><strong>${esc(TIPOS[a.tipo].nombre)}</strong><small>${esc(x.al || x.ti)}</small></span>${x.dur ? `<small class="cuando">${reloj(x.dur)}</small>` : ''}</button></li>`; }).join('')}</ul>${p.length > 1 ? `<p class="acciones"><a class="btn" href="${ruta('versus', k)}">${icono('caras')}Cara a cara</a></p>` : ''}</section>` : '';
  if (!o?.n) return `<section class="vacio"><h2>Todavía no la has escuchado</h2><p>Cuando suene 30 segundos o más, empieza la cuenta.</p></section>${archivos}${recuerdos(k)}`;
  const max = o.versiones[0].n; const [dia, nd] = [...o.dias].sort((a, b) => b[1] - a[1])[0]; const hora = o.horas.indexOf(Math.max(...o.horas));
  const ult = S.escuchas.filter((e) => obraDe(e) === k).slice(-8).reverse();
  return `<section class="heroe chico">${frase(o, false)}${fraseVersion(o)}</section>
  <div class="dos"><section><h2>${plural(o.versiones.length, 'versión', 'versiones')}</h2><ul class="versiones">${o.versiones.map((v) => `<li><div><strong>${esc(describir(v))}</strong><small>${[...v.fuentes.keys()].map((f) => esc(nombreFuente(f))).join(', ')}${v.ms ? ` · ${duracionLarga(v.ms)}` : ''}${v.supuesto ? ' · álbum deducido del catálogo' : ''}</small><span class="pista"><i class="f-${familiaDe(v.tipo)}" style="width:${(v.n / max) * 100}%"></i></span></div><b>${num(v.n)}</b></li>`).join('')}</ul>${archivos}</section>
  <div><section><h2>Tu historia con ella</h2><dl class="historia"><div><dt>Primera vez</dt><dd>${fechaLarga(o.primera)}</dd></div><div><dt>Última vez</dt><dd>${haceCuanto(o.ultima)}</dd></div>${o.ms ? `<div><dt>Tiempo juntos</dt><dd>${duracionLarga(o.ms)}</dd></div>` : ''}<div><dt>Día récord</dt><dd>${fechaLarga(fechaDeClave(dia))}: ${veces(nd)}</dd></div><div><dt>Tu hora para ella</dt><dd>${HORAS[hora]}</dd></div>${o.saltos ? `<div><dt>La saltaste</dt><dd>${veces(o.saltos)}</dd></div>` : ''}${marcador(k)}</dl></section>${recuerdos(k)}
  <section><h2>Últimas escuchas</h2><ul class="lista simple">${ult.map((e) => `<li class="fila"><span class="quieta"><i class="punto f-${familiaDe(analizar(e).tipo)}"></i><span class="txt"><strong>${esc(TIPOS[analizar(e).tipo].nombre)}${e.s ? ' (saltada)' : ''}</strong><small>${esc(nombreFuente(e.f))}</small></span><small class="cuando">${haceCuanto(e.t)}</small></span>${soloIcono('borrar-escucha', 'cerrar', 'Borrar esta escucha', { id: e.id })}</li>`).join('')}</ul></section></div></div>`;
}
const NOMBRE_ED = { original: 'Álbum', sencillo: 'Sencillo', recopilatorio: 'Recopilatorio', envivo: 'En vivo', deluxe: 'Edición especial', remaster: 'Remasterización', banda: 'Banda sonora' };
function infoCancion(k, titulo, cat, o, artista) {
  if (S.buscandoInfo === k) return '<section class="vacio" aria-live="polite"><h2>Buscando en los catálogos…</h2><p>MusicBrainz y Wikipedia responden de a poco. Tarda unos segundos.</p></section>';
  if (!S.ajustes.enLinea) return '<section class="vacio"><h2>La información está apagada</h2><p>Enciende «Reconocer canciones en línea» en Puentes para ver datos y ediciones.</p></section>';
  if (!cat || (cat.falta && !cat.wiki)) return `<section class="vacio"><h2>${cat ? 'No la encontramos' : 'No se pudo consultar'}</h2><p>${cat ? 'Revisa el título y el artista: a veces vienen mal escritos en el archivo o en el video.' : 'Revisa tu conexión y vuelve a intentar.'}</p><p class="acciones">${boton('reintentar-info', 'Buscar otra vez', { d: { k } })}${boton('corregir', 'Corregir nombre', { d: { k } })}</p></section>`;
  const col = coleccion(o, cat); const w = cat.wiki; const ed = cat.ediciones || []; const cu = {}; for (const e of ed) cu[e.k] = (cu[e.k] || 0) + 1;
  const datosCat = [
    cat.original && `Salió por primera vez en ${cat.anio || cat.original.a}${cat.original.k === 'sencillo' ? ' como sencillo' : `, y su álbum original es «${cat.original.t}» (${cat.original.a})`}.`,
    cat.dur && `Dura ${reloj(cat.dur)}.`, cat.generos?.length && `Género: ${cat.generos.join(', ')}.`,
  ].filter(Boolean);
  const ocultos = [cat.grabaciones > 1 && `MusicBrainz tiene registradas al menos ${num(cat.grabaciones)} grabaciones de esta canción por el mismo artista.`, ed.length > 3 && `Aparece en ${ed.length >= 80 ? 'más de 80' : num(ed.length)} lanzamientos distintos${cu.recopilatorio ? `; ${num(cu.recopilatorio)} son recopilatorios` : ''}${cu.envivo ? ` y ${num(cu.envivo)} en vivo` : ''}.`].filter(Boolean);
  return `<div class="dos"><div><section><h2>Lo que casi todos saben</h2>${w?.sabido ? `<p class="lectura"${w.idioma === 'en' ? ' lang="en"' : ''}>${esc(w.sabido)}</p>` : ''}${datosCat.map((x) => `<p class="lectura">${esc(x)}</p>`).join('')}</section>
  <section class="raro"><h2>Lo poco conocido</h2>${(w?.raros || []).length || ocultos.length ? `<ul>${(w?.raros || []).map((x) => `<li${w.idioma === 'en' ? ' lang="en"' : ''}>${esc(x.t)}<small>${esc(x.s)}</small></li>`).join('')}${ocultos.map((x) => `<li>${esc(x)}<small>Catálogo</small></li>`).join('')}</ul>` : '<p class="nota">No hay datos escondidos sobre esta canción todavía.</p>'}
  <p class="nota">${w ? `Texto de <a href="${esc(w.url)}" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0)${w.idioma === 'en' ? ', solo disponible en inglés' : ''}, escogido automáticamente. ` : ''}Ediciones: ${cat.original ? 'MusicBrainz' : 'iTunes'}.</p></section></div>
  <section><h2>Tu colección de ediciones</h2>${ed.length ? `<p class="entrada">Has escuchado <strong>${num(col.oidas)}</strong> de ${num(col.lista.length)}.${col.oidas < col.lista.length ? ' Toca una que te falte para buscarla.' : ' Están todas.'}</p><ol class="ediciones">${col.lista.slice(0, 40).map((e) => `<li class="${e.n ? 'oida' : ''}"><b>${e.a || '—'}</b>${e.n ? '<span>' : `<button type="button" data-a="otros-servicios" data-k="${esc(k)}" data-t="${esc(`${titulo} ${artista} ${e.t}`)}">`}<strong>${esc(e.t)}</strong><small>${NOMBRE_ED[e.k] || 'Álbum'}${e.v ? ', varios artistas' : ''}${e.n ? ` · escuchada ${veces(e.n)}` : ''}</small>${e.n ? '</span>' : '</button>'}</li>`).join('')}</ol>` : '<p class="nota">El catálogo no lista ediciones.</p>'}<p class="acciones">${boton('reintentar-info', 'Actualizar', { clase: 'leve', d: { k } })}</p></section></div>`;
}

export function vSonando() {
  const p = actual(); if (!p) return '<section class="vacio"><h1>No hay nada sonando</h1><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>';
  const k = obraDePista(p); const o = todasLasObras().get(k); const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); const rep = S.ajustes.repetir;
  return `<div class="escena" style="${tonoDe(k)}"><header class="cab">${soloIcono('volver', 'atras', 'Volver')}<span class="aire"></span><a class="btn" href="#/escena/arena">${icono('escena')}Escenas</a>${soloIcono('dormir', 'luna', R.dormir ? `Se apaga en ${Math.max(1, Math.round((R.dormir - Date.now()) / 60000))} min` : 'Apagar después de un rato', {}, R.dormir ? 'activo' : '')}<a class="ic" href="${ruta('cancion', k)}?info" aria-label="Información">${icono('info')}</a></header>
  <div class="sonando"><div class="sonido">${portada(k, arteObra(k, 500), 'enorme')}<div class="titulos"><div><h1>${esc(a.titulo)}</h1><p>${esc(a.artista || 'Artista sin identificar')}</p></div>${soloIcono('gusta', S.ajustes.gustan[k] ? 'gustado' : 'gusta', 'Me gusta', { k }, S.ajustes.gustan[k] ? 'activo' : '')}</div>
  <p class="nota"><i class="punto f-${familiaDe(a.tipo)}"></i> ${esc(describir(a))}${o ? ` · ${veces(o.n)}` : ''}</p>${notasDe(k).length ? `<p class="evoca">«${esc(notasDe(k)[0].x)}»</p>` : ''}<p class="error" id="error">${esc(R.error)}</p>
  <input id="avance" type="range" min="0" max="${Math.round(R.dur) || 1}" value="${Math.round(R.pos)}" style="--v:${R.dur ? ((R.pos / R.dur) * 100).toFixed(1) : 0}%" aria-label="Avance"><div class="tiempos"><span id="tpos">${reloj(R.pos)}</span><span id="tdur">${reloj(R.dur)}</span></div>
  <div class="mandos grandes">${soloIcono('azar', 'azar', 'Al azar', {}, S.ajustes.azar ? 'activo' : '')}${soloIcono('anterior', 'ant', 'Anterior')}${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('siguiente', 'sig', 'Siguiente')}${soloIcono('repetir', 'repetir', { no: 'Repetir: no', todo: 'Repetir todo', una: 'Repetir esta' }[rep], {}, rep !== 'no' ? `activo ${rep}` : '')}</div><p class="acciones centro"><a class="btn" href="#/letra">Letra</a><a class="btn" href="#/sonido">Sonido</a></p></div>
  <section class="siguen"><div class="cab chica"><h2>A continuación</h2>${R.cola.length > R.i + 1 ? boton('editar-cola', S.editaCola ? 'Listo' : 'Editar', { clase: 'leve' }) : ''}</div>${S.editaCola && R.cola.length > R.i + 2 ? `<p class="acciones">${boton('vaciar-cola', 'Quitar todas', { clase: 'leve' })}</p>` : ''}<ol class="lista simple">${R.cola.slice(R.i + 1, R.i + 31).map((x, j) => { const i = R.i + 1 + j; const y = analizar({ ti: x.ti, ar: x.ar, al: x.al, f: 'local' }); const ky = obraDePista(x); return `<li class="fila"><button type="button" class="toca" data-a="ir" data-i="${i}">${portada(ky, arteObra(ky))}<span class="txt"><strong>${esc(y.titulo)}</strong><small>${esc(y.artista)}</small></span></button>${S.editaCola ? `${j ? soloIcono('subir-cola', 'subir', `Subir ${y.titulo}`, { i }) : ''}${soloIcono('quitar-cola', 'cerrar', `Quitar ${y.titulo}`, { i })}` : ''}</li>`; }).join('') || '<li class="nota">Es la última de la cola.</li>'}</ol></section></div></div>`;
}
export function vMini() {
  const p = actual(); if (!p) return '';
  const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); const k = obraDePista(p);
  return `<i class="hilo" id="hilo" style="width:${R.dur ? (R.pos / R.dur) * 100 : 0}%"></i><a href="#/sonando">${portada(k, arteObra(k))}<span class="txt"><strong>${esc(a.titulo)}</strong><small>${R.error ? esc(R.error) : esc(a.artista)}</small></span></a>${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir')}${soloIcono('siguiente', 'sig', 'Siguiente')}`;
}

const casilla = (id, marcada, t, d, attrs = '') => `<label class="casilla"><span><strong>${t}</strong>${d ? `<small>${d}</small>` : ''}</span><input type="checkbox" data-c="${id}" ${attrs} ${marcada ? 'checked' : ''}></label>`;
export function vSonido() {
  const { eq, parejo } = S.ajustes; const cual = curvaActual();
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Sonido</h1></header>
  <section>${casilla('parejo', parejo, 'Volumen parejo', 'Baja las canciones que suenan más fuerte para no tener que cuadrar el volumen a cada rato. Las suaves quedan igual.')}</section>
  <section><h2>Ecualizador</h2><label class="casilla"><span><strong>Encendido</strong><small>Vale solo para tus archivos; las otras apps suenan como siempre.</small></span><input type="checkbox" id="eq-si" ${eq.si ? 'checked' : ''}></label>
  <div class="curvas" role="group" aria-label="Curvas">${Object.entries(CURVAS).map(([k, [n]]) => `<button type="button" data-a="curva" data-k="${k}" aria-pressed="${eq.si && cual === k}">${n}</button>`).join('')}</div>
  <div class="bandas${eq.si ? '' : ' quietas'}">${BANDAS.map(([hz, n], i) => `<label for="eq-${i}"><span><strong>${n}</strong><small>${hz < 1000 ? `${hz} Hz` : `${(hz / 1000).toLocaleString('es-CO')} kHz`}</small></span><input id="eq-${i}" type="range" min="-12" max="12" step="1" value="${eq.g[i]}" data-eq="${i}"><output>${signo(eq.g[i])}</output></label>`).join('')}</div></section>`;
}
export const signo = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)} dB`;
export function vPuentes() {
  const apps = Object.entries(S.ajustes.apps); const sp = S.spotify;
  return `<header class="cab"><h1>Puentes</h1></header><p class="entrada">Por aquí entra lo que escuchas en otros lados. Todo queda guardado en este dispositivo.</p>${window.LM_ENLACE ? '<p class="prueba">Este enlace es una muestra y no puede salir a internet: aquí no funcionan YouTube, Spotify, ListenBrainz ni la información de las canciones. Tus archivos, el historial y las copias sí.</p>' : ''}<div class="dos"><div>
  ${ES_ANDROID ? `<section class="bloque"><h2>Lo que suena en este celular</h2><p>${S.permisos.oido ? 'Activo. Se anota título, artista y tiempo escuchado de cada app de música.' : 'Android lo permite con el «acceso a notificaciones». Like Music solo mira los controles de música: no lee ni guarda tus mensajes.'}</p>${boton('permiso-oido', S.permisos.oido ? 'Ver el permiso' : 'Activar', { clase: S.permisos.oido ? '' : 'principal' })}
  ${S.permisos.oido ? '' : `<details><summary>El permiso sale en gris o dice «ajuste restringido»</summary><p>Pasa en Android 13 o más con las apps instaladas desde un archivo. Primero toca «Activar» una vez. Después abre la información de la app, toca los tres puntos de arriba, elige «Permitir ajustes restringidos» y vuelve a intentar.</p>${boton('info-app', 'Abrir información de la app')}</details>`}
  ${boton('bateria', 'Evitar que el celular lo apague', { clase: 'leve' })}${apps.length ? `<h3>Apps encontradas</h3>${apps.map(([p, a]) => casilla('app', appActiva(p), esc(a.n), '', `data-p="${esc(p)}"`)).join('')}` : ''}</section>`
    : `<section class="bloque"><h2>Tu cuenta de Spotify</h2>${sp ? `<p>Conectada. Trae tus últimas 50 canciones cada vez que abres Like Music y muestra lo que suena.</p><p class="acciones">${boton('spotify-traer', 'Traer ahora')}${boton('spotify-salir', 'Desconectar', { clase: 'leve' })}</p>`
      : spotifyDisponible() ? `<p>Spotify pide que cada persona use su propia llave gratuita, y la cuenta que la crea debe ser Premium.</p><details><summary>Cómo sacar la llave</summary><ol><li>Entra a <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> y crea una app.</li><li>En «Redirect URI» pega: <code>${esc(regresoSpotify())}</code></li><li>Marca «Web API», guarda y copia el «Client ID».</li></ol></details><form data-f="spotify" class="enlinea"><label class="oculto" for="spid">Client ID</label><input id="spid" name="id" placeholder="Client ID" value="${esc(S.ajustes.spotifyId)}" autocomplete="off" required pattern="[0-9a-fA-F]{32}" title="32 letras y números"><button class="principal">Conectar</button></form>` : '<p>Abre Like Music desde su página web para conectar Spotify. Desde un archivo suelto, Spotify no lo permite.</p>'}</section>
    <section class="bloque"><h2>Lo que suena en tu celular</h2><p>Un navegador no puede ver lo que suena en otras apps. La versión de Android sí: cuenta Spotify, YouTube Music, Deezer y las demás sin llaves. Después pasas la cuenta aquí con una copia.</p></section>`}
  <section class="bloque"><h2>ListenBrainz</h2>${S.ajustes.lb?.u ? `<p>Conectado a <strong>${esc(S.ajustes.lb.u)}</strong>. Lo nuevo entra solo cada vez que abres Like Music.</p><p class="acciones">${boton('lb-traer', 'Traer ahora')}${boton('lb-salir', 'Desconectar', { clase: 'leve' })}</p>` : `<p>El camino más fácil para traer Spotify o Last.fm sin llaves ni Premium. ListenBrainz es un servicio libre y sin ánimo de lucro que anota lo que escuchas; Like Music lee de ahí.</p><details><summary>Cómo se conecta</summary><ol><li>Crea una cuenta en <a href="https://listenbrainz.org/login/" target="_blank" rel="noopener">listenbrainz.org</a>.</li><li>En <a href="https://listenbrainz.org/settings/music-services/details/" target="_blank" rel="noopener">sus servicios de música</a> enlaza tu Spotify.</li><li>Escribe aquí tu nombre de usuario.</li></ol><p>Ten en cuenta que en ListenBrainz las escuchas son públicas: cualquiera que sepa tu usuario puede verlas.</p></details><form data-f="lb" class="enlinea"><label class="oculto" for="lbu">Usuario de ListenBrainz</label><input id="lbu" name="u" placeholder="Tu usuario" autocomplete="off" autocapitalize="off" spellcheck="false" required maxlength="64"><button class="principal">Conectar</button></form>`}<p id="avance-lb" class="nota" aria-live="polite">${esc(S.avanceLb || '')}</p></section>
  <section class="bloque"><h2>YouTube aquí mismo</h2><p>Pega el enlace de un video. Suena en el reproductor oficial y cuenta como versión de video.</p><form data-f="youtube" class="enlinea"><label class="oculto" for="yturl">Enlace de YouTube</label><input id="yturl" name="url" placeholder="Enlace del video" autocomplete="off" inputmode="url" required><button>Escuchar</button></form></section>
  <section class="bloque"><h2>Trae tu historial</h2><p>Elige el ZIP tal como te lo entregan, o los archivos de adentro.</p>${boton('elegir-historial', 'Elegir archivos', { clase: 'principal' })}<p id="avance-importe" class="nota" aria-live="polite">${esc(S.importe || '')}</p>
  <details><summary>Spotify</summary><p>En <a href="https://www.spotify.com/account/privacy/" target="_blank" rel="noopener">tu privacidad de Spotify</a> pide el «historial de reproducción ampliado». Trae todo desde que abriste la cuenta. Llega al correo; puede tardar hasta 30 días.</p></details>
  <details><summary>YouTube y YouTube Music</summary><p>En <a href="https://takeout.google.com/" target="_blank" rel="noopener">Google Takeout</a> deja marcado solo «YouTube y YouTube Music», y adentro solo «historial». YouTube no dice cuánto escuchaste, así que suma veces y no tiempo.</p></details>
  <details><summary>Last.fm</summary><p>Baja tus scrobbles en CSV con una herramienta como <a href="https://benjaminbenben.com/lastfm-to-csv/" target="_blank" rel="noopener">lastfm-to-csv</a> y elígelo aquí.</p></details></section></div><div>
  <section class="bloque"><h2>Copia y traspaso</h2><p>Un archivo con tus escuchas, listas y ajustes. Sirve de respaldo y para pasar la cuenta entre el celular y la web: al abrirlo se suma, sin repetir.</p><p class="acciones">${boton('exportar', 'Guardar copia')}${boton('elegir-historial', 'Abrir copia')}</p></section>
  <section class="bloque"><h2>Ajustes</h2>${casilla('enLinea', S.ajustes.enLinea, 'Reconocer canciones en línea', 'Consulta títulos y artistas en MusicBrainz, Wikipedia e iTunes. Nada más sale del dispositivo.')}${casilla('soloMusicaYT', S.ajustes.soloMusicaYT, 'De YouTube, solo la música', 'Deja por fuera tutoriales, noticias y videos que no parecen canciones.')}
  <label class="casilla"><strong>Apariencia</strong><select data-c="tema">${[['auto', 'Como el sistema'], ['claro', 'Clara'], ['oscuro', 'Oscura']].map(([v, n]) => `<option value="${v}" ${S.ajustes.tema === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  ${boton('borrar-todo', 'Borrar todas mis escuchas', { clase: 'leve peligro' })}</section>
  <p class="nota">Like Music ${esc(typeof __VERSION__ === 'string' ? __VERSION__ : 'en desarrollo')}. Una escucha cuenta desde los 30 segundos. No está afiliada a Spotify, YouTube ni a los otros servicios.</p></div></div>`;
}
