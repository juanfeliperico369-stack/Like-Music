// Estéticas: cada una tiene su letra, sus formas, sus colores (en estilos.css, por data-e) y sus carátulas, todas dibujadas aquí.
// Ninguna copia una obra: toman la manera de trabajar de un oficio cercano a la música.
import { huella } from './base.js';
import { S } from './estado.js';

export const ESTETICAS = {
  vineta: { n: 'Viñeta', d: 'Novela gráfica: tinta gruesa, trama de puntos y dos colores que cambian con cada canción.', noche: false },
  neon: { n: 'Neón', d: 'Capas de roca que brillan en la oscuridad.', noche: true },
  cartel: { n: 'Cartel', d: 'Afiche de concierto: papel rosado, dos tintas y una letra enorme.', noche: false },
  vitral: { n: 'Vitral', d: 'Vidrio de colores, líneas de plomo y luz por detrás.', noche: true },
};
const CLAVES = Object.keys(ESTETICAS);
/** «Cambiante» no es un azar: cada artista tiene siempre la misma, y la app se viste de lo que suena. */
export const esteticaDe = (semilla) => { const e = S.ajustes.estetica; return ESTETICAS[e] ? e : CLAVES[huella(`${String(semilla || '?').split('|')[0]}*`) % CLAVES.length]; };

// Cinco colores por juego. El primero es siempre el más oscuro y los dos últimos, los más vivos: las escenas cuentan con ese orden.
const COLORES = {
  neon: [
    ['#0B1030', '#14365C', '#1A7A94', '#2DE2D0', '#FF6F91'], ['#140E33', '#34207A', '#6A3FD1', '#A98BFF', '#C8F550'],
    ['#0A1436', '#173A8A', '#2F6BE0', '#5FB4FF', '#FFA24D'], ['#1D0B30', '#5A1A6E', '#B02FA8', '#FF6BD6', '#5CF2B8'],
    ['#210D26', '#6B1F4A', '#D43C63', '#FF7F7A', '#4FE3F5'], ['#07201F', '#0E4F4A', '#17977A', '#4DEBA0', '#FF7FC2'],
    ['#1B1230', '#5A2C52', '#C85A3C', '#FFB84D', '#7C8CFF'], ['#0F0F38', '#2C2C8C', '#5050E0', '#8E9BFF', '#FFE066'],
  ],
  vineta: [
    ['#15120F', '#5E1A12', '#C8301F', '#F4A9A0', '#FFC93C'], ['#15120F', '#123F52', '#1F7A99', '#FFB59E', '#7FD3E6'],
    ['#15120F', '#5B3A06', '#B8730C', '#9CCFC0', '#F7B32B'], ['#15120F', '#4A1440', '#A52A7A', '#F6D365', '#F59AC2'],
    ['#15120F', '#1E4A2B', '#2F8A4C', '#F9C6A8', '#A6DB6B'], ['#15120F', '#7A2A08', '#D9560F', '#A9D6E5', '#FF9F5A'],
  ],
  cartel: [
    ['#1A1766', '#8E1238', '#E3263F', '#FFC2B0', '#FFD23F'], ['#0C3B2E', '#8A3A0A', '#F05A1A', '#FFE0C2', '#7FE0B0'],
    ['#2B0F4F', '#0E5A6B', '#17A3A8', '#FFC9DE', '#FFE45C'], ['#3A0E14', '#6B2A9C', '#E8418C', '#FFE3A3', '#8FD8FF'],
    ['#08285C', '#6E5200', '#2D7DF0', '#FFD9E2', '#F9D030'], ['#10321F', '#7A124E', '#12925C', '#FFD0B8', '#FF9DC4'],
  ],
  vitral: [
    ['#0D0A12', '#6E1230', '#C4224A', '#F6B73C', '#6FD0F0'], ['#0A0E16', '#12407A', '#2A6FD6', '#F2D16B', '#F0728F'],
    ['#0A120E', '#0F5A3C', '#1F9E68', '#F7C95A', '#9FC2FF'], ['#110A18', '#4B1F7E', '#8A48D0', '#FFB45C', '#7BE3C4'],
    ['#140C08', '#8A3A0C', '#DE6F1C', '#FFD978', '#79C4F2'], ['#0A1014', '#0E5566', '#1C94A6', '#FFC27A', '#F58FB6'],
  ],
};
export const coloresDe = (semilla, e = esteticaDe(semilla)) => { const l = COLORES[e]; return l[huella(`${semilla || '?'}·`) % l.length]; };

