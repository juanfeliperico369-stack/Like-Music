// Los ajustes de accesibilidad: cómo se ve, se mueve, vibra y habla la app. Lo que la persona no escoge lo decide su sistema.
import { S, guardarAjustes } from './estado.js';

export const ACCESO_BASE = { letra: 100, aire: false, sencilla: false, contraste: null, grandes: false, quieto: null, liso: false, intensas: false, siempre: false, fuerza: 'media', mono: false, habla: true, anuncia: 'no', atajos: true, facil: false, mano: '', pulso: false, vioLector: false };
const DEL_SISTEMA = { contraste: '(prefers-contrast:more)', quieto: '(prefers-reduced-motion:reduce)' };
const pideSistema = (k) => typeof matchMedia === 'function' && matchMedia(DEL_SISTEMA[k]).matches;
/** Lo guardado puede venir de otra versión o dañado: cada valor tiene que servir. */
export function accesoAlDia(a) {
  const r = { ...ACCESO_BASE }; if (!a || typeof a !== 'object') return r;
  for (const [k, v] of Object.entries(ACCESO_BASE)) if (v === null ? typeof a[k] === 'boolean' : typeof a[k] === typeof v) r[k] = a[k];
  r.letra = Math.max(100, Math.min(200, Math.round(r.letra / 10) * 10 || 100)); if (!['suave', 'media', 'fuerte'].includes(r.fuerza)) r.fuerza = 'media'; if (!['no', 'lector', 'voz'].includes(r.anuncia)) r.anuncia = 'no'; if (!['', 'izq', 'der'].includes(r.mano)) r.mano = ''; return r;
}
/** El valor que rige ahora: el escogido o el del sistema. */
export const rige = (k) => { const v = S.ajustes.acceso?.[k] ?? ACCESO_BASE[k]; return v === null ? pideSistema(k) : v; };
export function aplicarAcceso() {
  const r = document.documentElement; for (const k of ['aire', 'sencilla', 'contraste', 'grandes', 'quieto', 'pulso']) r.classList.toggle(k, !!rige(k)); r.classList.toggle('mano', !!rige('mano')); r.classList.toggle('mano-izq', rige('mano') === 'izq');
  const letra = rige('letra'); r.classList.toggle('holgada', letra >= 130 || rige('aire')); let n = document.getElementById('talla'); if (!n) { n = document.createElement('style'); n.id = 'talla'; document.head.append(n); } n.textContent = letra === 100 ? '' : `:root{font-size:${letra}%}`;
}
/** Luces que titilan: apagadas de fábrica, y nunca si el sistema o la persona piden calma. */
export const intensas = () => !!rige('intensas') && !rige('liso') && !rige('quieto');
export async function ponerAcceso(k, v) { S.ajustes.acceso = { ...accesoAlDia(S.ajustes.acceso), [k]: v }; aplicarAcceso(); await guardarAjustes(); }
if (typeof document !== 'undefined') { aplicarAcceso(); for (const q of Object.values(DEL_SISTEMA)) matchMedia(q).addEventListener('change', aplicarAcceso); }
/** Luces de fondo: de fábrica van en pantallas grandes; en el celular las prende quien quiera. */
export const conAmbiente = () => S.ajustes.ambiente ?? (typeof matchMedia === 'function' && matchMedia('(min-width:900px)').matches);
/** Maneras de usar la app, listas para prender con un toque. Se suman; al apagar una, vuelve solo lo suyo. */
export const MANERAS = {
  vista: { n: 'Veo poco', d: 'Letra grande y sencilla, contraste y botones amplios.', a: { letra: 150, contraste: true, sencilla: true, grandes: true } },
  lector: { n: 'Uso lector de pantalla', d: 'Dice cada canción que empieza y nada se desliza.', a: { anuncia: 'lector', quieto: true } },
  oido: { n: 'Oigo poco o no oigo', d: 'La música vibra en todas las pantallas. En «Ver y sentir» se cuenta con palabras.', a: { siempre: true }, s: { sentir: true } },
  mano: { n: 'Uso una sola mano', d: 'Los botones bajan al alcance del pulgar.', a: { mano: 'der' } },
  pulso: { n: 'Me tiemblan las manos', d: 'Botones amplios. Un toque repetido sin querer no cuenta.', a: { pulso: true, grandes: true } },
  letras: { n: 'Me enredo con las letras', d: 'Letra sencilla y más espacio.', a: { sencilla: true, aire: true, letra: 120 } },
  luz: { n: 'Me molesta la luz o el movimiento', d: 'Sin golpes de luz y casi quieto.', a: { quieto: true, liso: true } },
  facil: { n: 'Me pierdo entre tantos botones', d: 'Abre siempre en el modo fácil.', a: { facil: true } },
};
/** ¿Está prendida? La mano vale con cualquiera de las dos. */
export const conManera = (k) => { const m = MANERAS[k]; return Object.entries(m.a).every(([q, v]) => (q === 'mano' ? !!rige(q) : q === 'letra' ? rige(q) >= v : rige(q) === v)) && Object.entries(m.s || {}).every(([q, v]) => S.ajustes[q] === v); };
export async function ponerManera(k) {
  const m = MANERAS[k]; const si = !conManera(k); const otras = Object.keys(MANERAS).filter((x) => x !== k && conManera(x)); const a = accesoAlDia(S.ajustes.acceso);
  for (const [q, v] of Object.entries(m.a)) a[q] = si ? (q === 'letra' ? Math.max(v, a.letra) : v) : otras.some((x) => q in MANERAS[x].a) ? a[q] : ACCESO_BASE[q];
  for (const [q, v] of Object.entries(m.s || {})) S.ajustes[q] = si ? v : false; S.ajustes.acceso = a; aplicarAcceso(); await guardarAjustes(); return si;
}
export async function manerasFuera() { S.ajustes.acceso = { ...ACCESO_BASE, vioLector: accesoAlDia(S.ajustes.acceso).vioLector }; S.ajustes.sentir = false; aplicarAcceso(); await guardarAjustes(); }
/** Quien necesita más tiempo para leer un aviso o llegar a su botón. */
export const sinAfan = () => rige('pulso') || rige('facil') || rige('anuncia') === 'lector' || rige('letra') >= 150;
