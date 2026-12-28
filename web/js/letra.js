// Letras: la que trae el archivo, un .lrc, la que la persona pega o, si no hay ninguna, la de LRCLIB. Sirve para lo que suene en cualquier app.
import { $, $$, esc, reloj, sinMover } from './base.js';
import { S, ENGANCHE, guardarAjustes } from './estado.js';
import { db } from './almacen.js';
import { analizar } from './identidad.js';
import { leerEtiquetas } from './etiquetas.js';
import { audioDe } from './reproductor.js';
import { decodificar } from './pulso.js';
import { correrLetra, horarioDe } from './boca.js';
import { medirAparte } from './medida.js';
import { retardoWeb } from './sonido.js';
import { enFoco, mandoExterno, posFoco } from './puentes.js';
import { letraEnLinea } from './reconocer.js';
import { boton, soloIcono } from './vistas.js';
import { conPalabras, conToque, traduccionL, vEnLengua } from './enlengua.js';

/** @returns {{conTiempo:boolean, lineas:{t:number,x:string}[]}} */
export function leerLrc(texto) {
  const lineas = []; const sueltas = []; let corrida = 0;
  for (const cruda of String(texto).replace(/^\ufeff/, '').split(/\r\n|\r|\n/)) {
    const of = /^\s*\[offset:\s*([-+]?\d+)\s*\]/i.exec(cruda); if (of) { corrida = +of[1]; continue; }
    if (/^\s*\[(ar|ti|al|au|by|length|re|ve|la|tool|#)\s*:.*\]\s*$/i.test(cruda)) continue;
    const marcas = [...cruda.matchAll(/\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)]; const x = cruda.replace(/\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]|<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '').trim();
    if (!marcas.length) { sueltas.push({ t: 0, x }); continue; }
    const enMs = (m, s, d = '0') => Math.max(0, m * 60000 + s * 1000 + Math.round(`0.${d}` * 1000) - corrida); const pal = [...cruda.matchAll(/<(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?>\s*([^<]*)/g)].filter((w) => w[4].trim()); // algunas letras traen el momento de cada palabra
    for (const [, m, s, d] of marcas) lineas.push({ t: enMs(m, s, d), x, ...(pal.length > 1 && marcas.length === 1 ? { w: pal.map((w) => enMs(w[1], w[2], w[3])), px: pal.map((w) => w[4].trim()) } : {}) });
  }
  if (lineas.length) return { conTiempo: true, lineas: lineas.sort((a, b) => a.t - b.t) };
  while (sueltas.length && !sueltas[0].x) sueltas.shift(); while (sueltas.length && !sueltas.at(-1).x) sueltas.pop();
  return { conTiempo: false, lineas: sueltas };
}
export const escribirLrc = (lineas) => lineas.map(({ t, x }) => { const c = Math.round(t / 10); return `[${String(Math.floor(c / 6000)).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}]${x}`; }).join('\n');
export function lineaEn(lineas, t) { let a = 0; let b = lineas.length; while (a < b) { const m = (a + b) >> 1; if (lineas[m].t <= t) a = m + 1; else b = m; } return a - 1; }

// Se guardan por versión: en la remasterizada la voz puede entrar en otro segundo.
let guardadas = null; const adentro = new Map(); let marcando = null; let ultima = -2;
const claveLetra = (p) => { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return [`${a.obra}#${a.version}`, `${a.obra}#`]; };
const guardarLetras = () => db.guardar('varios', guardadas, 'letras');
export const cargarLetras = async () => (guardadas ||= (await db.leer('varios', 'letras').catch(() => null)) || {});
export async function ponerLetra(p, x) { await cargarLetras(); const [k] = claveLetra(p); if (x.trim()) guardadas[k] = x.slice(0, 60000); else delete guardadas[k]; ENGANCHE.cambio(); await guardarLetras(); }
export async function sumarLetras(otras) { await cargarLetras(); for (const [k, x] of Object.entries(otras || {})) if (typeof x === 'string' && !Object.hasOwn(guardadas, k)) guardadas[k] = x.slice(0, 60000); await guardarLetras(); }
/** Las letras tal como quedan después de juntar equipos. */
export async function reponerLetras(todas) { guardadas = Object.fromEntries(Object.entries(todas).map(([k, x]) => [k, x.slice(0, 60000)])); await guardarLetras(); }
function buscarLetra(p, pintar) {
  if (!guardadas) { cargarLetras().then(pintar); return { espera: true }; }
  const [k, obra] = claveLetra(p); if (guardadas[k]) return { x: guardadas[k], mia: true };
  if (p.ajena) adentro.set(p.id, ''); else if (!adentro.has(p.id)) { adentro.set(p.id, null); audioDe(p).then(leerEtiquetas).then((e) => { adentro.set(p.id, e.letra || ''); pintar(); }).catch(() => { adentro.set(p.id, ''); pintar(); }); }
  const a = adentro.get(p.id); if (a) return { x: a }; if (a === null) return { espera: true };
  const otra = Object.keys(guardadas).find((y) => y.startsWith(obra)); if (otra) return { x: guardadas[otra], otra: true }; const q = pedirLetra(p, pintar); return q === null ? { espera: true } : q === 'instrumental' ? { instrumental: true } : {};
}

/** La letra guardada de una canción cualquiera, en renglones, o null. No busca en internet. */
export function renglonesDe(p) { if (!guardadas) return null; const [k, obra] = claveLetra(p); const x = guardadas[k] || guardadas[Object.keys(guardadas).find((y) => y.startsWith(obra))]; return x ? leerLrc(x).lineas.map((y) => y.x) : null; }
/** La canción de la que se muestra la letra, o null. */
export const pistaLetra = () => { const f = enFoco(); return f && (f.tipo !== 'radio' || f.cancion) ? f.p : null; };
const enRed = new Map(); // por canción: null mientras busca, '' si no hay
function pedirLetra(p, pintar) {
  const [k] = claveLetra(p); if (enRed.has(k)) return enRed.get(k); if (!S.ajustes.enLinea || !S.ajustes.reconocer || S.ajustes.ejemplo) return ''; enRed.set(k, null);
  letraEnLinea(p).then(async (r) => { enRed.set(k, r?.instrumental ? 'instrumental' : r?.x ? 'si' : ''); if (r?.x) await ponerLetra(p, `[by:LRCLIB]\n${r.x}`); pintar(); }).catch(() => { enRed.set(k, ''); setTimeout(() => enRed.delete(k), 60000); pintar(); }); return null;
}
/** Para el karaoke: { lineas } con tiempos, { espera }, o { x } si la letra no los trae. */
let memoVigente = {};
export function letraVigente() { const p = pistaLetra(); if (!p) return {}; const b = buscarLetra(p, () => repintarLetra()); if (b.espera) return { espera: true }; if (!b.x) return {}; if (memoVigente.x !== b.x) { const l = leerLrc(b.x); memoVigente = { x: b.x, id: p.id, ...(l.conTiempo ? { lineas: l.lineas } : {}) }; } return memoVigente; }
// ---- En el momento justo ----
/** Cuánto se le suma a la posición. Manda lo que cuadró la persona; si no, lo que halló la app en el archivo; y siempre, lo del parlante o los audífonos. */
const DL = { auto: null, pide: '', voz: new Map(), radio: {}, tocando: false, voy: '' }; const claveD = () => { const f = enFoco(); const p = pistaLetra(); return p ? `${claveLetra(p)[0]}@${f.tipo === 'ext' ? f.app : f.tipo}` : ''; }; const salidaD = () => S.salida?.id || 'parlante';
const desfases = () => (S.ajustes.desfases ||= {}); const mioD = () => { const f = enFoco(); return f?.tipo === 'radio' ? DL.radio[f.p.id] : desfases()[claveD()]; };
export function desfaseLetra() { const p = pistaLetra(); if (!p) return 0; const m = mioD(); return (m ?? DL.auto?.[p.id] ?? 0) + (S.ajustes.desfaseSalida?.[salidaD()] || 0); }
/** Lo que se corre por la canción sola, sin lo del parlante. */
export const desfaseCancion = () => desfaseLetra() - (S.ajustes.desfaseSalida?.[salidaD()] || 0);
/** Cuánto va adelante la posición de lo que de verdad se oye: lo que demoran los audífonos o el parlante. */
export const corrimiento = () => (S.ajustes.desfaseSalida?.[salidaD()] || 0) - (enFoco()?.tipo === 'local' ? retardoWeb() : 0);
export function ponerCorrimiento(ms) { const d = ms === null ? 0 : ms + (enFoco()?.tipo === 'local' ? retardoWeb() : 0); (S.ajustes.desfaseSalida ||= {})[salidaD()] = Math.round(Math.max(-900, Math.min(900, d))); refrescarCuadre(); return guardarAjustes(); }
export const msLetra = (ms = posFoco()) => ms + desfaseLetra() - (enFoco()?.tipo === 'local' ? retardoWeb() : 0);
let memoH = {};
/** A qué hora entra cada palabra de la letra que va, o null. Con tu archivo sale de la voz; si no, de las sílabas. */
export function horarioLetra() { const l = letraVigente(); if (!l.lineas) return null; const voz = vozDeFoco(); const corre = desfaseCancion(); if (memoH.l !== l.lineas || memoH.voz !== voz || memoH.corre !== corre) memoH = { l: l.lineas, voz, corre, h: horarioDe(l.lineas, voz, corre).map((h, i) => { const y = l.lineas[i]; return y.w && y.px?.length === y.w.length ? { t: y.t, fin: Math.min(l.lineas[i + 1]?.t ?? Infinity, y.w.at(-1) + 900), p: y.w, px: y.px } : { ...h, px: y.x.split(/\s+/).filter(Boolean) }; }) }; return memoH.h; }
/** La línea que va según el horario: la última que ya empezó. */
export const lineaDe = (h, ms) => { let a = 0; let b = h.length; while (a < b) { const m = (a + b) >> 1; if (h[m].t <= ms) a = m + 1; else b = m; } return a - 1; };
/** Dónde canta la voz del archivo que suena, o null. */
export const vozDeFoco = () => DL.voz.get(pistaLetra()?.id) || null;
/** Oye el archivo una vez, busca dónde entra la voz y corre la letra si venía de otra edición. */
async function cuadrarSola() {
  const f = enFoco(); if (f?.tipo !== 'local' || !DL.auto || DL.pide === f.p.id) return; const l = letraVigente(); if (!l.lineas) return; DL.pide = f.p.id; const { id } = f.p; if (DL.voz.has(id)) return;
  try { const v = await medirAparte('voz', await decodificar(f.p, 11025)); if (DL.voz.size > 2) DL.voz.clear(); DL.voz.set(id, v); if (DL.auto[id] === undefined) { const d = correrLetra(l.lineas, v); DL.auto[id] = d || 0; db.guardar('varios', DL.auto, 'desfases').catch(() => {}); if (d) refrescarCuadre(); } } catch { /* sin archivo a mano, queda como venía */ }
}
const textoD = () => { const d = desfaseLetra() / 1000; return !d ? 'A tiempo' : `${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(1).replace('.', ',')} s`; };
/** Los botones para cuadrar la letra; sirven en la letra y en el karaoke. */
export function vCuadre() {
  const f = enFoco(); if (!f) return ''; const m = mioD(); const auto = m === undefined && DL.auto?.[f.p.id];
  return `<div class="cuadre" id="cuadre" role="group" aria-label="Momento de la letra">${boton('letra-tarde', 'Más tarde', { clase: 'leve' })}<output aria-live="polite">${textoD()}</output>${boton('letra-pronto', 'Más pronto', { clase: 'leve' })}${boton('letra-toque', DL.tocando ? 'Toca la línea que están cantando' : 'Cuadrar con un toque', { clase: DL.tocando ? 'principal' : '' })}${m !== undefined && f.tipo !== 'radio' ? boton('letra-suelta', 'Quitar mi ajuste', { clase: 'leve' }) + boton('letra-todas', 'Usar en todas por esta salida', { clase: 'leve' }) : ''}${auto ? '<small>La app la cuadró con la voz de tu archivo.</small>' : f.tipo === 'radio' && !f.desde && m === undefined ? '<small>Entraste con la canción empezada: toca la línea que están cantando y sigue sola.</small>' : ''}</div>`;
}
const refrescarCuadre = () => { const n = $('#cuadre'); if (n) { const a = document.activeElement?.dataset?.a; n.outerHTML = vCuadre(); if (a) $(`#cuadre [data-a="${a}"]`)?.focus({ preventScroll: true }); } ultima = -2; };
async function ponerD(d) { const f = enFoco(); if (!f) return; if (f.tipo === 'radio') DL.radio = { [f.p.id]: d }; else { desfases()[claveD()] = Math.round(d); const l = Object.keys(desfases()); if (l.length > 600) delete desfases()[l[0]]; await guardarAjustes(); } refrescarCuadre(); }
const baseD = () => S.ajustes.desfaseSalida?.[salidaD()] || 0;
/** Tocaron una línea justo cuando la cantan. */
export function tocarLinea(t) { const f = enFoco(); if (!DL.tocando && f?.mueve) return false; DL.tocando = false; ponerD(t + (f?.tipo === 'local' ? retardoWeb() : 0) - posFoco() - baseD()); return true; }
let repintarLetra = () => {}; let vigente = null;
const enMio = (x) => { const t = traduccionL(x); return t ? `<p class="en-mio">${esc(t)}</p>` : ''; };
export function vLetra() {
  const p = pistaLetra(); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Letra</h1>${soloIcono('alcance', 'lupa', 'Buscar en tu música')}${p ? '<a class="btn" href="#/karaoke">Karaoke</a>' : ''}</header>`; vigente = null; ultima = -2;
  if (!p) return `${cab}<section class="vacio"><cara-de quien="roble"></cara-de><h2>No hay nada sonando</h2><p>Pon una canción aquí o en otra app y su letra sale sola.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>`;
  const b = buscarLetra(p, () => repintarLetra()); const nombre = `<p class="entrada">${esc(analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }).titulo)}${p.ar ? `, ${esc(p.ar)}` : ''}</p>`;
  if (marcando && marcando.p !== p.id) marcando = null;
  if (b.espera) return `${cab}${nombre}<p class="nota busca" role="status">Buscando la letra…</p>`;
  if (b.instrumental) return `${cab}${nombre}<section class="vacio"><cara-de quien="roble"></cara-de><h2>Es instrumental</h2><p>Esta canción no tiene letra.</p></section>`;
  if (!b.x) return `${cab}${nombre}<section class="vacio"><cara-de quien="roble"></cara-de><h2>No encontramos la letra</h2><p>Pega una que tengas o elige su archivo .lrc.</p><p class="acciones">${boton('escribir-letra', 'Pegar la letra', { clase: 'principal' })}${boton('elegir-lrc', 'Elegir .lrc')}</p></section>`;
  const l = leerLrc(b.x);
  if (marcando) {
    const { lineas, i } = marcando; const x = lineas[i];
    return `${cab}${nombre}<section class="marcar"><p class="sobre">Línea ${i + 1} de ${lineas.length}</p><p class="ahora">${esc(x.x)}</p><p class="nota">${lineas[i + 1] ? `Sigue: ${esc(lineas[i + 1].x)}` : 'Es la última.'}</p><p class="acciones centro">${boton('marcar-linea', 'Empieza ya', { clase: 'principal' })}</p><p class="acciones centro">${i ? boton('desmarcar-linea', 'Corregir la anterior', { clase: 'leve' }) : ''}${boton('dejar-marcar', 'Cancelar', { clase: 'leve' })}</p></section>`;
  }
  if (l.conTiempo) vigente = l.lineas;
  return `${cab}${nombre}${b.otra ? '<p class="nota">Es la letra que guardaste para otra versión; los tiempos pueden variar.</p>' : ''}
  ${l.conTiempo ? vCuadre() : ''}${/^\[by:LRCLIB\]/.test(b.x) ? '<p class="nota">Letra de <a href="https://lrclib.net/" target="_blank" rel="noopener">LRCLIB</a>, escrita por voluntarios.</p>' : ''}${vEnLengua(l.lineas)}<ol class="letra${l.conTiempo ? ' viva' : ''}">${l.lineas.map((y) => (conToque() ? `<li>${conPalabras(y.x) || '&nbsp;'}${enMio(y.x)}</li>` : l.conTiempo ? `<li><button type="button" data-a="saltar-a" data-t="${y.t}">${esc(y.x) || `<span aria-label="Instrumental, ${reloj(y.t)}">· · ·</span>`}</button>${enMio(y.x)}</li>` : `<li>${esc(y.x) || '&nbsp;'}${enMio(y.x)}</li>`)).join('')}</ol>
  <p class="acciones">${l.conTiempo ? '' : boton('empezar-marcar', 'Ponerle tiempos', {})}${boton('escribir-letra', 'Editar', { clase: 'leve' })}${b.mia ? boton('borrar-letra', 'Borrar', { clase: 'leve' }) : ''}</p>`;
}
export function seguirLetra() {
  if (!vigente) return; const i = lineaEn(vigente, msLetra() + 90); if (i === ultima) return; ultima = i;
  const l = $$('.letra li'); l.forEach((n, j) => { n.classList.toggle('va', j === i); n.classList.toggle('ya', j < i); });
  if (l[i] && !document.hidden) l[i].scrollIntoView({ block: 'center', behavior: sinMover() ? 'auto' : 'smooth' });
}
export const textoLetra = () => { const p = pistaLetra(); const b = p ? buscarLetra(p, () => {}) : {}; return (b.x || '').replace(/^\[by:LRCLIB\]\n/, ''); };

export const ACCIONES_LETRA = {
  'letra-tarde': () => ponerD(desfaseLetra() - baseD() - 200), 'letra-pronto': () => ponerD(desfaseLetra() - baseD() + 200), 'letra-toque': () => { DL.tocando = !DL.tocando; if (location.hash.startsWith('#/letra')) refrescarCuadre(); else location.hash = '#/letra'; }, 'letra-suelta': async () => { delete desfases()[claveD()]; await guardarAjustes(); refrescarCuadre(); },
  'letra-todas': async () => { const d = desfaseLetra(); (S.ajustes.desfaseSalida ||= {})[salidaD()] = Math.round(d - (DL.auto?.[pistaLetra()?.id] || 0)); delete desfases()[claveD()]; await guardarAjustes(); refrescarCuadre(); },
  'empezar-marcar': () => { const p = pistaLetra(); marcando = { p: p.id, i: 0, lineas: leerLrc(textoLetra()).lineas.filter((x) => x.x).map((x) => ({ ...x })) }; repintarLetra(); },
  'marcar-linea': async () => { const m = marcando; m.lineas[m.i].t = Math.max(0, Math.round(posFoco())); m.i++; if (m.i === m.lineas.length) { marcando = null; await ponerLetra(pistaLetra(), escribirLrc(m.lineas)); } repintarLetra(); },
  'desmarcar-linea': () => { marcando.i--; repintarLetra(); },
  'dejar-marcar': () => { marcando = null; repintarLetra(); },
  'borrar-letra': async () => { await ponerLetra(pistaLetra(), ''); repintarLetra(); },
};
export function conectarLetra(pintar) {
  repintarLetra = pintar; db.leer('varios', 'desfases').catch(() => null).then((x) => { DL.auto = x || {}; }); let vez = 0;
  setInterval(() => { const f = enFoco(); if (!f?.suena || document.hidden) return; if (vigente && $('.letra')) seguirLetra(); if (++vez % 25 || !/^#\/(letra|karaoke|cine|sentir)/.test(location.hash)) return; cuadrarSola(); if (f.tipo === 'ext' && vez % 50 === 0) mandoExterno('contar'); }, 80);
}
