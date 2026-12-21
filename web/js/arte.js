// Gráfica propia: «estratos». Una canción es una pila de capas; cada capa, una versión.
import { esc, huella, num } from './base.js';
import { FAMILIAS } from './identidad.js';
import { estratosDe } from './metricas.js';

const trazo = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const lleno = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${d}</svg>`;
export const ICONOS = {
  inicio: trazo('<path d="M4 6h9M4 10h14M4 14h16M4 18h11"/>'), biblioteca: trazo('<path d="M5 4v16M10 4v16M15 5l4 15"/>'),
  metricas: trazo('<path d="M5 20v-7M10 20V5M15 20v-10M20 20v-4"/>'), puentes: trazo('<path d="M3 17h18M5 17V9M19 17V9M5 9c3 5 11 5 14 0M12 17v-4"/>'),
  play: lleno('<path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12-7.4a1 1 0 0 0 0-1.72l-12-7.4A1 1 0 0 0 7 4.6z"/>'), pausa: lleno('<rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/>'),
  sig: lleno('<path d="M5 5.5v13a1 1 0 0 0 1.55.83L16 13v5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1a1 1 0 0 0-1 1v5L6.55 4.67A1 1 0 0 0 5 5.5z"/>'), ant: lleno('<path d="M19 5.5v13a1 1 0 0 1-1.55.83L8 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v5l9.45-6.33A1 1 0 0 1 19 5.5z"/>'),
  azar: trazo('<path d="M3 7h4c5 0 5 10 10 10h4M3 17h4c1.6 0 2.7-1 3.6-2.300M14 9.300C14.8 8 15.7 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'), repetir: trazo('<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>'),
  gusta: trazo('<path d="M12 20S4 15 4 9.300A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.300C20 15 12 20 12 20z"/>'), gustado: lleno('<path d="M12 20.800S3 15.5 3 9.300A5.3 5.3 0 0 1 12 5.500a5.3 5.3 0 0 1 9 3.800c0 6.2-9 11.5-9 11.500z"/>'),
  info: trazo('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.01"/>'), mas: trazo('<path d="M12 5v14M5 12h14"/>'), puntos: lleno('<circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/>'),
  atras: trazo('<path d="M15 5l-7 7 7 7"/>'), cerrar: trazo('<path d="M6 6l12 12M18 6L6 18"/>'), compartir: trazo('<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7h14v-7"/>'), lupa: trazo('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  cola: trazo('<path d="M4 6h16M4 11h16M4 16h8M16 15v5l4-2.500z"/>'), luna: trazo('<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>'), ok: trazo('<path d="M5 12.500l4.5 4.500L19 7.5"/>'), afuera: trazo('<path d="M8 16L18 6M10 6h8v8"/>'),
};
export const icono = (n) => ICONOS[n] || '';

const FAM = Object.keys(FAMILIAS);
/** Carátula propia para lo que no tiene: estratos de largo único según el nombre. */
export function caratula(semilla) {
  let h = huella(semilla || '?'); const sig = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return h / 4294967296; };
  const n = 5 + Math.floor(sig() * 3); const alto = 100 / n; const base = Math.floor(sig() * 6); let s = '';
  for (let i = 0; i < n; i++) { const w = 28 + sig() * 72; const x = sig() < 0.5 ? 0 : 100 - w; s += `<rect x="${x.toFixed(1)}" y="${(i * alto).toFixed(1)}" width="${w.toFixed(1)}" height="${(alto - 1.6).toFixed(1)}" style="fill:var(--f-${FAM[(base + Math.floor(sig() * 3)) % 6]})" opacity="${(0.55 + sig() * 0.45).toFixed(2)}"/>`; }
  return `<svg class="arte-propia" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}
