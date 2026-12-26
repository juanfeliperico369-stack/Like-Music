// Estar adentro de una escena: los botones se esconden, el celular es la ventana, la pantalla no se apaga y los golpes se sienten en la mano.
import { $, ES_ANDROID, ES_TV, sinMover } from './base.js';

/** Convierte la posición del celular en una mirada de −1 a 1. El centro es como lo tengas: si te acomodas, se corre contigo. Pura. */
export function crearMirada() {
  let c = null; const v = { x: 0, y: 0 };
  return { v, mover(beta, gamma, giro = 0) {
    if (beta === null || gamma === null) return v; let [x, y] = [gamma, beta]; if (giro === 90) [x, y] = [beta, -gamma]; else if (giro === 270 || giro === -90) [x, y] = [-beta, gamma];
    if (!c || Math.abs(x - c[0]) > 75 || Math.abs(y - c[1]) > 75) c = [x, y]; c[0] += (x - c[0]) * 0.006; c[1] += (y - c[1]) * 0.006; v.x = Math.max(-1, Math.min(1, (x - c[0]) / 26)); v.y = Math.max(-1, Math.min(1, (y - c[1]) / 26)); return v;
  } };
}
export const MIRADA = { x: 0, y: 0 };
let ojo = null; const alGirar = (e) => { const { x, y } = ojo.mover(e.beta, e.gamma, screen.orientation?.angle || 0); MIRADA.x = x; MIRADA.y = y; };
let relojSolo = 0; let bloqueo = null; let inmerso = false;
const esperaSolo = () => { clearTimeout(relojSolo); relojSolo = setTimeout(() => { const t = $('.tablas[data-escena]'); if (!t || $('#hoja').open || !ES_TV && t.contains(document.activeElement?.closest?.('header,footer')) && document.activeElement.matches(':focus-visible')) return t && esperaSolo(); t.classList.add('sola'); if (ES_TV) document.activeElement?.blur(); }, ES_TV ? 6000 : 3800); };
/** Muestra los botones y vuelve a esperar para esconderlos. */
let callado = 0;
export function mostrarMandos() { $('.tablas[data-escena]')?.classList.remove('sola'); esperaSolo(); }
export const alternarMandos = () => { const t = $('.tablas[data-escena]'); if (!t) return; if (t.classList.contains('sola')) mostrarMandos(); else { clearTimeout(relojSolo); t.classList.add('sola'); } };
/** Cambiar de escena desde el control sin que salgan los botones. */
export function callarMandos() { callado = Date.now() + 2500; $('.tablas[data-escena]')?.classList.add('sola'); }
const despierta = () => { if (ES_ANDROID || document.hidden || !inmerso) return; navigator.wakeLock?.request('screen').then((x) => { if (inmerso) bloqueo = x; else x.release(); }).catch(() => {}); };
export function entrarInmersion() {
  if (Date.now() < callado) callarMandos(); else mostrarMandos(); if (inmerso) return; inmerso = true; ojo = crearMirada(); if (!sinMover()) addEventListener('deviceorientation', alGirar);
  if (ES_ANDROID) window.LMAndroid.orden('{"o":"inmersa","si":true}'); else { despierta(); document.addEventListener('visibilitychange', despierta); }
}
export function salirInmersion() {
  if (!inmerso) return; inmerso = false; clearTimeout(relojSolo); removeEventListener('deviceorientation', alGirar); MIRADA.x = MIRADA.y = 0;
  if (ES_ANDROID) window.LMAndroid.orden('{"o":"inmersa","si":false}'); else { document.removeEventListener('visibilitychange', despierta); bloqueo?.release().catch(() => {}); bloqueo = null; }
}
