// Pantallas. Cada función devuelve HTML a partir del estado; ninguna lo cambia.
import { marcaEntera } from './marca.js';
import { ES_ANDROID, IDIOMA, esc, num, veces, plural, reloj, duracionLarga, fechaLarga, haceCuanto, horaDe } from './base.js';
import { S, datos, resumenAnterior, fuentesOidas, todasLasObras, obraDePista, obraDe, pistasDe } from './estado.js';
import { describir, familiaDe, FAMILIAS, TIPOS, llave, analizar } from './identidad.js';
import { PERIODOS, hallazgos, fechaDeClave, porEscuchas, resumir, estratosDe, seguirUnion } from './metricas.js';
import { portadaDe } from './catalogo.js';
import { tramoAnterior, cambio, hitos, comoHoy, mezcla, coleccion, MEZCLAS } from './historia.js';
import { barraEstratos, portada, icono, columnas, barras, cifraCapas, leyendaCapas, tonoDe } from './arte.js';
import { avanceT, barraT, tapa, temaR } from './temas.js';
import { R, actual } from './reproductor.js';
import { puedeAqui, SERVICIOS, nombreFuente, appActiva, enFoco } from './puentes.js';
import { vPresenta, filaEsteticas, selectorIdioma } from './acogida.js';
import { larga } from './larga.js';

const urlsArte = new Map();
/** La foto de una canción, del tamaño en que se va a ver: hasta 250 para una lista, 500 para una tarjeta, 1200 para el reproductor. */
export function artePista(p, t = 250) {
  if (!p) return ''; if (p.nid && ES_ANDROID) return `/arte/${p.nid}/${t}`; if (!p.arte) return '';
  if (!urlsArte.has(p.id)) urlsArte.set(p.id, URL.createObjectURL(p.arte)); return urlsArte.get(p.id);
}
export const arteObra = (k, t) => `${artePista(gruposBib().mapa.get(k)?.pistas[0], t)} ${S.ajustes.enLinea && S.ajustes.fotos ? portadaDe(S.catalogo[k], t) : ''}`.trim();
export const ruta = (tipo, k) => `#/${tipo}/${encodeURIComponent(k)}`;
export const boton = (a, txt, { ic = '', clase = '', d = {} } = {}) => `<button type="button" class="${clase}" data-a="${a}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${ic ? icono(ic) : ''}<span>${txt}</span></button>`;
export const soloIcono = (a, ic, nombre, d = {}, clase = '') => `<button type="button" class="ic ${clase}" data-a="${a}" aria-label="${esc(nombre)}" title="${esc(nombre)}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${icono(ic)}</button>`;
export const periodo = () => `<div class="periodo" role="group" aria-label="Periodo">${PERIODOS.map(([k, n]) => `<button type="button" data-a="periodo" data-p="${k}" aria-pressed="${S.ajustes.periodo === k}">${n}</button>`).join('')}</div>`;

/** Lo plegado se queda como lo dejaste mientras la app esté abierta, aunque la pantalla se vuelva a pintar. */
const ABIERTOS = new Set(); if (typeof document !== 'undefined') document.addEventListener('toggle', (e) => { const k = e.target.dataset?.abre; if (k) ABIERTOS[e.target.open ? 'add' : 'delete'](k); }, true);
export const abre = (k) => ` data-abre="${k}"${ABIERTOS.has(k) ? ' open' : ''}`;
let memoBib = {};
/** La biblioteca agrupada: una fila por canción aunque haya varios archivos. */
export function gruposBib() {
  if (memoBib.p === S.pistas && memoBib.u === JSON.stringify(S.ajustes.uniones)) return memoBib;
  const mapa = new Map();
  for (const p of S.pistas) { const k = obraDePista(p); let g = mapa.get(k); if (!g) { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); mapa.set(k, g = { k, titulo: a.titulo, artista: a.artista, pistas: [] }); } g.pistas.push(p); }
  return memoBib = { p: S.pistas, u: JSON.stringify(S.ajustes.uniones), mapa, lista: [...mapa.values()].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es')) };
}

const frase = (o, conEnlace = true) => { const p = estratosDe(o.versiones); return `<div class="dicho"><span>Escuchaste</span>${conEnlace ? `<h1 role="heading" aria-level="2"><a href="${ruta('cancion', o.k)}">${esc(o.titulo)}</a></h1>` : ''}<p>${cifraCapas(o.n, p)}<em>${o.n === 1 ? 'vez' : 'veces'}</em></p></div>${leyendaCapas(p)}`; };
const fraseVersion = (o) => `<p class="mejor"><span>${o.versiones.length > 1 ? 'La versión que más escuchaste fue:' : 'Siempre la misma versión:'}</span> ${esc(describir(o.versiones[0]))}</p>`;
/** Las canciones escogidas para hacerles algo a todas (mano.js). */
export const ESCOGIDAS = new Set(); const ob_ = (k) => ` data-ob="${esc(k)}"${ESCOGIDAS.has(k) ? ' data-on' : ''}`;
export const filaObra = (o, i) => `<li class="fila"${ob_(o.k)}><a href="${ruta('cancion', o.k)}">${i === undefined ? '' : `<b class="puesto">${i + 1}</b>`}${portada(o.k, arteObra(o.k))}<span class="txt"><strong>${esc(o.titulo)}</strong><small>${esc(o.artista)}</small>${barraEstratos(o.versiones)}</span><span class="cuenta"><b>${num(o.n)}</b><small>${plural(o.versiones.length, 'versión', 'versiones')}</small></span></a></li>`;

function externa() {
  const e = enFoco(); if (e?.tipo !== 'ext') return ''; const o = todasLasObras().get(e.k);
  return `<section class="externa"><p class="sobre">${e.suena ? 'Sonando' : 'En pausa'} en ${esc(e.nombre)}</p><div class="exfila"><a class="txt" href="${ruta('cancion', e.k)}"><strong>${esc(e.p.ti)}</strong><small>${esc(e.p.ar)}${o ? ` · ${veces(o.n)} antes` : ' · primera vez'}</small></a><span class="mandos">${soloIcono('foco-ant', 'ant', 'Anterior')}${soloIcono('foco-alternar', e.suena ? 'pausa' : 'play', e.suena ? 'Pausar' : 'Reproducir')}${soloIcono('foco-sig', 'sig', 'Siguiente')}</span></div><p class="acciones"><a class="ver" href="#/karaoke">Karaoke</a><a class="ver" href="#/trivia/suena">Trivia</a><a class="ver" href="#/mando">Tus apps</a></p></section>`;
}

function bienvenida(guia = '') {
  const pasos = ES_ANDROID ? [
    ['Pon tu música del celular', S.pistas.length ? `Listo: ${plural(S.pistas.length, 'canción', 'canciones')} en tu biblioteca.` : 'Like Music lee los audios guardados y junta las versiones de cada canción.', S.pistas.length ? '' : boton('permiso-audio', 'Leer mi música', { clase: 'principal' })],
    ['Cuenta lo que suena en otras apps', S.permisos.oido ? 'Listo: Spotify, YouTube y las demás ya cuentan.' : 'Con un permiso, Like Music anota lo que escuchas en Spotify, YouTube Music, Deezer y otras.', S.permisos.oido ? '' : boton('permiso-oido', 'Activar', { clase: S.pistas.length ? 'principal' : '' })],
    ['Trae tu historial', 'Años de Spotify, YouTube o Last.fm desde el archivo que ellos te entregan.', '<a class="btn" href="#/puentes">Ver cómo</a>'],
    ['¿Ya usas Like Music en otro equipo?', 'Conecta tu cuenta y todo llega aquí.', '<a class="btn" href="#/cuenta">Recuperar mi historia</a>'],
  ] : [
    ['Pon tu música', S.pistas.length ? `Listo: ${plural(S.pistas.length, 'canción', 'canciones')} en tu biblioteca.` : 'Elige canciones o una carpeta. No se suben a ninguna parte: se quedan en este navegador.', S.pistas.length ? '' : boton('elegir-audio', 'Elegir archivos', { clase: 'principal' })],
    ['Trae tu historial', 'Años de Spotify, YouTube o Last.fm desde el archivo que ellos te entregan.', '<a class="btn" href="#/puentes">Ver cómo</a>'],
    ['Oye la radio del mundo', 'Más de 60.000 emisoras de 200 países, en un globo que gira.', '<a class="btn" href="#/radio">Abrir la radio</a>'],
    ['¿Ya usas Like Music en otro equipo?', 'Conecta tu cuenta y todo llega aquí.', '<a class="btn" href="#/cuenta">Recuperar mi historia</a>'],
  ];
  return `<section class="bienvenida"><h1>Empieza por tu música</h1><p class="entrada">Haz el primer paso y lo demás puede esperar.</p>${guia}<ol class="pasos">${pasos.map(([t, d, b]) => `<li><div><h2>${t}</h2><p>${d}</p></div>${b}</li>`).join('')}</ol><p class="acciones">${boton('poner-ejemplo', 'Probar con un ejemplo', { clase: 'leve' })}</p></section>`;
}

