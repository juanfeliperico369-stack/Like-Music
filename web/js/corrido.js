// DJ automático: la pantalla de la mezcla sola y las sesiones. Las cuentas están en fusion.js.
import { $, esc, num, plural, reloj } from './base.js';
import { S, obraDePista, todasLasObras } from './estado.js';
import { nombreTono } from './golpe.js';
import { ANIMOS, ajusteFusion, armarSesion, estudiando, estudiarPista, iniciarFusion, ponerFusion, prepararFusion, proximaMezcla, sabeDe } from './fusion.js';
import { R, actual, agachar, posAhora, tocar } from './reproductor.js';
import { fichaDe } from './cultura.js';
import { laBase } from './trivia.js';
import { arteObra, boton, soloIcono } from './vistas.js';
import { portada } from './arte.js';
import { decirVoz } from './voz.js';

const CO = { animo: 'camino', min: 60, arma: null, pintar() {}, avisar() {}, van: 0 };
const ENTRAN = { golpe: 'Golpe con golpe', suave: 'Una se va mientras la otra llega', pegada: 'Van pegadas en el disco: no se tocan' };
export function iniciarCorrido(x) { Object.assign(CO, x); iniciarFusion({ cambio: refrescarCorrido }); prepararFusion(); }
const nombrar = (p) => { const o = todasLasObras().get(obraDePista(p)); return [o?.titulo || p.ti, o?.artista || p.ar]; };
const planco = (p, s, cls) => { const [t, a] = nombrar(p); const k = obraDePista(p); return `<div class="${cls}">${portada(k, arteObra(k))}<span class="txt"><strong>${esc(t)}</strong><small>${[esc(a), s?.bpm ? `${num(s.bpm)} por minuto` : '', s?.tono ? esc(nombreTono(s.tono)) : ''].filter(Boolean).join(' · ')}</small></span></div>`; };
function proxima_() {
  const m = proximaMezcla(); if (!m) return `<p class="nota">${!actual() || actual().url ? 'Pon una canción de tus archivos y aquí verás cómo entra la que sigue.' : S.ajustes.repetir === 'una' ? 'Está repitiendo una sola canción: no hay con qué mezclar.' : 'No hay otra canción en la cola.'}</p>`; const { a, b, plan, sabeA, sabeB } = m; const falta = Math.max(0, plan.sale - posAhora());
  return `${planco(a, sabeA, 'va')}<div class="empalme ${plan.tipo}" style="--d:${Math.round(20 + plan.dura / 300)}%" aria-hidden="true"><i></i><i></i></div>${planco(b, sabeB, 'llega')}<p class="cuando"><b>${ENTRAN[plan.tipo]}</b> ${plan.dura ? `<span>En <span id="falta-mezcla">${reloj(falta)}</span>, durante ${Math.round(plan.dura / 1000)} s</span>` : ''}</p>${plan.tipo === 'golpe' && Math.abs(plan.ritmo - 1) > 0.004 ? `<p class="nota">${plan.ritmo > 1 ? 'Entra un poquito más rápida' : 'Entra un poquito más lenta'} para ir a la par y después vuelve a su paso.</p>` : ''}${!sabeA || !sabeB ? `<p class="nota">${estudiando() ? 'Estudiando las canciones…' : 'Una de las dos no se deja estudiar: la mezcla será sencilla.'}</p>` : plan.casa === 0 ? '<p class="nota">Sus notas chocan, así que la mezcla es corta.</p>' : plan.casa === 2 ? '<p class="nota">Sus notas se llevan bien.</p>' : ''}`;
}
export function vCorrido() {
  const c = ajusteFusion(); const x = CO.arma; const propias = S.pistas.length;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>DJ automático</h1></header><p class="entrada">Une una canción con la otra, golpe con golpe, sin que toques nada.</p>
  <label class="casilla encender"><span><strong>Mezclar solo</strong><small>${c.si ? 'Encendido' : 'Apagado'}</small></span><input type="checkbox" data-fu="si" ${c.si ? 'checked' : ''}></label>
  <div class="dos"><div>${c.si ? `<section><h2>Lo que viene</h2><div class="proxima" id="proxima">${proxima_()}</div></section>` : ''}
  <section class="bloque"><h2>A tu gusto</h2><label class="dial"><span>Cuánto dura la mezcla</span><input type="range" min="2" max="14" step="1" value="${c.s}" data-fu="s" aria-valuetext="${c.s} segundos"><output>${c.s} s</output></label>
  <label class="casilla"><span><strong>Golpe con golpe</strong><small>Ajusta la velocidad si las dos canciones se parecen</small></span><input type="checkbox" data-fu="golpe" ${c.golpe ? 'checked' : ''}></label>
  <label class="casilla"><span><strong>Que Mr Music las presente</strong><small>Cada tres canciones cuenta algo corto de la que entra</small></span><input type="checkbox" data-fu="voz" ${c.voz ? 'checked' : ''}></label></section></div>
  <section class="bloque"><h2>Armar una sesión</h2>${propias < 6 ? '<p>Con seis o más archivos tuyos te armo una sesión completa: escojo, ordeno y mezclo.</p><p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></p>' : x ? `<p role="status">Oyendo tus canciones para ordenarlas: <span id="arma-van">${num(x.n)}</span> de ${num(x.de)}.</p><progress id="arma-barra" max="${x.de}" value="${x.n}" aria-label="Avance"></progress><p class="acciones">${boton('sesion-ya', 'Empezar ya', { clase: 'principal' })}${boton('sesion-no', 'Dejarlo', { clase: 'leve' })}</p>` : `<div class="animos" role="group" aria-label="Ánimo">${Object.entries(ANIMOS).map(([k, a]) => `<button type="button" class="toca" data-a="animo" data-k="${k}" aria-pressed="${CO.animo === k}">${curva_(a.va)}<span class="txt"><strong>${a.n}</strong><small>${a.d}</small></span></button>`).join('')}</div>
  <div class="periodo" role="group" aria-label="Cuánto dura">${[[30, '30 min'], [60, '1 hora'], [120, '2 horas'], [240, '4 horas']].map(([v, t]) => `<button type="button" data-a="sesion-min" data-v="${v}" aria-pressed="${CO.min === v}">${t}</button>`).join('')}</div>
  <p class="acciones">${boton('sesion', 'Armar y sonar', { ic: 'play', clase: 'principal' })}</p>`}</section></div>
  <section class="bloque"><h2>Cómo lo hace</h2><p>Oye cada archivo una vez, aquí mismo: cuenta sus golpes por minuto, busca su tono y encuentra dónde empieza a irse. Después cuadra el primer golpe de la que entra con un golpe fuerte de la que sale.</p>
  <p class="nota">Lo que casi todos saben: dos canciones de velocidad parecida se unen bien. Lo poco conocido: hacia 1969, en el club Sanctuary de Nueva York, Francis Grasso ya cuadraba los golpes de dos discos a mano, con audífonos y el dedo sobre el vinilo.</p>
  <p class="nota">Solo se puede con tus archivos: las otras apps y los videos no dejan que nadie toque su sonido. En el iPhone, el navegador tampoco deja mover el volumen, así que allá las canciones van pegadas, sin mezcla.</p><p class="acciones"><a class="btn" href="#/dj">Mezclar a mano</a></p></section>`;
}
const curva_ = (va) => `<svg viewBox="0 0 50 24" aria-hidden="true"><path d="M${va.map((v, i) => `${i * 10} ${(24 - v * 0.23).toFixed(1)}`).join('L')}"/></svg>`;
export function refrescarCorrido() { const n = $('#proxima'); if (n) n.innerHTML = proxima_(); }
setInterval(() => { const n = $('#falta-mezcla'); if (!n || document.hidden) return; const m = proximaMezcla(); if (m) n.textContent = reloj(Math.max(0, m.plan.sale - posAhora())); }, 1000);

/** Los ajustes de la pantalla. */
export async function cambioCorrido(t) {
  const q = t.dataset.fu; if (!q) return false; await ponerFusion({ [q]: q === 's' ? +t.value : t.checked }); if (q === 'si') { CO.pintar(); CO.avisar(t.checked ? 'Las canciones se mezclan solas.' : 'Las canciones vuelven a sonar de una en una.'); } else refrescarCorrido(); return true;
}
export const moverCorrido = (t) => { if (t.dataset.fu !== 's') return false; t.nextElementSibling.textContent = `${t.value} s`; t.setAttribute('aria-valuetext', `${t.value} segundos`); return true; };
const cuales = () => { const ya = new Set(); return S.pistas.filter((p) => { const k = obraDePista(p); return !ya.has(k) && ya.add(k) && !(p.dur > 900000) && !(p.dur && p.dur < 45000); }); };
async function armar() {
  const todas = cuales(); const hacen = Math.min(todas.length, Math.max(24, Math.ceil(CO.min / 3.5) * 3)); const n = (p) => todasLasObras().get(obraDePista(p))?.n || 0; const l = todas.map((p) => [p, Math.random() + Math.min(1, Math.log2(1 + n(p)) / 5)]).sort((a, b) => b[1] - a[1]).slice(0, hacen).map((x) => x[0]);
  const mio = CO.arma = { n: 0, de: l.length, ya: false }; CO.pintar(); for (const p of l) { if (CO.arma !== mio || mio.ya) break; await estudiarPista(p); mio.n++; const b = $('#arma-barra'); if (b) { b.value = mio.n; $('#arma-van').textContent = num(mio.n); } } if (CO.arma !== mio) return; CO.arma = null;
  const s = armarSesion(l.map((p) => ({ id: p.id, ar: p.ar, dur: p.dur, gusto: Math.min(1, n(p) / 20), p })), { animo: CO.animo, min: CO.min, sabe: sabeDe }).map((x) => x.p); S.ajustes.azar = false; if (S.ajustes.repetir === 'una') S.ajustes.repetir = 'no'; await ponerFusion({ si: true }); CO.van = 0; tocar(s, 0, false); CO.pintar(); CO.avisar(`${plural(s.length, 'canción', 'canciones')}, ordenadas para ir de corrido.`);
}
export const accionesCorrido = { animo: (d) => { CO.animo = d.k; CO.pintar(); }, 'sesion-min': (d) => { CO.min = +d.v; CO.pintar(); }, sesion: () => armar(), 'sesion-ya': () => { if (CO.arma) CO.arma.ya = true; }, 'sesion-no': () => { CO.arma = null; CO.pintar(); }, 'mezcla-sola': async () => { const si = !ajusteFusion().si; await ponerFusion({ si }); CO.pintar(); CO.avisar(si ? 'Las canciones se mezclan solas.' : 'Las canciones vuelven a sonar de una en una.'); } };

/** Lo que dice Mr Music de la que entra. Solo cosas que la app sabe de verdad. */
function presenta(p) { const k = obraDePista(p); const [t, a] = nombrar(p); const f = fichaDe(laBase(), k); const n = todasLasObras().get(k)?.n || 0; return [a ? `Sigue ${t}, de ${a}.` : `Sigue ${t}.`, f?.anio ? `Es de ${f.anio}.` : '', n > 1 ? `La has escuchado ${num(n)} veces.` : ''].filter(Boolean).join(' '); }
let relojPresenta = 0;
/** app.js avisa cada vez que entra una canción. */
export function pasoCorrido() { prepararFusion(); refrescarCorrido(); const c = ajusteFusion(); const p = actual(); clearTimeout(relojPresenta); if (!c.si || !c.voz || !p || p.url || CO.van++ % 3) return; relojPresenta = setTimeout(async () => { if (actual() !== p || !R.sonando) return; agachar(true); await decirVoz(presenta(p)); agachar(false); }, c.s * 1000 + 1500); }
