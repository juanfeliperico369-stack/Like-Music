// Lo que sigue: una sola fila para tus archivos, los videos y las otras apps. Se arma aquí y nadie tiene que salir a buscar la próxima canción.
import { $, $$, ES_ANDROID, esc, num } from './base.js';
import { S, obraDe, obraDePista, pistasDe, todasLasObras, vetada } from './estado.js';
import { db } from './almacen.js';
import { analizar, llave } from './identidad.js';
import { azarDe, fichaDe } from './cultura.js';
import { laBase } from './trivia.js';
import { R, actual, fijarCola, paraNativo, pausar, ponerAlFinal, ponerDespues, tocar } from './reproductor.js';
import { OYENTES, enFoco, mandoExterno } from './puentes.js';
import { icono, portada } from './arte.js';
import { arteObra, boton, soloIcono } from './vistas.js';
import { cuadre } from './buscador.js';

/** l: lo que pidió la persona. sola: cuando se acaba, sigue con algo parecido. */
export const SIGUE = { l: [], sola: true, edita: false, oidas: [], ideas: null }; let PF = { avisar() {}, abrirHoja() {}, verVideo() {}, repintar() {} }; let hallados = [];
export const iniciarFila = async (x) => { Object.assign(PF, x); const g = await db.leer('varios', 'fila').catch(() => null); if (g) { SIGUE.l = (g.l || []).filter((y) => y?.k && y.ti); SIGUE.sola = g.sola !== false; } mandarFila(); OYENTES.fila = (e) => { if (e.falla) { PF.avisar(`${e.falla} no puso esa canción. Puedes verla en video.`); return; } const i = SIGUE.l.findIndex((y) => y.u === e.va); if (i >= 0) { anotarOida(SIGUE.l[i].k); SIGUE.l.splice(0, i + 1); guardarFila(false); } }; };
/** Android guarda la fila de su lado: así sigue sonando aunque esta pantalla esté cerrada. */
const mandarFila = () => { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'ext-fila', l: SIGUE.l.slice(0, 60).map(({ u, ti, ar }) => ({ u, ti, ar })) })); };
/** Lo que Android pone solo cuando se acaba la cola y la pantalla está cerrada: lo que pediste y, si no hay, archivos tuyos parecidos. */
let reservaDe = '';
export function mandarReserva() {
  if (!ES_ANDROID || !actual() || actual().url) return; const ultima = R.i >= R.cola.length - 1; let l = []; if (ultima) { for (const x of SIGUE.l) { const [p] = pistasDe(x.k); if (!p) break; l.push(p); } if (!SIGUE.l.length && SIGUE.sola) { const k = enFoco()?.k; const o = todasLasObras().get(k); const con = [...new Map(S.pistas.map((p) => [obraDePista(p), p]))].map(([y, p]) => { const f = fichaDe(laBase(), y); return { k: y, p, ti: p.ti, ar: p.ar, n: todasLasObras().get(y)?.n || 0, genero: f?.genero, idioma: f?.idioma, anio: f?.anio }; }); if (con.length > 3) l = parecidasA(fichaDe(laBase(), k), o?.artista || actual().ar, con, azarDe(`reserva${k}`), new Set([k, ...SIGUE.oidas])).slice(0, 25).map((x) => x.p); } }
  const h = l.map((p) => p.id).join(); if (h === reservaDe) return; reservaDe = h; window.LMAndroid.orden(JSON.stringify({ o: 'reserva', l: l.map(paraNativo) }));
}
/** Si empezó a sonar algo de la fila, ya no está por venir. */
export function gastarFila(k) { if (SIGUE.l[0]?.k === k) { SIGUE.l.shift(); guardarFila(); } }
function guardarFila(manda = true) { db.guardar('varios', { l: SIGUE.l, sola: SIGUE.sola }, 'fila').catch(() => {}); if (manda) mandarFila(); refrescarFila(); }
/** El Jam pone aquí lo que sigue. */
export function ponerFila(l) { if (l.length === SIGUE.l.length && l.every((x, i) => x.u === SIGUE.l[i].u)) return; SIGUE.l = l.map(({ u, k, ti, ar }) => ({ u, k, ti, ar })); guardarFila(); }
/** Varias canciones de una vez, delante de lo que ya había. */
export function encolar(l) { const k = new Set(l.map((x) => x.k)); SIGUE.l = [...l.map((x) => suelta_(x.k, x.ti, x.ar)), ...SIGUE.l.filter((x) => !k.has(x.k))].slice(0, 200); guardarFila(); }
/** Varias canciones de una vez, después de lo que ya había. */
export function alFondo(l) { const ya = new Set(SIGUE.l.map((x) => x.k)); SIGUE.l = [...SIGUE.l, ...l.filter((x) => !ya.has(x.k) && ya.add(x.k)).map((x) => suelta_(x.k, x.ti, x.ar))].slice(0, 200); guardarFila(); }
export const anotarOida = (k) => { SIGUE.oidas = [k, ...SIGUE.oidas.filter((x) => x !== k)].slice(0, 40); SIGUE.ideas = null; };
const uid = () => Math.random().toString(36).slice(2, 9); const suelta_ = (k, ti, ar) => ({ u: uid(), k, ti, ar: ar || '' });

