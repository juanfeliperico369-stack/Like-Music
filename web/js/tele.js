// Like Music en la tele: su inicio, el control remoto de cuatro flechas, la fiesta donde cada quien pide desde su celular y la puerta por donde entra la música por wifi.
import { $, $$, ES_ANDROID, ES_TV, esc, plural, sinMover } from './base.js';
import { S, guardarAjustes, pistasDe, todasLasObras } from './estado.js';
import { porEscuchas } from './metricas.js';
import { analizar } from './identidad.js';
import { icono, portada, tonoDe } from './arte.js';
import { marcaEntera } from './marca.js';
import { callarMandos, mostrarMandos } from './inmersion.js';
import { arteObra, boton, gruposBib, ruta } from './vistas.js';
import { alternarFoco, avanzarFoco, enFoco } from './puentes.js';
import { arteFoco } from './mando.js';
import { colaDesp, opcionesDe } from './despertar.js';
import { dibujoCuadros } from './cuadros.js';
import { abrirFiesta, avisoJam, chapasJam, salaAhora } from './juntos.js';

const TL = { andarA() {}, avisar() {}, abrirHoja() {}, cerrarHoja() {}, tocar() {}, ponerRadio() {}, ponerAlgo() {}, volver() {}, donde: () => ({}) };

// ---- El control remoto ----
const TOCABLE = 'a[href],button,input,select,textarea,summary'; const RUMBO = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
/** De varias cajas, la que sigue desde «de» hacia un rumbo: pesa más lo que está enfrente que lo que está de lado. Pura. */
export function masCerca(de, cajas, [dx, dy]) {
  let mejor = -1; let nota = Infinity; cajas.forEach((c, i) => {
    const lejos = dx > 0 ? c.left - de.right : dx < 0 ? de.left - c.right : dy > 0 ? c.top - de.bottom : de.top - c.bottom; const centro = dx ? ((c.left + c.right - de.left - de.right) / 2) * dx : ((c.top + c.bottom - de.top - de.bottom) / 2) * dy; if (centro < 2 || lejos < -Math.min(dx ? c.right - c.left : c.bottom - c.top, dx ? de.right - de.left : de.bottom - de.top) / 2) return;
    const lado = dx ? Math.max(0, c.top - de.bottom, de.top - c.bottom) : Math.max(0, c.left - de.right, de.left - c.right); const corrido = dx ? Math.abs(c.top + c.bottom - de.top - de.bottom) / 2 : Math.abs(c.left - de.left); const n = Math.max(0, lejos) + lado * (dx ? 4 : 2) + (lado > 0 ? (dx ? 160 : 40) : 0) + corrido * 0.12; if (n < nota) { nota = n; mejor = i; }
  }); return mejor;
}
const ambito = () => ($('#hoja').open ? $('#hoja') : $('#luces') || $('.tablas') || document.body);
const alcanza = (n) => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !n.disabled && n.tabIndex >= 0 && !n.classList.contains('salto') && getComputedStyle(n).visibility !== 'hidden'; };
function enfocar(n) { if (!n) return false; n.focus({ preventScroll: true }); n.scrollIntoView({ block: n.closest('.tv-carril') ? 'center' : 'nearest', inline: 'nearest', behavior: sinMover() ? 'auto' : 'smooth' }); return true; }
/** Al llegar a una pantalla, el foco cae en lo que la persona querría tocar: primero lo principal y nunca «Volver», que ya está en el control. */
export function enfocarPrimero() {
  if (!ES_TV) return; const a = ambito(); if (a.matches?.('.tablas')) return void enfocar($('.central,[data-a=foco-alternar]', a)); const casa = a === document.body ? $('#vista') : a;
  const l = $$(TOCABLE, casa).filter((n) => alcanza(n) && !['volver', 'cerrar-hoja'].includes(n.dataset.a)); const cerca = l.filter((n) => { const r = n.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight - 60; }); const libre = (n) => !n.closest('.cab') && !n.matches('input[type=search]'); enfocar(l.find((n) => n.matches('.central') || n.closest('.cabina .acciones')) || cerca.find((n) => n.matches('.principal')) || cerca.find(libre) || l.find(libre) || l[0] || $('[data-a=cerrar-hoja]', casa) || $('#nav [aria-current]'));
}
let ultimo_t = null;
function moverFoco(tecla) {
  const d = RUMBO[tecla]; const a = document.activeElement; const casa = ambito(); const l = $$(TOCABLE, casa).filter(alcanza);
  if (a?.type === 'range' && d[0]) { const t = Math.max(+a.step || 1, (a.max - a.min) / 20); a.value = +a.value + d[0] * t; a.dispatchEvent(new Event('input', { bubbles: true })); a.dispatchEvent(new Event('change', { bubbles: true })); return true; }
  if (!a || !l.includes(a)) return enfocar(l.find((n) => n.closest('main')) || l[0]);
  const enNav = !!a.closest('#nav'); if (enNav && d[0] > 0 && ultimo_t?.isConnected && alcanza(ultimo_t)) return enfocar(ultimo_t);
  const otros = l.filter((n) => n !== a && !(enNav && d[1] && !n.closest('#nav')) && !(!enNav && d[1] && n.closest('#nav'))); const i = masCerca(a.getBoundingClientRect(), otros.map((n) => n.getBoundingClientRect()), d);
  if (i >= 0) { const al = otros[i].closest('#nav'); if (!enNav && al) ultimo_t = a; return enfocar(enNav || !al ? otros[i] : $('#nav [aria-current]') || otros[i]); }
  if (d[1]) (casa === document.body ? document.scrollingElement : casa).scrollBy({ top: d[1] * innerHeight * 0.55, behavior: sinMover() ? 'auto' : 'smooth' }); return true;
}
const MEDIOS_T = { MediaPlayPause: 'cambia', MediaPlay: 'suena', MediaPause: 'calla', MediaStop: 'calla', MediaTrackNext: 'sigue', MediaFastForward: 'sigue', MediaTrackPrevious: 'antes', MediaRewind: 'antes' };
/** Los botones de reproducir y saltar del control. */
export function botonMedio(t) { const f = enFoco(); if (t === 'sigue' || t === 'antes') return f && avanzarFoco(t === 'sigue' ? 1 : -1); if (!f) return t !== 'calla' && TL.ponerAlgo('azar'); if (t === 'cambia' || (t === 'suena') !== !!f.suena) alternarFoco(); }
/** Atiende una tecla del control. Devuelve si ya hizo lo suyo. */
function teclaTele(e) {
  const k = e.key; const a = document.activeElement; const { tipo, k: cual } = TL.donde(); const hoja = $('#hoja').open; if (MEDIOS_T[k]) { if (!e.repeat) botonMedio(MEDIOS_T[k]); return true; }
  const escribe = a?.matches?.('textarea,input:not([type]),input[type=search],input[type=text],input[type=number]');
  if (/^(GoBack|BrowserBack|XF86Back|Escape)$/.test(k) || [461, 10009].includes(e.keyCode)) { if (escribe) a.blur(); TL.volver(); return true; }
  const flecha = !!RUMBO[k]; if (!flecha && k !== 'Enter') return false;
  if (!hoja && tipo === 'juegos' && cual && $('.tablas.juego')) { if (a?.closest?.('.tablas header')) { if (k === 'ArrowDown') { a.blur(); return true; } return flecha ? moverFoco(k) : false; } if (k === 'ArrowDown') return enfocar($('.tablas header [data-a=foco-alternar]')); if (k !== 'Enter') return false; if (!e.repeat) dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' })); return true; }
  const t = !hoja && $('.tablas[data-escena]');
  if (t?.classList.contains('sola')) { const toma = tipo === 'cine' && k !== 'Enter' && RUMBO[k][0] && $('[data-a=cine-toma]', t); if (toma) { toma.click(); callarMandos(); } else { mostrarMandos(); enfocar($('.central', t)); } return true; } if (t) mostrarMandos();
  if (k === 'Enter') {
    if (e.repeat) return true; if (escribe) { if (ES_ANDROID) window.LMAndroid.orden('{"o":"teclado"}'); return false; } if (a?.type === 'checkbox') { a.click(); return true; }
    if (a?.tagName === 'SELECT') { try { a.showPicker(); } catch { a.selectedIndex = (a.selectedIndex + 1) % a.length; a.dispatchEvent(new Event('change', { bubbles: true })); } return true; } if (!a?.matches?.('a,button,summary')) return moverFoco('ArrowDown'); return false;
  }
  if (escribe && (k === 'ArrowLeft' || k === 'ArrowRight') && a.value) return false; return moverFoco(k);
}

// ---- Cuando nadie toca nada ----
/** Pantallas que ya cuidan la pantalla o donde alguien está haciendo algo. */
const NO_REPOSO = ['cine', 'escena', 'video', 'karaoke', 'juegos', 'calma', 'versus', 'trivia', 'sentir', 'colores']; const REPOSO = 150000; let toco = Date.now();
/** Con música y sin nadie en el control, la tele pasa sola al Cine: se ve mejor y no deja marcas en el panel. Pura. */
export const tocaCine = ({ quieto, suena, tipo, hoja }) => suena && !hoja && quieto >= REPOSO && !NO_REPOSO.includes(tipo);
let esquina = 0;
function latidoTele() { if (document.hidden) return; const f = enFoco(); if (S.ajustes.teleCine && tocaCine({ quieto: Date.now() - toco, suena: !!f?.suena, tipo: TL.donde().tipo, hoja: $('#hoja').open })) { toco = Date.now(); TL.andarA('#/cine'); } pintarRincon(); }

// ---- La fiesta ----
/** El código que acompaña al Cine. Cambia de lado cada minuto para no marcar el panel. */
function pintarRincon() {
  const s = salaAhora(); let n = $('#rincon'); const va = s.casa && s.url && ['cine', 'escena'].includes(TL.donde().tipo) && !$('#hoja').open; if (!va) { n?.remove(); return; }
  if (!n) { n = document.createElement('aside'); n.id = 'rincon'; n.setAttribute('aria-label', 'Pide tu canción'); document.body.append(n); esquina = 0; } esquina += 1; const lado = Math.floor(esquina / 60) % 2 ? 'i' : 'd'; if (n.dataset.l !== lado) n.dataset.l = lado;
  const x = s.v?.cola[0]; const clave = `${s.url}|${x?.[1] || ''}|${s.gente}`; if (n.dataset.c === clave) return; n.dataset.c = clave; n.innerHTML = `${dibujoCuadros(s.url, 'Código para entrar a la fiesta')}<p><strong>Pide tu canción</strong>${x ? `<small>Sigue ${esc(x[2])}</small>` : s.gente > 1 ? `<small>${plural(s.gente - 1, 'invitado', 'invitados')}</small>` : ''}</p>`;
}
export function vFiesta() {
  const s = salaAhora(); const cab = `<header class="cab"><button type="button" class="ic" data-a="volver" aria-label="Volver">${icono('atras')}</button><h1>Fiesta</h1></header>`;
  if (s.casa && s.url) return `${cab}<div class="fiesta"><div class="fiesta-c">${dibujoCuadros(s.url, 'Código para entrar a la fiesta')}<p class="nota">${esc(s.url.replace('http://', ''))}</p></div><div><h2>Apunten la cámara aquí</h2><ol><li>Conéctense a este mismo wifi.</li><li>Abran el código con la cámara. No hay que instalar nada.</li><li>Cada quien pide, vota y reacciona desde su celular.</li></ol><div id="tv-gente">${genteFiesta()}</div><p class="acciones">${boton('fiesta-va', 'Que empiece', { ic: 'play', clase: 'principal' })}<a class="btn" href="#/jam">La fila y las reglas</a></p></div></div>`;
  return `${cab}<p class="entrada">La tele pone la música y las luces; cada quien pide canciones desde su celular. Nadie instala nada.</p>${s.error ? `<p class="error" role="alert">${esc(s.error)}</p>` : ''}${ES_ANDROID ? `<p class="acciones">${s.abriendo ? '<span role="status">Abriendo la fiesta…</span>' : boton('fiesta-abrir', 'Abrir la fiesta', { ic: 'jam', clase: 'principal' })}</p>` : '<p>Para que los celulares entren con un código hace falta la app de Android en la tele. En este navegador puedes abrir un Jam por internet.</p><p class="acciones"><a class="btn" href="#/jam">Abrir un Jam</a></p>'}<section class="bloque"><h2>Qué se necesita</h2><p class="lectura">Suenan las canciones guardadas en esta tele. Si piden una que no está, se abre su video con el reproductor de YouTube.</p></section>`;
}
const genteFiesta = () => { const s = salaAhora(); const x = s.v?.cola[0]; return `<p class="chapas">${chapasJam()}</p><p class="nota" role="status">${x ? `Primera en la fila: ${esc(x[2])}` : 'La fila está vacía: la primera canción manda.'}</p>`; };
/** Llega alguien o piden algo: se cambia solo ese pedazo. */
export function refrescarFiesta() { const n = $('#tv-gente'); if (n) { const h = genteFiesta(); if (n.dataset.h !== h) { n.dataset.h = h; n.innerHTML = h; } } if (ES_TV) pintarRincon(); }

// ---- El inicio ----
const PLANES = [['#/cine', 'escena', 'Cine', 'La canción, como película'], ['#/fiesta', 'jam', 'Fiesta', 'Piden desde el celular'], ['#/karaoke', 'voz', 'Karaoke', 'La letra, gigante'], ['#/radio', 'radio', 'Radio', 'Emisoras del mundo'], ['#/juegos', 'jugar', 'Juegos', 'El nivel es tu canción'], ['#/calma', 'calma', 'Calma', 'Respirar o concentrarse'], ['#/escena/viaje', 'luces', 'Escenas', 'Lugares para estar'], ['#/trivia', 'metricas', 'Trivia', 'Cuánto saben de música']];
const nombresFoco = (f) => { const a = f.tipo === 'local' ? analizar({ ti: f.p.ti, ar: f.p.ar, al: f.p.al, f: 'local' }) : null; return [a?.titulo || f.p.ti, a?.artista || f.p.ar || f.nombre || '']; };
function ahoraTele() {
  const f = enFoco(); const hay = S.pistas.length > 0;
  if (f) { const [ti, ar] = nombresFoco(f); return `<section class="tv-ahora" style="${tonoDe(f.k)}">${portada(f.k, arteFoco(f), 'grande')}<div><h2>${esc(ti)}</h2><p>${esc(ar)}</p><p class="acciones">${boton('ir-cine', 'Ver el Cine', { ic: 'escena', clase: 'principal' })}${boton('foco-alternar', f.suena ? 'Pausar' : 'Seguir', { ic: f.suena ? 'pausa' : 'play' })}${boton('foco-sig', 'Siguiente', { ic: 'sig' })}</p></div></section>`; }
  return `<section class="tv-ahora vacia">${marcaEntera('cara')}<div><h2>${hay ? '¿Qué ponemos?' : 'Esta pantalla quiere música'}</h2><p>${hay ? `${plural(gruposBib().lista.length, 'canción lista', 'canciones listas')} en esta tele.` : ES_ANDROID ? 'Mándala desde el celular o sintoniza una emisora del mundo.' : 'Agrega tus canciones, sintoniza una emisora o prueba primero con una canción de muestra.'}</p><p class="acciones">${hay ? `${boton('facil-poner', 'Sorpréndeme', { ic: 'azar', clase: 'principal', d: { que: 'azar' } })}${boton('facil-poner', 'Mis favoritas', { ic: 'gusta', d: { que: 'favoritas' } })}` : `${ES_ANDROID ? boton('recibir', 'Traer mi música', { ic: 'bajar', clase: 'principal', d: { de: 'arriba' } }) : boton('elegir-audio', 'Agregar música', { ic: 'mas', clase: 'principal' })}<a class="btn" href="#/radio">${icono('radio')}<span>Radio</span></a>${ES_ANDROID ? '' : boton('poner-ejemplo', 'Canción de muestra', { ic: 'play' })}`}</p></div></section>`;
}
const carril = (t, l) => (l.length ? `<section class="tv-carril"><h2>${t}</h2><ul>${l.join('')}</ul></section>` : '');
const disco = (a, d, k, arte, t, s) => `<li><button type="button" class="toca" data-a="${a}"${Object.entries(d).map(([q, v]) => ` data-${q}="${esc(v)}"`).join('')}>${portada(k, arte)}<strong>${esc(t)}</strong><small>${esc(s)}</small></button></li>`;
export function vTele() {
  const { mapa } = gruposBib(); const ops = opcionesDe().flatMap((x) => x[1]); const de = (...t) => ops.filter(([v]) => t.some((y) => v.startsWith(`${y}:`))); const cual = ([v, n]) => { const c = colaDesp(v); const [p] = c; return c.length > 1 ? disco('tele-pon', { que: v }, v, arteObra(primeraObra(p)), n, plural(c.length, 'canción', 'canciones')) : ''; };
  const top = porEscuchas(todasLasObras()).filter((o) => mapa.has(o.k)).slice(0, 16); const mias = top.length > 3 ? top.map((o) => ({ k: o.k, ti: o.titulo, ar: o.artista })) : gruposBib().lista.slice(0, 16).map((g) => ({ k: g.k, ti: g.titulo, ar: g.artista }));
  return `<h1 class="oculto">Inicio</h1><div id="tv-ahora">${ahoraTele()}</div>${avisoJam()}<ul class="tv-planes">${PLANES.map(([h, i, n, d]) => `<li><a href="${h}">${icono(i)}<strong>${n}</strong><small>${d}</small></a></li>`).join('')}</ul>
  ${carril('Para ti', de('todo', 'mezcla').map(cual).filter(Boolean))}${carril('Tus canciones', mias.map((x) => disco('tele-cancion', { k: x.k }, x.k, arteObra(x.k), x.ti, x.ar)))}${carril('Géneros', de('genero').map(cual).filter(Boolean))}${carril('Tus listas', de('lista').map(cual).filter(Boolean))}${carril('Tus emisoras', de('radio').map(([v, n]) => disco('tele-pon', { que: v }, v, '', n, 'En vivo')))}
  <section class="bloque tv-aparato"><h2>Esta tele</h2>${ES_ANDROID ? `<p>Manda canciones, letras o tu copia desde el celular o el computador, por el wifi de la casa.</p><p class="acciones">${boton('recibir', 'Traer por wifi', { ic: 'bajar', d: { de: 'abajo' } })}${boton('permiso-audio', 'Buscar en la tele y en la USB', { clase: 'leve' })}</p>` : ''}<label class="casilla"><span><strong>Pasar al Cine cuando nadie toque nada</strong><small>Con música sonando, a los dos minutos y medio. También cuida el panel.</small></span><input type="checkbox" data-c="teleCine" ${S.ajustes.teleCine ? 'checked' : ''}></label></section>`;
}
const primeraObra = (p) => gruposBib().lista.find((g) => g.pistas.includes(p))?.k || p.id;
/** Lo que suena cambia sin repintar la pantalla ni perder el foco. */
export function refrescarTele() { const n = $('#tv-ahora'); if (!n) return; const h = ahoraTele(); if (n.dataset.h === h) return; const a = document.activeElement; const cual = n.contains(a) ? a.dataset.a || 'x' : ''; n.dataset.h = h; n.innerHTML = h; if (cual) enfocar($(`[data-a=${cual}]`, n) || $('.principal', n)); }

// ---- Traer por wifi ----
const HOJA_T = 'Traer por wifi';
const vRecibir = (u) => (u ? `<div class="recibe">${dibujoCuadros(u, 'Código con la dirección')}<div><ol><li>Conecta el celular o el computador a este mismo wifi.</li><li>Apunta con la cámara, o escribe la dirección en el navegador.</li><li>Escoge canciones, letras .lrc o tu copia de Like Music. Llegan solas.</li></ol><p class="codigo">${esc(u.replace('http://', ''))}</p></div></div><p id="llegan" role="status"></p><p class="nota">Nada pasa por internet. Hazlo en el wifi de tu casa, no en uno público.</p>` : `<p>Este equipo no está en una red. Conéctalo al wifi, o por cable, y vuelve a intentar.</p><p class="acciones">${boton('recibir', 'Intentar otra vez', { clase: 'principal' })}</p>`);
/** Android contesta con la dirección, o vacío si no hay red. */
export function llegoPuerta(e) { if (!$('#hoja').open || $('#t-hoja')?.textContent !== HOJA_T) return; TL.abrirHoja(HOJA_T, vRecibir(e.u)); enfocarPrimero(); }
let llegaron = 0; const pendientesL = []; const base_ = (n) => n.replace(/\.[^.]+$/, '').toLowerCase();
/** Una canción quedó guardada en el equipo. */
export function llegoCancion() { llegaron++; const n = $('#llegan'); const t = `${plural(llegaron, 'canción recibida', 'canciones recibidas')}.`; if (n) n.textContent = t; else TL.avisar(t); }
/** La letra puede llegar antes que su canción: espera aquí hasta que aparezca. */
export function esperarLetra(n, x) { pendientesL.push({ n: base_(n), x }); if (pendientesL.length > 300) pendientesL.shift(); }
export function letrasListas(pistas) { const r = []; for (const l of [...pendientesL]) { const p = pistas.find((y) => y.fn && base_(y.fn) === l.n) || pistas.find((y) => [y.ar, y.ti].join(' - ').toLowerCase() === l.n || y.ti.toLowerCase() === l.n); if (p) { r.push([p, l.x]); pendientesL.splice(pendientesL.indexOf(l), 1); } } return r; }

// ---- Desde otro equipo: cómo se lleva a la tele ----
export const vLlevar = () => `<header class="cab"><button type="button" class="ic" data-a="volver" aria-label="Volver">${icono('atras')}</button><h1>En la tele</h1></header><p class="entrada">Cine a pantalla completa, karaoke gigante y una fiesta donde cada quien pide desde su celular.</p>
  <section class="bloque"><h2>Tres maneras</h2><ol class="ol-c"><li><strong>Android TV y Google TV</strong><p>Instala la misma app. Trae su propio inicio y se maneja con las flechas del control.</p></li><li><strong>Otra tele</strong><p>${ES_ANDROID ? 'Envía la pantalla del celular con «Smart View», «Transmitir», Miracast o un cable.' : 'Conecta este computador por HDMI y enciende el modo tele.'}</p><p class="acciones">${ES_ANDROID ? boton('proyectar', 'Enviar mi pantalla', { ic: 'subir' }) : boton('modo-tele', 'Encender el modo tele', { ic: 'escena', clase: 'principal' })}</p></li><li><strong>Tu música, sin cables</strong><p>En la tele abre «Traer por wifi»: el celular apunta al código y manda canciones, letras o tu copia con tus listas.</p></li></ol></section>
  <p class="nota">Lo que casi todos saben: en la tele la música se oye mejor con una barra o un parlante. Lo poco conocido: casi todas traen un «modo juego» que quita el retraso de la imagen, y con él las luces y la letra caen más a tiempo.</p>`;

export const accionesTele = {
  'tele-pon': ({ que }) => { const c = colaDesp(que); if (!c.length) return; if (que.startsWith('radio:')) return TL.ponerRadio(c[0]); TL.tocar(c, 0, false); }, 'tele-cancion': ({ k }) => { const { lista } = gruposBib(); const i = Math.max(0, lista.findIndex((g) => g.k === k)); const l = [...lista.slice(i), ...lista.slice(0, i)].map((g) => g.pistas[0]); if (pistasDe(k).length) TL.tocar(l, 0, false); },
  'fiesta-abrir': async () => { await abrirFiesta(); setTimeout(() => TL.donde().tipo === 'fiesta' && enfocarPrimero(), 200); }, 'fiesta-va': () => { if (!enFoco()) TL.ponerAlgo('azar'); TL.andarA('#/cine'); }, recibir: () => { llegaron = 0; TL.abrirHoja(HOJA_T, '<p role="status">Buscando tu red…</p>'); window.LMAndroid.orden('{"o":"recibir","si":true}'); }, 'modo-tele': () => { location.href = `${location.pathname}?tv`; },
};
export function iniciarTele(x) {
  Object.assign(TL, x); $('#hoja').addEventListener('close', () => { if (ES_ANDROID && $('#t-hoja')?.textContent === HOJA_T) window.LMAndroid.orden('{"o":"recibir","si":false}'); }); if (!ES_TV) return;
  document.documentElement.classList.add('tv'); document.addEventListener('keydown', (e) => { toco = Date.now(); if (teclaTele(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); addEventListener('pointerdown', () => { toco = Date.now(); }); setInterval(latidoTele, 1000);
}
