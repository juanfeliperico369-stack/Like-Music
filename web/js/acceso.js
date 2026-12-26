// Los ajustes de accesibilidad: cómo se ve, se mueve, vibra y habla la app. Lo que la persona no escoge lo decide su sistema.
import { S, guardarAjustes } from './estado.js';

export const ACCESO_BASE = { letra: 100, aire: false, sencilla: false, contraste: null, grandes: false, quieto: null, liso: false, intensas: false, siempre: false, fuerza: 'media', mono: false, habla: true, anuncia: 'no', atajos: true, facil: false };
const DEL_SISTEMA = { contraste: '(prefers-contrast:more)', quieto: '(prefers-reduced-motion:reduce)' };
const pideSistema = (k) => typeof matchMedia === 'function' && matchMedia(DEL_SISTEMA[k]).matches;
/** Lo guardado puede venir de otra versión o dañado: cada valor tiene que servir. */
export function accesoAlDia(a) {
  const r = { ...ACCESO_BASE }; if (!a || typeof a !== 'object') return r;
  for (const [k, v] of Object.entries(ACCESO_BASE)) if (v === null ? typeof a[k] === 'boolean' : typeof a[k] === typeof v) r[k] = a[k];
  r.letra = Math.max(100, Math.min(200, Math.round(r.letra / 10) * 10 || 100)); if (!['suave', 'media', 'fuerte'].includes(r.fuerza)) r.fuerza = 'media'; if (!['no', 'lector', 'voz'].includes(r.anuncia)) r.anuncia = 'no'; return r;
}
/** El valor que rige ahora: el escogido o el del sistema. */
export const rige = (k) => { const v = S.ajustes.acceso?.[k] ?? ACCESO_BASE[k]; return v === null ? pideSistema(k) : v; };
export function aplicarAcceso() {
  const r = document.documentElement; for (const k of ['aire', 'sencilla', 'contraste', 'grandes', 'quieto']) r.classList.toggle(k, !!rige(k));
  const letra = rige('letra'); r.classList.toggle('holgada', letra >= 130 || rige('aire')); let n = document.getElementById('talla'); if (!n) { n = document.createElement('style'); n.id = 'talla'; document.head.append(n); } n.textContent = letra === 100 ? '' : `:root{font-size:${letra}%}`;
}
/** Luces que titilan: apagadas de fábrica, y nunca si el sistema o la persona piden calma. */
export const intensas = () => !!rige('intensas') && !rige('liso') && !rige('quieto');
export async function ponerAcceso(k, v) { S.ajustes.acceso = { ...accesoAlDia(S.ajustes.acceso), [k]: v }; aplicarAcceso(); await guardarAjustes(); }
if (typeof document !== 'undefined') { aplicarAcceso(); for (const q of Object.values(DEL_SISTEMA)) matchMedia(q).addEventListener('change', aplicarAcceso); }
/** Luces de fondo: de fábrica van en pantallas grandes; en el celular las prende quien quiera. */
export const conAmbiente = () => S.ajustes.ambiente ?? (typeof matchMedia === 'function' && matchMedia('(min-width:900px)').matches);