const PAPEL = '#FBF3E0'; const f1 = (n) => n.toFixed(1); let serieE = 0;
const polar = (cx, cy, r, a) => `${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}`;
/** Trama de imprenta: cada fila es un solo trazo de puntos que engordan hacia abajo. */
const trama = (y0, y1, paso, color, max = 4.6) => { let s = ''; let i = 0; for (let y = y0; y <= y1; y += paso, i++) s += `<path d="M${i % 2 ? paso / 2 : 0} ${f1(y)}H104" stroke-width="${f1(max * (0.25 + 0.75 * ((y - y0) / Math.max(1, y1 - y0))))}"/>`; return `<g fill="none" stroke="${color}" stroke-linecap="round" stroke-dasharray="0 ${paso}">${s}</g>`; };
const estrella = (cx, cy, r, n, az, hondo = 0.62) => { const p = []; for (let i = 0; i < n * 2; i++) p.push(polar(cx, cy, r * (i % 2 ? hondo : 0.86 + az() * 0.3), (i / (n * 2)) * Math.PI * 2)); return `M${p.join('L')}z`; };

const DIBUJOS = {
  /** Un disco enterrado entre capas, como un fósil. */
  neon(m, az) {
    const f = f1; const cx = 22 + az() * 56; const r = 21 + az() * 13; const cy = 30 + az() * 16; const hondo = Math.floor(az() * 2.6);
    const disco = `<g transform="translate(${f(cx)} ${f(cy + hondo * 9)})"><circle r="${f(r * 1.13)}" fill="${m[4]}" opacity=".2"/><circle r="${f(r)}" fill="${m[4]}"/>${[0.86, 0.72, 0.58].map((k) => `<circle r="${f(r * k)}" fill="none" stroke="${m[0]}" stroke-width=".7" opacity=".55"/>`).join('')}<circle r="${f(r * 0.38)}" fill="${m[0]}"/><circle r="1.8" fill="${m[4]}"/></g>`;
    let s = `<rect width="100" height="100" fill="${m[0]}"/>`; const izq = az() * 16 - 8;
    for (let i = 0; i < 4; i++) {
      if (i === hondo) s += disco;
      const y = 42 + i * 15 + az() * 4; const a = 3 + az() * 7; const inc = izq * (1 - i / 5);
      s += `<path d="M0 ${f(y + inc)}C22 ${f(y + inc - a)} 34 ${f(y + a)} 55 ${f(y)}S84 ${f(y - inc - a)} 100 ${f(y - inc)}V100H0z" fill="${m[3 - i]}"/>`;
    }
    return s;
  },
  /** Cuatro viñetas: el golpe, el parlante, la aguja y la cinta. */
  vineta(m, az) {
    const tinta = m[0]; const cx = 32 + az() * 36; const cy = 34 + az() * 22; const cual = Math.floor(az() * 4); const giro = az() * 24 - 12;
    const rayos = (n, color) => { let d = ''; const g = az() * 6; for (let i = 0; i < n; i++) { const a = g + (i / n) * Math.PI * 2; const b = a + (Math.PI * 2 / n) * (0.25 + az() * 0.4); d += `M${f1(cx)} ${f1(cy)}L${polar(cx, cy, 150, a)}L${polar(cx, cy, 150, b)}z`; } return `<path d="${d}" fill="${color}"/>`; };
    const borde = `stroke="${tinta}" stroke-width="3" stroke-linejoin="round"`; const disco = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${tinta}"/>${[0.82, 0.66, 0.52].map((k, i) => `<path d="M${polar(x, y, r * k, 3.5 + i * 0.2)}A${f1(r * k)} ${f1(r * k)} 0 0 1 ${polar(x, y, r * k, 5 - i * 0.1)}M${polar(x, y, r * k, 0.4 + i * 0.2)}A${f1(r * k)} ${f1(r * k)} 0 0 1 ${polar(x, y, r * k, 1.7)}" fill="none" stroke="${PAPEL}" stroke-width="1.3"/>`).join('')}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.36)}" fill="${m[4]}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="${tinta}"/>`;
    if (cual === 0) return `<rect width="100" height="100" fill="${m[3]}"/>${rayos(13, m[2])}<path d="${estrella(cx, cy, 43, 11, az)}" fill="${PAPEL}" ${borde}/>${disco(cx, cy, 24)}<path d="M-4 86L30 78L52 84L104 72V104H-4z" fill="${tinta}"/>`;
    if (cual === 1) {
      const onda = (r) => { let d = ''; for (let i = 0; i <= 9; i++) d += `${i ? 'L' : 'M'}${polar(50, 54, r * (i % 2 ? 1 : 0.87), -2.5 + i * 0.21)}`; return d; };
      return `<rect width="100" height="100" fill="${m[4]}"/>${trama(4, 60, 8, m[2], 5)}<g fill="none" ${borde}><path d="${onda(62)}"/><path d="${onda(50)}"/></g><g transform="rotate(${f1(giro)} 50 60)"><path d="M26 26L72 22L78 104H22z" fill="${tinta}"/><circle cx="50" cy="42" r="9" fill="${m[3]}"/><circle cx="50" cy="42" r="4" fill="${tinta}"/><circle cx="50" cy="74" r="20" fill="${PAPEL}"/><circle cx="50" cy="74" r="15" fill="${m[2]}" ${borde}/><circle cx="50" cy="74" r="5" fill="${tinta}"/></g>`;
    }
    if (cual === 2) return `<rect width="100" height="100" fill="${m[2]}"/>${trama(0, 56, 7, m[3], 4.4)}${disco(22 + az() * 14, 82, 62)}<g transform="rotate(${f1(giro / 2)} 80 20)" ${borde}><path d="M88 -6L98 -2L70 50L59 45z" fill="${PAPEL}"/><path d="M57 42L75 51L66 66L49 57z" fill="${m[4]}"/></g><path d="M47 66l-7 3M52 71l-3 7M59 73l1 8" fill="none" ${borde}/>`;
    let suelta = `M30 62`; for (let i = 0; i < 4; i++) suelta += `Q${f1(20 + az() * 66)} ${f1(70 + i * 9)} ${f1(i % 2 ? 14 + az() * 20 : 66 + az() * 26)} ${f1(76 + i * 9)}`;
    return `<rect width="100" height="100" fill="${m[3]}"/>${rayos(9, m[4])}<path d="${suelta}" fill="none" stroke="${tinta}" stroke-width="4.5"/><g transform="rotate(${f1(giro)} 50 42)"><rect x="15" y="22" width="76" height="46" fill="${tinta}"/><rect x="11" y="18" width="76" height="46" fill="${m[2]}" ${borde}/><path d="M18 25H80V48H18z" fill="${PAPEL}" ${borde}/><circle cx="34" cy="37" r="7" fill="${tinta}"/><circle cx="64" cy="37" r="7" fill="${tinta}"/><circle cx="34" cy="37" r="2.4" fill="${PAPEL}"/><circle cx="64" cy="37" r="2.4" fill="${PAPEL}"/><path d="M26 64L32 54H66L72 64" fill="${m[4]}" ${borde}/></g>`;
  },
  /** La inicial del título contra una figura; donde se cruzan las dos tintas sale un tercer color. */
  cartel(m, az, semilla) {
    const letra = (String(semilla).split('|')[1] || String(semilla)).match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() || 'L'; const id = `ct${++serieE}`; const cual = Math.floor(az() * 5); const x = 30 + az() * 40; const y = 34 + az() * 26;
    let fig = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(26 + az() * 12)}"/>`;
    if (cual === 1) { fig = ''; for (let i = 0; i < 5; i++) fig += `<path d="M${-60 + i * 36} 104L${-14 + i * 36} -4H${2 + i * 36}L${-44 + i * 36} 104z"/>`; }
    if (cual === 2) { fig = ''; for (let i = 0; i < 12; i++) fig += `<path d="M${f1(x)} 84L${polar(x, 84, 130, Math.PI + (i / 12) * Math.PI)}L${polar(x, 84, 130, Math.PI + ((i + 0.5) / 12) * Math.PI)}z"/>`; }
    if (cual === 3) { fig = ''; for (let i = 0; i < 3; i++) fig += `<path d="M${2 + i * 33} ${i % 2 ? 6 : 42}a15 15 0 0 1 30 0v${i % 2 ? 60 : 24}h-30z"/>`; }
    if (cual === 4) fig = `<path d="M-4 ${f1(y)}L16 ${f1(y - 24)}L36 ${f1(y)}L56 ${f1(y - 24)}L76 ${f1(y)}L96 ${f1(y - 24)}L106 ${f1(y - 12)}V${f1(y + 22)}L96 ${f1(y + 10)}L76 ${f1(y + 34)}L56 ${f1(y + 10)}L36 ${f1(y + 34)}L16 ${f1(y + 10)}L-4 ${f1(y + 34)}z"/>`;
    const texto = (dx) => `<text x="${50 + dx}" y="80" text-anchor="middle" font-family="'Arial Black','Roboto',sans-serif" font-weight="900" font-size="96">${letra}</text>`;
    return `<rect width="100" height="100" fill="${m[3]}"/><g fill="${m[2]}">${fig}</g><g fill="${m[4]}">${texto(-3)}</g><g fill="${m[0]}">${texto(0)}</g><clipPath id="${id}">${texto(0)}</clipPath><g clip-path="url(#${id})" fill="${m[1]}">${fig}</g><path d="M6 87H94V94H6z" fill="${m[0]}"/><path d="M9 90.500H${f1(34 + az() * 20)}M66 90.500H91" stroke="${m[4]}" stroke-width="2.400"/>`;
  },
  /** Un rosetón: el número de pétalos y el orden de los vidrios son propios de cada canción. */
  vitral(m, az) {
    const n = [6, 8, 9, 10, 12][Math.floor(az() * 5)]; const g = az(); const paso = (Math.PI * 2) / n; const orden = [2, 4, 1, 3].map((x) => [az(), x]).sort((a, b) => a[0] - b[0]).map((x) => m[x[1]]); let s = ''; const c = 50;
    const gajo = (r1, r2, a, b) => `M${polar(c, c, r1, a)}L${polar(c, c, r2, a)}A${r2} ${r2} 0 0 1 ${polar(c, c, r2, b)}L${polar(c, c, r1, b)}A${r1} ${r1} 0 0 0 ${polar(c, c, r1, a)}z`;
    for (const [i, p] of ['M0 0H50V50H0z', 'M50 0H100V50H50z', 'M100 100H50V50H100z', 'M0 100V50H50V100z'].entries()) s += `<path d="${p}" fill="${orden[i % 2 ? 0 : 3]}"/>`;
    for (let i = 0; i < n; i++) s += `<path d="${gajo(30, 48, g + i * paso, g + (i + 1) * paso)}" fill="${orden[i % 2]}"/>`;
    for (let i = 0; i < n; i++) { const a = g + (i + 0.5) * paso; s += `<circle cx="${f1(c + Math.cos(a) * 39)}" cy="${f1(c + Math.sin(a) * 39)}" r="${f1(Math.min(6.5, 90 / n))}" fill="${orden[2 + (i % 2)]}"/>`; }
    for (let i = 0; i < n; i++) { const a = g + i * paso; const b = a + paso; s += `<path d="M${polar(c, c, 9, a)}Q${polar(c, c, 31, a - paso * 0.1)} ${polar(c, c, 31, (a + b) / 2)}Q${polar(c, c, 31, b + paso * 0.1)} ${polar(c, c, 9, b)}z" fill="${orden[(i % 2) + 1]}"/>`; }
    return `<rect width="100" height="100" fill="${m[0]}"/><g stroke="${m[0]}" stroke-width="2.200" stroke-linejoin="round">${s}<circle cx="50" cy="50" r="9" fill="${m[3]}"/></g><path d="M0 0H62L0 74z" fill="#fff" opacity=".13"/>`;
  },
};
/** Carátula propia: el mismo nombre da siempre el mismo dibujo dentro de cada estética. */
export function caratula(semilla, e = esteticaDe(semilla)) {
  let h = huella(semilla || '?'); const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; return h / 4294967296; };
  return `<svg class="arte-propia" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DIBUJOS[e](coloresDe(semilla, e), az, semilla || '?')}</svg>`;
}