// ---- Qué se parece ----
/** Ordena candidatas por parecido con una canción: mismo artista, mismo género, época cercana y cuánto la has oído. Pura. */
export function parecidasA(ficha, artista, candidatas, az, fuera = new Set()) {
  const art = llave(artista || ''); const puntos = (c) => { let s = az() * 2.4; if (art && llave(c.ar).includes(art)) s += 2; if (ficha?.genero && c.genero === ficha.genero) s += 2.6; if (ficha?.idioma && c.idioma === ficha.idioma) s += 1; if (ficha?.anio && c.anio) s += Math.max(0, 1.4 - Math.abs(c.anio - ficha.anio) / 9); return s + Math.min(1.5, Math.log2(1 + (c.n || 0)) / 3) + (c.fama || 0) / 140; };
  const vistos = new Set(); const l = candidatas.filter((c) => !fuera.has(c.k) && !vistos.has(c.k) && vistos.add(c.k)).map((c) => [puntos(c), c]).sort((a, b) => b[0] - a[0]).map((x) => x[1]); const de = new Map(); return l.filter((c) => { const a = llave(c.ar); const n = (de.get(a) || 0) + 1; de.set(a, n); return !a || n <= 2; });
}
let baseLista = null; const deLaBase = () => { const b = laBase(); if (!b) return []; const ya = new Set(); return baseLista ||= [...b.porObra].filter(([, s]) => !ya.has(s) && ya.add(s)).map(([k, s]) => ({ k, ti: s.t, ar: s.ar.slice(0, 3).map((a) => a.n).join(', '), genero: s.genero, idioma: s.idioma, anio: s.anio, fama: s.fama, video: s.video })); };
function candidatas(conVideo) { const obras = todasLasObras(); const b = laBase(); const mias = [...obras.values()].map((o) => { const f = fichaDe(b, o.k); return { k: o.k, ti: o.titulo, ar: o.artista, n: o.n, genero: f?.genero, idioma: f?.idioma, anio: f?.anio, video: S.ajustes.videos[o.k] || f?.video || '' }; }); return [...mias, ...deLaBase()].filter((c) => c.ti && c.ar && (!conVideo || c.video) && !vetada(c.k)); }
/** Las que seguirían solas. conVideo: solo canciones cuyo video ya se conoce. */
export function ideas(n = 3, conVideo = false, k = enFoco()?.k || SIGUE.oidas[0] || '') { const clave = `${k}|${conVideo}`; if (SIGUE.ideas?.clave !== clave) { const o = todasLasObras().get(k); const l = parecidasA(fichaDe(laBase(), k), o?.artista || laBase()?.porObra.get(k)?.ar[0]?.n || enFoco()?.p.ar || '', candidatas(conVideo), azarDe(clave + SIGUE.oidas.length), new Set([k, ...SIGUE.oidas, ...SIGUE.l.map((x) => x.k)])); SIGUE.ideas = { clave, l: l.slice(0, 30) }; } return SIGUE.ideas.l.slice(0, n); }

