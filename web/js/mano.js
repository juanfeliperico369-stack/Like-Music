// La mano: deslizar una canción, dejar el dedo quieto para escoger varias y arrastrarlas para ordenarlas. Todo lo que se hace con el dedo se puede hacer también con botones y con el teclado.
import { $, ES_TV, esc, plural, sinMover } from './base.js';
import { S, guardarAjustes, pistasDe, vetada, vetar } from './estado.js';
import { rige } from './acceso.js';
import { R, ponerDespues, tocar } from './reproductor.js';
import { ESCOGIDAS, boton, listasOrdenadas, soloIcono } from './vistas.js';
import { encolar } from './fila.js';

let HM = { avisar() {}, abrirHoja() {}, cerrarHoja() {}, pintar() {}, nombres: () => ({}), todas: () => [], pasar() {}, abrirVacia: () => false };
const listaAqui = () => { const m = location.hash.match(/^#\/lista\/([^?]+)/); return m ? S.ajustes.listas.find((l) => l.id === decodeURIComponent(m[1])) : null; };
/** A qué se parece un gesto: 'lado' si va de lado con ganas, 'pasa' si es para mover la pantalla, '' si todavía no se sabe. Pura. */
export const rumbo = (dx, dy) => (Math.abs(dx) < 12 && Math.abs(dy) < 10 ? '' : Math.abs(dx) > 11 && Math.abs(dx) > Math.abs(dy) * 1.5 ? 'lado' : 'pasa');
/** Cuánto corre la fila: sigue el dedo y, pasado el punto en que ya cuenta, se pone dura. Pura. */
export const resiste = (dx, punto) => { const a = Math.abs(dx); return Math.sign(dx) * (a <= punto ? a : punto + (a - punto) * 0.25); };
/** Mueve un elemento a otro puesto. Pura. */
export const mudar = (l, de, a) => { const r = [...l]; const b = Math.max(0, Math.min(r.length - 1, a)); if (de < 0 || de >= r.length) return r; const [x] = r.splice(de, 1); r.splice(b, 0, x); return r; };

// ---- Poner, quitar y guardar varias ----
/** Pone varias canciones después de la que suena, en el orden en que vienen. */
export function variasDespues(ks) {
  const mias = []; const otras = []; for (const k of ks) { const [p] = pistasDe(k); if (p) mias.push(p); else otras.push({ k, ...HM.nombres(k) }); }
  if (mias.length) { if (!R.cola.length) tocar(mias, 0, false); else for (const p of [...mias].reverse()) ponerDespues(p); } if (otras.length) encolar(otras);
  HM.avisar(ks.length > 1 ? `${plural(ks.length, 'canción suena', 'canciones suenan')} después de esta.` : 'Suena después de esta.');
}
/** Saca canciones de una lista, con vuelta atrás. */
export function sacarDe(l, ks) { const antes = l.ks; const fuera = new Set(ks); l.ks = l.ks.filter((k) => !fuera.has(k)); guardarAjustes(); HM.pintar(); HM.avisar(ks.length > 1 ? `${plural(ks.length, 'canción quitada', 'canciones quitadas')} de ${l.n}.` : `Quitada de ${l.n}.`, () => { l.ks = antes; guardarAjustes(); HM.pintar(); }); }
/** No volver a poner estas, con vuelta atrás. */
async function vetarVarias(ks) { const nuevas = ks.filter((k) => !vetada(k)); for (const k of nuevas) vetar(k, true); await guardarAjustes(); HM.pintar(); HM.avisar('No vuelven a sonar solas. Si las buscas tú, sí.', async () => { for (const k of nuevas) vetar(k, false); await guardarAjustes(); HM.pintar(); }); }

// ---- Escoger varias ----
const filaDe_ = (n) => n?.closest?.('li.fila[data-ob]'); let escoge = false;
export const escogiendo = () => escoge;
function pintarBarra() {
  let n = $('#varias'); document.documentElement.classList.toggle('escoge', escoge); if (!escoge) { n?.remove(); return; } const c = ESCOGIDAS.size; const l = listaAqui(); const no = c ? '' : ' disabled'; const b = (a, t) => `<button type="button" data-a="${a}"${no}>${t}</button>`;
  if (!n) { n = document.createElement('div'); n.id = 'varias'; n.setAttribute('role', 'toolbar'); n.setAttribute('aria-label', 'Con las escogidas'); document.body.append(n); }
  n.innerHTML = `<p><b role="status">${c ? plural(c, 'escogida', 'escogidas') : 'Toca las que quieras'}</b>${boton('varias-todas', c && c >= HM.todas().length ? 'Ninguna' : 'Todas', { clase: 'leve' })}${soloIcono('varias-fin', 'cerrar', 'Terminar')}</p><div>${b('varias-despues', 'Después de esta')}${b('varias-lista', 'A una lista')}${l ? b('varias-quitar', 'Quitar de aquí') : b('varias-vetar', 'No ponerlas más')}${[...ESCOGIDAS].every((k) => pistasDe(k).length) ? b('varias-genero', 'Género') : ''}</div>`;
}
const marcarFila = (li) => { const si = ESCOGIDAS.has(li.dataset.ob); li.toggleAttribute('data-on', si); li.querySelector('button,a')?.setAttribute('aria-pressed', si); };
const marcarTodo = () => { for (const li of document.querySelectorAll('li.fila[data-ob]')) marcarFila(li); pintarBarra(); };
const alternarK = (k) => { if (ESCOGIDAS.has(k)) ESCOGIDAS.delete(k); else ESCOGIDAS.add(k); marcarTodo(); };
export function escogerVarias(k = '') { if (ES_TV) return; const ya = escoge; escoge = true; if (k) { if (!ya) ESCOGIDAS.clear(); ESCOGIDAS.add(k); navigator.vibrate?.(18); } marcarTodo(); }
export function finVarias() { if (!escoge && !ESCOGIDAS.size) return; escoge = false; ESCOGIDAS.clear(); for (const li of document.querySelectorAll('li.fila[data-ob]')) { li.removeAttribute('data-on'); li.querySelector('button,a')?.removeAttribute('aria-pressed'); } pintarBarra(); }
const conEstas = (f) => () => { const ks = HM.todas().filter((k) => ESCOGIDAS.has(k)); const l = ks.length ? ks : [...ESCOGIDAS]; if (!l.length) return undefined; finVarias(); return f(l); };
/** Escoger a qué lista van una o varias canciones. */
export function hojaListas(ks) {
  const de = esc(ks.join('\n')); HM.abrirHoja(ks.length > 1 ? `Agregar ${plural(ks.length, 'canción', 'canciones')} a` : 'Agregar a', `<ul class="opciones">${listasOrdenadas().map((l) => `<li><button type="button" data-a="varias-en" data-id="${esc(l.id)}" data-ks="${de}"><span>${esc(l.n)}</span><small>${plural(l.ks.length, 'canción', 'canciones')}</small></button></li>`).join('')}</ul><form data-f="lista" data-k="${de}" class="enlinea"><label class="oculto" for="nl">Nombre</label><input id="nl" name="n" placeholder="Lista nueva" required maxlength="60"><button>Crear</button></form>`);
}

// ---- Deslizar y dejar quieto ----
const PUNTO = 76; let D = null; let sordo = 0;
const queDice = (dx, k) => (dx > 0 ? 'Después de esta' : listaAqui() ? 'Quitar' : 'A una lista');
const soltarFila = (d) => { clearTimeout(d.reloj); const { li } = d; if (!li || d.modo !== 'lado') return; li.classList.add('vuelve'); li.style.setProperty('--dx', '0px'); setTimeout(() => { li.classList.remove('desliza', 'vuelve', 'listo', 'izq'); li.style.removeProperty('--dx'); delete li.dataset.dice; }, sinMover() ? 0 : 190); };
const soltarPasa = (d) => { const n = d.pasa; if (!n) return; n.style.transition = sinMover() ? 'none' : 'transform .18s,opacity .18s'; n.style.transform = ''; n.style.opacity = ''; setTimeout(() => { n.style.transition = ''; }, 200); };
function baja(e) {
  sordo = 0; if (e.button || ES_TV || $('#hoja').open && !filaDe_(e.target)) return; const asa = e.target.closest?.('[data-asa]'); if (asa) return empezarMudanza(e, asa);
  if (rige('pulso') || e.pointerType === 'mouse' || e.clientX < 24 || e.clientX > innerWidth - 24) return; const li = filaDe_(e.target); const pasa = li ? null : e.target.closest?.('#mini,.sonido .a-tema'); if (!li && !pasa) return;
  D = { id: e.pointerId, x: e.clientX, y: e.clientY, li, pasa, modo: '', dx: 0, reloj: li && !escoge ? setTimeout(() => { if (D?.li === li && !D.modo) { D.modo = 'quieto'; sordo = 1; escogerVarias(li.dataset.ob); } }, 480) : 0 };
}
function mueve(e) {
  if (MU) return moverMudanza(e); if (!D || e.pointerId !== D.id || D.modo === 'pasa' || D.modo === 'quieto') return; const dx = e.clientX - D.x; const dy = e.clientY - D.y;
  if (!D.modo) { D.modo = rumbo(dx, dy); if (!D.modo) return; clearTimeout(D.reloj); if (D.modo === 'lado' && D.li && escoge) D.modo = 'pasa'; if (D.modo === 'pasa') return; sordo = 1; D.li?.classList.add('desliza'); }
  D.dx = dx; const va = resiste(dx, PUNTO); const ya = Math.abs(dx) >= PUNTO;
  if (D.li) { D.li.style.setProperty('--dx', `${va}px`); D.li.dataset.dice = queDice(dx, D.li.dataset.ob); D.li.classList.toggle('izq', dx < 0); D.li.classList.toggle('listo', ya); } else { D.pasa.style.transform = `translateX(${va}px)`; D.pasa.style.opacity = 1 - Math.min(0.5, Math.abs(va) / 260); }
  if (ya !== !!D.ya) { D.ya = ya; if (ya) navigator.vibrate?.(12); }
}
function sube(e) {
  if (MU) return soltarMudanza(e.type === 'pointercancel'); const d = D; if (!d || e.pointerId !== d.id) return; D = null; if (d.li) soltarFila(d); else soltarPasa(d); if (d.modo !== 'lado' || !d.ya || e.type === 'pointercancel') return;
  if (d.pasa) return HM.pasar(d.dx < 0 ? 1 : -1); const k = d.li.dataset.ob; if (d.dx > 0) return variasDespues([k]); const l = listaAqui(); if (l) sacarDe(l, [k]); else hojaListas([k]);
}

// ---- Ordenar arrastrando ----
let MU = null; let ordena = '';
export const ordenando = () => ordena;
const altoFila = (li) => li.getBoundingClientRect().height + (parseFloat(getComputedStyle(li.parentElement).rowGap) || 0);
function empezarMudanza(e, asa) {
  const li = filaDe_(asa); const l = listaAqui(); const i = l?.ks.indexOf(li?.dataset.ob); if (!l || i < 0) return; e.preventDefault(); const r = li.getBoundingClientRect(); const copia = li.cloneNode(true); copia.id = 'va-mudando'; copia.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(copia); const raya = document.createElement('i'); raya.id = 'raya-muda'; raya.style.cssText = `left:${r.left}px;width:${r.width}px`; document.body.append(raya);
  const alto = altoFila(li); MU = { l, i, a: i, alto, copia, raya, y0: e.clientY, top: r.top, techo: r.top + scrollY - i * alto, y: e.clientY, raf: 0 }; navigator.vibrate?.(12); sordo = 1; const corre = () => { if (!MU) return; const v = MU.y < 110 ? MU.y - 110 : MU.y > innerHeight - 170 ? MU.y - innerHeight + 170 : 0; if (v) { scrollBy(0, v * 0.16); ponerRaya(); } MU.raf = requestAnimationFrame(corre); }; MU.raf = requestAnimationFrame(corre); ponerRaya();
}
function ponerRaya() { const m = MU; const y = m.y + scrollY - m.techo; m.a = Math.max(0, Math.min(m.l.ks.length - 1, Math.floor(y / m.alto))); m.copia.style.transform = `translateY(${m.y - m.y0}px)`; m.raya.style.top = `${m.techo - scrollY + (m.a + (m.a > m.i ? 1 : 0)) * m.alto}px`; }
function moverMudanza(e) { e.preventDefault(); MU.y = e.clientY; ponerRaya(); }
function soltarMudanza(nada) { const m = MU; MU = null; cancelAnimationFrame(m.raf); m.copia.remove(); m.raya.remove(); if (!nada && m.a !== m.i) { m.l.ks = mudar(m.l.ks, m.i, m.a); guardarAjustes(); HM.pintar(); } }
const conTeclas = (e) => { const asa = e.target.closest?.('[data-asa]'); const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!asa || !d) return; const l = listaAqui(); const k = filaDe_(asa)?.dataset.ob; const i = l?.ks.indexOf(k); if (!l || i < 0) return; e.preventDefault(); e.stopPropagation(); l.ks = mudar(l.ks, i, i + d); guardarAjustes(); HM.pintar(); document.querySelector(`li.fila[data-ob="${CSS.escape(k)}"] [data-asa]`)?.focus(); };

export function iniciarMano(x) {
  Object.assign(HM, x); document.addEventListener('pointerdown', baja); document.addEventListener('pointermove', mueve, { passive: false }); document.addEventListener('pointerup', sube); document.addEventListener('pointercancel', sube); document.addEventListener('keydown', conTeclas, true);
  document.addEventListener('touchmove', (e) => { if (MU) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => { const li = filaDe_(e.target); if (!li || ES_TV || e.shiftKey) return; e.preventDefault(); if (e.pointerType === 'touch' || D) return; if (escoge) alternarK(li.dataset.ob); else escogerVarias(li.dataset.ob); });
  document.addEventListener('click', (e) => { if (sordo) { sordo = 0; if (filaDe_(e.target) || e.target.closest('#mini,.a-tema')) { e.preventDefault(); e.stopPropagation(); return; } } const li = escoge && filaDe_(e.target); if (li) { e.preventDefault(); e.stopPropagation(); alternarK(li.dataset.ob); } }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && escoge && !$('#hoja').open) { e.preventDefault(); finVarias(); } });
}
/** Al cambiar de pantalla se suelta todo. */
export function soltarMano() { finVarias(); ordena = ''; }
export const accionesMano = {
  varias: () => escogerVarias(), 'varias-fin': finVarias, 'varias-todas': () => { const l = HM.todas(); if (ESCOGIDAS.size >= l.length) ESCOGIDAS.clear(); else for (const k of l) ESCOGIDAS.add(k); marcarTodo(); },
  'varias-despues': conEstas(variasDespues), 'varias-lista': conEstas(hojaListas), 'varias-quitar': conEstas((ks) => { const l = listaAqui(); if (l) sacarDe(l, ks); }), 'varias-vetar': conEstas(vetarVarias), 'varias-genero': conEstas((ks) => HM.genero(ks.join('\n'))),
  'varias-en': async (d) => { const l = S.ajustes.listas.find((x) => x.id === d.id); if (!l) return; const antes = l.ks; const ya = new Set(antes); const nuevas = d.ks.split('\n').filter((k) => !ya.has(k)); l.ks = [...antes, ...nuevas]; await guardarAjustes(); HM.cerrarHoja(); HM.pintar(); if (nuevas.length) HM.avisar(nuevas.length > 1 ? `${plural(nuevas.length, 'canción agregada', 'canciones agregadas')} a ${l.n}.` : `Agregada a ${l.n}.`, async () => { l.ks = antes; await guardarAjustes(); HM.pintar(); }); else HM.avisar(`Ya estaba en ${l.n}.`); },
  'lista-ordenar': () => { ordena = ordena ? '' : listaAqui()?.id || ''; if (ordena && S.ajustes.ordenG) { S.ajustes.ordenG = ''; guardarAjustes(); } S.buscaGrupo = ''; finVarias(); if ($('#hoja').open) HM.cerrarHoja(); HM.pintar(); },
};
