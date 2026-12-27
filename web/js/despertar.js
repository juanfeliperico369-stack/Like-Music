// Dormir y despertar con música o con radio. En Android la alarma vive en el sistema y suena con la app cerrada; en la web, solo mientras la página esté abierta.
import { gruposGenero, listasGenero } from './generos.js';
import { ES_ANDROID, IDIOMA, esc } from './base.js';
import { S, guardarAjustes, pistasDe, todasLasObras } from './estado.js';
import { rige } from './acceso.js';
import { MEZCLAS, mezcla } from './historia.js';
import { R, barajar, dormirEn, paraNativo, subirPoco, tocar } from './reproductor.js';
import { enFoco } from './puentes.js';
import { boton, gruposBib, soloIcono } from './vistas.js';

/** Cuándo suena una alarma. d: siete letras desde el lunes, 1 si suena ese día; sin días, la próxima vez que sea esa hora. Igual que en Despertador.java. */
export function proximaAlarma({ h, m, d = '' }, ahora = Date.now()) {
  for (let i = 0; i < 8; i++) { const x = new Date(ahora); x.setDate(x.getDate() + i); x.setHours(h, m, 0, 0); if (+x > ahora && (!d.includes('1') || d[(x.getDay() + 6) % 7] === '1')) return +x; } return 0;
}
const laLista = () => (S.ajustes.despertar ||= []); const horaDesp = (t) => new Date(t).toLocaleTimeString(IDIOMA, { hour: 'numeric', minute: '2-digit' }); const horaAl = (a) => horaDesp(new Date(2024, 0, 1, a.h, a.m));
const diaCorto = (i, ancho = 'short') => new Date(2024, 0, 1 + i).toLocaleDateString(IDIOMA, { weekday: ancho }); // el 1.º de enero de 2024 fue lunes
export const diasEnPalabras = (d) => (d === '1111111' ? 'Todos los días' : d === '1111100' ? 'De lunes a viernes' : d === '0000011' ? 'Fines de semana' : d.includes('1') ? [...d].map((x, i) => (x === '1' ? diaCorto(i) : '')).filter(Boolean).join(', ') : 'Una sola vez');
function faltaPara(t) { const m = Math.max(1, Math.round((t - Date.now()) / 60000)); const h = Math.floor(m / 60); const r = m % 60; return h ? (r ? `${h} h y ${r} min` : `${h} h`) : `${r} min`; }

/** Con qué se puede despertar: emisoras guardadas, listas, mezclas o toda la biblioteca. */
export function opcionesDe() {
  const r = S.ajustes.radio; const em = [...r.favs, ...r.recientes.filter((x) => !r.favs.some((y) => y.id === x.id))].slice(0, 30); const hay = S.pistas.some((p) => !p.manejador);
  return [['Emisoras', em.map((e) => [`radio:${e.id}`, e.ti])], ['Tu música', hay ? [['todo:', 'Mi biblioteca al azar'], ...Object.entries(MEZCLAS).filter(([k]) => mezcla(k, todasLasObras(), [...gruposBib().mapa.keys()]).some((x) => pistasDe(x).length)).map(([k, x]) => [`mezcla:${k}`, x.n])] : []], ['Géneros', hay ? listasGenero().listas.slice(0, 24).map((x) => [`genero:${x.id}`, x.n]) : []], ['Tus listas', S.ajustes.listas.filter((l) => l.ks.some((k) => pistasDe(k).length)).map((l) => [`lista:${l.id}`, l.n])]].filter(([, l]) => l.length);
}
export function colaDesp(que) {
  const i = que.indexOf(':'); const tipo = que.slice(0, i); const id = que.slice(i + 1); const r = S.ajustes.radio; const una = (ks) => ks.map((k) => pistasDe(k)[0]).filter(Boolean);
  if (tipo === 'radio') { const l = [...r.favs, ...r.recientes]; const e = l.find((x) => x.id === id); return e ? [e, ...r.favs.filter((x) => x.id !== id).slice(0, 4)] : []; } // si la primera no abre, sigue otra de las tuyas
  if (tipo === 'genero') return barajar(gruposGenero(id).map((g) => g.pistas[0])).slice(0, 80); if (tipo === 'lista') return una(S.ajustes.listas.find((l) => l.id === id)?.ks || []); if (tipo === 'mezcla') return una(mezcla(id, todasLasObras(), [...gruposBib().mapa.keys()])); return barajar(S.pistas).slice(0, 60);
}
const nombreQue = (que) => opcionesDe().flatMap((x) => x[1]).find(([v]) => v === que)?.[1] || 'El tono del celular';
/** Android guarda cada alarma con su música lista, para no depender de la app. */
export function mandarAlarmas() { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'despertadores', l: laLista().map((a) => ({ id: a.id, h: a.h, m: a.m, d: a.d, si: a.si, n: nombreQue(a.que), sube: a.sube, vib: !!a.vib, cola: colaDesp(a.que).slice(0, 60).map(paraNativo) })) })); }
let mandadas = false;
/** Android cuenta cuál sigue y cuáles, de una sola vez, ya sonaron. */
export async function llegoAlarma(e) {
  S.despierta = e; let cambio = false; for (const a of laLista()) if (a.si && !a.d.includes('1') && e.si?.[a.id] === false) { a.si = false; cambio = true; } if (cambio) await guardarAjustes(); if (!mandadas) { mandadas = true; if (laLista().length || Object.keys(e.si || {}).length) mandarAlarmas(); }
}
/** En la web se revisa cada pocos segundos: si el computador estaba dormido y se pasó más de cinco minutos, ya no suena. */
let webProxima = 0; let webCual = null;
function mirarWeb() { const l = laLista().filter((a) => a.si); webProxima = 0; webCual = null; for (const a of l) { const t = proximaAlarma(a); if (!webProxima || t < webProxima) { webProxima = t; webCual = a; } } }
if (!ES_ANDROID && typeof document !== 'undefined') setInterval(async () => {
  if (!webProxima || Date.now() < webProxima) return; const a = webCual; const tarde = Date.now() - webProxima > 5 * 60000; if (!a.d.includes('1')) { a.si = false; await guardarAjustes(); } mirarWeb(); if (tarde) return; const cola = colaDesp(a.que); if (!cola.length) return; tocar(cola, 0, false); setTimeout(() => subirPoco(a.sube), 300); refrescarDespertar();
}, 5000);
export const iniciarDespertar = () => { if (!ES_ANDROID) mirarWeb(); };