// ---- Pasar a la siguiente ----
/** Saca la primera de la fila; si no hay, la más parecida. */
export function sacarSiguiente(conVideo = false) { const x = SIGUE.l.shift(); if (x) { guardarFila(); anotarOida(x.k); return x; } if (!SIGUE.sola) return null; const [i] = ideas(1, conVideo); if (!i) return null; anotarOida(i.k); return i; }
/** Pone una canción donde se pueda sin salir de aquí: tu archivo, la app que ya suena o su video. */
export function ponerItem(x) { const [p] = pistasDe(x.k); const e = S.externa; if (p) { if (e?.sonando) mandoExterno('pausar', e.app); tocar([p], 0, false); return 'local'; } if (e?.pide) { if (R.sonando) pausar(); mandoExterno('poner', e.app, { ti: x.ti, ar: x.ar, u: x.u || '' }); return 'ext'; } PF.verVideo(x.k); return 'video'; }
/** Se acabó la cola de tus archivos y la fila todavía tiene. */
export function alAcabar() { if (R.sonando || !SIGUE.l.length || document.hidden && !ES_ANDROID) return; const x = sacarSiguiente(); if (x) ponerItem(x); }

/** Cuando la otra app no deja escoger, la siguiente entra desde aquí apenas termina la que sonaba. */
let previaExt = null;
export function relevoExterno() { const e = S.externa; const a = previaExt; previaExt = e ? { app: e.app, ti: e.ti, dur: e.dur, fin: e.sonando && e.dur ? performance.now() + e.dur - e.pos : 0, pide: e.pide } : null; if (!a?.fin || a.pide || !SIGUE.l.length || document.hidden || R.sonando) return; if (Math.abs(performance.now() - a.fin) < 5000 && (!e || e.app !== a.app || e.ti !== a.ti || !e.sonando)) { const x = sacarSiguiente(); if (x) ponerItem(x); } }

