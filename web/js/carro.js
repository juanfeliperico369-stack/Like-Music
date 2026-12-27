// Modo carro: andando siempre hay función. Quien maneja, un paisaje que rueda con la canción detrás de teclas enormes; con pasajeros, el Cine completo. Y la lista que Android Auto muestra en el tablero.
import { ES_ANDROID, esc } from './base.js';
import { S, guardarAjustes, pistasDe, todasLasObras } from './estado.js';
import { analizar } from './identidad.js';
import { porEscuchas } from './metricas.js';
import { R, barajar, paraNativo } from './reproductor.js';
import { salidaAhora } from './sonido.js';
import { icono } from './arte.js';
import { boton, gruposBib, soloIcono } from './vistas.js';
import { enFoco } from './puentes.js';
import { colaDesp, opcionesDe } from './despertar.js';
import { apagarCarretera, conCarretera } from './carretera.js';

const CR = { rueda: false, pintar: () => {} };
export const enRuta = () => CR.rueda;
const tecla_ = (a, ic, t, d = {}, clase = '') => `<button type="button" class="tecla ${clase}" data-a="${a}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${icono(ic)}<span>${t}</span></button>`;
export function vCarro() {
  const f = enFoco(); const a = f?.tipo === 'local' ? analizar({ ti: f.p.ti, ar: f.p.ar, al: f.p.al, f: 'local' }) : null; const fav = S.ajustes.radio?.favs?.[0] || S.ajustes.radio?.recientes?.[0];
  if (CR.rueda) return `${conCarretera() ? '<canvas id="carretera" aria-hidden="true"></canvas>' : ''}<div class="ruta"><header><p class="ruta-t"><strong>${f ? esc(a?.titulo || f.p.ti) : 'Listo para el viaje'}</strong><span>${esc(a?.artista || f?.p.ar || f?.nombre || '')}</span></p>${soloIcono('carro-paisaje', 'escena', conCarretera() ? 'Sin paisaje' : 'Paisaje')}${boton('carro-quieto', 'Salir')}</header>
  <div class="ruta-m">${tecla_('foco-ant', 'ant', 'Anterior')}${tecla_(f ? 'foco-alternar' : 'facil-poner', f?.suena ? 'pausa' : 'play', f?.suena ? 'Pausar' : f ? 'Seguir' : 'Poner música', { que: 'azar' }, 'gigante')}${tecla_('foco-sig', 'sig', 'Siguiente')}</div>
  <div class="ruta-b">${tecla_('hablar', 'voz', 'Háblale')}${tecla_('facil-poner', 'gusta', 'Favoritas', { que: 'favoritas' })}${tecla_('facil-poner', 'radio', fav ? esc(fav.ti) : 'Radio', { que: 'radio' })}${tecla_('facil-poner', 'azar', 'Sorpréndeme', { que: 'azar' })}</div></div>`;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Modo carro</h1></header><p class="entrada">La función viaja contigo.</p>
  <div class="quien"><button type="button" class="tecla enorme principal" data-a="carro-ruta">${icono('play')}<span>Voy manejando<small>Cine de carretera: el paisaje rueda con tu canción y se siente de reojo. Encima, teclas enormes.</small></span></button>
  <button type="button" class="tecla enorme" data-a="carro-cine">${icono('caras')}<span>Voy de pasajero<small>El Cine completo mientras ruedan: escenas, bailes, letra y juegos.</small></span></button></div>
  <section class="bloque"><h2>En la pantalla del carro</h2>${ES_ANDROID ? `<p>Con Android Auto, Like Music sale en el tablero junto a las otras apps de música: tus favoritas, tus mezclas, tus listas y tus emisoras. También se le puede decir al asistente «pon una canción en Like Music».</p><p class="nota">Mientras la app no venga de Google Play hay que darle permiso una vez: en Android Auto entra a los ajustes, toca diez veces «Versión e información de permisos», y en los ajustes de desarrollador activa «Orígenes desconocidos».</p>` : '<p>La app de Android sale en el tablero con Android Auto. En esta versión web, abre el enlace en el navegador del carro cuando esté estacionado.</p>'}
  </section>
  <section class="bloque"><h2>Las escenas en la pantalla grande</h2><ol class="ol-c"><li><strong>Si la pantalla de tu carro es Android</strong><p>Instala Like Music en ella, como en un celular. Ahí corre entera: Cine, escenas, letra y juegos.</p></li><li><strong>Si recibe la imagen del celular</strong><p>Por «Smart View», «Transmitir», Miracast o un cable HDMI se ve lo mismo que en tu celular.</p>${ES_ANDROID ? `<p>${boton('proyectar', 'Enviar mi pantalla', { ic: 'subir' })}</p>` : ''}</li><li><strong>Si solo tiene Android Auto o CarPlay</strong><p>Ahí salen tus listas, la carátula y los controles. Google y Apple no dejan que una app de música muestre animaciones propias.</p></li></ol>
  <p class="nota">El Cine completo es para los pasajeros. Quien maneja tiene el paisaje, que no pide mirarlo.</p></section>
  <section class="bloque"><h2>Que suene mejor</h2><p>El ruido de la vía tapa los graves y las partes suaves. El perfil de carro los levanta, y se activa solo cuando te conectas al Bluetooth del carro.</p><p class="acciones"><a class="btn" href="#/sonido">Sonido</a><a class="btn" href="#/auto">DJ automático</a></p>
  <p class="nota">Lo que casi todos saben: el carro es donde más se canta. Lo poco conocido: uno de los primeros radios de carro que se vendieron bien, en 1930, le dio nombre a Motorola: «motor», con el final de «Victrola».</p></section>`;
}
/** Un aviso en el inicio cuando el sonido sale por el carro. */
export const avisoCarro = () => (S.salida?.id && salidaAhora().clase === 'carro' ? `<a class="aviso-jam" href="#/carro">${icono('carro')}<span>Estás en el carro. Abre el modo carro.</span></a>` : '');
const despierta_ = (si) => { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'despierta', si })); };
/** Al salir de la pantalla se deja dormir el celular. */
export function salirCarro() { if (CR.rueda) { CR.rueda = false; despierta_(false); apagarCarretera(); } }
export const accionesCarro = ({ andarA }) => ({
  'carro-ruta': () => { CR.rueda = true; despierta_(true); CR.pintar(); }, 'carro-paisaje': async () => { S.ajustes.carretera = !conCarretera(); await guardarAjustes(); CR.pintar(); }, 'carro-quieto': () => { salirCarro(); CR.pintar(); },
  'carro-cine': async () => { const f = enFoco(); if (f && !S.ajustes.direcciones?.[f.k]) { (S.ajustes.direcciones ||= {})[f.k] = 'copiloto'; await guardarAjustes(); } andarA('#/cine'); document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); },
});
/** Lo que se ve en el tablero. Cada grupo trae su música lista, para que funcione con la app cerrada. Puro salvo por los datos. */
export function gruposCarro() {
  const { lista, mapa } = gruposBib(); const una = (ks) => ks.map((k) => pistasDe(k)[0]).filter(Boolean); const cancion = (p, i, n) => { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return { id: `${n}:${i}`, t: a.titulo || p.ti, s: a.artista || p.ar }; };
  const gustan = una(Object.keys(S.ajustes.gustan)); const top = una(porEscuchas(todasLasObras()).filter((o) => mapa.has(o.k)).slice(0, 60).map((o) => o.k)); const todas = barajar(lista.map((g) => g.pistas[0]).filter(Boolean)).slice(0, 80);
  const ops = opcionesDe(); const mezclas = (ops.find((x) => x[1].some(([v]) => v.startsWith('mezcla:')))?.[1] || []).filter(([v]) => v.startsWith('mezcla:')); const listas = S.ajustes.listas.filter((l) => una(l.ks).length).slice(0, 20); const em = [...S.ajustes.radio.favs, ...S.ajustes.radio.recientes.filter((x) => !S.ajustes.radio.favs.some((y) => y.id === x.id))].slice(0, 30);
  const para = [...(R.cola.length && !R.cola[0].url ? [['seguir', 'Seguir donde iba', R.cola.slice(Math.max(0, R.i)).slice(0, 80)]] : []), ...(gustan.length ? [['gustan', 'Mis favoritas', barajar(gustan).slice(0, 80)]] : []), ...(todas.length ? [['azar', 'Sorpréndeme', todas]] : []), ...mezclas.map(([v, n]) => [v, n, colaDesp(v).slice(0, 60)])].filter(([, , c]) => c.length);
  const conjunto = (id, n, l) => ({ id, n, l: l.map(([v, t, c]) => ({ id: v, t, s: '', cola: c.map(paraNativo), i: 0 })) });
  return [conjunto('para', 'Para ti', para), { id: 'canciones', n: 'Canciones', cola: (top.length ? top : todas).map(paraNativo), l: (top.length ? top : todas).map((p, i) => cancion(p, i, 'canciones')) }, { id: 'radio', n: 'Radio', cola: em.map(paraNativo), l: em.map((e, i) => ({ id: `radio:${i}`, t: e.ti, s: e.ar || '' })) }, conjunto('listas', 'Tus listas', [...(ops.find((x) => x[1].some(([v]) => v.startsWith('genero:')))?.[1] || []).map(([v, n]) => [v, n, colaDesp(v)]), ...listas.map((l) => [`lista:${l.id}`, l.n, una(l.ks).slice(0, 80)])])].filter((g) => g.l.length);
}
let relojCarro = 0; let huellaCarro = '';
/** Le pasa la lista al tablero, sin afán y solo si cambió. */
export function mandarCarro() { if (!ES_ANDROID || S.ajustes.ejemplo) return; clearTimeout(relojCarro); relojCarro = setTimeout(() => (globalThis.requestIdleCallback || setTimeout)(() => { const h = `${S.pistas.length}|${Object.keys(S.ajustes.gustan).length}|${S.ajustes.listas.map((l) => l.n + l.ks.length)}|${S.ajustes.radio.favs.length}|${R.cola.length}|${R.i}`; if (h === huellaCarro) return; huellaCarro = h; const g = gruposCarro(); window.LMAndroid.orden(JSON.stringify({ o: 'carro', grupos: g })); }), 4000); }
export function iniciarCarro(x) { Object.assign(CR, x); mandarCarro(); }
