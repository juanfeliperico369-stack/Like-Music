// Radio del mundo: un globo propio con las emisoras que transmiten por internet. El directorio es Radio Browser, abierto y hecho por voluntarios.
import { $, ES_ANDROID, IDIOMA, esc, duracionLarga } from './base.js';
import { S, guardarAjustes, obraDe } from './estado.js';
import { db } from './almacen.js';
import { llave } from './identidad.js';
import { COSTAS } from './mundo.js';
import { mineralDe, icono, portada } from './arte.js';
import { portadaDe } from './catalogo.js';
import { R, actual, tocar } from './reproductor.js';
import { boton, soloIcono, ruta } from './vistas.js';

const SEDES = ['de1', 'all']; const RAD = Math.PI / 180;
async function pedirRadio(camino, x = {}) { let error; for (const s of SEDES) try { const r = await fetch(`https://${s}.api.radio-browser.info/json/${camino}?${new URLSearchParams(x)}`, { signal: AbortSignal.timeout(15000) }); if (r.ok) return r.json(); error = new Error(`radio ${r.status}`); } catch (e) { error = e; } throw error; }
let paises = null; const pais = (c) => { try { paises ||= new Intl.DisplayNames([IDIOMA], { type: 'region' }); return c ? paises.of(c) : ''; } catch { return c; } };
const limpiaEm = (x) => ({ id: x.stationuuid, url: x.url_resolved || x.url, ti: String(x.name || '').replace(/\s+/g, ' ').trim().slice(0, 70), ar: [x.state, pais(x.countrycode)].filter((y, i, l) => y && l.indexOf(y) === i).join(', ').slice(0, 60), c: x.countrycode, lat: x.geo_lat, lon: x.geo_long, tags: String(x.tags || '').split(',').slice(0, 4).join(', '), kb: x.bitrate || 0, n: x.clickcount || 0, al: '' });
const sirve = (x) => /^https:/.test(x.url_resolved || x.url || '') && x.name?.trim() && (ES_ANDROID || !x.hls);

const G = { lista: [], lugares: [], lat: 6, lon: -75, z: 1, vx: 0, vy: 0, elegido: null, estado: '', busca: '', hallados: null, raf: 0, ficha: '' };
/** Junta las que están en el mismo sitio: un punto por ciudad. */
function agrupar(l) { const m = new Map(); for (const e of l) { if (!Number.isFinite(e.lat) || !Number.isFinite(e.lon)) continue; const k = `${Math.round(e.lat * 2)}|${Math.round(e.lon * 2)}`; let x = m.get(k); if (!x) { const [a, b] = [e.lat * RAD, e.lon * RAD]; m.set(k, x = { lat: e.lat, lon: e.lon, v: [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)], l: [] }); } if (!x.l.some((y) => y.url === e.url)) x.l.push(e); } return [...m.values()]; }
let trayendo = null;
export function traerEmisoras() {
  return trayendo ||= (async () => {
    const g = await db.leer('varios', 'emisoras').catch(() => null); if (g?.l?.length) { G.lista = g.l; G.lugares = agrupar(g.l); if (Date.now() - g.t < 5 * 864e5) return; }
    const base = { hidebroken: true, is_https: true, order: 'clickcount', reverse: true }; const suyo = Intl.DateTimeFormat().resolvedOptions().locale.split('-').pop();
    const [a, b] = await Promise.all([pedirRadio('stations/search', { ...base, has_geo_info: true, limit: 1400 }), /^[A-Z]{2}$/.test(suyo) ? pedirRadio('stations/search', { ...base, countrycode: suyo, limit: 150 }).catch(() => []) : []]);
    const l = [...new Map([...b, ...a].filter(sirve).map((x) => [x.stationuuid, limpiaEm(x)])).values()]; G.lista = l; G.lugares = agrupar(l); await db.guardar('varios', { t: Date.now(), l }, 'emisoras').catch(() => {});
  })().catch((e) => { trayendo = null; if (!G.lista.length) throw e; });
}
const esFav = (e) => S.ajustes.radio.favs.some((x) => x.id === e.id);
const sonandoYa = (e) => actual()?.id === e.id; const vistas_radio = new Map();
const filaEm = (e, i, de) => { vistas_radio.set(`${de}${i}`, e); return `<li class="fila"><button type="button" class="toca" data-a="radio-tocar" data-de="${de}" data-i="${i}"><i class="onda${sonandoYa(e) && R.sonando ? ' viva' : ''}" aria-hidden="true"><b></b><b></b><b></b></i><span class="txt"><strong>${esc(e.ti)}</strong><small>${esc(e.ar)}${e.tags ? ` · ${esc(e.tags)}` : ''}</small></span></button>${soloIcono('radio-fav', esFav(e) ? 'gustado' : 'gusta', esFav(e) ? 'Quitar de tus emisoras' : 'Guardar emisora', { de, i }, esFav(e) ? 'activo' : '')}</li>`; };

