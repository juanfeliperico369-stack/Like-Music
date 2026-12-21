// Una sola cara para dos motores: <audio> en la web y el servicio nativo en Android.
import { ES_ANDROID } from './base.js';
import { S, agregarEscuchas, guardarAjustes } from './estado.js';
import { db } from './almacen.js';
import { cuenta } from './metricas.js';

export const R = { cola: [], i: -1, sonando: false, pos: 0, dur: 0, error: '', dormir: 0 };
export const actual = () => R.cola[R.i] || null;
const oyentes = new Set();
export const alCambiar = (f) => oyentes.add(f);
const emitir = (que = 'estado') => { for (const f of oyentes) f(que); };

/** Mide tiempo realmente escuchado (no la posición), para que adelantar no infle los números. */
export class Contador {
  constructor(datos) { this.d = datos; this.ms = 0; this.desde = 0; this.t = Date.now(); }
  suena(si) { if (si && !this.desde) this.desde = Date.now(); else if (!si && this.desde) { this.ms += Date.now() - this.desde; this.desde = 0; } }
  async cerrar(dur) {
    this.suena(false); const { ms, d, t } = this; this.ms = 0;
    if (ms < 3000 || !d.ti) return;
    await agregarEscuchas([{ id: `w:${t}:${Math.random().toString(36).slice(2, 7)}`, t, d: Math.round(ms), dur: Math.round(dur || 0), ti: d.ti, ar: d.ar || '', al: d.al || '', f: d.f, via: 'escucha', ...(cuenta(ms, dur) ? {} : { s: 1 }) }]);
    emitir('escucha');
  }
}

export function barajar(lista, primero) {
  const r = lista.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  if (primero) { r.splice(r.indexOf(primero), 1); r.unshift(primero); }
  return r;
}

let audio = null; let contador = null; let url = ''; let relojDormir = 0; let fallos = 0;
if (!ES_ANDROID && typeof Audio !== 'undefined') {
  audio = new Audio(); audio.preload = 'auto';
  const marcar = (si) => { R.sonando = si; contador?.suena(si); if ('mediaSession' in navigator) navigator.mediaSession.playbackState = si ? 'playing' : 'paused'; emitir(); };
  audio.onplaying = () => { fallos = 0; marcar(true); }; audio.onpause = () => marcar(false); audio.onwaiting = () => contador?.suena(false);
  audio.ontimeupdate = () => { R.pos = audio.currentTime * 1000; emitir('tiempo'); };
  audio.ondurationchange = () => { R.dur = Number.isFinite(audio.duration) ? audio.duration * 1000 : 0; emitir('tiempo'); };
  audio.onended = () => avanzar(1, true);
  audio.onerror = () => { if (!audio.src || !actual()) return; R.error = 'Este archivo no se puede reproducir en el navegador.'; emitir('error'); if (++fallos < 4) avanzar(1, true); else { fallos = 0; R.sonando = false; emitir(); } };
  addEventListener('pagehide', () => contador?.cerrar(R.dur));
}

export async function archivoDe(p) {
  if (p.archivo) return p.archivo;
  if (p.manejador) {
    if (await p.manejador.queryPermission({ mode: 'read' }) !== 'granted' && await p.manejador.requestPermission({ mode: 'read' }) !== 'granted') throw new Error('Falta el permiso para leer la carpeta.');
    return p.manejador.getFile();
  }
  throw new Error('No se encontró el archivo.');
}

let pedido = 0;
async function cargarWeb() {
  const p = actual(); if (!p) return;
  const mio = ++pedido;
  await contador?.cerrar(R.dur); contador = null;
  try {
    const f = await archivoDe(p); if (mio !== pedido) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(f); audio.src = url; R.pos = 0; R.dur = p.dur || 0; R.error = '';
    contador = new Contador({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' });
    sesion(p); emitir('pista'); await audio.play();
  } catch (e) { if (e.name === 'AbortError' || mio !== pedido) return; R.error = e.message; R.sonando = false; emitir('error'); }
}
function sesion(p) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: p.ti, artist: p.ar, album: p.al, artwork: p.arte ? [{ src: URL.createObjectURL(p.arte) }] : [] });
  const h = { play: alternar, pause: alternar, previoustrack: () => avanzar(-1), nexttrack: () => avanzar(1), seekto: (e) => buscar(e.seekTime * 1000) };
  for (const [k, f] of Object.entries(h)) try { navigator.mediaSession.setActionHandler(k, f); } catch { /* acción no disponible */ }
}

const mandar = (o, x = {}) => window.LMAndroid.orden(JSON.stringify({ o, ...x }));
const paraNativo = (p) => ({ id: p.nid, ti: p.ti, ar: p.ar, al: p.al, dur: p.dur });

