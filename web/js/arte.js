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
  subir: trazo('<path d="M12 19V6M6 11.500l6-6 6 6"/>'), atras: trazo('<path d="M15 5l-7 7 7 7"/>'), cerrar: trazo('<path d="M6 6l12 12M18 6L6 18"/>'), compartir: trazo('<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7h14v-7"/>'), lupa: trazo('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  caras: trazo('<path d="M10 5H4v14h6zM14 5h6v14h-6zM12 3v18"/>'),
  escena: trazo('<circle cx="12" cy="12" r="2.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>'),
  cola: trazo('<path d="M4 6h16M4 11h16M4 16h8M16 15v5l4-2.500z"/>'), luna: trazo('<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>'), ok: trazo('<path d="M5 12.500l4.5 4.500L19 7.5"/>'), afuera: trazo('<path d="M8 16L18 6M10 6h8v8"/>'),
};
export const icono = (n) => ICONOS[n] || '';

const FAM = Object.keys(FAMILIAS);
// Pares neón de las carátulas: un tono en cuatro profundidades y, al final, su complementario para el disco.
const MINERALES = [
  ['#0B1030', '#14365C', '#1A7A94', '#2DE2D0', '#FF6F91'], ['#140E33', '#34207A', '#6A3FD1', '#A98BFF', '#C8F550'],
  ['#0A1436', '#173A8A', '#2F6BE0', '#5FB4FF', '#FFA24D'], ['#1D0B30', '#5A1A6E', '#B02FA8', '#FF6BD6', '#5CF2B8'],
  ['#210D26', '#6B1F4A', '#D43C63', '#FF7F7A', '#4FE3F5'], ['#07201F', '#0E4F4A', '#17977A', '#4DEBA0', '#FF7FC2'],
  ['#1B1230', '#5A2C52', '#C85A3C', '#FFB84D', '#7C8CFF'], ['#0F0F38', '#2C2C8C', '#5050E0', '#8E9BFF', '#FFE066'],
];
export const mineralDe = (semilla) => MINERALES[huella(`${semilla || '?'}·`) % MINERALES.length];
/** Variables de color para las pantallas que toman el tono de la canción. */
export const tonoDe = (semilla) => { const m = mineralDe(semilla); return `--p0:${m[0]};--p3:${m[3]};--p4:${m[4]}`; };
/** Carátula propia: un disco enterrado entre capas, como un fósil. Cada nombre da siempre el mismo paisaje. */
export function caratula(semilla) {
  let h = huella(semilla || '?'); const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; return h / 4294967296; };
  const m = mineralDe(semilla); const f = (n) => n.toFixed(1); const cx = 22 + az() * 56; const r = 21 + az() * 13; const cy = 30 + az() * 16; const hondo = Math.floor(az() * 2.6);
  const disco = `<g transform="translate(${f(cx)} ${f(cy + hondo * 9)})"><circle r="${f(r * 1.13)}" fill="${m[4]}" opacity=".2"/><circle r="${f(r)}" fill="${m[4]}"/>${[0.86, 0.72, 0.58].map((k) => `<circle r="${f(r * k)}" fill="none" stroke="${m[0]}" stroke-width=".7" opacity=".55"/>`).join('')}<circle r="${f(r * 0.38)}" fill="${m[0]}"/><circle r="1.8" fill="${m[4]}"/></g>`;
  let s = `<rect width="100" height="100" fill="${m[0]}"/>`; const izq = az() * 16 - 8;
  for (let i = 0; i < 4; i++) {
    if (i === hondo) s += disco;
    const y = 42 + i * 15 + az() * 4; const a = 3 + az() * 7; const inc = izq * (1 - i / 5);
    s += `<path d="M0 ${f(y + inc)}C22 ${f(y + inc - a)} 34 ${f(y + a)} 55 ${f(y)}S84 ${f(y - inc - a)} 100 ${f(y - inc)}V100H0z" fill="${m[3 - i]}"/>`;
  }
  return `<svg class="arte-propia" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

// ---- Cifras de Like Music: dígitos propios que son, a la vez, la gráfica de las versiones ----
const ARO = 'M23 9H33A14 14 0 0 1 47 23V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V23A14 14 0 0 1 23 9z';
const DIGITOS = {
  0: [56, ARO], 1: [42, 'M8 28L27 11V99'], 2: [56, 'M9 33V23A14 14 0 0 1 23 9H33A14 14 0 0 1 47 23V36Q47 43 42 51L12 91H55'], 3: [56, 'M4 9H46L27 42H33A14 14 0 0 1 47 56V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V68'],
  4: [58, 'M41 -12L10 68H57M39 40V99'], 5: [56, 'M51 9H12V44H33A14 14 0 0 1 47 58V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V70'], 6: [56, 'M46 29V23A14 14 0 0 0 32 9H23A14 14 0 0 0 9 23V77A14 14 0 0 0 23 91H33A14 14 0 0 0 47 77V58A14 14 0 0 0 33 44H9'],
  7: [54, 'M3 9H44L22 99'], 8: [56, 'M23 9H33A12 12 0 0 1 45 21V35A12 12 0 0 1 33 47H23A12 12 0 0 1 11 35V21A12 12 0 0 1 23 9zM23 47H33A14 14 0 0 1 47 61V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V61A14 14 0 0 1 23 47z'],
  9: [56, 'M10 71V77A14 14 0 0 0 24 91H33A14 14 0 0 0 47 77V23A14 14 0 0 0 33 9H23A14 14 0 0 0 9 23V42A14 14 0 0 0 23 56H47'], '.': [24, 'M4 91H20'],
};
const GROSOR = 18;
function trazarCifra(n) { let x = 0; const l = []; for (const c of num(n)) { const [w, d] = DIGITOS[c] || DIGITOS['.']; l.push([x, d]); x += w + 5; } return { l, ancho: x - 5 }; }
/** Dónde empieza cada capa, de arriba abajo. La original queda en el fondo, como la roca madre. Ninguna baja de 7 % para que se vea. */
function capasDe(pares) { const t = pares.reduce((a, x) => a + x[1], 0) || 1; const g = pares.map(([f, n]) => [f, Math.max(0.07, n / t)]).reverse(); const s = g.reduce((a, x) => a + x[1], 0); let y = 0; return g.map(([f, p]) => { const r = [f, y]; y += (p / s) * 100; return r; }); }
let serie = 0;
/** Una cifra cuyas capas son las versiones. @param {[string, number][]} pares salida de estratosDe() */
export function cifraCapas(n, pares) {
  const { l, ancho } = trazarCifra(n); const id = `cf${++serie}`;
  const capas = capasDe(pares).map(([f, y], i) => `<path class="f-${f}" d="M-2 ${y.toFixed(1)}${i ? `Q${ancho / 4} ${(y - 5).toFixed(1)} ${ancho / 2} ${y.toFixed(1)}T${ancho + 2} ${y.toFixed(1)}` : `H${ancho + 2}`}V100H-2z"/>`).join('');
  return `<svg class="cifra-capas" viewBox="0 0 ${ancho} 100" style="--w:${ancho}" role="img" aria-label="${num(n)}. ${esc(pares.map(([f, x]) => `${FAMILIAS[f]}: ${num(x)}`).join(', '))}"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${ancho}" height="100"><g fill="none" stroke="#fff" stroke-width="${GROSOR}">${l.map(([x, d]) => `<path transform="translate(${x})" d="${d}"/>`).join('')}</g></mask><g mask="url(#${id})">${capas}</g></svg>`;
}
export const leyendaCapas = (pares) => `<ul class="leyenda">${pares.map(([f, n]) => `<li><i class="f-${f}"></i>${FAMILIAS[f]} <b>${num(n)}</b></li>`).join('')}</ul>`;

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
export const comoImagen = (svg) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" '))}`; });
function pintarCifra(n, pares, alto) {
  const { l, ancho } = trazarCifra(n); const e = alto / 100; const c = document.createElement('canvas'); c.width = Math.ceil(ancho * e); c.height = alto; const g = c.getContext('2d'); g.scale(e, e); g.lineWidth = GROSOR;
  for (const [x, d] of l) { g.save(); g.translate(x, 0); g.stroke(new Path2D(d)); g.restore(); }
  g.globalCompositeOperation = 'source-atop';
  capasDe(pares).forEach(([f, y], i) => { g.fillStyle = CSSV(`--f-${f}`); g.beginPath(); g.moveTo(0, y); if (i) { g.quadraticCurveTo(ancho / 4, y - 5, ancho / 2, y); g.quadraticCurveTo((ancho * 3) / 4, y + 5, ancho, y); } else g.lineTo(ancho, y); g.lineTo(ancho, 100); g.lineTo(0, 100); g.fill(); });
  return c;
}
/** Tarjeta 1080×1350 para compartir. @returns {Promise<Blob>} */
export async function tarjeta({ antes, grande, n, tras, despues, versiones, semilla }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'); const cond = '"Roboto Condensed","Arial Narrow",sans-serif-condensed,sans-serif'; const X = 80;
  g.fillStyle = CSSV('--fondo'); g.fillRect(0, 0, 1080, 1350);
  const img = await comoImagen(caratula(semilla)); if (img) g.drawImage(img, 0, 130, 1080, 400, 0, 0, 1080, 400);
  g.fillStyle = CSSV('--suave'); g.font = '500 42px system-ui,sans-serif'; g.fillText(antes, X, 490);
  let tam = 140; let l; do { g.font = `800 ${tam}px ${cond}`; l = partir(g, grande, 920); tam -= 6; } while (tam > 54 && (l.length > 2 || l.some((x) => g.measureText(x).width > 920)));
  let y = 500; g.fillStyle = CSSV('--tinta'); for (const x of l.slice(0, 3)) { y += tam * 1.04; g.fillText(x, X, y); }
  const dibujo = pintarCifra(n, estratosDe(versiones), 250); const w = Math.min(dibujo.width, 700); y += 50; g.drawImage(dibujo, X, y, w, (dibujo.height * w) / dibujo.width); y += (dibujo.height * w) / dibujo.width;
  g.fillStyle = CSSV('--contra'); g.font = `800 76px ${cond}`; if (X + w + 30 + g.measureText(tras).width > 1000) { y += 84; g.fillText(tras, X, y); } else g.fillText(tras, X + w + 30, y);
  g.fillStyle = CSSV('--tinta'); g.font = '500 40px system-ui,sans-serif'; y += 80; for (const x of partir(g, despues, 920).slice(0, 4)) { g.fillText(x, X, y); y += 54; }
  g.fillStyle = CSSV('--suave'); g.font = '600 34px system-ui,sans-serif'; g.fillText('Like Music', X, 1290);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
