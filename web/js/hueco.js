// Aprender un idioma cantando: la letra corre con un hueco, la canción espera, y lo que cuesta vuelve otro día. Solo con canciones que tengan la letra con tiempos.
import { $, esc, plural } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { enFoco, posFoco } from './puentes.js';
import { alternar, buscar } from './reproductor.js';
import { letraVigente, lineaEn, msLetra } from './letra.js';
import { NOMBRE_L, lenguaL, versosL } from './enlengua.js';
import { boton } from './vistas.js';

const HU = { l: null, h: [], i: -1, bien: 0, van: 0, reloj: 0, dice: '', toque: '' }; let KH = {};
const palabrasDe = (x) => x.match(/\p{L}[\p{L}’']*/gu) || []; const llanaH = (w) => w.toLocaleLowerCase();
/** De qué palabra se hace el hueco en cada verso y con qué otras se confunde. Se escogen las que valen la pena: largas, y que la canción repite. cada: un hueco cada cuántos versos. Pura. */
export function huecosDe(lineas, cada = 2, az = Math.random) {
  const n = new Map(); for (const { x } of lineas) for (const w of palabrasDe(x)) if (w.length > 3) n.set(llanaH(w), (n.get(llanaH(w)) || 0) + 1); const todas = [...n.keys()]; let van = 0;
  return lineas.map(({ x }) => {
    const l = palabrasDe(x); const c = l.filter((w) => w.length > 3 && l.filter((y) => llanaH(y) === llanaH(w)).length === 1); if (!c.length || l.length < 3 || van++ % cada) return null; const w = c.map((y) => [y, y.length * 0.6 + (n.get(llanaH(y)) || 0) + az() * 3]).sort((a, b) => b[1] - a[1])[0][0]; const q = llanaH(w);
    const otras = todas.filter((y) => y !== q && !l.some((z) => llanaH(z) === y)).map((y) => [y, Math.abs(y.length - q.length) + (y[0] === q[0] ? -1.5 : 0) + (y.slice(-2) === q.slice(-2) ? -1.5 : 0) + az() * 2]).sort((a, b) => a[1] - b[1]).slice(0, 2).map((y) => y[0]); if (otras.length < 2) return null;
    const ops = [q, ...otras]; for (let i = 2; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [ops[i], ops[j]] = [ops[j], ops[i]]; } return { w, q, ops, r: '' };
  });
}
/** Lo que toca repasar hoy: lo que se falló vuelve al otro día; lo que se acierta, cada vez más tarde. Pura. */
export const tocaH = (g, hoy = Date.now()) => Object.entries(g || {}).filter(([, y]) => hoy - y.t > [0.4, 1, 3, 8, 21, 60][Math.min(5, y.n)] * 864e5).map(([w]) => w);
const libretaH = () => (S.ajustes.palabrasCancion ||= {}); const lenguaH = () => (HU.l ? lenguaL(versosL(HU.l).join('\n')) : '');
function anotaH(w, bien, x, l) { const g = libretaH(); const y = g[w] || { n: 0, l }; g[w] = { n: bien ? y.n + 1 : 0, t: Date.now(), l: y.l || l, x: x.slice(0, 120) }; const k = Object.keys(g); if (k.length > 600) delete g[k.sort((a, b) => g[a].t - g[b].t)[0]]; guardarAjustes(); }
const versoH = (i) => { const { x } = HU.l[i]; const h = HU.h[i]; if (!h) return esc(x); const p = x.search(new RegExp(`(?<!\\p{L})${h.w}(?!\\p{L})`, 'u')); return `${esc(x.slice(0, p))}<b class="hueco-h${h.r ? (h.r === h.q ? ' bien' : ' era') : ''}">${h.r ? esc(h.w) : '\u00a0'.repeat(Math.max(4, h.w.length))}</b>${esc(x.slice(p + h.w.length))}`; };
export function vHueco() {
  const b = letraVigente(); const f = enFoco(); if (b.lineas !== HU.l) { HU.l = b.lineas?.length > 5 ? b.lineas : null; HU.h = HU.l ? huecosDe(HU.l) : []; HU.i = -1; HU.bien = 0; HU.van = 0; HU.dice = ''; }
  const g = libretaH(); const pend = tocaH(g); const lista = Object.keys(g).sort((a, c) => g[c].t - g[a].t);
  const mias = lista.length ? `<section class="cambio-e"><h2>Tus palabras</h2>${pend.length ? `<div class="repaso-h">${(() => { const w = pend[0]; const y = g[w]; return `<p>${esc(y.x).replace(new RegExp(`(?<!\\p{L})${esc(w)}(?!\\p{L})`, 'iu'), (z) => `<b>${z}</b>`)}</p><p class="acciones">${boton('letra-palabra', 'Qué quiere decir', { d: { w } })}${boton('hue-repasa', 'La sabía', { d: { w, n: 1 } })}${boton('hue-repasa', 'No la sabía', { d: { w, n: 0 } })}</p>`; })()}</div>` : '<p>Hoy no hay nada que repasar.</p>'}<p class="nota">${plural(lista.length, 'palabra guardada', 'palabras guardadas')}. Las que fallas vuelven mañana; las que sabes, cada vez más tarde.</p></section>` : '';
  if (!HU.l) return `<section class="vacio"><h2>${f ? 'Esta canción no tiene la letra con tiempos' : 'Pon una canción en el idioma que quieras aprender'}</h2><p>La letra va corriendo con un hueco en cada verso, y la canción te espera.</p><p class="acciones"><a class="btn principal" href="${f ? '#/letra' : '#/biblioteca'}">${f ? 'Buscar su letra' : 'Ir a la biblioteca'}</a></p></section>${mias}`;
  const lg = lenguaH(); return `<p class="nota">${esc(f?.p?.ti || '')}${NOMBRE_L[lg] ? ` · ${NOMBRE_L[lg]}` : ''}</p><div class="versos-h" id="versos-h">${ruedaH()}</div><p class="dice-e" id="dice-h" role="status">${HU.dice || 'Oye el verso y toca la palabra que falta.'}</p><p class="acciones">${boton('hue-otra', 'Repetir el verso', { ic: 'deshacer' })}${boton('foco-alternar', f?.suena ? 'Pausar' : 'Reproducir', { ic: f?.suena ? 'pausa' : 'play', clase: 'principal' })}<a class="btn" href="#/letra">Ver la traducción</a></p>${mias}`;
}
function ruedaH() { const i = Math.max(0, HU.i); const h = HU.h[i]; return `<p class="previo-h">${i ? versoH(i - 1) : ''}</p><p class="ya" lang="${lenguaH()}">${versoH(i)}</p><div class="mandos-a">${h && !h.r ? h.ops.map((w) => `<button type="button" data-a="hue-pon" data-w="${esc(w)}">${esc(w)}</button>`).join('') : ''}</div>`; }
function pasoH() {
  const n = $('#versos-h'); if (!n) return salirHueco(); const f = enFoco(); if (!HU.l || !f?.suena) return undefined; const ms = msLetra(); const i = lineaEn(HU.l, ms); const h = HU.h[HU.i];
  // Si el verso se acaba y el hueco sigue abierto, la canción espera.
  if (HU.i >= 0 && h && !h.r && f.tipo === 'local' && (i > HU.i || (HU.l[HU.i + 1] && ms > HU.l[HU.i + 1].t - 130)) && i <= HU.i + 1) { alternar(); HU.dice = 'La canción te espera. ¿Cuál falta?'; setTimeout(KH.pintar, 40); return undefined; }
  if (i !== HU.i) { HU.i = i; n.innerHTML = ruedaH(); } return undefined;
}
function ponH(w) {
  const h = HU.h[HU.i]; if (!h || h.r) return; h.r = w; HU.van++; const bien = w === h.q; if (bien) HU.bien++; anotaH(h.q, bien, HU.l[HU.i].x, lenguaH()); HU.dice = bien ? `Sí. ${HU.bien} de ${HU.van}.` : `Era «${h.w}». Óyelo otra vez.`; $('#versos-h').innerHTML = ruedaH(); $('#dice-h').textContent = HU.dice; setTimeout(KH.pintar, 80); const f = enFoco(); if (f?.tipo !== 'local') return;
  if (!bien) repiteH(); else if (!f.suena) alternar(); if (HU.van === 8 && HU.bien > 6) { const nuevos = huecosDe(HU.l, 1); HU.h = HU.h.map((y, i) => (i > HU.i + 1 ? nuevos[i] : y)); }
}
function repiteH() { const f = enFoco(); if (f?.tipo !== 'local' || HU.i < 0) return; buscar(Math.max(0, HU.l[HU.i].t - (msLetra() - posFoco()) - 60)); if (!f.suena) alternar(); }
export function entrarHueco() { clearInterval(HU.reloj); HU.reloj = setInterval(pasoH, 90); }
export function salirHueco() { clearInterval(HU.reloj); HU.reloj = 0; }
export function iniciarHueco(casa) { KH = casa; return { 'hue-pon': (d) => ponH(d.w), 'hue-otra': repiteH, 'hue-repasa': (d) => { const y = libretaH()[d.w]; anotaH(d.w, d.n === '1', y.x, y.l); KH.pintar(); } }; }