export function vRadio() {
  const r = S.ajustes.radio; const top = Object.values(r.tiempo).sort((a, b) => b.ms - a.ms).slice(0, 5).filter((x) => x.ms > 60000); vistas_radio.clear();
  if (!S.ajustes.enLinea) return `<header class="cab"><h1>Radio</h1></header><section class="vacio"><h2>Internet está apagado en Like Music</h2><p>Enciende «Reconocer canciones en línea» en Puentes, Ajustes.</p></section>`;
  return `<div class="radio"><header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Radio</h1>${boton('radio-azar', 'Sorpréndeme', { ic: 'azar' })}</header>
  <form data-f="radio" class="enlinea"><label class="oculto" for="rq">Buscar emisora</label><input id="rq" name="q" type="search" placeholder="Emisora, ciudad, país o género" value="${esc(G.busca)}" autocomplete="off" enterkeyhint="search"><button>Buscar</button></form>
  <div class="mundo"><canvas id="globo" tabindex="0" role="application" aria-label="Globo con emisoras. Arrastra para girar; con el teclado, las flechas."></canvas><div class="acerca">${soloIcono('radio-zoom', 'mas', 'Acercar', { z: 1.5 })}<button type="button" class="ic" data-a="radio-zoom" data-z=".667" aria-label="Alejar"><b>−</b></button></div></div>
  <div id="cerca">${panelRadio()}</div>
  <div class="dos"><section><h2>Tus emisoras</h2><ul class="lista simple">${r.favs.map((e, i) => filaEm(e, i, 'f')).join('') || '<li class="nota">Guarda las que te gusten con el corazón.</li>'}</ul></section>
  <section>${r.recientes.length ? `<h2>Las últimas que oíste</h2><ul class="lista simple">${r.recientes.slice(0, 6).map((e, i) => filaEm(e, i, 'r')).join('')}</ul>` : ''}${top.length ? `<h2>Tu tiempo de radio</h2><ul class="lista simple">${top.map((x) => `<li class="fila"><span class="quieta"><span class="txt"><strong>${esc(x.n)}</strong></span><small class="cuando">${duracionLarga(x.ms)}</small></span></li>`).join('')}</ul>` : ''}</section></div>
  ${ES_ANDROID ? `<section class="bloque"><h2>Antena FM</h2><p>${S.fm ? 'Tu celular trae radio FM. Conecta unos audífonos de cable: el cable es la antena.' : 'Este celular no muestra una app de radio FM. Android no deja que otras apps usen esa antena.'}</p>${S.fm ? boton('abrir-app', 'Abrir la radio FM', { d: { app: S.fm } }) : ''}</section>` : ''}
  <p class="nota">Emisoras de <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>. Mapa de Natural Earth. ${ES_ANDROID ? 'Cuando la emisora dice qué canción pone, se suma a tus escuchas.' : 'En la app de Android también se suman las canciones que la emisora anuncia.'}</p></div>`;
}
function panelRadio() {
  if (G.estado) return `<p class="nota" role="status">${esc(G.estado)}</p>`; if (G.hallados) return `<h2>Resultados</h2><ul class="lista simple">${G.hallados.map((e, i) => filaEm(e, i, 'b')).join('') || '<li class="nota">Ninguna emisora con ese nombre.</li>'}</ul>${boton('radio-limpiar', 'Volver al globo', { clase: 'leve' })}`;
  const g = G.elegido; if (!g) return '<p class="nota">Gira el mundo hasta dejar una ciudad en el centro.</p>'; const { ar, c } = g.l[0]; return `<h2>${esc(ar || pais(c))}</h2><ul class="lista simple">${g.l.slice(0, 12).map((e, i) => filaEm(e, i, 'c')).join('')}</ul>`;
}
const pintarPanel = () => { const n = $('#cerca'); if (n) n.innerHTML = panelRadio(); };