/** Cada roca del Corte tiene su propia estructura, dibujada con los mismos colores de las versiones. */
export function dibujoRoca(id) {
  let h = huella(id); const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; return h / 4294967296; };
  const col = (i) => `style="fill:var(--f-${FAM[i % 6]})"`; const pts = (l) => l.map((p) => p.map((n) => n.toFixed(1)).join()).join(' '); let s = '';
  const poli = (cx, cy, r, n, giro, irr = 0) => pts([...Array(n)].map((_, i) => { const a = giro + (i / n) * Math.PI * 2; const q = r * (1 - irr * az()); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
  if (id === 'geoda') for (let i = 0; i < 6; i++) s += `<polygon points="${poli(50, 50, 49 - i * 8, 11, i * 0.3, 0.13)}" ${col(5 - i)}/>`;
  else if (id === 'basalto') for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) s += `<polygon points="${poli(6 + c * 22 + (f % 2) * 11, 8 + f * 19, 12, 6, Math.PI / 6)}" ${col(f + (c % 2) * 3)}/>`;
  else if (id === 'arenisca') for (let i = 0; i < 17; i++) { const y = i * 6; const o = 3 + az() * 4; s += `<path d="M0 ${y}Q25 ${(y - o).toFixed(1)} 50 ${y}T100 ${y}V${y + 4.6}Q75 ${(y + 4.6 + o).toFixed(1)} 50 ${y + 4.6}T0 ${y + 4.6}z" ${col(Math.floor(az() * 6))}/>`; }
  else if (id === 'obsidiana') { const b = [[0, 0], [58, 0], [100, 0], [100, 47], [100, 100], [41, 100], [0, 100], [0, 38]]; for (let i = 0; i < 8; i++) s += `<polygon points="${pts([b[i], b[(i + 1) % 8], [46, 57]])}" style="fill:var(${i % 3 ? '--tinta' : '--f-envivo'})" opacity="${(0.55 + az() * 0.45).toFixed(2)}"/>`; }
  else if (id === 'fosil') { s = `<rect width="100" height="100" ${col(2)}/>`; for (let i = 0; i < 26; i++) { const a = i * 0.52; const d = 3 + i * 1.45; s += `<circle cx="${(50 + Math.cos(a) * d).toFixed(1)}" cy="${(50 + Math.sin(a) * d).toFixed(1)}" r="${(2 + i * 0.3).toFixed(1)}" style="fill:var(--fondo)"/>`; } }
  else for (let i = 0; i < 90; i++) s += `<polygon points="${poli(az() * 100, az() * 100, 5 + az() * 7, 5, az() * 6, 0.4)}" ${col(Math.floor(az() * 6))}/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
}
export function portada(semilla, url, clase = '') {
  return `<span class="portada ${clase}">${caratula(semilla)}${url ? `<img src="${esc(url)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`;
}
export function barraEstratos(versiones, { leyenda = false, clase = '' } = {}) {
  const p = estratosDe(versiones); const total = p.reduce((a, x) => a + x[1], 0) || 1;
  const desc = p.map(([f, n]) => `${FAMILIAS[f]}: ${num(n)}`).join(', ');
  return `<span class="estratos ${clase}" role="img" aria-label="Versiones. ${esc(desc)}">${p.map(([f, n]) => `<i class="f-${f}" style="flex-grow:${(n / total).toFixed(4)}" title="${FAMILIAS[f]}: ${num(n)}"></i>`).join('')}</span>${leyenda ? `<ul class="leyenda">${p.map(([f, n]) => `<li><i class="f-${f}"></i>${FAMILIAS[f]} <b>${num(n)}</b></li>`).join('')}</ul>` : ''}`;
}

/** Columnas con lectura al tocar, pasar el cursor o enfocar. */
export function columnas(valores, etiquetas, { titulo, unidad = 'escuchas', cada = 1, cortas = etiquetas }) {
  const max = Math.max(1, ...valores); const top = valores.indexOf(Math.max(...valores));
  return `<figure class="grafica"><figcaption><h3>${esc(titulo)}</h3><output>${valores[top] ? `${esc(etiquetas[top])}: ${num(valores[top])} ${unidad}` : 'Sin datos'}</output></figcaption><div class="columnas" style="--n:${valores.length}">${valores.map((v, i) => `<button type="button" data-lee="${esc(etiquetas[i])}: ${num(v)} ${unidad}" aria-label="${esc(etiquetas[i])}: ${num(v)} ${unidad}" class="${i === top && v ? 'pico' : ''}"><i style="height:${v ? Math.max(2, (v / max) * 100) : 0}%"></i><span>${i % cada ? '' : esc(cortas[i])}</span></button>`).join('')}</div></figure>`;
}
export function barras(filas, { titulo, color = () => 'neutra' }) {
  const max = Math.max(1, ...filas.map((f) => f.n));
  return `<figure class="grafica"><figcaption><h3>${esc(titulo)}</h3></figcaption><table class="barras">${filas.map((f) => `<tr><th scope="row">${esc(f.t)}</th><td><span class="pista"><i class="${color(f)}" style="width:${Math.max(1, (f.n / max) * 100)}%"></i></span></td><td class="cifra">${num(f.n)}</td></tr>`).join('')}</table></figure>`;
}

const CSSV = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const partir = (c, t, ancho) => { const r = []; let l = ''; for (const p of t.split(' ')) { const x = l ? `${l} ${p}` : p; if (l && c.measureText(x).width > ancho) { r.push(l); l = p; } else l = x; } r.push(l); return r; };
/** Tarjeta 1080×1350 para compartir. @returns {Promise<Blob>} */
export function tarjeta({ antes, grande, cifra, despues, versiones }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
  const cond = '"Roboto Condensed","Arial Narrow",sans-serif-condensed,sans-serif';
  g.fillStyle = CSSV('--fondo'); g.fillRect(0, 0, 1080, 1350);
  const p = estratosDe(versiones); const total = p.reduce((a, x) => a + x[1], 0) || 1;
  let y = 0; for (const [f, n] of p) { const h = Math.max(14, 1350 * (n / total)); g.fillStyle = CSSV(`--f-${f}`); g.fillRect(0, y, 54, h - 6); y += h; }
  g.fillStyle = CSSV('--suave'); g.font = '500 46px system-ui,sans-serif'; g.fillText(antes, 130, 210);
  let tam = 170; let l; do { g.font = `800 ${tam}px ${cond}`; l = partir(g, grande, 860); tam -= 8; } while (tam > 64 && (l.length > 3 || l.some((x) => g.measureText(x).width > 860)));
  y = 230; g.fillStyle = CSSV('--tinta'); for (const x of l.slice(0, 4)) { y += tam * 1.02; g.fillText(x, 130, y); }
  g.fillStyle = CSSV('--accion'); g.font = `800 150px ${cond}`; y += 175; g.fillText(cifra, 130, y);
  g.fillStyle = CSSV('--tinta'); g.font = '500 44px system-ui,sans-serif'; y += 90; for (const x of partir(g, despues, 860).slice(0, 5)) { g.fillText(x, 130, y); y += 60; }
  g.fillStyle = CSSV('--suave'); g.font = '600 36px system-ui,sans-serif'; g.fillText('Like Music', 130, 1270);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