// ---- La lista en pantalla ----
const filaDe = (x, a, i, extra = '') => `<li class="fila"><button type="button" class="toca" data-a="${a}" data-i="${i}">${portada(x.k, arteObra(x.k))}<span class="txt"><strong>${esc(x.ti)}</strong><small>${esc(x.ar)}</small></span></button>${extra}</li>`;
/** Lo que sigue, venga de donde venga. donde: 'local', 'ext' o 'video'. */
export function vFila(donde = enFoco()?.tipo || 'local') {
  const cola = donde === 'local' ? R.cola.slice(R.i + 1, R.i + 31) : []; const ed = SIGUE.edita; const e = donde === 'ext' ? S.externa : null; const hay = cola.length + SIGUE.l.length;
  const propias = cola.map((x, j) => { const i = R.i + 1 + j; const y = analizar({ ti: x.ti, ar: x.ar, al: x.al, f: 'local' }); return filaDe({ k: obraDePista(x), ti: y.titulo, ar: y.artista }, 'ir', i, ed ? `${j ? soloIcono('subir-cola', 'subir', `Subir ${y.titulo}`, { i }) : ''}${soloIcono('quitar-cola', 'cerrar', `Quitar ${y.titulo}`, { i })}` : ''); }).join('');
  const pedidas = SIGUE.l.map((x, i) => filaDe(x, 'fila-ir', i, ed ? `${i ? soloIcono('fila-subir', 'subir', `Subir ${x.ti}`, { i }) : ''}${soloIcono('fila-quitar', 'cerrar', `Quitar ${x.ti}`, { i })}` : '')).join(''); const solas = !hay && SIGUE.sola && donde !== 'local' ? ideas(4, donde === 'video') : [];
  return `<section class="siguen" id="siguen" data-donde="${donde}"><div class="cab chica"><h2>Lo que sigue</h2>${hay ? `<button type="button" class="leve" data-a="fila-editar" aria-pressed="${ed}">${ed ? 'Listo' : 'Editar'}</button>` : ''}</div>${ed && hay > 1 ? `<p class="acciones">${boton('fila-vaciar', 'Quitar todas', { clase: 'leve' })}</p>` : ''}
  <ol class="lista simple">${propias}${pedidas}</ol>${solas.length ? `<p class="nota">${donde === 'ext' ? 'Ideas para agregar:' : 'Después, parecidas:'}</p><ol class="lista simple">${solas.map((x, i) => filaDe(x, 'fila-idea', i, soloIcono('fila-idea-mas', 'mas', `Agregar ${x.ti}`, { i }))).join('')}</ol>` : hay ? '' : '<p class="nota">Nada todavía.</p>'}
  <p class="acciones">${boton('fila-agregar', 'Agregar canciones', { ic: 'mas', clase: 'principal' })}</p>${donde !== 'video' ? '' : `<label class="casilla"><span><strong>Que siga sola</strong><small>Al acabarse tu lista, pone canciones parecidas.</small></span><input type="checkbox" data-fila="sola" ${SIGUE.sola ? 'checked' : ''}></label>`}
  ${e?.cola?.length ? `<details class="nota-v"><summary>Lo que ${esc(e.nombre)} tiene después</summary><ol class="lista simple">${e.cola.map((x) => `<li class="fila"><button type="button" class="toca" data-a="fila-alla" data-i="${x.id}"><span class="txt"><strong>${esc(x.ti)}</strong><small>${esc(x.ar)}</small></span></button></li>`).join('')}</ol><p class="nota">Esa lista es de la app: se puede saltar a una canción, no cambiarla. La tuya va primero.</p></details>` : ''}
  ${e && !e.pide ? `<p class="nota">${esc(e.nombre)} no deja que otra app escoja la canción. Lo que agregues sonará desde tus archivos o en video, con Like Music abierta.</p>` : ''}</section>`;
}
export function refrescarFila() { const n = $('#siguen'); if (!n) return; const f = document.activeElement; const s = n.contains(f) ? `[data-a="${f.dataset.a}"]${f.dataset.i ? `[data-i="${f.dataset.i}"]` : ''}` : ''; const abiertas = $$('details[open]', n).length; const t = document.createElement('template'); t.innerHTML = vFila(n.dataset.donde); n.replaceWith(t.content); if (abiertas) $('#siguen details')?.setAttribute('open', ''); if (s) ($(`#siguen ${s}`) || $('#siguen [data-a=fila-agregar]'))?.focus({ preventScroll: true }); }