const SIESTAS = [15, 30, 45, 60, 90];
const quedaDormir = () => (R.dormir === -1 ? 'La música se apaga al terminar esta canción.' : R.dormir > Date.now() ? `Se apaga a las ${horaDesp(R.dormir)}. Al final baja de a poco.` : '');
export function vDespertar() {
  const l = laLista().slice().sort((a, b) => a.h * 60 + a.m - b.h * 60 - b.m); const e = S.despierta; const sigue = ES_ANDROID ? e?.t || 0 : webProxima; const queda = quedaDormir(); const f = enFoco();
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Dormir y despertar</h1></header><div class="dos"><section><h2>Dormir</h2><p class="entrada">${queda || 'La música se apaga sola, bajando de a poco.'}</p>
  <div class="curvas" role="group" aria-label="Apagar en">${SIESTAS.map((m) => `<button type="button" data-a="dormir-en" data-m="${m}">${m} min</button>`).join('')}${f && f.tipo === 'local' ? '<button type="button" data-a="dormir-en" data-m="-1">Al terminar esta canción</button>' : ''}${queda ? '<button type="button" class="leve" data-a="dormir-en" data-m="0">No apagar</button>' : ''}</div>${ES_ANDROID ? '<p class="nota">También sirve con lo que suena en Spotify, YouTube Music y las demás apps.</p>' : ''}<p class="nota">Lo poco conocido: dormido, el oído sigue atento, y un corte repentino puede despertarte. Por eso los últimos 45 segundos bajan suave.</p></section>
  <section><h2>Despertar</h2>${sigue ? `<p class="entrada">La próxima suena en ${faltaPara(sigue)}.</p>` : '<p class="entrada">Con una emisora o con tu música, subiendo de a poco.</p>'}
  ${ES_ANDROID && e && !e.exacta && l.some((a) => a.si) ? `<p class="prueba">Android todavía no deja que suene al minuto exacto: podría llegar tarde o timbrar con el tono del celular. ${boton('despertar-permiso', 'Permitir')}</p>` : ''}
  <ul class="lista simple alarmas">${l.map((a) => `<li class="fila"><button type="button" class="toca" data-a="alarma" data-id="${a.id}"><span class="txt"><strong class="hora">${horaAl(a)}</strong><small>${esc(diasEnPalabras(a.d))} · ${esc(nombreQue(a.que))}</small></span></button><input type="checkbox" data-alarma="${a.id}" aria-label="Encendida, ${horaAl(a)}" ${a.si ? 'checked' : ''}></li>`).join('')}</ul>
  <p class="acciones">${boton('alarma', 'Agregar', { ic: 'mas', clase: l.length ? '' : 'principal' })}</p>
  <p class="nota">${ES_ANDROID ? 'Suena por el volumen de las alarmas, aunque la app esté cerrada. Si la emisora no abre en 25 segundos, timbra el tono del celular.' : 'Aquí solo suena si dejas esta página abierta y el computador despierto. La app de Android sí suena sola.'}</p></section></div>`;
}
function refrescarDespertar() { if (location.hash.startsWith('#/despertar')) dispatchEvent(new Event('lm-despertar')); }
function formaAlarma(a) {
  const op = opcionesDe(); const dias = [...Array(7)].map((_, i) => `<label><input type="checkbox" name="d${i}" ${a.d[i] === '1' ? 'checked' : ''}><span aria-hidden="true">${diaCorto(i, 'narrow')}</span><span class="oculto">${diaCorto(i, 'long')}</span></label>`).join('');
  return `<form data-f="alarma" data-id="${a.id}" class="apilado"><label>Hora<input type="time" name="t" required value="${String(a.h).padStart(2, '0')}:${String(a.m).padStart(2, '0')}"></label><fieldset class="dias"><legend>Días</legend>${dias}</fieldset><p class="nota">Sin días, suena una sola vez.</p>
  ${op.length ? `<label>Con qué<select name="que">${op.map(([n, l]) => `<optgroup label="${n}">${l.map(([v, t]) => `<option value="${esc(v)}" ${v === a.que ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label>` : '<p>Guarda una emisora o agrega música para escoger con qué despertar. Mientras tanto timbra el tono del celular.</p>'}
  <label>Sube de a poco<select name="sube">${[[0, 'No, de una'], [1, 'En 1 minuto'], [3, 'En 3 minutos'], [10, 'En 10 minutos']].map(([v, t]) => `<option value="${v}" ${a.sube === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${ES_ANDROID ? `<label class="casilla"><span><strong>Que también vibre</strong></span><input type="checkbox" name="vib" ${a.vib ? 'checked' : ''}></label>` : ''}<p class="acciones"><button class="principal">Guardar</button>${a.nueva ? '' : boton('alarma-quitar', 'Borrar', { clase: 'leve', d: { id: a.id } })}</p></form>`;
}
export const accionesDespertar = ({ pintar, avisar, abrirHoja, cerrarHoja }) => {
  const queda = async () => { await guardarAjustes(); mandarAlarmas(); if (!ES_ANDROID) mirarWeb(); pintar(); }; addEventListener('lm-despertar', pintar);
  return { acciones: {
    alarma: (d) => { const a = laLista().find((x) => x.id === d.id) || { id: Date.now().toString(36), h: 7, m: 0, d: '1111100', que: opcionesDe()[0]?.[1][0][0] || '', sube: 3, vib: rige('siempre'), nueva: true }; abrirHoja(a.nueva ? 'Nueva alarma' : 'Cambiar la alarma', formaAlarma(a)); },
    'alarma-quitar': async (d) => { const antes = laLista(); S.ajustes.despertar = antes.filter((a) => a.id !== d.id); cerrarHoja(); await queda(); avisar('Alarma borrada.', async () => { S.ajustes.despertar = antes; await queda(); }); }, 'despertar-permiso': () => window.LMAndroid.pedir('alarma'),
  }, formas: { alarma: async (f, d) => {
    const [h, m] = f.t.split(':').map(Number); if (!Number.isFinite(h) || !Number.isFinite(m)) return; const a = { id: d.id, h, m, d: [...Array(7)].map((_, i) => (f[`d${i}`] ? '1' : '0')).join(''), que: f.que || '', sube: +f.sube, vib: !!f.vib, si: true };
    S.ajustes.despertar = [...laLista().filter((x) => x.id !== a.id), a]; cerrarHoja(); if (ES_ANDROID) window.LMAndroid.pedir('avisos'); await queda(); avisar(`Te despierta en ${faltaPara(proximaAlarma(a))}.`);
  } }, cambio: async (t) => { const id = t.dataset.alarma; if (!id) return false; const a = laLista().find((x) => x.id === id); a.si = t.checked; await queda(); if (a.si) avisar(`Te despierta en ${faltaPara(proximaAlarma(a))}.`); return true; } };
};
