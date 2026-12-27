// El mando: qué suena en cualquier app, cómo se maneja, por dónde sale y todas las apps de música a un toque, cada una con la cuenta de siempre.
import { $, ES_ANDROID, esc, num, reloj, claveDia } from './base.js';
import { S, todasLasObras } from './estado.js';
import { icono, portada } from './arte.js';
import { SERVICIOS, enFoco, posFoco, fuenteDe, mandoExterno, puedeAqui } from './puentes.js';
import { moverTema } from './temas.js';
import { arteObra, boton, soloIcono, ruta } from './vistas.js';
import { CLASES } from './perfiles.js';
import { salidaAhora } from './sonido.js';
import { vVozAjena } from './sala.js';
import { refrescarFila, vFila } from './fila.js';

export const arteFoco = (f) => (f.tipo === 'ext' && ES_ANDROID ? `/arte-ext/${f.app}?${encodeURIComponent(f.p.ti)}` : arteObra(f.k, 500));
const hoyDe = (f) => { const d = claveDia(Date.now()); let n = 0; for (let i = S.escuchas.length - 1; i >= 0 && claveDia(S.escuchas[i].t) === d; i--) if (!S.escuchas[i].s && S.escuchas[i].f === f) n++; return n; };
export const nombreSalida = () => { const s = salidaAhora(); return s.id && !['parlante', 'cable'].includes(s.tipo) ? s.n : s.id ? CLASES[s.clase] : ''; };
function tarjetaFoco() {
  const f = enFoco(); if (!f) return `<section class="ahora-no"><h2>Silencio</h2><p>${ES_ANDROID ? 'Pon música en cualquier app y aparece aquí.' : 'Pon una canción o una emisora.'}</p></section>`;
  const o = todasLasObras().get(f.k); return `<section class="ahora-si"><div class="arriba">${portada(f.k, arteFoco(f), 'media')}<div class="txt"><p class="sobre">${f.suena ? 'Sonando' : 'En pausa'} en ${esc(f.tipo === 'local' ? SERVICIOS.local.n : f.nombre)}</p><h2><a href="#/sonando">${esc(f.p.ti)}</a></h2><p>${esc(f.p.ar || '')}</p>${o?.n ? `<small>${num(o.n)} ${o.n === 1 ? 'escucha' : 'escuchas'}</small>` : ''}</div></div>
  ${f.dur ? `<input id="avance-mando" type="range" min="0" max="${Math.round(f.dur)}" value="${Math.round(posFoco())}" ${f.mueve ? '' : 'disabled'} aria-label="Avance"><div class="tiempos"><span id="mpos">${reloj(posFoco())}</span><span>${reloj(f.dur)}</span></div>` : ''}
  <div class="mandos grandes">${soloIcono('foco-ant', 'ant', 'Anterior')}${soloIcono('foco-alternar', f.suena ? 'pausa' : 'play', f.suena ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('foco-sig', 'sig', 'Siguiente')}</div>
  <p class="acciones centro">${f.tipo === 'radio' && !f.cancion ? '' : `<a class="btn" href="${ruta('video', f.k)}">${icono('video')}Ver el video</a>`}<a class="btn" href="#/cine">${icono('escena')}Cine</a><a class="btn" href="#/karaoke">Karaoke</a><a class="btn" href="#/letra">Letra</a><a class="btn" href="#/escena/${S.ajustes.escena || 'vinilo'}">Escenas</a>${f.tipo === 'local' ? '<a class="btn" href="#/auto">DJ automático</a>' : ''}<button type="button" data-a="locutor" aria-pressed="${!!S.ajustes.locutor?.si}">Locutor</button><a class="btn" href="#/carro">Modo carro</a>${f.tipo === 'ext' ? boton('abrir-app', ES_ANDROID ? 'Abrir la app' : 'Ir a la página', { d: { app: f.app } }) : ''}</p></section>`;
}
export function vMando() {
  const f = enFoco(); const otras = S.externas.filter((e) => e.app !== f?.app); const s = S.salida; const cual = nombreSalida();
  const apps = ES_ANDROID ? S.apps.map((a) => ({ ...a, f: fuenteDe(a.app), ic: `<img src="/icono/${esc(a.app)}" alt="" loading="lazy">`, a: `data-a="abrir-app" data-app="${esc(a.app)}"` })) : Object.entries(SERVICIOS).filter(([, x]) => x.url).map(([k, x]) => ({ n: x.n, f: k, ic: `<i aria-hidden="true">${esc(x.n.split(' ').map((y) => y[0]).join(''))}</i>`, a: `data-a="abrir-servicio" data-s="${k}"`, h: puedeAqui(k) ? ruta('app', k) : '' }));
  apps.sort((a, b) => hoyDe(b.f) - hoyDe(a.f));
  return `<header class="cab"><h1>Mando</h1>${ES_ANDROID && !S.permisos.oido ? '' : '<a class="btn" href="#/radio">Radio</a>'}<a class="btn" href="#/jam">Jam</a></header>
  ${ES_ANDROID && !S.permisos.oido ? `<section class="bloque"><h2>Falta un permiso</h2><p>Con el «acceso a notificaciones», Like Music ve y maneja lo que suena en todas las apps. No lee tus mensajes.</p>${boton('permiso-oido', 'Activar', { clase: 'principal' })}</section>` : ''}
  <div class="consola"><div id="foco">${tarjetaFoco()}</div><div>${f && f.tipo !== 'local' && ES_ANDROID ? vVozAjena(f.k) : ''}${f?.tipo === 'radio' ? '' : vFila(f?.tipo)}</div></div>
  ${s?.max ? `<section class="volumen"><label class="dial"><span>Volumen</span><input type="range" min="0" max="${s.max}" value="${s.vol}" data-vol aria-label="Volumen"><output>${Math.round((s.vol / s.max) * 100)} %</output></label><p class="acciones">${boton('salidas', 'Cambiar de aparato', { ic: 'parlante' })}${boton('bluetooth', 'Bluetooth', { clase: 'leve' })}</p></section>` : ''}
  <a class="al-corte" href="#/sonido"><span aria-hidden="true"><i class="f-original"></i><i class="f-video"></i><i class="f-reedicion"></i><i class="f-envivo"></i><i class="f-colaboracion"></i></span><b>Sonido</b><small>${cual ? esc(cual) : 'Ecualizador, volumen y capas'}${S.ajustes.sonido.si ? ` · ${S.ajustes.sonido.todas && ES_ANDROID ? 'en todas las apps' : 'encendido'}` : ''}</small></a>
  ${otras.length ? `<section><h2>También abiertas</h2><ul class="lista simple">${otras.map((e) => `<li class="fila"><span class="quieta">${portada(e.ti, `/arte-ext/${e.app}?${encodeURIComponent(e.ti)}`)}<span class="txt"><strong>${esc(e.ti)}</strong><small>${esc(e.ar)} · ${esc(e.nombre)}</small></span></span>${soloIcono('ext', e.sonando ? 'pausa' : 'play', e.sonando ? 'Pausar' : 'Reproducir', { o: 'alternar', app: e.app })}</li>`).join('')}</ul></section>` : ''}
  <section><h2>Tus apps</h2><p class="nota">${ES_ANDROID ? 'Se abren con tu cuenta, tal como la tienes. Like Music cuenta lo que suene.' : 'Entra a una y suena aquí mismo, con letra, escenas y juegos.'}</p><ul class="cajon">${apps.map((a) => { const n = hoyDe(a.f); return `<li>${a.h ? `<a href="${a.h}">` : `<button type="button" class="toca" ${a.a}>`}${a.ic}<strong>${esc(a.n)}</strong>${n ? `<small>${num(n)} hoy</small>` : ''}${a.h ? '</a>' : '</button>'}</li>`; }).join('')}<li><a href="#/radio">${icono('radio')}<strong>Radio</strong></a></li><li><a href="#/biblioteca">${icono('biblioteca')}<strong>${SERVICIOS.local.n}</strong></a></li></ul></section>`;
}
if (typeof document !== 'undefined') setInterval(() => { const a = $('#avance-mando'); if (!a || a.matches(':active') || document.hidden) return; const p = posFoco(); a.value = p; moverTema((p / a.max) * 100); $('#mpos').textContent = reloj(Math.min(p, +a.max)); }, 500);
/** Cambia solo la tarjeta de arriba: el resto de la pantalla no salta con cada canción. */
export const refrescarMando = () => { const n = $('#foco'); const f = enFoco(); const s = $('#siguen'); if (!n || (s && f && s.dataset.donde !== f.tipo) || !s === (!!f && f.tipo !== 'radio')) return false; n.innerHTML = tarjetaFoco(); refrescarFila(); return true; };
export const accionesMando = ({ pasar }) => ({
  salidas: () => window.LMAndroid.pedir('salidas'), bluetooth: () => window.LMAndroid.pedir('bluetooth'),
  'abrir-app': (d) => (ES_ANDROID ? window.LMAndroid.abrirEn(d.app, '', `https://play.google.com/store/apps/details?id=${d.app}`, '', '') : mandoExterno('mostrar', d.app)), 'abrir-servicio': (d) => window.open(new URL(SERVICIOS[d.s].url('x')).origin, '_blank', 'noopener'),
  'foco-alternar': pasar.alternar, 'foco-sig': () => pasar.avanzar(1), 'foco-ant': () => pasar.avanzar(-1), ext: (d) => mandoExterno(d.o, d.app || ''),
});
/** La barra de abajo cuando suena otra app. */
export function vMiniExterna(f) { return `<i class="hilo" id="hilo" style="width:${f.dur ? (posFoco() / f.dur) * 100 : 0}%"></i><a href="#/sonando">${portada(f.k, arteFoco(f))}<span class="txt"><strong>${esc(f.p.ti)}</strong><small>${esc(f.p.ar)} · ${esc(f.nombre)}</small></span></a>${soloIcono('foco-alternar', f.suena ? 'pausa' : 'play', f.suena ? 'Pausar' : 'Reproducir')}${soloIcono('foco-sig', 'sig', 'Siguiente')}`; }
