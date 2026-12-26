// Listas enteras sin botón de «más»: solo existen en la pantalla las filas que se ven, aunque haya diez mil.
import { limpiar } from './identidad.js';

const CORTA = 60; const porMontar = new Map(); let vivas = []; let numero = 0;
/** Lista de cualquier largo. `fila(x, i)` devuelve un <li>. Con pocas filas sale tal cual. */
export function larga(l, fila, { clase = 'lista', tag = 'ul', letra = null } = {}) {
  if (l.length <= CORTA) return `<${tag} class="${clase}">${l.map(fila).join('')}</${tag}>`;
  const id = String(++numero); porMontar.set(id, { l, fila, letra }); return `<${tag} class="${clase} larga" data-larga="${id}"></${tag}>`;
}
/** Qué filas se ven. Pura: alto de fila, columnas, y el tramo visible contado desde el comienzo de la lista. */
export function tramoVisible(n, alto, cols, arriba, ventana) {
  const total = Math.ceil(n / cols); const de = Math.max(0, Math.floor((arriba - ventana * 0.7) / alto)); const a = Math.min(total, Math.ceil((arriba + ventana * 1.7) / alto));
  return { de: Math.min(de, Math.max(0, total - 1)) * cols, a: Math.min(n, Math.max(a, 1) * cols), total };
}
const pintarTramo = (v, forzar) => {
  const { de, a, total } = tramoVisible(v.l.length, v.alto, v.cols, -v.ul.getBoundingClientRect().top, innerHeight); if (!forzar && v.de === de && v.a === a) return;
  const foco = v.ul.contains(document.activeElement) ? [document.activeElement.closest('li')?.dataset.n, [...(document.activeElement.closest('li')?.querySelectorAll('a,button') || [])].indexOf(document.activeElement)] : null;
  v.de = de; v.a = a; v.ul.style.height = `${total * v.alto - v.hueco}px`; v.ul.style.paddingTop = `${(de / v.cols) * v.alto}px`;
  v.ul.innerHTML = v.l.slice(de, a).map((x, i) => v.fila(x, de + i).replace(/^\s*<li/, `<li data-n="${de + i}" aria-setsize="${v.l.length}" aria-posinset="${de + i + 1}"`)).join('');
  if (foco) v.ul.querySelector(`[data-n="${foco[0]}"]`)?.querySelectorAll('a,button')[foco[1]]?.focus({ preventScroll: true });
};
const medirLarga = (v) => {
  v.ul.style.cssText = ''; v.ul.style.removeProperty('--alto'); v.ul.innerHTML = v.fila(v.l[0], 0); const e = getComputedStyle(v.ul); const li = v.ul.firstElementChild; v.hueco = parseFloat(e.rowGap) || 0; v.cols = e.display === 'grid' ? Math.max(1, e.gridTemplateColumns.split(' ').length) : 1;
  const h = Math.ceil(li.getBoundingClientRect().height); v.alto = Math.max(24, h) + v.hueco; v.ancho = innerWidth; v.ul.style.setProperty('--alto', `${h}px`);
};
/** Se llama justo después de escribir el HTML, antes de mover la pantalla. */
export function montarLargas(raiz) {
  vivas = vivas.filter((v) => v.ul.isConnected);
  for (const ul of raiz.querySelectorAll('[data-larga]')) { const x = porMontar.get(ul.dataset.larga); if (!x) continue; const v = { ...x, ul, de: -1, a: -1 }; medirLarga(v); pintarTramo(v, true); vivas.push(v); }
  porMontar.clear(); ponerIndice();
}
export function moverLargas(forzar = false) { for (const v of vivas) if (v.ul.isConnected) { if (v.ancho !== innerWidth) { medirLarga(v); forzar = true; } pintarTramo(v, forzar); } }
/** Lleva la pantalla a una fila. Devuelve falso si no hay lista larga con esa fila. */
export function irAFila(i, lugar = 0.35) { const v = vivas.find((x) => x.ul.isConnected); if (!v || i < 0) return false; scrollTo(0, v.ul.getBoundingClientRect().top + scrollY + Math.floor(i / v.cols) * v.alto - innerHeight * lugar); pintarTramo(v, false); return true; }

// ---- El abecedario del borde ----
export const inicial = (t) => { const c = limpiar(t).normalize('NFD').replace(/^[^\p{L}\p{N}]+/u, '')[0]?.toUpperCase() || '#'; return /[A-Z]/.test(c) ? c : /\p{L}/u.test(c) ? '…' : '#'; };
let letraMarcada = null;
function ponerIndice() {
  const v = vivas.find((x) => x.letra && x.ul.isConnected); document.documentElement.classList.toggle('con-indice', !!v); let n = document.getElementById('indice'); if (!v) { n?.remove(); return; }
  const primeras = new Map(); v.l.forEach((x, i) => { const c = inicial(v.letra(x)); if (!primeras.has(c)) primeras.set(c, i); }); v.primeras = primeras;
  if (!n) { n = document.createElement('div'); n.id = 'indice'; n.setAttribute('aria-hidden', 'true'); document.body.append(n); n.onpointerdown = (e) => { n.setPointerCapture(e.pointerId); n.classList.add('va'); saltar(e); }; n.onpointermove = (e) => { if (n.hasPointerCapture(e.pointerId)) saltar(e); }; n.onpointerup = n.onpointercancel = () => { n.classList.remove('va'); letraMarcada = null; }; }
  const letras = [...primeras.keys()]; n.hidden = letras.length < 5; const firma = letras.join(''); if (n.dataset.f !== firma) { n.dataset.f = firma; n.innerHTML = `<b></b>${letras.map((x) => `<i>${x}</i>`).join('')}`; }
}
function saltar(e) {
  const n = document.getElementById('indice'); const l = [...n.querySelectorAll('i')]; const a = l[0].getBoundingClientRect().top; const z = l.at(-1).getBoundingClientRect().bottom; const c = l[Math.max(0, Math.min(l.length - 1, Math.floor(((e.clientY - a) / (z - a)) * l.length)))].textContent;
  const b = n.querySelector('b'); b.textContent = c; b.style.top = `${e.clientY - n.getBoundingClientRect().top}px`; if (c === letraMarcada) return; letraMarcada = c; navigator.vibrate?.(8); irAFila(vivas.find((x) => x.primeras)?.primeras.get(c) ?? 0, 0.16);
}
if (typeof addEventListener === 'function') { let cuadro = 0; const luego = () => { cuadro ||= requestAnimationFrame(() => { cuadro = 0; moverLargas(); }); }; addEventListener('scroll', luego, { passive: true }); addEventListener('resize', luego); }
