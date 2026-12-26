// «Abrir y contar»: la canción se abre en la app de siempre y Like Music anota lo que sonó.
// En Android la cuenta sale de los controles de música. Un navegador no puede oír otras apps, así que al volver pregunta.
import { ES_ANDROID, esc, plural } from './base.js';
import { S, guardarAjustes, agregarEscuchas, obraDe } from './estado.js';
import { db } from './almacen.js';
import { SERVICIOS, abrirEn } from './puentes.js';
import { boton } from './vistas.js';
import { NAVE } from './aqui.js';

let ida = null; const MIN = 30000; const VENCE = 6 * 36e5;
const olvidarIda = () => { ida = null; db.borrar('varios', 'ida').catch(() => {}); };
export function iniciarSalida({ avisar, abrirHoja, pintar }) {
  db.leer('varios', 'ida').then((x) => { ida ||= x || null; }).catch(() => {});
  let salio = 0;
  const volver = () => {
    if (document.hidden || !ida || ida.preguntada || Date.now() - ida.t < 3000) return; if (Date.now() - ida.t > VENCE) return olvidarIda();
    // Android entrega lo que oyó un momento después de abrir la app.
    if (ES_ANDROID) return setTimeout(() => { if (!ida) return; const l = S.escuchas.filter((e) => e.t >= ida.t - 5000 && e.f === ida.s && !e.s); if (!l.length) return; const suya = l.some((e) => obraDe(e) === ida.k); avisar(suya && l.length === 1 ? `Contada: ${ida.ti}, en ${SERVICIOS[ida.s].n}.` : `${plural(l.length, 'canción contada', 'canciones contadas')} en ${SERVICIOS[ida.s].n}.`); olvidarIda(); }, 1500);
    if (NAVE.version) return olvidarIda(); if (Date.now() - ida.t < MIN || document.querySelector('#hoja').open) return;
    abrirHoja(`¿Sonó ${ida.ti}?`, `<p>Si la escuchaste en ${esc(SERVICIOS[ida.s].n)}, se suma a tu cuenta. Con la <a href="#/navegador">extensión</a> no hay que contestar: se cuenta sola.</p><p class="acciones">${boton('ida-si', 'Sí, sumarla', { clase: 'principal' })}${boton('ida-no', 'No')}</p><p>${boton('ida-nunca', 'No preguntar más', { clase: 'leve' })}</p>`);
    salio = Date.now() - ida.t; ida.preguntada = true; db.borrar('varios', 'ida').catch(() => {});
  };
  document.addEventListener('visibilitychange', volver); addEventListener('focus', volver);
  return {
    'ida-si': async () => { const x = ida; document.querySelector('#hoja').close(); olvidarIda(); if (!x) return; const dur = Math.max(0, ...S.escuchas.filter((e) => obraDe(e) === x.k).map((e) => e.dur || 0)); await agregarEscuchas([{ id: `m:${x.t}`, t: x.t, d: Math.min(salio, dur || 240000), dur, ti: x.ti, ar: x.ar, al: '', f: x.s, via: 'abrir' }]); pintar(); avisar('Sumada.'); },
    'ida-no': () => { olvidarIda(); document.querySelector('#hoja').close(); },
    'ida-nunca': async () => { olvidarIda(); document.querySelector('#hoja').close(); S.ajustes.contarIda = false; await guardarAjustes(); pintar(); avisar('Listo. Lo vuelves a encender en Ajustes.'); },
  };
}
/** Abre la canción y se acuerda de cuál era. La app escogida queda como la de siempre. */
export async function salirA(s, { k = '', texto, ti = '', ar = '' }) {
  if (S.ajustes.casa !== s) { S.ajustes.casa = s; guardarAjustes().catch(() => {}); }
  if (k && ti && S.ajustes.contarIda) { ida = { k, s, ti, ar, t: Date.now() }; db.guardar('varios', ida, 'ida').catch(() => {}); }
  abrirEn(s, texto, ti, ar);
}
/** En Android, sin el permiso para oír otras apps la canción se abriría sin contarse: se avisa una vez. */
export const faltaOido = () => ES_ANDROID && !S.permisos.oido && S.ajustes.contarIda;