export function tocar(lista, i = 0, azar = S.ajustes.azar) {
  if (!lista.length) return;
  const primero = lista[i];
  R.cola = azar ? barajar(lista, primero) : lista.slice(); R.i = azar ? 0 : i;
  window.dispatchEvent(new Event('lm-toca-local'));
  if (ES_ANDROID) { mandar('cola', { cola: R.cola.map(paraNativo), i: R.i, repetir: S.ajustes.repetir }); emitir('pista'); } else cargarWeb();
}
export function alternar() {
  if (!actual()) return;
  if (ES_ANDROID) return mandar('alternar');
  if (audio.paused) { window.dispatchEvent(new Event('lm-toca-local')); audio.src ? audio.play().catch(() => {}) : cargarWeb(); } else audio.pause();
}
export const pausar = () => { if (R.sonando) alternar(); };
export function avanzar(n, solo = false) {
  if (!R.cola.length) return;
  if (ES_ANDROID) return mandar(n > 0 ? 'siguiente' : 'anterior');
  if (solo && S.ajustes.repetir === 'una' && !R.error) { contador?.cerrar(R.dur); return cargarWeb(); }
  if (n < 0 && R.pos > 4000) return buscar(0);
  let j = R.i + n;
  if (j >= R.cola.length) { if (solo && S.ajustes.repetir !== 'todo') { contador?.cerrar(R.dur); contador = null; R.sonando = false; pedido++; audio.removeAttribute('src'); R.pos = 0; emitir(); return; } j = 0; }
  R.i = j < 0 ? R.cola.length - 1 : j; cargarWeb();
}
export function buscar(ms) { R.pos = ms; if (ES_ANDROID) mandar('buscar', { ms: Math.round(ms) }); else if (audio.src) audio.currentTime = ms / 1000; emitir('tiempo'); }
export function irA(i) { if (!R.cola[i]) return; if (ES_ANDROID) mandar('ir', { i }); else { R.i = i; cargarWeb(); } }
export function ponerDespues(p) { if (!R.cola.length) return tocar([p]); R.cola.splice(R.i + 1, 0, p); if (ES_ANDROID) mandar('insertar', { p: paraNativo(p), i: R.i + 1 }); emitir('cola'); }
export function cambiarRepetir() { const m = ['no', 'todo', 'una']; S.ajustes.repetir = m[(m.indexOf(S.ajustes.repetir) + 1) % 3]; guardarAjustes(); if (ES_ANDROID) mandar('repetir', { modo: S.ajustes.repetir }); emitir(); }
export function cambiarAzar() {
  S.ajustes.azar = !S.ajustes.azar; guardarAjustes();
  const p = actual();
  if (p && S.ajustes.azar) { const resto = barajar(R.cola.slice(R.i + 1)); R.cola = [...R.cola.slice(0, R.i + 1), ...resto]; if (ES_ANDROID) mandar('reordenar', { cola: R.cola.map(paraNativo), i: R.i }); }
  emitir('cola');
}
export function dormirEn(min) {
  R.dormir = min ? Date.now() + min * 60000 : 0;
  if (ES_ANDROID) mandar('dormir', { min }); else { clearTimeout(relojDormir); if (min) relojDormir = setTimeout(() => { R.dormir = 0; pausar(); }, min * 60000); }
  emitir();
}
/** El servicio nativo avisa su estado; la cola puede venir de una sesión anterior de la pantalla. */
export function desdeNativo(e) {
  const antes = actual()?.nid;
  if (e.cola) { const m = new Map(S.pistas.map((p) => [String(p.nid), p])); R.cola = e.cola.map((c) => m.get(String(c.id)) || { ...c, id: `a${c.id}`, nid: c.id }); }
  Object.assign(R, { i: e.i, sonando: e.sonando, pos: e.pos, dur: e.dur, dormir: e.dormir || 0, error: e.error || '' });
  emitir(R.error ? 'error' : antes !== actual()?.nid || e.cola ? 'pista' : 'estado');
}
if (ES_ANDROID) setInterval(() => { if (R.sonando && !document.hidden) { R.pos = Math.min(R.dur || Infinity, R.pos + 500); emitir('tiempo'); } }, 500);

export async function agregarPistas(entradas, leer, progreso) {
  const ya = new Set(S.pistas.map((p) => p.id)); let n = 0;
  const nuevas = [];
  for (const { f, manejador } of entradas) {
    progreso?.(++n, entradas.length);
    const id = `w:${f.name}:${f.size}`; if (ya.has(id)) continue; ya.add(id);
    const e = await leer(f);
    nuevas.push({ id, ti: e.ti || f.name.replace(/\.[^.]+$/, ''), ar: e.ar || '', al: e.al || '', a: +String(e.a || '').slice(0, 4) || 0, arte: e.arte || null, dur: 0, ...(manejador ? { manejador } : { archivo: f }) });
    if (nuevas.length >= 25) { const lote = nuevas.splice(0); await db.guardarVarias('pistas', lote); S.pistas = S.pistas.concat(lote); }
  }
  if (nuevas.length) { await db.guardarVarias('pistas', nuevas); S.pistas = S.pistas.concat(nuevas); }
  return n;
}