/** Cifras del periodo; con datos del periodo anterior muestra cuánto cambió cada una. */
function cifras(r, filas, clase = '', fuente = '') {
  const a = resumenAnterior(fuente);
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
/** Lo que estaba sonando: la primera cosa de Inicio es seguir oyendo, igual que en Like Book es seguir leyendo. */
export function vSigue() {
  const p = actual(); if (p?.url) return `<section class="sigue-o" id="sigue" data-viva><a class="sigue-c" href="#/sonando" tabindex="-1" aria-hidden="true">${portada(p.ti)}</a><div><p class="sobre">${R.sonando ? 'Está sonando' : 'Quedó en pausa'}</p><h1><a href="#/sonando">${esc(p.ti)}</a></h1><p class="nota">${esc(p.ar || '')}</p><p class="acciones">${boton('alternar', R.sonando ? 'Pausar' : 'Seguir oyendo', { ic: R.sonando ? 'pausa' : 'play', clase: 'principal' })}${boton('radio-para-mi', 'Una para mí', { ic: 'radio' })}</p></div></section>`;
  const e = p ? null : S.escuchas.findLast((x) => !x.s); const k = p ? obraDePista(p) : e && obraDe(e); if (!k) return ''; const a = analizar(p ? { ti: p.ti, ar: p.ar, al: p.al, f: 'local' } : e); const mia = p || gruposBib().mapa.get(k);
  const b = p ? boton('alternar', R.sonando ? 'Pausar' : 'Seguir oyendo', { ic: R.sonando ? 'pausa' : 'play', clase: 'principal' }) : mia ? boton('seguir-oyendo', 'Seguir oyendo', { ic: 'play', clase: 'principal', d: { k } }) : boton('oir-esta', 'Volver a ponerla', { ic: 'play', clase: 'principal', d: { k, t: a.titulo, ar: a.artista } });
  return `<section class="sigue-o" id="sigue"${p ? ' data-viva' : ''} style="${tonoDe(k)}"><a class="sigue-c" href="${p ? '#/sonando' : ruta('cancion', k)}" tabindex="-1" aria-hidden="true">${portada(k, arteObra(k, 500))}</a><div><p class="sobre">${p && R.sonando ? 'Está sonando' : p ? 'Quedó en pausa' : `Lo último que sonó, ${haceCuanto(e.t)}`}</p><h1><a href="${p ? '#/sonando' : ruta('cancion', k)}">${esc(a.titulo)}</a></h1><p class="nota">${esc(a.artista || '')}</p><p class="acciones">${b}${p ? soloIcono('siguiente', 'sig', 'Siguiente') : ''}${S.pistas.length > 9 ? boton('azar-todo', 'Mi música, al azar', { ic: 'azar' }) : S.ajustes.enLinea ? boton('radio-para-mi', 'Una para mí', { ic: 'radio' }) : ''}</p></div></section>`;
}
/** Una sola cosa para hoy. Cambia cada día; con «Otra» se ven las demás sin que ocupen la pantalla. */
let otraHoy = 0;
export const otraDeHoy = () => { otraHoy++; };
function deHoy(l) {
  const x = l.filter(Boolean); if (!x.length) return ''; const n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) + otraHoy;
  return `<section class="hoy" id="hoy"><div class="cab chica"><h2>Para hoy</h2>${x.length > 1 ? boton('otra-hoy', 'Otra', { ic: 'azar', clase: 'leve' }) : ''}</div>${x[n % x.length]}</section>`;
}
export function vInicio(acto = '', reto = '', cuenta = '', toca = '') {
  if (!S.escuchas.length) return externa() + (S.ajustes.visto || S.pistas.length ? (S.pistas.length ? vSigue() : '') + bienvenida(cuenta) + toca : vPresenta(toca));
  const { resumen: r } = datos(); const o = r.lista[0]; const e = externa();
  const rec = S.escuchas.filter((x) => !x.s).slice(-5).reverse();
  return `<header class="cab inicio-c"><b class="casa-t">Like Music</b>${soloIcono('hablar', 'voz', 'Hablarle a la app')}<a class="ic" href="#/que-suena" aria-label="¿Qué suena?" title="¿Qué suena?">${icono('oido')}</a></header>${e || vSigue()}${cuenta}${avisoEjemplo()}${toca}
  ${atajos()}${disenos()}${deHoy([acto, reto, momentos(), r.n >= 10 ? entradaCorte() : ''])}
  ${o ? `<section class="heroe">${S.ajustes.estetica === 'cosmos' ? marcaEntera('cara') : ''}${frase(o)}${fraseVersion(o)}<a class="ver" href="#/metricas">Todo lo que has oído</a></section>` : ''}
  <div class="dos">${r.lista.length > 1 ? `<section><h2>Más escuchadas</h2><ol class="lista">${r.lista.slice(1, 6).map((x, i) => filaObra(x, i + 1)).join('')}</ol></section>` : ''}
  <section><h2>Lo último que sonó</h2><ul class="lista simple">${rec.map((x) => { const a = analizar(x); const k = obraDe(x); return `<li class="fila"><a href="${ruta('cancion', k)}"><i class="punto f-${familiaDe(a.tipo)}" title="${TIPOS[a.tipo].nombre}"></i><span class="txt"><strong>${esc(a.titulo)}</strong><small>${[a.artista, nombreFuente(x.f)].filter(Boolean).map(esc).join(' · ')}</small></span><small class="cuando">${haceCuanto(x.t)}</small></a></li>`; }).join('')}</ul></section></div>`;
}

const porOir = () => { const obras = todasLasObras(); const n = Object.entries(S.ajustes.deseos).filter(([k, x]) => !(obras.get(k)?.ultima > x[0])).length; return n ? plural(n, 'pendiente', 'pendientes') : 'Lo que quieres escuchar'; };
/** Puertas a otras pantallas, cada una con lo que hay adentro. */
const exploraDe = (t, l) => `<nav class="explora" aria-label="${t}">${l.map(([r, n, d]) => `<a href="#/${r}"><b>${n}</b><small>${d}</small></a>`).join('')}</nav>`;
const filaIr = (r, t, d) => `<a class="fila ir" href="#/${r}"><b>${t}</b><small>${d}</small></a>`;
const atajos = () => `<nav class="atajos" aria-label="Atajos"><a href="#/karaoke">${icono('voz')}<b>Karaoke</b></a><a href="#/juegos">${icono('jugar')}<b>Juegos</b></a><a href="#/auto">${icono('fundir')}<b>DJ automático</b></a><a href="#/calma">${icono('calma')}<b>Calma</b></a><a href="#/carro">${icono('carro')}<b>Modo carro</b></a><a href="#/mando">${icono('cuadritos')}<b>Tus apps</b></a></nav><p class="todo-hay"><a class="ver" href="#/buscar">Todo lo que puedes hacer</a></p>`;
/** Siempre a la mano: cambiar el diseño es parte de usar la app, no un aviso que se cierra. */
const disenos = () => `<section class="disenos"><div class="cab chica"><h2>Diseños</h2><a class="ver" href="#/estetica">Más opciones</a></div>${filaEsteticas()}</section>`;
const entradaCorte = () => '<a class="al-corte" href="#/corte"><span aria-hidden="true"><i class="f-original"></i><i class="f-video"></i><i class="f-reedicion"></i><i class="f-envivo"></i><i class="f-colaboracion"></i></span><b>El Corte</b><small>Baja por tu música, capa por capa</small></a>';

