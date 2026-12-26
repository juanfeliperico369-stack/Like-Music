// La música en la mano: el grave vibra largo y fuerte, el agudo es un toque corto. Sirve con tus archivos y, en Android, con lo que suene en cualquier app.
import { ES_ANDROID } from './base.js';
import { S } from './estado.js';
import { rige } from './acceso.js';
import { golpeador, nivelEn, pulsoDe, vivoAhora } from './pulso.js';
import { PASO } from './medida.js';
import { enFoco, posFoco } from './puentes.js';

/** Lo que el celular dijo de sí mismo. En la web solo se sabe si existe la función de vibrar. */
export const APARATO = { lector: false, vibra: typeof navigator !== 'undefined' && !!navigator.vibrate && typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches };
const FUERZAS = { suave: 0.5, media: 0.75, fuerte: 1 };
/** El toque de un instante, o null. Pura: `m` es la memoria entre un instante y el siguiente. */
export function toqueDe(m, { g, a, ahora }, pega) {
  const sube = a - (m.a ?? a); m.a = (m.a ?? a) + (a - (m.a ?? a)) * 0.5; const hace = ahora - (m.t ?? -1e9);
  if (pega && hace > 90) { m.t = ahora; return { ms: Math.round(26 + g * 44), f: 0.55 + g * 0.45 }; }
  if (sube > 0.2 && a > 0.4 && hace > 140) { m.t = ahora; return { ms: 11, f: 0.3 + a * 0.25 }; } return null;
}
export function vibrarYa({ ms, f }) {
  const x = FUERZAS[rige('fuerza')]; const f2 = Math.min(1, f * x); if (ES_ANDROID) return window.LMAndroid.orden(JSON.stringify({ o: 'vibra', ms, f: Math.max(1, Math.round(f2 * 255)) }));
  navigator.vibrate?.(Math.max(8, Math.round(ms * (0.4 + f2 * 0.8)))); // el navegador no deja escoger la fuerza: se cambia el largo
}
/** Lo que suena ahora: { ms, suena, g, a, b, pulso }. Mide el archivo la primera vez. */
let oyeId = ''; let oyePulso = null; let midiendoP = false;
export function ahoraSuena() {
  const f = enFoco(); if (!f) return null; const id = f.tipo === 'local' ? f.p.id : ''; if (id !== oyeId) { oyeId = id; oyePulso = null; if (id) { midiendoP = true; pulsoDe(f.p).then((p) => { if (oyeId === id) { oyePulso = p; midiendoP = false; } }); } else midiendoP = false; }
  const ms = posFoco(); const v = f.suena && !oyePulso ? vivoAhora() : null; const n = v || (f.suena ? nivelEn(oyePulso, ms) : { g: 0, a: 0 }); return { f, ms, dur: oyePulso ? oyePulso.n * PASO : f.dur, suena: f.suena, ahora: performance.now(), pulso: oyePulso, midiendo: midiendoP, b: null, ...n };
}
let relojT = 0; let memoT = {}; let golpeT = null;
/** Enciende o apaga la vibración según la pantalla: en las escenas y en «Ver y sentir» con un ajuste, y en toda la app con otro. */
export function moverTacto(aqui) {
  const si = S.ajustes.sentir && (aqui || rige('siempre')); if (!si) { clearInterval(relojT); relojT = 0; return false; } if (relojT) return true; memoT = {}; golpeT = golpeador();
  relojT = setInterval(() => { if (document.hidden) return; const t = ahoraSuena(); if (!t?.suena) return; const x = toqueDe(memoT, t, golpeT(t)); if (x) vibrarYa(x); }, 40); return true;
}