// ---- Agregar sin salir ----
export function buscarParaFila(q) {
  const k = llave(q); if (!k) return [...todasLasObras().values()].sort((a, b) => b.n - a.n).slice(0, 14).map((o) => ({ k: o.k, ti: o.titulo, ar: o.artista, n: o.n })); const ya = new Set(); const l = []; const mete = (x, extra) => { const v = cuadre(llave(`${x.ti} ${x.ar}`), k); if (v && !ya.has(x.k)) { ya.add(x.k); l.push([v + extra, x]); } };
  for (const o of todasLasObras().values()) mete({ k: o.k, ti: o.titulo, ar: o.artista, n: o.n }, 2 + Math.min(1, o.n / 50)); for (const p of S.pistas) mete({ k: obraDePista(p), ti: p.ti, ar: p.ar }, 2); for (const x of deLaBase()) mete(x, x.fama / 150); return l.sort((a, b) => b[0] - a[0]).slice(0, 24).map((x) => x[1]);
}
function listaAgregar(q = '') { hallados = buscarParaFila(q); const t = q.trim(); return `${hallados.map((x, i) => `<li class="fila"><span class="quieta">${portada(x.k, arteObra(x.k))}<span class="txt"><strong>${esc(x.ti)}</strong><small>${[esc(x.ar), pistasDe(x.k).length ? 'Tu archivo' : '', x.n ? num(x.n) : ''].filter(Boolean).join(' · ')}</small></span></span>${soloIcono('fila-primera', 'subir', `Poner ${x.ti} de primera`, { i })}${soloIcono('fila-mas', 'mas', `Agregar ${x.ti} al final`, { i })}</li>`).join('')}${t.length > 2 ? `<li class="fila"><button type="button" class="toca" data-a="fila-tal" data-q="${esc(t)}">${icono('lupa')}<span class="txt"><strong>${esc(t)}</strong><small>No está en la lista: agregarla con ese nombre</small></span></button></li>` : ''}`; }
/** Mete una canción en la fila que está mandando. */
export function meterEnFila(x, primera = false) { if (PF.jam?.(x)) return; const donde = $('#siguen')?.dataset.donde || enFoco()?.tipo; const [p] = pistasDe(x.k); if (p && donde === 'local') { if (primera) ponerDespues(p); else ponerAlFinal(p); refrescarFila(); } else { const y = suelta_(x.k, x.ti, x.ar); if (primera) SIGUE.l.unshift(y); else SIGUE.l.push(y); guardarFila(); } PF.avisar(primera ? `Sigue: ${x.ti}` : `Agregada: ${x.ti}`); }
export const buscarFila = (t) => { if (t.dataset.fila !== 'busca') return false; $('#fila-hallados').innerHTML = listaAgregar(t.value); return true; };
export const cambioFila = (t) => { if (t.dataset.fila === 'busca') return true; if (t.dataset.fila !== 'sola') return false; SIGUE.sola = t.checked; guardarFila(false); return true; };
const mover_ = (d, f) => { f(+d.i); guardarFila(); };
export const accionesFila = {
  'fila-editar': () => { SIGUE.edita = !SIGUE.edita; refrescarFila(); }, 'fila-vaciar': () => { const antes = SIGUE.l; const cola = R.cola.slice(R.i + 1); const local = $('#siguen')?.dataset.donde === 'local'; PF.avisar('Quedó vacía.', () => { SIGUE.l = antes; if (local) fijarCola(cola); guardarFila(); }); SIGUE.l = []; SIGUE.edita = false; if ($('#siguen')?.dataset.donde === 'local' && R.cola.length > R.i + 1) PF.vaciarCola(); guardarFila(); }, 'fila-quitar': (d) => mover_(d, (i) => SIGUE.l.splice(i, 1)), 'fila-subir': (d) => mover_(d, (i) => { [SIGUE.l[i - 1], SIGUE.l[i]] = [SIGUE.l[i], SIGUE.l[i - 1]]; }),
  'fila-agregar': () => PF.abrirHoja('Agregar canciones', `<label class="buscar">${icono('lupa')}<input type="search" data-fila="busca" placeholder="Canción o artista" aria-label="Buscar una canción para agregar"></label><ul class="lista simple" id="fila-hallados">${listaAgregar()}</ul>`),
  'fila-mas': (d) => meterEnFila(hallados[+d.i]), 'fila-primera': (d) => meterEnFila(hallados[+d.i], true), 'fila-tal': (d) => { const a = analizar({ ti: d.q, ar: '', f: 'youtube' }); meterEnFila({ k: obraDe({ ti: a.titulo || d.q, ar: a.artista || '', al: '', f: 'ext' }), ti: a.titulo || d.q, ar: a.artista || '' }); },
  'fila-idea-mas': (d) => { const x = SIGUE.ideas?.l[+d.i]; if (x) meterEnFila(x); }, 'fila-alla': (d) => mandoExterno('ir', S.externa?.app || '', { id: +d.i }),
  'fila-ir': (d) => { const donde = $('#siguen')?.dataset.donde; const x = SIGUE.l[+d.i]; if (!x) return; SIGUE.l.splice(0, +d.i + 1); guardarFila(); anotarOida(x.k); if (donde === 'video') PF.verVideo(x.k); else ponerItem(x); }, 'fila-idea': (d) => { const donde = $('#siguen')?.dataset.donde; const x = SIGUE.ideas?.l[+d.i]; if (!x) return; anotarOida(x.k); if (donde === 'video') PF.verVideo(x.k); else ponerItem(x); refrescarFila(); },
};
