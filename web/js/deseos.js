// «Por oír»: canciones que la persona quiere escuchar, y los resúmenes que otras apps le entregan. Las dos cosas llegan por compartir.
import { ES_ANDROID, esc, fechaLarga, haceCuanto, num, plural, veces } from './base.js';
import { S, ENGANCHE, guardarAjustes, todasLasObras, datos } from './estado.js';
import { analizar, llave, llaveArtista } from './identidad.js';
import { portada, icono } from './arte.js';
import { SERVICIOS, puedeAqui } from './puentes.js';
import { arteObra, boton, soloIcono, ruta } from './vistas.js';
import { laBase } from './trivia.js';

// ---- Leer lo que llega ----
const sinEnlaces = (t) => String(t || '').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim();
const quitar = (t) => t.replace(/^[\s«"“”»'*·]+|[\s«"“”»'*·.!]+$/g, '').trim();
/** Saca título y artista de lo que mandan Shazam, Spotify, YouTube y las demás. @param {(n:string)=>boolean} esArtista si se sabe que un nombre es de artista */
export function leerCompartido(texto, asunto = '', esArtista = () => false) {
  const url = String(texto).match(/https?:\/\/\S+/)?.[0] || ''; let t = sinEnlaces(texto); const a = sinEnlaces(asunto); if (t.length < 3 || (a && /youtu/.test(url) && !/[-–]/.test(t))) t = a || t;
  t = quitar(t.replace(/^(?:he usado|usé|acabo de usar|i used|eu usei|usei)\s+(?:o\s+)?shazam\s+(?:para descubrir|to discover|para descobrir)\s+/i, '').replace(/^(?:mira|escucha|ouve|ouça|listen to|check out|watch|estoy escuchando|i['’]m listening to)\s+/i, '').replace(/\s+(?:en|on|no|na)\s+(?:@?spotify|youtube(?: music)?|apple music|deezer|tidal|amazon music|soundcloud|shazam)\W*$/i, ''));
  const par = (ti, ar) => ({ ti: quitar(ti).slice(0, 200), ar: quitar(ar || '').slice(0, 120), url });
  let m = t.match(/^[«"“]?(.+?)[”"»]\s*(?:,\s*)?(?:by|de|por)\s+(.+)$/i); if (m) return par(m[1], m[2]);
  m = t.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (m) { if (/youtu/.test(url)) { const x = analizar({ ti: t, ar: '', f: 'youtube' }); return par(x.titulo, x.artista); } return esArtista(m[1]) && !esArtista(m[2]) ? par(m[2], m[1]) : par(m[1], m[2]); }
  m = t.match(/^(.+)\s+by\s+(.+)$/i) || t.match(/^(.+)\s+(?:de|por)\s+(.+)$/i);
  if (m && /shazam|spotify|apple|deezer|tidal/i.test(`${texto} ${asunto}`)) { const cortes = [...t.matchAll(/\s+(?:de|por|by)\s+/gi)]; for (const c of cortes) if (esArtista(t.slice(c.index + c[0].length))) return par(t.slice(0, c.index), t.slice(c.index + c[0].length)); return par(m[1], m[2]); }
  return par(t, '');
}
const APPS_R = [[/spotify|wrapped/i, 'Spotify'], [/apple music|replay/i, 'Apple Music'], [/youtube|recap/i, 'YouTube Music'], [/deezer/i, 'Deezer'], [/tidal/i, 'Tidal'], [/amazon/i, 'Amazon Music']];
const PARTES_R = [['canciones', /canciones|top songs|your songs|favou?rite songs|músicas/i], ['artistas', /artistas?\b|artists?\b/i], ['otra', /g[eé]neros?|genres?|podcasts?|[áa]lbum(?:es|s)?\b/i]];
const cifraR = (t) => +String(t).replace(/[^\d]/g, '');
/** Entiende el texto de un resumen anual (Wrapped, Replay, Recap). @returns {null|{app,anio,minutos,canciones:[string,string][],artistas:string[]}} */
export function leerResumen(texto, hoy = new Date()) {
  const todo = String(texto || '').normalize('NFC'); const l = todo.split(/\r?\n/).map((x) => x.replace(/[\u200b-\u200f]/g, '').trim()).filter(Boolean); if (l.length < 2) return null;
  const r = { app: APPS_R.find(([re]) => re.test(todo))?.[1] || '', anio: +(todo.match(/\b(20[12]\d)\b/)?.[1] || (hoy.getMonth() > 9 ? hoy.getFullYear() : hoy.getFullYear() - 1)), minutos: 0, canciones: [], artistas: [] };
  const CIFRA = /(\d{1,3}(?:[.,\s\u00a0]\d{3})+|\d{2,7})/; let parte = ''; let puesto = false;
  for (let i = 0; i < l.length; i++) {
    const x = l[i];
    if (/minut|\bmin\b/i.test(x) && !r.minutos) { const m = x.match(CIFRA) || (l[i - 1]?.match(new RegExp(`^${CIFRA.source}$`)) || l[i + 1]?.match(new RegExp(`^${CIFRA.source}$`))); if (m) { r.minutos = cifraR(m[1]); continue; } }
    const p = x.length < 48 && !/^\D{0,2}\d{1,3}[\s.)\-:]/.test(x) && PARTES_R.find(([, re]) => re.test(x)); if (p) { parte = p[0]; puesto = false; continue; }
    if (!parte || parte === 'otra') continue;
    const solo = /^#?\s*(\d{1,3})[.)ºª]?$/.test(x); if (solo) { puesto = true; continue; } const m = x.match(/^#?\s*(\d{1,3})[\s.)\-:ºª]+(.+)$/); const t = quitar(m ? m[2] : puesto ? x : ''); puesto = false; if (!t || /^\d/.test(t) && t.length < 4) continue;
    if (parte === 'artistas') { if (r.artistas.length < 100) r.artistas.push(t.slice(0, 120)); continue; }
    const g = t.match(/^(.+?)\s+[-–—•·]\s+(.+)$/); if (g) r.canciones.push([quitar(g[1]).slice(0, 200), quitar(g[2]).slice(0, 120)]);
    else { const s = l[i + 1]; const sigue = s && !/^#?\s*\d{1,3}[\s.)\-:ºª]*(?:\S|$)/.test(s) && !(s.length < 48 && PARTES_R.some(([, re]) => re.test(s))) && !/minut/i.test(s); r.canciones.push([t.slice(0, 200), sigue ? quitar(s).slice(0, 120) : '']); if (sigue) i++; }
    if (r.canciones.length > 100) r.canciones.length = 100;
  }
  return r.minutos || r.canciones.length + r.artistas.length >= 3 ? r : null;
}

// ---- Por oír ----
export const deseosDe = () => { const obras = todasLasObras(); return Object.entries(S.ajustes.deseos).map(([k, [t, ti, ar, de]]) => { const o = obras.get(k); return { k, t, ti, ar, de, oida: o && o.ultima > t ? o : null }; }).sort((a, b) => b.t - a.t); };
export async function guardarDeseo(ti, ar, de = '') { const k = analizar({ ti, ar }).obra; const ya = !!S.ajustes.deseos[k]; S.ajustes.deseos[k] = [ya ? S.ajustes.deseos[k][0] : Date.now(), ti, ar, de]; await guardarAjustes(); return ya; }
const filaDeseo = (x) => `<li class="fila"><a href="${ruta('cancion', x.k)}">${portada(x.k, arteObra(x.k))}<span class="txt"><strong>${esc(x.ti)}</strong><small>${esc(x.ar || 'Artista sin anotar')}${x.oida ? ` · ${veces(x.oida.n)}` : x.de ? ` · ${esc(x.de)}` : ''}</small></span></a>${x.oida ? '' : puedeAqui(S.ajustes.casa || 'youtube') ? soloIcono('escuchar', 'play', `Escuchar ${x.ti}`, { k: x.k }) : S.ajustes.casa && SERVICIOS[S.ajustes.casa]?.url ? soloIcono('escuchar', 'afuera', `Abrir ${x.ti} en ${SERVICIOS[S.ajustes.casa].n}`, { k: x.k }) : soloIcono('otros-servicios', 'afuera', `Escuchar ${x.ti}`, { k: x.k })}${soloIcono('deseo-quitar', 'cerrar', `Quitar ${x.ti}`, { k: x.k })}</li>`;
export function vDeseos() {
  const l = deseosDe(); const faltan = l.filter((x) => !x.oida); const ya = l.filter((x) => x.oida);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Por oír</h1></header><p class="entrada">Las que te recomendaron, las que sonaron por ahí y las que no quieres olvidar. Cuando las oigas, pasan solas a la lista de abajo.</p>
  <form data-f="deseo" class="apilado"><label>Canción<input name="ti" required maxlength="200" autocomplete="off"></label><label>Artista<input name="ar" maxlength="120" autocomplete="off"></label><p class="acciones"><button class="principal">Guardar</button><a class="btn" href="#/que-suena">¿Qué suena?</a></p></form>
  <section><h2>${faltan.length ? plural(faltan.length, 'pendiente', 'pendientes') : 'Nada pendiente'}</h2><ul class="lista">${faltan.map(filaDeseo).join('') || '<li class="nota">Lo que guardes queda aquí.</li>'}</ul></section>
  ${ya.length ? `<section><h2>Ya las oíste</h2><ul class="lista">${ya.slice(0, 100).map(filaDeseo).join('')}</ul></section>` : ''}
  <section class="bloque"><h2>Desde otra app</h2><p>${window.LM_ENLACE ? 'Con la app instalada, usa' : 'Usa'} «Compartir» en Shazam, Spotify o YouTube y escoge Like Music${ES_ANDROID ? '' : '. En la web funciona si la instalas desde el menú de Chrome en Android'}. También puedes pegar aquí lo que copiaste.</p>${boton('pegar-compartido', 'Pegar')}</section>`;
}

// ---- Resúmenes ----
export const resumenesDe = () => Object.entries(S.ajustes.resumenes).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.anio - a.anio || (a.app < b.app ? -1 : 1));
export function vResumenes() {
  const l = resumenesDe(); const obras = todasLasObras();
  const propio = (anio) => { let ms = 0; let n = 0; for (const e of S.escuchas) if (new Date(e.t).getFullYear() === anio) { ms += e.d || 0; if (!e.s) n++; } return { ms, n }; };
  const uno = (r) => { const mio = propio(r.anio); const min = Math.round(mio.ms / 60000); return `<section class="bloque"><div class="cab"><h2>${esc(r.app || 'Otra app')}, ${r.anio}</h2>${soloIcono('resumen-quitar', 'cerrar', 'Quitar este resumen', { id: r.id })}</div>${r.minutos ? `<p class="numeral"><em>${num(r.minutos)} minutos</em></p><p>${min ? `Like Music contó ${num(min)} ese año${min > r.minutos ? ', porque también suma lo que oíste en otras partes' : ''}.` : 'Like Music no tiene escuchas de ese año.'}</p>` : ''}
  ${r.canciones.length ? `<h3>Canciones</h3><ol class="lista">${r.canciones.map(([ti, ar], i) => { const k = analizar({ ti, ar }).obra; const o = obras.get(k); return `<li class="fila"><a href="${ruta('cancion', k)}"><span class="puesto">${i + 1}</span><span class="txt"><strong>${esc(ti)}</strong><small>${esc(ar)}${o?.n ? ` · aquí, ${veces(o.n)}` : ''}</small></span></a></li>`; }).join('')}</ol>` : ''}
  ${r.artistas.length ? `<h3>Artistas</h3><ol class="lista">${r.artistas.map((n, i) => `<li class="fila"><a href="${ruta('artista', llaveArtista(n))}"><span class="puesto">${i + 1}</span><span class="txt"><strong>${esc(n)}</strong></span></a></li>`).join('')}</ol>` : ''}</section>`; };
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Tus resúmenes</h1></header><p class="entrada">Wrapped, Replay o Recap, juntos y para siempre. Quedan aparte: no se suman a tus escuchas, porque no dicen cuándo sonó cada una.</p>
  <form data-f="resumen" class="apilado"><label>Pega el texto del resumen<textarea name="x" rows="6" maxlength="20000" placeholder="Tus canciones principales&#10;1. …" required></textarea></label><p class="acciones"><button class="principal">Leerlo</button></p></form>
  <details><summary>Cómo sacar el texto de una captura</summary><ol><li>Abre la captura en Google Fotos y toca «Lens». En iPhone, mantén el dedo sobre el texto.</li><li>Selecciona todo y cópialo.</li><li>Pégalo aquí${ES_ANDROID ? ', o compártelo con Like Music' : ''}.</li></ol></details>${l.map(uno).join('')}`;
}

export function accionesDeseos({ pintar, avisar, abrirHoja, cerrarHoja }) {
  const deArtista = (b) => { const obras = new Set([...todasLasObras().keys()].map((k) => k.split('|')[0])); return (n) => { const k = llaveArtista(n); return !!k && (obras.has(k) || !!b?.porArtista.has(k)); }; };
  const formaDeseo = ({ ti, ar }, de) => abrirHoja('Guardar para oír', `<form data-f="deseo" data-de="${esc(de)}" class="apilado"><label>Canción<input name="ti" value="${esc(ti)}" required maxlength="200"></label><label>Artista<input name="ar" value="${esc(ar)}" maxlength="120"></label><p class="acciones"><button class="principal">Guardar</button>${ti && ar ? boton('deseo-orden', 'Cambiar de orden') : ''}</p></form>`);
  const formaResumen = (r) => abrirHoja('Esto entendí', `<form data-f="resumen-si" data-r="${esc(JSON.stringify(r))}" class="apilado"><label>App<input name="app" value="${esc(r.app)}" maxlength="40" placeholder="Spotify"></label><label>Año<input name="anio" type="number" min="2005" max="2100" value="${r.anio}" required></label><label>Minutos<input name="minutos" type="number" min="0" max="527040" value="${r.minutos || ''}"></label><p>${plural(r.canciones.length, 'canción', 'canciones')} y ${plural(r.artistas.length, 'artista', 'artistas')}.${r.canciones[0] ? ` La primera: ${esc(r.canciones[0][0])}${r.canciones[0][1] ? `, de ${esc(r.canciones[0][1])}` : ''}.` : ''}</p><p class="acciones"><button class="principal">Guardar</button></p></form>`);
  /** Todo lo compartido entra por aquí: un resumen, un video o una canción. */
  const recibir = (texto, asunto = '') => {
    const r = leerResumen(texto); if (r) return formaResumen(r);
    const x = leerCompartido(texto, asunto, deArtista(laBase())); if (!x.ti) return avisar(x.url ? 'Ese enlace no trae el nombre de la canción. Escríbelo en Por oír.' : 'No había una canción ahí.');
    formaDeseo(x, /shazam/i.test(`${texto}`) ? 'Shazam' : Object.values(SERVICIOS).find((s) => s.url && x.url && new URL(s.url('x')).hostname.split('.').slice(-2)[0] === new URL(x.url).hostname.split('.').slice(-2)[0])?.n || '');
  };
  return { recibir, acciones: {
    'deseo-quitar': async (d) => { const v = S.ajustes.deseos[d.k]; delete S.ajustes.deseos[d.k]; await guardarAjustes(); pintar(); if (v) avisar(`${v[1]} salió de la lista.`, async () => { S.ajustes.deseos[d.k] = v; await guardarAjustes(); pintar(); }); },
    'deseo-orden': () => { const f = document.querySelector('#hoja form'); [f.ti.value, f.ar.value] = [f.ar.value, f.ti.value]; },
    'deseo-de': async (d) => { const ya = await guardarDeseo(d.ti, d.ar, d.de || ''); if (document.querySelector('#hoja').open) cerrarHoja(); pintar(); avisar(ya ? 'Ya estaba en Por oír.' : 'Guardada en Por oír.'); },
    'pegar-compartido': async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { return abrirHoja('Pegar', '<form data-f="pegado" class="apilado"><label>Pega aquí lo que copiaste<textarea name="x" rows="5" required></textarea></label><button class="principal">Leerlo</button></form>'); } if (!t.trim()) return avisar('No hay nada copiado.'); recibir(t); },
    'resumen-quitar': async (d) => { const v = S.ajustes.resumenes[d.id]; delete S.ajustes.resumenes[d.id]; await guardarAjustes(); pintar(); avisar('Resumen quitado.', async () => { S.ajustes.resumenes[d.id] = v; await guardarAjustes(); pintar(); }); },
  }, formas: {
    deseo: async (f, d) => { const ya = await guardarDeseo(f.ti.trim(), (f.ar || '').trim(), d.de || ''); if (document.querySelector('#hoja').open) cerrarHoja(); pintar(); avisar(ya ? 'Ya estaba en Por oír.' : 'Guardada en Por oír.'); },
    pegado: (f) => { cerrarHoja(); recibir(f.x); },
    resumen: (f) => { const r = leerResumen(f.x); if (!r) return avisar('Ahí no se ve una lista de canciones, artistas ni minutos.'); formaResumen(r); },
    'resumen-si': async (f, d) => { const r = JSON.parse(d.r); const app = f.app.trim(); const anio = +f.anio; S.ajustes.resumenes[`${llave(app) || 'otra'}-${anio}`] = { app, anio, minutos: Math.min(527040, +f.minutos || 0), canciones: r.canciones, artistas: r.artistas }; await guardarAjustes(); cerrarHoja(); if (location.hash === '#/resumenes') pintar(); else location.hash = '#/resumenes'; avisar('Resumen guardado.'); },
  } };
}