const sonandoAhora = () => { const p = actual(); return p ? obraDePista(p) : ''; };
const filaBib = (g, i) => { const o = todasLasObras().get(g.k); return `<li class="fila"${ob_(g.k)}${g.k === sonandoAhora() ? ' data-suena' : ''}><button type="button" class="toca" data-a="tocar-bib" data-i="${i}">${portada(g.k, artePista(g.pistas[0]))}<span class="txt"><strong>${esc(g.titulo)}</strong><small>${[esc(g.artista), o?.n ? veces(o.n) : ''].filter(Boolean).join(' · ') || 'Sin artista'}</small></span></button><a class="ic" href="${ruta('cancion', g.k)}" aria-label="Información de ${esc(g.titulo)}">${icono('info')}</a>${soloIcono('menu', 'puntos', `Opciones de ${g.titulo}`, { k: g.k })}</li>`; };

/** Lista que se ve ahora en la biblioteca; app.js la usa como cola. */
export function listaVisible() {
  const { lista, mapa } = gruposBib(); const q = llave(S.busqueda || '');
  let l = S.filtroBib === 'gustan' ? Object.keys(S.ajustes.gustan).map((k) => mapa.get(k)).filter(Boolean) : lista;
  if (q && S.busqueda.trim()) l = l.filter((g) => llave(`${g.titulo} ${g.artista} ${g.pistas.map((p) => p.al).join(' ')}`).includes(q));
  return l;
}
/** Lo que otras partes de la app ponen en la biblioteca. */
export const APORTA = { listas: () => '', sinArchivo: () => false, genero: (id) => id };
export function vBiblioteca() {
  return `<header class="cab"><h1>Biblioteca</h1>${ES_ANDROID ? boton('recibir', 'Traer por wifi', { ic: 'bajar', clase: 'leve' }) + boton('permiso-audio', 'Actualizar', { clase: 'leve' }) : `${boton('elegir-audio', 'Agregar', { ic: 'mas' })}${soloIcono('elegir-carpeta', 'carpeta', 'Agregar una carpeta')}`}</header>
  <label class="buscar">${icono('lupa')}<input id="busca" type="search" placeholder="Canción, artista o álbum" value="${esc(S.busqueda)}" autocomplete="off" enterkeyhint="search"><span class="oculto">Buscar</span></label>
  <div class="pestanas" role="group" aria-label="Ver por">${[['canciones', 'Canciones'], ['artistas', 'Artistas'], ['albumes', 'Álbumes'], ['listas', 'Listas'], ['gustan', 'Me gusta']].map(([k, n]) => `<button type="button" data-a="filtro" data-f="${k}" aria-pressed="${S.filtroBib === k}">${n}</button>`).join('')}</div><div id="resultados">${vResultados()}</div>`;
}
export function vResultados() {
  const { lista, mapa } = gruposBib(); const q = S.busqueda.trim() ? llave(S.busqueda) : '';
  const enLinea = q && S.ajustes.enLinea ? `<section class="catalogo"><h2>En el catálogo mundial</h2><div id="tienda">${boton('buscar-tienda', `Buscar «${esc(S.busqueda.trim())}»`, { ic: 'lupa' })}</div></section>` : '';
  if (S.filtroBib === 'listas') {
    return `${APORTA.listas()}<h2>Se arman solas</h2><ul class="mezclas">${Object.entries(MEZCLAS).map(([id, m]) => { const ks = mezcla(id, todasLasObras(), lista.map((g) => g.k)); return ks.length ? `<li><a href="${ruta('mezcla', id)}"><span class="abanico">${ks.slice(0, 4).map((k) => portada(k, arteObra(k))).join('')}</span><strong>${m.n}</strong><small>${m.d}</small></a></li>` : ''; }).join('') || '<li class="nota">Aparecen cuando tengas algunas escuchas.</li>'}</ul>${filaIr('deseos', 'Por oír', porOir())}<h2>Tuyas</h2><p class="acciones">${boton('nueva-lista', 'Nueva lista', { ic: 'mas' })}${boton('traer-lista', 'Traer de otra app', { ic: 'bajar', clase: 'leve' })}</p><ul class="lista">${listasOrdenadas().map((l) => `<li class="fila"><a href="${ruta('lista', l.id)}">${portada(l.id)}<span class="txt"><strong>${esc(l.n)}</strong><small>${plural(l.ks.length, 'canción', 'canciones')}</small></span></a></li>`).join('') || '<li class="nota">Todavía no hay listas.</li>'}</ul>`;
  }
  if (S.filtroBib === 'artistas' || S.filtroBib === 'albumes') {
    const m = new Map(); const esArt = S.filtroBib === 'artistas';
    for (const g of lista) for (const p of esArt ? [g.pistas[0]] : g.pistas) { const n = esArt ? g.artista || 'Sin artista' : p.al || 'Sin álbum'; if (q && !llave(`${n} ${g.artista}`).includes(q)) continue; const k = llave(n); let x = m.get(k); if (!x) m.set(k, x = { n, s: esArt ? '' : g.artista, c: new Set(), p }); x.c.add(g.k); }
    if (!m.size) return '<p class="nota">Nada por aquí todavía.</p>';
    return larga([...m].sort((a, b) => a[1].n.localeCompare(b[1].n, 'es')), ([k, x]) => `<li><a href="${ruta(esArt ? 'artista-bib' : 'album-bib', k)}">${portada(x.n, artePista(x.p))}<strong>${esc(x.n)}</strong><small>${x.s ? `${esc(x.s)} · ` : ''}${plural(x.c.size, 'canción', 'canciones')}</small></a></li>`, { clase: 'rejilla', letra: q ? null : ([, x]) => x.n });
  }
  const l = listaVisible();
  const escuchadas = q ? porEscuchas(todasLasObras()).filter((o) => !mapa.has(o.k) && llave(`${o.titulo} ${o.artista}`).includes(q)).slice(0, 30) : [];
  if (!lista.length && !q) return `<section class="vacio"><cara-de quien="rebobina"></cara-de><h2>${S.filtroBib === 'gustan' ? 'Marca canciones con el corazón' : 'Aún no hay música aquí'}</h2><p>${ES_ANDROID ? 'Dale permiso a Like Music para leer los audios del celular.' : 'Agrega archivos MP3, M4A, FLAC, OGG o WAV. En Chrome y Edge de computador también puedes elegir una carpeta entera.'}</p><p class="acciones">${S.filtroBib === 'gustan' && lista.length ? '' : ES_ANDROID ? boton('permiso-audio', 'Leer mi música', { clase: 'principal' }) : boton('elegir-audio', 'Agregar música', { clase: 'principal', ic: 'mas' })}${boton('radio-para-mi', 'Poner la radio', { ic: 'radio' })}</p></section>`;
  return `${l.length ? `<p class="acciones">${boton('tocar-todo', 'Reproducir', { ic: 'play', clase: 'principal' })}${boton('azar-todo', 'Al azar', { ic: 'azar' })}${l.length > 60 && l.some((g) => g.k === sonandoAhora()) ? boton('ir-a-suena', 'Ir a la que suena', { clase: 'leve' }) : ''}</p><p class="cuantas"><small>${plural(l.length, 'canción', 'canciones')}</small>${l.length > 1 && !ES_TV ? boton('varias', 'Escoger varias', { clase: 'leve' }) : ''}</p>` : ''}${l.length ? larga(l, filaBib, { letra: q || S.filtroBib !== 'canciones' ? null : (g) => g.titulo }) : escuchadas.length ? '' : `<p class="nota">${S.filtroBib === 'gustan' && !q ? 'Las canciones con corazón que tengas en archivos salen aquí.' : 'No hay archivos con ese nombre.'}</p>`}
  ${escuchadas.length ? `<h2>En tus escuchas</h2><ul class="lista">${escuchadas.map((o) => filaObra(o)).join('')}</ul>` : ''}${enLinea}`;
}
export const filaGrupo = (g, tipo, k, extra = '') => `<li class="fila"${ob_(g.k)}>${g.pistas.length ? `<button type="button" class="toca" data-a="tocar-grupo" data-tipo="${tipo}" data-k="${esc(k)}" data-de="${esc(g.k)}">` : `<a href="${ruta('cancion', g.k)}">`}${portada(g.k, arteObra(g.k))}<span class="txt"><strong>${esc(g.titulo)}</strong><small>${[esc(g.artista), g.pistas.length ? '' : 'sin archivo aquí'].filter(Boolean).join(' · ')}</small></span>${g.pistas.length ? '</button>' : '</a>'}<a class="ic" href="${ruta('cancion', g.k)}" aria-label="Información de ${esc(g.titulo)}">${icono('info')}</a>${extra}</li>`;
export const grupoBib = (tipo, k) => gruposBib().lista.filter((g) => (tipo === 'artista-bib' ? llave(g.artista || 'Sin artista') === k : g.pistas.some((p) => llave(p.al || 'Sin álbum') === k)));
/** Tus listas, de la A a la Z. */
export const listasOrdenadas = () => [...S.ajustes.listas].sort((a, b) => a.n.localeCompare(b.n, undefined, { sensitivity: 'base', numeric: true }));
const ORDENES = [['', 'Como está'], ['az', 'De la A a la Z'], ['ar', 'Por artista'], ['mas', 'Más oídas'], ['menos', 'Menos oídas']];
/** Las canciones de una lista, buscadas y ordenadas. La lista guardada no cambia. */
export function ordenarG(l, conBusca = true) {
  const q = conBusca ? llave(S.buscaGrupo || '') : ''; const r = q ? l.filter((g) => llave(`${g.titulo} ${g.artista}`).includes(q)) : l; const o = S.ajustes.ordenG; if (!o) return r; const n = (g) => todasLasObras().get(g.k)?.n || 0; const t = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
  return [...r].sort(o === 'az' ? (a, b) => t(a.titulo, b.titulo) : o === 'ar' ? (a, b) => t(a.artista || '~', b.artista || '~') || t(a.titulo, b.titulo) : o === 'mas' ? (a, b) => n(b) - n(a) : (a, b) => n(a) - n(b));
}
export function vGrupo(tipo, k, ordena = false) {
  const l = tipo === 'lista' ? null : grupoBib(tipo, k);
  const li = tipo === 'lista' ? S.ajustes.listas.find((x) => x.id === k) : null;
  if (tipo === 'lista' && !li) return '<section class="vacio"><cara-de quien="rebobina"></cara-de><h1>Esta lista ya no existe</h1></section>';
  const nombre = li ? li.n : tipo === 'artista-bib' ? l[0]?.artista || 'Sin artista' : l[0]?.pistas.find((p) => llave(p.al || 'Sin álbum') === k)?.al || 'Sin álbum';
  const filas = li ? li.ks.map((x) => gruposBib().mapa.get(x) || (() => { const o = todasLasObras().get(x); const y = o ? null : suelta(x); return { k: x, titulo: o?.titulo || y?.ti || x.split('|')[1], artista: o?.artista || y?.ar || '', pistas: [] }; })()) : l;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(nombre || '')}</h1>${li ? ordena ? boton('lista-ordenar', 'Listo', { clase: 'principal' }) : soloIcono('menu-lista', 'puntos', `Opciones de ${nombre}`, { id: k }) : ''}</header>${ordena ? '<p class="nota">Arrastra cada canción de las rayitas. Con teclado, usa las flechas.</p>' : ''}${filas.length > 5 && !ordena ? `<div class="orden-l"><label class="buscar">${icono('lupa')}<input id="busca-grupo" type="search" placeholder="Buscar aquí" aria-label="Buscar en ${esc(nombre || '')}" value="${esc(S.buscaGrupo || '')}"></label><label class="oculto" for="orden-g">Orden</label><select id="orden-g" data-c="ordenG">${ORDENES.map(([v, n]) => `<option value="${v}"${v === (S.ajustes.ordenG || '') ? ' selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}${filas.length && !ordena ? `<p class="acciones">${filas.some((g) => g.pistas.length) || APORTA.sinArchivo() ? boton('tocar-grupo', 'Reproducir', { ic: 'play', clase: 'principal', d: { tipo, k } }) : ''}${filas.length > 1 && !ES_TV ? boton('varias', 'Escoger varias', { clase: 'leve' }) : ''}${tipo === 'artista-bib' ? `<a class="btn" href="${ruta('artista', filas[0].k.split('|')[0])}">Ver métricas</a>` : ''}</p>` : ''}
  ${filas.length ? larga(ordenarG(filas), (g) => filaGrupo(g, tipo, k, ordena ? `<button type="button" class="ic asa" data-asa aria-label="Mover ${esc(g.titulo)}">${icono('rayas')}</button>` : li ? soloIcono('quitar-de-lista', 'cerrar', `Quitar ${g.titulo}`, { id: k, k: g.k }) : '')) : '<p class="nota">Lista vacía. Desliza una canción hacia la izquierda, donde la veas, y escoge esta lista.</p>'}`;
}

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const HORAS = [...Array(24)].map((_, h) => horaDe(h));
const fuenteVista = (fs) => (fs.some(([f]) => f === S.fuente) ? S.fuente : '');
const filaFuentes = (fs, de) => (fs.length > 1 ? `<div class="corrida fuentes" role="group" aria-label="De qué app">${[['', 'Todas'], ...fs.map(([f]) => [f, nombreFuente(f)])].map(([f, n]) => `<button type="button" data-a="fuente" data-f="${esc(f)}" aria-pressed="${f === de}">${esc(n)}</button>`).join('')}</div>` : '');
/** Todas las canciones del periodo, de la más oída a la menos. */
export function vTodas() {
  const fs = fuentesOidas(); const de = fuenteVista(fs); const { resumen: r } = datos(undefined, de);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Tus canciones</h1></header>${periodo()}${filaFuentes(fs, de)}${r.lista.length ? larga(r.lista, filaObra, { tag: 'ol' }) : '<p class="nota">Sin escuchas en este periodo</p>'}`;
}
export function vMetricas() {
  const fs = fuentesOidas(); const de = fuenteVista(fs); const { resumen: r } = datos(undefined, de); const cuales = filaFuentes(fs, de);
  const cab = (x = '') => `<header class="cab"><h1>Tu música</h1>${x}<a class="btn" href="#/puentes">${icono('puentes')}Ajustes</a></header>`; if (!r.n) return `${cab()}${periodo()}${cuales}<section class="vacio"><cara-de quien="rebobina"></cara-de><h2>Sin escuchas en este periodo</h2><p>Cuando suene música, aquí verás qué escuchas, cuándo, desde dónde y en qué versión.</p><a class="btn" href="#/puentes">Conectar mi música</a></section>`;
  const h = hallazgos(r); const v = r.lista.filter((o) => o.versiones.length > 1).length;
  return `${cab(soloIcono('compartir-resumen', 'compartir', 'Compartir'))}${periodo()}${cuales}${de ? `<h2 class="cual">Tus canciones de ${esc(nombreFuente(de))}</h2>` : ''}
  ${cifras(r, [['Escuchas', num(r.n), 'n'], ['Tiempo', duracionLarga(r.ms), 'ms'], ['Canciones', num(r.canciones), 'canciones'], ['Con varias versiones', num(v)], ['Artistas', num(r.artistas.length)], ['Mejor racha', plural(r.racha, 'día', 'días')]], '', de)}
  ${exploraDe('Explora tu música', [['corte', 'El Corte', 'Tu música, capa por capa'], ['galeria', 'Galería', 'Retratos de lo que oyes'], ['calendario', 'Calendario', 'Qué sonó cada día'], ['espejo', 'El espejo', 'Tu manera de escuchar'], ['mapa', 'Géneros', 'De dónde viene lo que oyes'], ['amigos', 'Gustos en común', 'Compárate con alguien'], ['resumenes', 'Resúmenes', 'Los de cada app, juntos'], ['trivia', 'Trivia', 'Preguntas sobre tu música'], ['cuenta', 'Tu cuenta', 'Tu historia en otros equipos']])}
  ${r.sinDur ? `<p class="nota">${plural(r.sinDur, 'escucha no trae', 'escuchas no traen')} duración: suman en veces, no en tiempo.</p>` : ''}
  ${h.length ? `<section><h2>Lo que no se ve a simple vista</h2><ul class="hallazgos">${h.map((x) => `<li><a href="${ruta('cancion', x.k)}"><strong>${esc(x.t)}</strong><span>${esc(x.d)}</span></a></li>`).join('')}</ul></section>` : ''}
  <div class="dos"><section><h2>Canciones</h2><ol class="lista">${r.lista.slice(0, 20).map((o, i) => filaObra(o, i)).join('')}</ol>${r.lista.length > 20 ? `<a class="btn" href="#/todas">Ver las ${num(r.lista.length)}</a>` : ''}</section>
  <div><section>${barras([...r.familias].sort((a, b) => b[1] - a[1]).map(([f, n]) => ({ t: FAMILIAS[f], n, f })), { titulo: 'Qué versiones prefieres', color: (x) => `f-${x.f}` })}</section>
  ${de ? '' : `<section>${barras([...r.fuentes].sort((a, b) => b[1] - a[1]).map(([f, n]) => ({ t: nombreFuente(f), n })), { titulo: 'Dónde escuchas' })}</section>`}
  <section>${columnas(r.horas, HORAS, { titulo: 'A qué hora', cada: 6 })}</section><section>${columnas(r.semana, DIAS, { titulo: 'Qué días', cortas: DIAS.map((d) => d.slice(0, 3)) })}</section>
  ${r.decadas.size ? `<section>${barras([...r.decadas].sort((a, b) => a[0] - b[0]).map(([d, n]) => ({ t: `Años ${d}`, n })), { titulo: 'De qué época es tu música' })}</section>` : ''}
  <section><h2>Artistas</h2><ol class="lista simple">${r.artistas.slice(0, 10).map((a, i) => `<li class="fila"><a href="${ruta('artista', a.k)}"><b class="puesto">${i + 1}</b><span class="txt"><strong>${esc(a.nombre)}</strong><small>${plural(a.canciones, 'canción', 'canciones')}</small></span><span class="cuenta"><b>${num(a.n)}</b></span></a></li>`).join('')}</ol></section>
  ${r.albumes.length ? `<section><h2>Álbumes</h2><ol class="lista simple">${r.albumes.slice(0, 10).map((a, i) => `<li class="fila"><span class="quieta"><b class="puesto">${i + 1}</b><span class="txt"><strong>${esc(a.titulo)}</strong><small>${esc(a.artista)}</small></span><span class="cuenta"><b>${num(a.n)}</b></span></span></li>`).join('')}</ol></section>` : ''}</div></div>`;
}
export function vArtista(ka, comoSeLlama = '') {
  const suyas = S.escuchas.filter((e) => obraDe(e).split('|')[0] === ka); const obras = new Map([...todasLasObras()].filter(([k]) => k.split('|')[0] === ka)); const r = resumir(suyas, obras, S.catalogo);
  const nombre = r.lista[0]?.artista || comoSeLlama || ka;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(nombre)}</h1></header>${S.ajustes.enLinea ? `<p class="acciones">${puedeAqui('youtube') ? boton('oir-artista', 'Poner su música', { ic: 'play', clase: 'principal', d: { ar: nombre } }) : ''}<a class="btn" href="${ruta('arbol', nombre)}">${icono('lupa')}Conciertos, discos y raíces</a><a class="btn" href="${ruta('barrio', nombre)}">${icono('puerta')}Quién vive cerca</a></p>` : ''}<dl class="cifras"><div><dt>Escuchas</dt><dd>${num(r.n)}</dd></div><div><dt>Tiempo</dt><dd>${duracionLarga(r.ms)}</dd></div><div><dt>Canciones</dt><dd>${num(r.canciones)}</dd></div><div><dt>Versiones</dt><dd>${num(r.versiones)}</dd></div></dl><div class="dos"><section><h2>Tus canciones</h2>${larga(r.lista, filaObra, { tag: 'ol' })}</section><section>${columnas(r.horas, HORAS, { titulo: 'A qué hora', cada: 6 })}${barras([...r.fuentes].map(([f, n]) => ({ t: nombreFuente(f), n })), { titulo: 'Dónde' })}</section></div>`;
}

/** Nombre de una canción que todavía no se ha oído: viene del catálogo o de «Por oír». */
export const suelta = (k) => { const d = S.ajustes.deseos[k]; const n = S.ajustes.nombresL?.[k]; return S.vistaSuelta?.k === k ? S.vistaSuelta : d ? { k, ti: d[1], ar: d[2] } : n ? { k, ti: n[0], ar: n[1] } : null; };
export function vCancion(k, pestana = 'metricas', cultura = '') {
  const o = todasLasObras().get(k); const cat = S.catalogo[k]; const p = pistasDe(k); const g = gruposBib().mapa.get(k); const x = suelta(k);
  const titulo = o?.titulo || g?.titulo || x?.ti || k.split('|')[1]; const artista = o?.artista || g?.artista || x?.ar || '';
  const anio = cat?.anio;
  return `<header class="cab sobre-arte">${soloIcono('volver', 'atras', 'Volver')}<span class="aire"></span>${soloIcono('gusta', S.ajustes.gustan[k] ? 'gustado' : 'gusta', S.ajustes.gustan[k] ? 'Quitar de Me gusta' : 'Me gusta', { k }, S.ajustes.gustan[k] ? 'activo' : '')}${soloIcono('compartir', 'compartir', 'Compartir', { k })}${soloIcono('menu', 'puntos', 'Más opciones', { k })}</header>
  <section class="ficha">${portada(k, arteObra(k, 1200), 'grande')}<div><h1>${esc(titulo)}</h1><p class="quien">${artista ? `<a href="${ruta('artista', k.split('|')[0])}">${esc(artista)}</a>` : boton('corregir', 'Escribir quién la canta', { clase: 'leve', d: { k } })}${anio ? ` · ${anio}${cat.aprox ? ' (aprox.)' : ''}` : ''}</p>
  <p class="acciones">${p.length ? boton('tocar-obra', 'Reproducir', { ic: 'play', clase: 'principal', d: { k } }) + boton('cantar', 'Karaoke', { ic: 'voz', d: { k } }) : ''}${SERVICIOS[S.ajustes.casa]?.url || puedeAqui('youtube') ? boton('escuchar', puedeAqui(S.ajustes.casa || 'youtube') ? 'Escuchar' : `Abrir en ${SERVICIOS[S.ajustes.casa].n}`, { ic: puedeAqui(S.ajustes.casa || 'youtube') ? 'play' : 'afuera', d: { k }, clase: p.length ? '' : 'principal' }) + (puedeAqui('youtube') ? '' : boton('otros-servicios', 'Otra app', { d: { k }, clase: 'leve' })) : boton('otros-servicios', 'Abrir en otra app', { ic: 'afuera', d: { k }, clase: p.length ? '' : 'principal' })}<a class="btn" href="${ruta('video', k)}">${icono('video')}Ver el video</a>${S.ajustes.enLinea ? `<a class="btn" href="${ruta('arbol', `${titulo} ${artista}`.trim())}">${icono('lupa')}Ediciones, conciertos y raíces</a>` : ''}</p></div></section>
  <div class="pestanas" role="group" aria-label="Sección"><button type="button" data-a="pestana" data-p="metricas" aria-pressed="${pestana === 'metricas'}">Tus escuchas</button><button type="button" data-a="pestana" data-p="info" aria-pressed="${pestana === 'info'}">${icono('info')} Información</button></div>
  ${pestana === 'info' ? infoCancion(k, titulo, cat, o, artista) + cultura : metricasCancion(o, k, p)}`;
}
/** Quién va ganando en los cara a cara de esta canción. */
const marcador = (k) => { const l = Object.values(S.ajustes.duelos[k] || {}).sort((a, b) => b.n - a.n); return l.length ? `<div><dt>Cara a cara</dt><dd>${l.map((x) => `${esc(x.t)}: ${num(x.n)}`).join('<br>')}</dd></div>` : ''; };
export const notasDe = (k) => Object.entries(S.ajustes.notas).filter(([x]) => seguirUnion(x, S.ajustes.uniones) === k).flatMap(([x, l]) => l.map((n) => ({ ...n, k: x }))).sort((a, b) => b.t - a.t);
const recuerdos = (k) => `<section class="recuerdos"><h2>Recuerdos</h2><ul>${notasDe(k).map((x) => `<li><div><p>${esc(x.x)}</p><small>${fechaLarga(x.t)}</small></div>${soloIcono('borrar-nota', 'cerrar', 'Borrar este recuerdo', { k: x.k, t: x.t })}</li>`).join('')}</ul><form data-f="nota" data-k="${esc(k)}" class="enlinea"><label class="oculto" for="nota">Recuerdo</label><input id="nota" name="x" placeholder="¿Qué te trae esta canción?" maxlength="240" required autocomplete="off"><button>Guardar</button></form></section>`;
function metricasCancion(o, k, p) {
  const archivos = p.length ? `<section><h2>En tus archivos</h2><ul class="lista simple">${p.map((x) => { const a = analizar({ ti: x.ti, ar: x.ar, al: x.al, f: 'local' }); return `<li class="fila"><button type="button" class="toca" data-a="tocar-pista" data-id="${esc(x.id)}"><i class="punto f-${familiaDe(a.tipo)}"></i><span class="txt"><strong>${esc(TIPOS[a.tipo].nombre)}</strong><small>${esc(x.al || x.ti)}</small></span>${x.dur ? `<small class="cuando">${reloj(x.dur)}</small>` : ''}</button></li>`; }).join('')}</ul>${p.length > 1 ? `<p class="acciones"><a class="btn" href="${ruta('versus', k)}">${icono('caras')}Cara a cara</a></p>` : ''}</section>` : '';
  if (!o?.n) return `<section class="vacio"><cara-de quien="rebobina"></cara-de><h2>Todavía no la has escuchado</h2><p>Cuando suene 30 segundos o más, empieza la cuenta.</p></section>${archivos}${recuerdos(k)}`;
  const max = o.versiones[0].n; const [dia, nd] = [...o.dias].sort((a, b) => b[1] - a[1])[0]; const hora = o.horas.indexOf(Math.max(...o.horas));
  const ult = S.escuchas.filter((e) => obraDe(e) === k).slice(-8).reverse();
  return `<section class="heroe chico">${frase(o, false)}${fraseVersion(o)}</section>
  <div class="dos"><section><h2>${plural(o.versiones.length, 'versión', 'versiones')}</h2><ul class="versiones">${o.versiones.map((v) => `<li><div><strong>${esc(describir(v))}</strong><small>${[...v.fuentes.keys()].map((f) => esc(nombreFuente(f))).join(', ')}${v.ms ? ` · ${duracionLarga(v.ms)}` : ''}${v.supuesto ? ' · álbum deducido del catálogo' : ''}</small><span class="pista"><i class="f-${familiaDe(v.tipo)}" style="width:${(v.n / max) * 100}%"></i></span></div><b>${num(v.n)}</b></li>`).join('')}</ul>${archivos}</section>
  <div><section><h2>Tu historia con ella</h2><dl class="historia"><div><dt>Primera vez</dt><dd>${fechaLarga(o.primera)}</dd></div><div><dt>Última vez</dt><dd>${haceCuanto(o.ultima)}</dd></div>${o.ms ? `<div><dt>Tiempo juntos</dt><dd>${duracionLarga(o.ms)}</dd></div>` : ''}<div><dt>Día récord</dt><dd>${fechaLarga(fechaDeClave(dia))}: ${veces(nd)}</dd></div><div><dt>Tu hora para ella</dt><dd>${HORAS[hora]}</dd></div>${o.saltos ? `<div><dt>La saltaste</dt><dd>${veces(o.saltos)}</dd></div>` : ''}${marcador(k)}</dl></section>${recuerdos(k)}
  <section><h2>Últimas escuchas</h2><ul class="lista simple">${ult.map((e) => `<li class="fila"><span class="quieta"><i class="punto f-${familiaDe(analizar(e).tipo)}"></i><span class="txt"><strong>${esc(TIPOS[analizar(e).tipo].nombre)}${e.s ? ' (saltada)' : ''}</strong><small>${esc(nombreFuente(e.f))}</small></span><small class="cuando">${haceCuanto(e.t)}</small></span>${soloIcono('borrar-escucha', 'cerrar', 'Borrar esta escucha', { id: e.id })}</li>`).join('')}</ul></section></div></div>`;
}
const NOMBRE_ED = { original: 'Álbum', sencillo: 'Sencillo', recopilatorio: 'Recopilatorio', envivo: 'En vivo', deluxe: 'Edición especial', remaster: 'Remasterización', banda: 'Banda sonora' };
function infoCancion(k, titulo, cat, o, artista) {
  if (S.buscandoInfo === k) return '<section class="vacio" aria-live="polite"><cara-de quien="rebobina"></cara-de><h2>Buscando en los catálogos…</h2><p>MusicBrainz y Wikipedia responden de a poco. Tarda unos segundos.</p></section>';
  if (!S.ajustes.enLinea) return '<section class="vacio"><cara-de quien="rebobina"></cara-de><h2>La información está apagada</h2><p>Enciende «Reconocer canciones en línea» en Ajustes para ver datos y ediciones.</p></section>';
  if (!cat || (cat.falta && !cat.wiki)) return `<section class="vacio"><cara-de quien="rebobina"></cara-de><h2>${cat ? 'No la encontramos' : 'No se pudo consultar'}</h2><p>${cat ? 'Revisa el título y el artista: a veces vienen mal escritos en el archivo o en el video.' : 'Revisa tu conexión y vuelve a intentar.'}</p><p class="acciones">${boton('reintentar-info', 'Buscar otra vez', { d: { k } })}${boton('corregir', 'Corregir nombre', { d: { k } })}</p></section>`;
  const col = coleccion(o, cat); const w = cat.wiki; const ed = cat.ediciones || []; const cu = {}; for (const e of ed) cu[e.k] = (cu[e.k] || 0) + 1;
  const datosCat = [
    cat.original && `Salió por primera vez en ${cat.anio || cat.original.a}${cat.original.k === 'sencillo' ? ' como sencillo' : `, y su álbum original es «${cat.original.t}» (${cat.original.a})`}.`,
    cat.dur && `Dura ${reloj(cat.dur)}.`, cat.generos?.length && `Género: ${cat.generos.join(', ')}.`,
  ].filter(Boolean);
  const ocultos = [cat.grabaciones > 1 && `MusicBrainz tiene registradas al menos ${num(cat.grabaciones)} grabaciones de esta canción por el mismo artista.`, ed.length > 3 && `Aparece en ${ed.length >= 80 ? 'más de 80' : num(ed.length)} lanzamientos distintos${cu.recopilatorio ? `; ${num(cu.recopilatorio)} son recopilatorios` : ''}${cu.envivo ? ` y ${num(cu.envivo)} en vivo` : ''}.`].filter(Boolean);
  return `<div class="dos"><div><section><h2>Lo que casi todos saben</h2>${w?.sabido ? `<p class="lectura"${w.idioma !== IDIOMA ? ` lang="${w.idioma}"` : ''}>${esc(w.sabido)}</p>` : ''}${datosCat.map((x) => `<p class="lectura">${esc(x)}</p>`).join('')}</section>
  <section class="raro"><h2>Lo poco conocido</h2>${(w?.raros || []).length || ocultos.length ? `<ul>${(w?.raros || []).map((x) => `<li${w.idioma !== IDIOMA ? ` lang="${w.idioma}"` : ''}>${esc(x.t)}<small>${esc(x.s)}</small></li>`).join('')}${ocultos.map((x) => `<li>${esc(x)}<small>Catálogo</small></li>`).join('')}</ul>` : '<p class="nota">No hay datos escondidos sobre esta canción todavía.</p>'}
  <p class="nota">${w ? `Texto de <a href="${esc(w.url)}" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0)${w.idioma !== IDIOMA ? ', solo disponible en inglés' : ''}, escogido automáticamente. ` : ''}Ediciones: MusicBrainz.</p></section></div>
  <section><h2>Tu colección de ediciones</h2>${ed.length ? `<p class="entrada">Has escuchado <strong>${num(col.oidas)}</strong> de ${num(col.lista.length)}.${col.oidas < col.lista.length ? ' Toca una que te falte para buscarla.' : ' Están todas.'}</p><ol class="ediciones">${col.lista.slice(0, 40).map((e) => `<li class="${e.n ? 'oida' : ''}"><b>${e.a || '—'}</b>${e.n ? '<span>' : `<button type="button" data-a="otros-servicios" data-k="${esc(k)}" data-t="${esc(`${titulo} ${artista} ${e.t}`)}">`}<strong>${esc(e.t)}</strong><small>${NOMBRE_ED[e.k] || 'Álbum'}${e.v ? ', varios artistas' : ''}${e.n ? ` · escuchada ${veces(e.n)}` : ''}</small>${e.n ? '</span>' : '</button>'}</li>`).join('')}</ol>` : '<p class="nota">El catálogo no lista ediciones.</p>'}<p class="acciones">${boton('reintentar-info', 'Actualizar', { clase: 'leve', d: { k } })}</p></section></div>`;
}

/** Cada marca esconde en otro lado el permiso para seguir en segundo plano. */
const DONDE_BATERIA = [[/samsung/i, 'En Samsung: Batería, «Límites de uso en segundo plano», «Apps que nunca se suspenden», y agrega Like Music.'], [/xiaomi|redmi|poco/i, 'En Xiaomi, Redmi y Poco: en la información de la app activa «Inicio automático» y en «Ahorro de batería» escoge «Sin restricciones».'], [/huawei|honor/i, 'En Huawei y Honor: Batería, «Inicio de aplicaciones», Like Music en «Administrar manualmente», con las tres opciones activas.'], [/oppo|realme|oneplus/i, 'En Oppo, Realme y OnePlus: en la información de la app, «Uso de la batería», activa «Permitir actividad en segundo plano».'], [/vivo|iqoo/i, 'En Vivo: Batería, «Consumo alto en segundo plano», y activa Like Music.']];
const pasoBateria = () => DONDE_BATERIA.find(([m]) => m.test(S.permisos.marca || ''))?.[1] || 'En la información de la app, entra a «Batería» y escoge «Sin restricciones».';
/** Android cerró la app mientras sonaba: se dice una vez, con el arreglo a la mano. */
export const vCortada = () => (ES_ANDROID && S.permisos.corte > (S.ajustes.corteVisto || 0) ? `<section class="bloque corte" role="status"><h2>El celular cortó la música</h2><p>Cerró Like Music mientras sonaba, para ahorrar batería. Con el permiso de seguir en segundo plano no debería repetirse.</p><p class="nota">${pasoBateria()}</p><p class="acciones">${boton('info-app', 'Abrir información de la app', { clase: 'principal' })}${boton('bateria', 'Ver el ahorro de batería')}${boton('corte-visto', 'Ya lo hice', { clase: 'leve' })}</p></section>` : '');
/** Lo que se hace con una canción: cinco puertas a la vista y el resto a un toque. Las mismas suene donde suene. */
export const cabos = () => `<nav class="cabos" aria-label="De esta canción"><a href="#/letra">${icono('letra')}<b>Letra</b></a><a href="#/karaoke">${icono('voz')}<b>Karaoke</b></a><a href="#/cine">${icono('escena')}<b>Cine</b></a><button type="button" data-a="jugar">${icono('jugar')}<b>Jugar</b></button><a href="#/sonido">${icono('sonido')}<b>Sonido</b></a><button type="button" data-a="mas-cancion">${icono('puntos')}<b>Más</b></button></nav>`;
/** Lo que abre «Más». f: lo que suena, venga de donde venga. */
export function vMasCancion(f, conPantalla) {
  const va = (h, ic, t, d) => `<li class="fila"><a href="${h}"><i class="hace">${icono(ic)}</i><span class="txt"><strong>${t}</strong><small>${d}</small></span></a></li>`; const si = (a, ic, t, d, on) => `<li class="fila"><button type="button" class="toca" data-a="${a}"${on === undefined ? '' : ` aria-pressed="${on}"`}><i class="hace">${icono(ic)}</i><span class="txt"><strong>${t}</strong><small>${d}</small></span>${on === undefined ? '' : `<small class="cuando">${on ? 'Encendido' : 'Apagado'}</small>`}</button></li>`;
  return `<ul class="lista simple mas-c">${f.tipo === 'radio' ? '' : va('#/atril', 'letra', 'Atril', 'Los acordes, la partitura y tocar con ella')}${va('#/siente', 'sentir', 'Qué siente', 'Su sentimiento, parte por parte')}${conPantalla ? '' : va(ruta('video', f.k), 'video', 'Ver el video', 'El de YouTube, aquí mismo')}${va(`#/escena/${S.ajustes.escena || 'vinilo'}`, 'luces', 'Escenas', 'Entra a la música')}${S.ajustes.enLinea && f.p?.ar ? va(ruta('barrio', f.p.ar), 'puerta', 'Quién vive cerca', 'Artistas parecidos que quizá no has oído') : ''}${va('#/temas', 'caras', 'Temas', 'Vinilo, casete, cubo y once más')}${f.tipo === 'local' ? si('mezcla-sola', 'fundir', 'DJ automático', 'Une esta canción con la que sigue', !!S.ajustes.funde?.si) : ''}${si('locutor', 'voz', 'Locutor', 'Una voz presenta lo que suena', !!S.ajustes.locutor?.si)}${va('#/jam', 'jam', 'Jam', 'Óyela al tiempo con amigos')}${va('#/trivia/suena', 'trivia', 'Trivia', 'Preguntas de esta canción')}${si('dormir', 'luna', 'Apagar después de un rato', R.dormir > 0 ? `Se apaga en ${Math.max(1, Math.round((R.dormir - Date.now()) / 60000))} min` : 'La música se detiene sola')}${ES_ANDROID && f.tipo === 'ext' ? `<li class="fila"><button type="button" class="toca" data-a="abrir-app" data-app="${esc(f.app)}"><i class="hace">${icono('afuera')}</i><span class="txt"><strong>${esc(f.nombre)}</strong><small>Abrir la app</small></span></button></li>` : ''}</ul>`;
}
export function vSonando(radio, sigue) {
  const p = actual(); if (p?.url) return `<div class="escena" data-t="${temaR()}" style="${tonoDe(p.ti)}"><header class="cab">${soloIcono('volver', 'atras', 'Volver')}<button type="button" class="a-mano" data-a="alcance" aria-label="Buscar">${icono('lupa')}<span>Buscar</span></button><a class="ic" href="#/escena/${S.ajustes.escena || 'carretera'}" aria-label="Escenas" title="Escenas">${icono('escena')}</a><a class="btn" href="#/radio">Radio</a>${soloIcono('dormir', 'luna', 'Apagar después de un rato', {}, R.dormir ? 'activo' : '')}</header><div class="sonando" style="--v:50%;--n:50;--ini:0">${radio()}</div></div>`; if (!p) return `<section class="vacio"><cara-de quien="rebobina"></cara-de><h1>No hay nada sonando</h1><p class="acciones"><a class="btn principal" href="#/biblioteca">Ir a la biblioteca</a>${boton('radio-para-mi', 'Poner la radio', { ic: 'radio' })}</p></section>`;
  const k = obraDePista(p); const o = todasLasObras().get(k); const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); const rep = S.ajustes.repetir;
  return `<div class="escena" data-t="${temaR()}" style="${tonoDe(k)}"><header class="cab">${soloIcono('volver', 'atras', 'Volver')}<button type="button" class="a-mano" data-a="alcance" aria-label="Buscar">${icono('lupa')}<span>Buscar</span></button><a class="ic" href="#/escena/${S.ajustes.escena || 'vinilo'}" aria-label="Escenas" title="Escenas">${icono('escena')}</a>${soloIcono('dormir', 'luna', R.dormir > 0 ? `Se apaga en ${Math.max(1, Math.round((R.dormir - Date.now()) / 60000))} min` : 'Apagar después de un rato', {}, R.dormir ? 'activo' : '')}<a class="ic" href="${ruta('cancion', k)}?info" aria-label="Información">${icono('info')}</a></header>
  <div class="sonando" style="${avanceT()}"><div class="sonido"><a class="a-tema" href="#/temas" aria-label="Cambiar el tema del reproductor">${tapa(temaR(), k, arteObra(k, 1200), a.artista)}</a><div class="titulos"><div><h1${a.titulo.length > 22 ? ' class="larga"' : ''}>${esc(a.titulo)}</h1><p>${esc(a.artista)}</p></div>${soloIcono('gusta', S.ajustes.gustan[k] ? 'gustado' : 'gusta', 'Me gusta', { k }, S.ajustes.gustan[k] ? 'activo' : '')}</div>
  <p class="nota"><i class="punto f-${familiaDe(a.tipo)}"></i> ${esc(describir(a))}${o ? ` · ${veces(o.n)}` : ''}</p>${notasDe(k).length ? `<p class="evoca">«${esc(notasDe(k)[0].x)}»</p>` : ''}<p class="error" id="error">${esc(R.error)}</p>
  <div class="avance-t">${barraT(temaR(), k)}<input id="avance" type="range" min="0" max="${Math.round(R.dur) || 1}" value="${Math.round(R.pos)}" aria-label="Avance"></div><div class="tiempos"><span id="tpos">${reloj(R.pos)}</span><span id="tdur">${reloj(R.dur)}</span></div>
  <div class="mandos grandes">${soloIcono('azar', 'azar', 'Al azar', {}, S.ajustes.azar ? 'activo' : '')}${soloIcono('anterior', 'ant', 'Anterior')}${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('siguiente', 'sig', 'Siguiente')}${soloIcono('repetir', 'repetir', { no: 'Repetir: no', todo: 'Repetir todo', una: 'Repetir esta' }[rep], {}, rep !== 'no' ? `activo ${rep}` : '')}</div>${cabos()}</div>
  ${sigue('local')}</div></div>`;
}
export function vMini() {
  const p = actual(); if (!p) return '';
  if (p.url) { const c = R.radio?.ti ? R.radio : null; const k = c ? obraDe({ ti: c.ti, ar: c.ar, al: '', f: 'radio' }) : p.ti; return `<a href="#/sonando">${portada(k, c ? arteObra(k) : '')}<span class="txt"><strong>${esc(c ? c.ti : p.ti)}</strong><small>${R.error ? esc(R.error) : R.cargando ? 'Sintonizando…' : esc(c ? `${c.ar} · ${p.ti}` : p.ar)}</small></span></a>${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir')}${soloIcono('siguiente', 'sig', 'Siguiente')}`; }
  const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); const k = obraDePista(p);
  return `<i class="hilo" id="hilo" style="width:${R.dur ? (R.pos / R.dur) * 100 : 0}%"></i><a href="#/sonando">${portada(k, arteObra(k))}<span class="txt"><strong>${esc(a.titulo)}</strong><small>${R.error ? esc(R.error) : esc(a.artista)}</small></span></a>${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir')}${soloIcono('siguiente', 'sig', 'Siguiente')}`;
}