/** Dónde está el sol ahora: la línea entre el día y la noche es la de verdad. */
const sol = () => { const d = new Date(); const dia = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5; return [-23.44 * Math.cos(((dia + 10) / 365) * 2 * Math.PI), 180 - (d.getUTCHours() + d.getUTCMinutes() / 60) * 15]; };
let costas3 = null; const enTres = (lat, lon) => { const [a, b] = [lat * RAD, lon * RAD]; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };
export function montarGlobo() {
  const c = $('#globo'); if (!c || G.nodo === c) return; G.nodo = c; const m = mineralDe('radio'); const x = c.getContext('2d'); costas3 ||= COSTAS.map((r) => r.map(([lon, lat]) => enTres(lat, lon))); const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let w = 0; let h = 0; let ultimoPanel = ''; let sucio = true;
  const medida = new ResizeObserver(() => { const r = c.getBoundingClientRect(); const z = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; c.width = w * z; c.height = h * z; x.setTransform(z, 0, 0, z, 0, 0); sucio = true; }); medida.observe(c);
  const paso = () => {
    if (!c.isConnected) { medida.disconnect(); if (G.nodo === c) G.nodo = null; return; } requestAnimationFrame(paso); if (document.hidden || !w) return;
    if (!toques.size) { G.lon -= G.vx; G.lat = Math.max(-80, Math.min(80, G.lat + G.vy)); G.vx *= 0.93; G.vy *= 0.93; if (Math.abs(G.vx) + Math.abs(G.vy) < 0.02) G.vx = G.vy = 0; } if (G.meta) { const d = ((((G.meta.lon - G.lon) % 360) + 540) % 360) - 180; const k = quieto ? 1 : 0.1; G.lon += d * k; G.lat += (G.meta.lat - G.lat) * k; G.z += (Math.max(G.z, 2.2) - G.z) * k; if (Math.abs(d) + Math.abs(G.meta.lat - G.lat) < 0.15) G.meta = null; sucio = true; }
    if (!sucio && !G.vx && !G.vy && !R.sonando) return; sucio = false;
    const radio = Math.min(w, h) * 0.45 * G.z; const cx = w / 2; const cy = h / 2; const [sa, ca] = [Math.sin(G.lat * RAD), Math.cos(G.lat * RAD)]; const [so, co] = [Math.sin(G.lon * RAD), Math.cos(G.lon * RAD)];
    const ver = ([a, b, d]) => { const p = a * co - d * so; const q = a * so + d * co; return [p, b * ca - q * sa, b * sa + q * ca]; };
    x.clearRect(0, 0, w, h); const f = x.createRadialGradient(cx - radio * 0.4, cy - radio * 0.4, radio * 0.1, cx, cy, radio); f.addColorStop(0, m[2]); f.addColorStop(1, m[0]); x.fillStyle = f; x.beginPath(); x.arc(cx, cy, radio, 0, 7); x.fill(); x.save(); x.clip();
    // Los puntos de atrás se corren al borde: así cada continente se cierra bien.
    x.fillStyle = m[1]; x.strokeStyle = `${m[3]}66`; x.lineWidth = 1; for (const r of costas3) { let algo = false; x.beginPath(); r.forEach((p, i) => { let [a, b, z] = ver(p); if (z < 0) { const l = Math.hypot(a, b) || 1; a /= l; b /= l; } else algo = true; if (i) x.lineTo(cx + a * radio, cy - b * radio); else x.moveTo(cx + a * radio, cy - b * radio); }); if (algo) { x.fill(); x.stroke(); } }
    const s = ver(enTres(...sol())); const l = Math.hypot(s[0], s[1]) || 1e-6; const u = [-s[1] / l, s[0] / l, 0]; let v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]]; if (v[2] < 0) v = v.map((q) => -q); x.beginPath(); for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI; x.lineTo(cx + (u[0] * Math.cos(t) + v[0] * Math.sin(t)) * radio, cy - (u[1] * Math.cos(t) + v[1] * Math.sin(t)) * radio); } for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI; x.lineTo(cx + (-u[0] * Math.cos(t) - (s[0] / l) * Math.sin(t)) * radio * 1.01, cy - (-u[1] * Math.cos(t) - (s[1] / l) * Math.sin(t)) * radio * 1.01); } x.fillStyle = '#00000059'; x.fill();
    let cerca = null; let min = 0.075 / G.z + 0.012; const ya = actual()?.url ? actual() : null; const late = R.sonando ? (performance.now() / 1000) % 1.6 / 1.6 : 0;
    for (const g of G.lugares) { const [a, b, z] = ver(g.v); if (z < 0.02) continue; const px = cx + a * radio; const py = cy - b * radio; if (px < -9 || py < -9 || px > w + 9 || py > h + 9) continue; const d = Math.hypot(a, b); if (d < min) { min = d; cerca = g; } const suena = ya && g.l.some((e) => e.id === ya.id); const q = Math.min(5.5, 1.3 + Math.sqrt(g.l.length) * 0.55) * Math.min(1.5, 0.75 + G.z * 0.25); x.globalAlpha = 0.45 + z * 0.55; x.fillStyle = suena ? '#fff' : m[3]; x.beginPath(); x.arc(px, py, suena ? q + 1.5 : q, 0, 7); x.fill(); if (suena && R.sonando) { x.strokeStyle = '#fff'; x.globalAlpha = 1 - late; x.lineWidth = 2; x.beginPath(); x.arc(px, py, q + late * 24, 0, 7); x.stroke(); } } x.globalAlpha = 1; x.restore();
    x.strokeStyle = `${m[3]}55`; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, radio, 0, 7); x.stroke(); x.strokeStyle = cerca ? m[4] : '#ffffff90'; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, 15, 0, 7); x.stroke(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); x.lineTo(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23); x.stroke(); }
    const k = cerca ? `${cerca.lat}|${cerca.lon}` : ''; if (k !== ultimoPanel && !G.hallados && Math.abs(G.vx) + Math.abs(G.vy) < 0.5) { ultimoPanel = k; if (cerca) { if (toques.size) navigator.vibrate?.(6); G.elegido = cerca; pintarPanel(); } }
  };
  const toques = new Map(); let antes = null; let lejos = 0; const girar = (dx, dy) => { const k = 90 / (Math.min(w, h) * 0.45 * G.z) * 0.64; G.lon -= dx * k; G.lat = Math.max(-80, Math.min(80, G.lat + dy * k)); G.vx = dx * k; G.vy = dy * k; sucio = true; };
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); toques.set(e.pointerId, [e.clientX, e.clientY]); antes = [e.clientX, e.clientY]; G.vx = G.vy = 0; G.meta = null; lejos = 0; if (G.hallados) { G.hallados = null; G.busca = ''; pintarPanel(); } };
  c.onpointermove = (e) => { if (!toques.has(e.pointerId)) return; const p = toques.get(e.pointerId); const n = [e.clientX, e.clientY]; if (toques.size === 2) { const o = [...toques.entries()].find(([i]) => i !== e.pointerId)[1]; const q = Math.hypot(n[0] - o[0], n[1] - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1); G.z = Math.max(0.8, Math.min(14, G.z * q)); sucio = true; } else { girar(n[0] - p[0], n[1] - p[1]); lejos += Math.hypot(n[0] - p[0], n[1] - p[1]); } toques.set(e.pointerId, n); };
  c.onpointerup = c.onpointercancel = (e) => { toques.delete(e.pointerId); if (lejos < 6 && e.type === 'pointerup') { G.vx = G.vy = 0; const r = c.getBoundingClientRect(); const radio = Math.min(w, h) * 0.45 * G.z; const a = (e.clientX - r.left - w / 2) / radio; const b = -(e.clientY - r.top - h / 2) / radio; const q = a * a + b * b; if (q < 1) { const z = Math.sqrt(1 - q); const [sa, ca] = [Math.sin(G.lat * RAD), Math.cos(G.lat * RAD)]; const y = b * ca + z * sa; const k = z * ca - b * sa; G.meta = { lat: Math.asin(y) / RAD, lon: G.lon + Math.atan2(a, k) / RAD }; const z0 = G.z; G.meta && (G.z = Math.max(z0, 1)); } } };
  c.onwheel = (e) => { e.preventDefault(); G.z = Math.max(0.8, Math.min(14, G.z * Math.exp(-e.deltaY / 500))); sucio = true; }; c.onkeydown = (e) => { const d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (d) { e.preventDefault(); girar(...d); } }; G.sacudir = () => { sucio = true; }; paso();
  if (!G.lista.length) { G.estado = 'Sintonizando el mundo…'; pintarPanel(); } traerEmisoras().then(() => { G.estado = ''; sucio = true; pintarPanel(); }).catch(() => { G.estado = 'El directorio de emisoras no respondió. Revisa tu conexión y vuelve a entrar.'; pintarPanel(); });
}
/** Suena una emisora; las demás del mismo sitio quedan en la cola para pasar con «Siguiente». */
function ponerEmisora(l, i) { const e = l[i]; tocar(l, i, false); const r = S.ajustes.radio; r.recientes = [e, ...r.recientes.filter((x) => x.id !== e.id)].slice(0, 12); guardarAjustes(); pedirRadio(`url/${e.id}`).catch(() => {}); } // el directorio pide avisar cada vez que alguien sintoniza
const listaDe = (de) => ({ f: S.ajustes.radio.favs, r: S.ajustes.radio.recientes, b: G.hallados || [], c: G.elegido?.l || [] })[de] || [];
export const accionesRadio = ({ pintar, avisar }) => ({
  'radio-tocar': (d) => { ponerEmisora(listaDe(d.de).slice(0, 40), +d.i); pintar(); },
  'radio-fav': (d) => { const e = d.de === 'x' ? actual() : vistas_radio.get(`${d.de}${d.i}`); if (!e?.url) return; const r = S.ajustes.radio; if (esFav(e)) r.favs = r.favs.filter((x) => x.id !== e.id); else r.favs.unshift(e); guardarAjustes(); pintar(); },
  'radio-zoom': (d) => { G.z = Math.max(0.8, Math.min(14, G.z * +d.z)); G.sacudir?.(); }, 'radio-limpiar': () => { G.hallados = null; G.busca = ''; pintar(); },
  'radio-azar': () => { const l = G.lugares; if (!l.length) return; const g = l[Math.floor(Math.random() * l.length)]; G.hallados = null; G.meta = { lat: g.lat, lon: g.lon }; G.elegido = g; ponerEmisora(g.l.slice(0, 40), 0); avisar(`${g.l[0].ti}, ${g.l[0].ar}`); },
});
/** Busca por nombre, género, país o ciudad a la vez. */
export async function buscarRadio(q, pintar) {
  G.busca = q.trim(); if (!G.busca) { G.hallados = null; return pintar(); } G.estado = 'Buscando…'; pintarPanel(); const base = { hidebroken: true, is_https: true, order: 'clickcount', reverse: true, limit: 40 }; const k = llave(G.busca);
  const cod = (() => { const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (const x of a) for (const y of a) if (llave(pais(x + y)) === k) return x + y; return ''; })();
  const l = (await Promise.all([{ name: G.busca }, { tag: G.busca.toLowerCase() }, { state: G.busca }, ...(cod ? [{ countrycode: cod }] : [])].map((x) => pedirRadio('stations/search', { ...base, ...x }).catch(() => [])))).flat().filter(sirve).map(limpiaEm);
  G.hallados = [...new Map(l.sort((a, b) => b.n - a.n).map((e) => [e.id, e])).values()].slice(0, 40); G.estado = ''; const g = G.hallados.find((e) => Number.isFinite(e.lat)); if (g) G.meta = { lat: g.lat, lon: g.lon }; G.sacudir?.(); pintar();
}
/** El reproductor cuando suena una emisora: ella arriba y, si la dice, la canción que está poniendo. */
export function vEmisora() {
  const e = actual(); const c = R.radio?.ti ? R.radio : null; const k = c ? obraDe({ ti: c.ti, ar: c.ar, al: '', f: 'radio' }) : ''; const g = k && S.ajustes.gustan[k];
  return `<div class="sonido"><div class="caratula">${portada(k || e.ti, k ? portadaDe(S.catalogo[k], 500) : '', 'enorme')}</div><p class="sobre">${R.sonando ? 'En vivo' : 'En pausa'} · ${esc(e.ar || '')}</p><div class="titulos"><div><h1>${esc(c ? c.ti : e.ti)}</h1><p>${esc(c ? c.ar : e.tags || '')}</p></div>${c ? soloIcono('gusta', g ? 'gustado' : 'gusta', 'Me gusta', { k }, g ? 'activo' : '') : ''}</div>${c ? `<p class="nota">${esc(e.ti)}</p>` : ''}<p class="error" id="error">${esc(R.error)}</p>
  <div class="mandos grandes">${soloIcono('radio-fav', esFav(e) ? 'gustado' : 'gusta', 'Guardar emisora', { de: 'x', i: 0 }, esFav(e) ? 'activo' : '')}${soloIcono('anterior', 'ant', 'Emisora anterior')}${soloIcono('alternar', R.sonando ? 'pausa' : 'play', R.sonando ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('siguiente', 'sig', 'Emisora siguiente')}<a class="ic" href="#/radio" aria-label="Volver al globo">${icono('radio')}</a></div>
  ${c ? `<p class="acciones centro">${boton('deseo-de', S.ajustes.deseos[k] ? 'Ya está en Por oír' : 'Guardar en Por oír', { d: { ti: c.ti, ar: c.ar } })}<a class="btn" href="#/letra">Letra</a><a class="btn" href="${ruta('cancion', k)}?info">Información</a></p>` : ''}</div>`;
}
