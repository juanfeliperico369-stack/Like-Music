// A tiempo: los audífonos sin cable y algunos parlantes suenan tarde. Aquí se mide cuánto, y las luces y la letra esperan lo mismo.
import { $ } from './base.js';
import { S } from './estado.js';
import { enFoco, posFoco } from './puentes.js';
import { sabida } from './partitura.js';
import { vibrarYa } from './tacto.js';
import { boton } from './vistas.js';
import { corrimiento, ponerCorrimiento } from './letra.js';

/** Casi todo el mundo toca unas centésimas antes del golpe sin darse cuenta. */
const ANTES = 25;
/** De unos toques y los golpes de la canción saca cuánto tarda el sonido en llegar. Devuelve { d, seguro }: milisegundos, y si los toques fueron parejos. Pura. */
export function medirToques(toques, golpes) {
  if (toques.length < 6 || golpes.length < 4) return { d: 0, seguro: false }; const l = toques.slice(1).map((t) => t - golpes.reduce((a, g) => (Math.abs(t - g) < Math.abs(t - a) ? g : a))); const paso = (golpes.at(-1) - golpes[0]) / (golpes.length - 1);
  // Los toques van en círculo: 490 ms tarde y 10 ms antes son casi lo mismo cuando hay un golpe cada 500.
  let x = 0; let y = 0; for (const d of l) { x += Math.cos((d / paso) * 2 * Math.PI); y += Math.sin((d / paso) * 2 * Math.PI); } const r = Math.hypot(x, y) / l.length; let d = (Math.atan2(y, x) / (2 * Math.PI)) * paso; if (d < -90) d += paso; return { d: Math.round(d + ANTES), seguro: r > 0.86 };
}
const TQ = { l: [], golpes: null, dice: '', dedo: -9e9 };
const num_ = () => { const c = Math.round(corrimiento()); return !c ? 'A tiempo' : c < 0 ? `Espera ${-c} ms` : `Se adelanta ${c} ms`; };
export function vATiempo() {
  return `<div class="a-tiempo"><p>Los audífonos sin cable suenan tarde. Toca el tambor al ritmo de la canción y la app mide cuánto.</p><button type="button" id="tambor" class="tambor" data-a="tambor"><b>${TQ.l.length ? 10 - TQ.l.length : 'Toca'}</b><small>${TQ.golpes ? 'Diez toques, uno por golpe' : 'Midiendo la canción…'}</small></button><p class="nota" role="status" id="dice-t">${TQ.dice}</p>
  <div class="cuadre" role="group" aria-label="Momento de las luces y la letra">${boton('luz-tarde', 'Más tarde', { clase: 'leve' })}<output aria-live="polite">${num_()}</output>${boton('luz-pronto', 'Más pronto', { clase: 'leve' })}</div><p class="acciones centro">${boton('luz-cero', 'Volver a cero', { clase: 'leve' })}</p><p class="nota">Se guarda para ${S.salida?.n ? 'esta salida de sonido' : 'este dispositivo'}. Lo poco conocido: casi todos tocamos unas centésimas antes del golpe sin notarlo; la cuenta ya lo descuenta.</p></div>`;
}
const otraVez_ = () => { const n = $('#hoja .a-tiempo'); if (!n) return; const a = document.activeElement?.dataset?.a; n.outerHTML = vATiempo(); if (a) $(`#hoja [data-a="${a}"]`)?.focus({ preventScroll: true }); };
function tocarTambor() {
  const f = enFoco(); if (!f?.suena) { TQ.dice = 'Primero pon la canción a sonar.'; return otraVez_(); } if (!TQ.golpes?.length) { TQ.dice = 'Esta canción no trae un golpe parejo. Usa los botones de abajo.'; return otraVez_(); } vibrarYa({ ms: 12, f: 0.4 }); TQ.l.push(posFoco()); if (TQ.l.length > 1 && TQ.l.at(-1) - TQ.l.at(-2) > 2600) TQ.l = [TQ.l.at(-1)]; TQ.dice = '';
  if (TQ.l.length >= 10) { const m = medirToques(TQ.l, TQ.golpes); TQ.l = []; if (m.seguro && Math.abs(m.d) < 800) { ponerCorrimiento(-m.d); TQ.dice = Math.abs(m.d) < 25 ? 'Ya estaba a tiempo.' : 'Listo: las luces y la letra quedaron cuadradas.'; } else TQ.dice = 'Los toques no salieron parejos. Prueba otra vez.'; } otraVez_();
}
/** El toque se toma al apoyar el dedo, no al levantarlo: ahí se van casi cien milisegundos. */
if (typeof document !== 'undefined') document.addEventListener?.('pointerdown', (e) => { if (e.target.closest?.('#tambor')) { TQ.dedo = performance.now(); tocarTambor(); } });
const moverT = (n) => { ponerCorrimiento(corrimiento() + n); TQ.dice = ''; otraVez_(); };
export const accionesATiempo = ({ abrirHoja }) => ({
  'a-tiempo': async () => { Object.assign(TQ, { l: [], golpes: null, dice: '' }); abrirHoja('Cuadrar luces y letra', vATiempo()); const f = enFoco(); const p = f && f.tipo !== 'radio' ? await sabida(f).catch(() => null) : null; TQ.golpes = p?.rej && p.de !== 'tempo' ? p.rej.golpes.map((x) => x * 1000) : []; otraVez_(); if (!TQ.golpes.length) { TQ.dice = 'De esta grabación no se saben los golpes. Usa los botones de abajo.'; otraVez_(); } },
  tambor: () => { if (performance.now() - TQ.dedo > 900) tocarTambor(); }, 'luz-tarde': () => moverT(-40), 'luz-pronto': () => moverT(40), 'luz-cero': () => { ponerCorrimiento(null); TQ.dice = ''; otraVez_(); },
});