const casilla = (id, marcada, t, d, attrs = '') => `<label class="casilla"><span><strong>${t}</strong>${d ? `<small>${d}</small>` : ''}</span><input type="checkbox" data-c="${id}" ${attrs} ${marcada ? 'checked' : ''}></label>`;
export function vPuentes(resumen = '') {
  const apps = Object.entries(S.ajustes.apps);
  const vet = Object.keys(S.ajustes.vetos || {}); return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Ajustes</h1></header>${exploraDe('Ajustes', [['perfil', 'Tu perfil', 'Tu nombre, tu foto y lo que quieras contar'], ['estetica', 'Estética', 'Letras, formas y colores'], ['temas', 'Temas del reproductor', 'Vinilo, casete, cubo y once más'], ['sonido', 'Sonido', 'Ecualizador y volumen'], ['accesible', 'Accesibilidad', 'Ver, oír y tocar a tu manera'], ['mr-music', 'Mr Music', 'El guía que explica cada pantalla'], ['privacidad', 'Tus datos', 'Qué se guarda y dónde']])}${window.LM_ENLACE ? '<p class="prueba">Este enlace es una muestra y no puede salir a internet: aquí no funcionan la radio, las letras ni la información de las canciones. Tus archivos, el historial y las copias sí.</p>' : ''}<div class="dos"><div>
  ${ES_ANDROID ? `<section class="bloque"><h2>Lo que suena en este celular</h2><p>${S.permisos.oido ? 'Activo. Se anota título, artista y tiempo escuchado de cada app de música.' : 'Android lo permite con el «acceso a notificaciones». Like Music solo mira los controles de música: no lee ni guarda tus mensajes.'}</p>${boton('permiso-oido', S.permisos.oido ? 'Ver el permiso' : 'Activar', { clase: S.permisos.oido ? '' : 'principal' })}
  ${S.permisos.oido ? '' : `<details><summary>El permiso sale en gris o dice «ajuste restringido»</summary><p>Pasa en Android 13 o más con las apps instaladas desde un archivo. Primero toca «Activar» una vez. Después abre la información de la app, toca los tres puntos de arriba, elige «Permitir ajustes restringidos» y vuelve a intentar.</p>${boton('info-app', 'Abrir información de la app')}</details>`}
  ${S.permisos.ahorro === false ? '<p class="nota">Android la deja sonar sin límite en segundo plano.</p>' : `<h3>Que la música no se corte</h3><p>Android puede cerrarla para ahorrar batería. ${pasoBateria()}</p><p class="acciones">${boton('info-app', 'Abrir información de la app')}${boton('bateria', 'Evitar que el celular lo apague', { clase: 'leve' })}</p>`}${apps.length ? `<h3>Apps encontradas</h3>${apps.map(([p, a]) => casilla('app', appActiva(p), esc(a.n), '', `data-p="${esc(p)}"`)).join('')}` : ''}</section>`
    : `<section class="bloque"><h2>Lo que suena en otras páginas</h2><p>Spotify, YouTube, Deezer y SoundCloud suenan aquí adentro y se cuentan solas. No hay que instalar nada.</p><p><a href="#/navegador">Contar también otras pestañas (opcional)</a></p></section>`}
  <section class="bloque"><h2>Trae tu historial</h2><p>Elige el ZIP tal como te lo entregan, o los archivos de adentro.</p>${boton('elegir-historial', 'Elegir archivos', { clase: 'principal' })}<p id="avance-importe" class="nota" aria-live="polite">${esc(S.importe || '')}</p>
  <details><summary>Spotify</summary><p>En <a href="https://www.spotify.com/account/privacy/" target="_blank" rel="noopener">tu privacidad de Spotify</a> pide el «historial de reproducción ampliado». Trae todo desde que abriste la cuenta. Llega al correo; puede tardar hasta 30 días.</p></details>
  <details><summary>YouTube y YouTube Music</summary><p>En <a href="https://takeout.google.com/" target="_blank" rel="noopener">Google Takeout</a> deja marcado solo «YouTube y YouTube Music», y adentro solo «historial». YouTube no dice cuánto escuchaste, así que suma veces y no tiempo.</p></details>
  <details><summary>Last.fm</summary><p>Baja tus scrobbles en CSV con una herramienta como <a href="https://benjaminbenben.com/lastfm-to-csv/" target="_blank" rel="noopener">lastfm-to-csv</a> y elígelo aquí.</p></details></section></div><div>
  <section class="bloque"><h2>Tu cuenta</h2><p>${resumen}</p><p class="acciones"><a class="btn" href="#/cuenta">Abrir tu cuenta</a></p></section>
  <section class="bloque"><h2>Invita a tus amigos</h2><p>Se abre en cualquier celular, computador o televisor con navegador. No hay que instalar nada ni crear cuenta.</p>${boton('invitar', 'Invitar a un amigo', { ic: 'compartir' })}</section>
  <section class="bloque"><h2>Like Book, su hermana</h2><p>Para leer y que te lean, en español. Desde un libro le pides a Like Music algo sin letra que suene mientras lees, y desde una canción llegas a un libro que se siente igual.</p>${boton('hermana', 'Abrir Like Book', { ic: 'afuera' })}</section>
  <section class="bloque"><h2>Preferencias</h2>${casilla('enLinea', S.ajustes.enLinea, 'Reconocer canciones en línea', 'Consulta títulos y artistas en MusicBrainz y Wikipedia. También es la llave de la radio.')}${casilla('reconocer', S.ajustes.reconocer, 'Arreglar nombres y traer la letra', 'Busca solo el título, el artista y la letra de tus archivos en LRCLIB.')}${casilla('soloMusicaYT', S.ajustes.soloMusicaYT, 'De YouTube, solo la música', 'Deja por fuera tutoriales, noticias y videos que no parecen canciones.')}${casilla('contarIda', S.ajustes.contarIda, 'Contar lo que abro en otras apps', ES_ANDROID ? 'Al abrir una canción en Spotify u otra, Like Music anota lo que sonó.' : 'Al volver, Like Music te pregunta si la escuchaste.')}${casilla('nitida', S.ajustes.nitida, 'Escenas a máxima nitidez', 'Se ven más finas y gastan más batería. Sin esto, la app busca el punto justo para tu equipo.')}${selectorIdioma()}
  ${boton('borrar-todo', 'Borrar todas mis escuchas', { clase: 'leve peligro' })}</section>${vet.length ? `<section class="bloque"><h2>Lo que no suena solo</h2><p>Lo que pediste no volver a poner. Toca para que vuelva.</p><ul class="opciones">${vet.map((k) => { const o = k.includes('|') ? todasLasObras().get(k) || gruposBib().mapa.get(k) : null; const n = k.startsWith('g:') ? `Todo ${APORTA.genero(k.slice(2))}` : o ? `${o.titulo}${o.artista ? `, ${o.artista}` : ''}` : k.includes('|') ? k.split('|')[1] : [...todasLasObras().values()].find((x) => x.k.startsWith(`${k}|`))?.artista || k; return `<li>${boton('vetar', esc(n), { d: { k } })}</li>`; }).join('')}</ul></section>` : ''}
  <p class="nota">Like Music ${esc(typeof __VERSION__ === 'string' ? __VERSION__ : 'en desarrollo')}. Una escucha cuenta desde los 30 segundos. No está afiliada a Spotify, YouTube ni a los otros servicios.</p><p class="acciones">${boton('ver-bienvenida', 'Ver la bienvenida', { clase: 'leve' })}</p></div></div>`;
}
