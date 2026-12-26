// Estéticas: cada una tiene su letra, sus formas, sus colores (en estilos.css, por data-e) y sus carátulas, todas dibujadas aquí.
// Ninguna copia una obra: toman la manera de trabajar de un oficio cercano a la música.
import { huella } from './base.js';
import { S } from './estado.js';
import { LETRAS_CARTEL } from './trazos.js';
import { LLORA, LLORA_CARA, RIE, RIE_CARA } from './marca.js';

export const ESTETICAS = {
  cosmos: { n: 'Cosmos', d: 'La cara de la app: el Alma de la fiesta en el espacio, con sus dos cabezas y su anillo de planeta.', noche: true },
  vineta: { n: 'Viñeta', d: 'Novela gráfica: tinta gruesa, trama de puntos y dos colores que cambian con cada canción.', noche: false },
  neon: { n: 'Neón', d: 'Avisos de tubo sobre la cordillera, con uno siempre fundido.', noche: true },
  cartel: { n: 'Cartel', d: 'Afiche de concierto: papel rosado, dos tintas y una letra enorme.', noche: false },
  vitral: { n: 'Vitral', d: 'Vidrio de colores, líneas de plomo y luz por detrás.', noche: true },
  onda: { n: 'Onda', d: 'Los ochenta sin nostalgia: figuras sueltas, franjas y tinta índigo.', noche: false },
  gala: { n: 'Gala', d: 'Salón de baile: oro, abanicos y una letra de etiqueta.', noche: true },
};
const CLAVES = Object.keys(ESTETICAS);
/** «Cambiante» no es un azar: cada artista tiene siempre la misma, y la app se viste de lo que suena. */
export const esteticaDe = (semilla) => { const e = S.ajustes.estetica; return ESTETICAS[e] ? e : CLAVES[huella(`${String(semilla || '?').split('|')[0]}*`) % CLAVES.length]; };

// Cinco colores por juego. El primero es siempre el más oscuro y los dos últimos, los más vivos: las escenas cuentan con ese orden.
const COLORES = {
  cosmos: [
    ['#0B1526', '#1B2F5C', '#C4203A', '#F3E7D2', '#3FE0A0'], ['#0C1230', '#3A2680', '#7A4BE0', '#F3E7D2', '#FF4A5E'],
    ['#0A1A2A', '#0F4A5E', '#1FA088', '#FF6B7A', '#F6D58A'], ['#150F2C', '#5A1E5C', '#E0355A', '#FFC27A', '#7FE8D8'],
    ['#0B1526', '#23407E', '#3F7BE8', '#F3E7D2', '#FF5468'], ['#1A0D1E', '#6E1836', '#FF2B45', '#FFD9A0', '#6FC8FF'],
  ],
  onda: [
    ['#1B1464', '#6A1B9A', '#E5177B', '#FFD23F', '#2FD6C6'], ['#101A5E', '#1557B0', '#00A7C4', '#FF7FB0', '#FFE04A'],
    ['#2A0F52', '#8A1F8E', '#FF5A3C', '#8CE8D8', '#FFD84D'], ['#132A4A', '#0F7A78', '#17B890', '#FFC0D6', '#FF7A4D'],
    ['#1E1250', '#3A3FD0', '#7F6BFF', '#FFE27A', '#FF6FA8'],
  ],
  gala: [
    ['#120D0A', '#4A1420', '#A3222F', '#E3B95B', '#F7EBD0'], ['#0C1018', '#173052', '#2F5E94', '#E3B95B', '#FFE9B8'],
    ['#0D120E', '#143E2E', '#1F7A56', '#E9C46A', '#F7EBD0'], ['#150C16', '#48204E', '#8B3F8E', '#EBC06A', '#FFE3D0'],
    ['#14100A', '#5A3A10', '#A8721E', '#F2CF7E', '#FFF1D0'],
  ],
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

const PAPEL = '#FBF3E0'; const f1 = (n) => String(Math.round(n * 10) / 10); let serieE = 0;
const polar = (cx, cy, r, a) => `${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}`;
/** La pluma: el mismo trazo repetido a lo largo de una punta inclinada. Sale grueso en una dirección y fino en la otra, como con tinta de verdad. */
const PUNTA = [[-0.9, 0.6], [0, 0], [0.9, -0.6]];
const pluma = (d, color, w = 1.8, k = 1) => `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${PUNTA.map(([x, y]) => `<path d="${d}"${x ? ` transform="translate(${f1(x * k)} ${f1(y * k)})"` : ''}/>`).join('')}</g>`;
/** Una forma entintada: el color no calza del todo con la línea, como en una impresión de dos pasadas. */
const pieza = (d, relleno, tinta, w = 1.8, k = 1) => `<path d="${d}" fill="${relleno}" transform="translate(${f1(0.8 * k)} ${f1(0.7 * k)})"/>${pluma(d, tinta, w, k)}`;
/** Trama de imprenta: cada fila es un solo trazo de puntos que engordan hacia abajo. */
const trama = (y0, y1, paso, color, max = 4.6) => { let s = ''; let i = 0; for (let y = y0; y <= y1; y += paso, i++) s += `<path d="M${i % 2 ? paso / 2 : 0} ${f1(y)}H104" stroke-width="${f1(max * (0.25 + 0.75 * ((y - y0) / Math.max(1, y1 - y0))))}"/>`; return `<g fill="none" stroke="${color}" stroke-linecap="round" stroke-dasharray="0 ${paso}">${s}</g>`; };
const estrella = (cx, cy, r, n, az, hondo = 0.62) => { const p = []; for (let i = 0; i < n * 2; i++) p.push(polar(cx, cy, r * (i % 2 ? hondo : 0.86 + az() * 0.3), (i / (n * 2)) * Math.PI * 2)); return `M${p.join('L')}z`; };
/** Un redondel hecho a mano: nunca cierra perfecto. */
const redondel = (x, y, r, az, irr = 0.05) => { const n = 9; const g = az() * 6; const l = [...Array(n)].map((_, i) => { const a = g + (i / n) * Math.PI * 2; const q = r * (1 + (az() - 0.5) * 2 * irr); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }); const med = (a, b) => `${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`; return `M${med(l[n - 1], l[0])}${l.map((p, i) => `Q${f1(p[0])} ${f1(p[1])} ${med(p, l[(i + 1) % n])}`).join('')}z`; };
/** Sombra rayada con pluma, dentro de un cuadro. */
const rayado = (x, y, w, h, color, paso = 3.2, az = () => 0.5) => { let d = ''; for (let i = 0; i < h / paso; i++) d += `M${f1(x + az() * 2)} ${f1(y + i * paso)}l${f1(w * (0.75 + az() * 0.25))} ${f1(-w * 0.18)}`; return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.1" stroke-linecap="round"/>`; };

const VINETAS = [
  /** El golpe: un disco mordido. */
  (m, az, { cx, cy, rayos, disco }) => `<rect width="100" height="100" fill="${m[3]}"/>${rayos(13, m[2])}${pieza(estrella(cx, cy, 43, 11, az), PAPEL, m[0], 2.2)}${disco(cx, cy, 25)}<path d="${redondel(cx + 22, cy - 17, 9, az, 0.18)}" fill="${PAPEL}"/>${pluma(`M${f1(cx + 13)} ${f1(cy - 21)}q-1 5 3 6q0 5 5 5q2 4 7 2`, m[0], 1.8)}<path d="M-4 87L14 82L29 85L52 79L70 82L104 73V104H-4z" fill="${m[0]}"/>`,
  /** El picó: la torre de parlantes pintada del Caribe. */
  (m, az, { rayos }) => {
    const x = 20 + az() * 8; const cono = (a, b, r, c) => `<path d="${redondel(a, b, r, az, 0.03)}" fill="${m[0]}"/><path d="${redondel(a, b, r * 0.8, az, 0.03)}" fill="${c}"/><path d="${redondel(a, b, r * 0.34, az, 0.05)}" fill="${m[0]}"/><path d="M${polar(a, b, r * 0.6, 3.6)}A${f1(r * 0.6)} ${f1(r * 0.6)} 0 0 1 ${polar(a, b, r * 0.6, 4.7)}" fill="none" stroke="${PAPEL}" stroke-width="1.4" stroke-linecap="round"/>`;
    return `<rect width="100" height="100" fill="${m[4]}"/>${rayos(11, m[3])}${pieza(`M${f1(x)} 24L${f1(x + 57)} 19L${f1(x + 60)} 60L${f1(x - 2)} 61z`, m[2], m[0], 2.2)}${pieza(`M${f1(x - 5)} 61L${f1(x + 63)} 60L${f1(x + 66)} 106H${f1(x - 7)}z`, m[1], m[0], 2.2)}${cono(x + 17, 41, 13, PAPEL)}${cono(x + 43, 39, 13, PAPEL)}${cono(x + 30, 83, 20, m[3])}<path d="M${f1(x + 3)} 58l7-6 6 5 7-6 6 6 7-7 6 6 7-6 6 5" fill="none" stroke="${m[4]}" stroke-width="2.6" stroke-linejoin="round"/>${pluma(`M${f1(x + 6)} 21L${f1(x + 2)} 6M${f1(x + 27)} 17L${f1(x + 27)} 4M${f1(x + 50)} 16L${f1(x + 56)} 3`, m[0], 2)}`;
  },
  /** La aguja en el surco. */
  (m, az, { disco, giro }) => `<rect width="100" height="100" fill="${m[2]}"/>${trama(0, 56, 7, m[3], 4.4)}${disco(20 + az() * 12, 84, 62)}<g transform="rotate(${f1(giro / 2)} 80 20)">${pieza('M89-6L98-3Q86 26 71 49L60 44Q78 22 89-6z', PAPEL, m[0], 2.2)}${pieza('M58 41L76 50L66 67L48 58z', m[4], m[0], 2.2)}</g>${pluma('M46 67l-8 3M51 72l-4 8M59 74l1 9', m[0], 2)}`,
  /** El casete y el lápiz con que se devolvía la cinta. */
  (m, az, { rayos, giro }) => {
    let suelta = 'M31 62'; for (let i = 0; i < 4; i++) suelta += `Q${f1(20 + az() * 66)} ${f1(70 + i * 9)} ${f1(i % 2 ? 14 + az() * 20 : 66 + az() * 26)} ${f1(76 + i * 9)}`;
    return `<rect width="100" height="100" fill="${m[3]}"/>${rayos(9, m[4])}${pluma(suelta, m[0], 2.4, 1.3)}<g transform="rotate(${f1(giro)} 50 42)"><path d="M16 23L92 21L91 69L15 68z" fill="${m[0]}"/>${pieza('M11 19Q48 16 87 18Q86 42 88 64Q50 66 10 65Q13 40 11 19z', m[2], m[0], 2.2)}${pieza('M18 26L80 24L81 47L18 49z', PAPEL, m[0], 1.8)}<path d="M23 30.500l30-1M23 33.500l19-.6" stroke="${m[1]}" stroke-width="1.2"/><path d="${redondel(34, 40, 6.5, az)}" fill="${m[0]}"/><path d="${redondel(65, 39, 6.5, az)}" fill="${m[0]}"/><path d="M31 40h6M34 37v6M62 39h6M65 36v6" stroke="${PAPEL}" stroke-width="1.6"/>${pieza('M27 64L32 54L66 53L72 63', m[4], m[0], 1.8)}<g transform="rotate(-38 65 39)">${pieza('M61 36L61-14L69-14L69 36L65 44z', m[4], m[0], 1.8)}<path d="M63.500 41.500L65 45L66.500 41.500z" fill="${m[0]}"/></g></g>`;
  },
  /** El acordeón vallenato con el fuelle abierto. */
  (m, az, { rayos, giro }) => {
    let fuelle = ''; const n = 7; for (let i = 0; i < n; i++) { const a = i / n; const b = (i + 1) / n; const X = (t) => 31 + t * 38; const alto = (t) => 26 - Math.sin(t * Math.PI) * 9; const d = `M${f1(X(a))} ${f1(alto(a))}L${f1((X(a) + X(b)) / 2)} ${f1(alto((a + b) / 2) - 5)}L${f1(X(b))} ${f1(alto(b))}L${f1(X(b))} ${f1(76 - (26 - alto(b)) * -0.5)}L${f1((X(a) + X(b)) / 2)} 83L${f1(X(a))} ${f1(76 + (26 - alto(a)) * 0.5)}z`; fuelle += pieza(d, i % 2 ? m[3] : PAPEL, m[0], 1.4); }
    let teclas = ''; for (let c = 0; c < 2; c++) for (let i = 0; i < 6; i++) teclas += `<path d="${redondel(77 + c * 8, 32 + i * 8 + c * 3, 2.7, az)}" fill="${PAPEL}" stroke="${m[0]}" stroke-width="1.1"/>`;
    let bajos = ''; for (let i = 0; i < 4; i++) bajos += `<path d="M13 ${37 + i * 10}l11-1" stroke="${m[0]}" stroke-width="2.4" stroke-linecap="round"/>`;
    return `<rect width="100" height="100" fill="${m[4]}"/>${rayos(12, m[2])}<g transform="rotate(${f1(giro * 0.7)} 50 52)"><path d="M10 88L92 84L88 92L16 95z" fill="${m[0]}"/>${fuelle}${pieza('M8 27L31 23L31 80L10 84z', m[1], m[0], 2.2)}${pieza('M69 22L94 26L92 84L69 80z', m[1], m[0], 2.2)}${bajos.replaceAll(m[0], m[4])}${teclas}</g>`;
  },
  /** El radio de pilas de la abuela. */
  (m, az, { giro }) => {
    let malla = ''; for (let i = 0; i < 6; i++) malla += `M${f1(20 + az())} ${50 + i * 5.200}L${f1(52 + az() * 2)} ${49.500 + i * 5.200}`; const onda = (r) => { let d = ''; for (let i = 0; i <= 7; i++) d += `${i ? 'L' : 'M'}${polar(80, 14, r * (i % 2 ? 1 : 0.86), 1.9 + i * 0.28)}`; return d; };
    return `<rect width="100" height="100" fill="${m[2]}"/>${trama(52, 100, 7, m[1], 4.8)}${pluma(onda(17) + onda(28) + onda(39), m[4], 1.8)}${pluma('M66 40L80 14', PAPEL, 2.6)}<path d="${redondel(80, 13, 3.4, az)}" fill="${m[4]}"/><g transform="rotate(${f1(giro / 3)} 50 60)"><path d="M12 42L94 38L96 90L15 92z" fill="${m[0]}"/>${pieza('M9 38Q50 34 90 36L92 85Q48 90 10 87z', m[3], m[0], 2.4)}${pluma('M27 37Q27 26 40 26L58 25Q68 25 68 35', m[0], 2.4)}<path d="${malla}" stroke="${m[0]}" stroke-width="2" stroke-linecap="round"/>${pieza('M57 44L87 42L87 55L57 56z', PAPEL, m[0], 1.6)}<path d="M61 51v-4M66 52v-5M71 51v-4M76 52v-5M81 51v-4" stroke="${m[0]}" stroke-width="1.100"/><path d="M${f1(62 + az() * 18)} 44l.6 11" stroke="${m[2]}" stroke-width="2.2"/><path d="${redondel(65, 69, 7, az)}" fill="${m[4]}" stroke="${m[0]}" stroke-width="2.4"/><path d="${redondel(82, 68, 4.6, az)}" fill="${PAPEL}" stroke="${m[0]}" stroke-width="2.2"/><path d="M65 69l3-5" stroke="${m[0]}" stroke-width="2"/></g>`;
  },
  /** Una oreja que por dentro es surco. */
  (m, az, { rayos }) => { let surco = ''; for (let i = 0; i <= 44; i++) { const a = -0.6 + i * 0.36; const r = 21 - i * 0.43; surco += `${i ? 'L' : 'M'}${f1(51 + Math.cos(a) * r)} ${f1(41 + Math.sin(a) * r * 1.16)}`; } return `<rect width="100" height="100" fill="${m[4]}"/>${rayos(10, m[2])}${pieza('M23 48C17 20 38 5 56 7C78 9 88 28 82 47C78 60 68 62 65 74C62 88 53 97 42 93C32 89 35 80 35 73C35 64 26 60 23 48z', m[3], m[0], 2.6, 1.3)}${pluma(surco, m[0], 1.5, 0.8)}${pluma('M42 79Q50 82 56 70', m[0], 1.8)}${rayado(68, 47, 9, 14, m[0], 3, az)}<path d="${redondel(44, 87, 3.8, az)}" fill="${m[2]}" stroke="${m[0]}" stroke-width="1.8"/>`; },
  /** El pájaro que canta con el pico en el disco. */
  (m, az, { disco }) => `<rect width="100" height="100" fill="${m[3]}"/>${trama(0, 40, 7, m[4], 4.6)}${disco(26, 92, 44)}${pieza('M98 34C99 58 86 74 66 74C54 74 50 64 52 55L36 62L50 45C52 30 63 22 74 25C82 27 85 33 85 38L104 22z', m[2], m[0], 2.4, 1.2)}${pieza('M64 52C74 46 86 50 90 44C90 58 80 66 70 63C64 61 62 57 64 52z', m[1], m[0], 1.8)}<path d="${redondel(64, 38, 4.4, az)}" fill="${PAPEL}" stroke="${m[0]}" stroke-width="1.6"/><path d="${redondel(63, 38.500, 1.8, az)}" fill="${m[0]}"/>${pieza('M50 45L35 63L54 53z', m[4], m[0], 1.8)}${pluma('M70 74l-2 14M78 72l1 14M31 58l-8-3M33 53l-5-8M39 50l-1-9', m[0], 2)}`,
];
/** Estrellas y rayones del papel, como en el dibujo de la marca. */
const cielo_ = (az, n, col) => { let e = ''; let r = ''; for (let i = 0; i < n; i++) e += `M${f1(az() * 100)} ${f1(az() * 100)}h0`; for (let i = 0; i < 7; i++) { const x = az() * 100; const y = az() * 100; r += `M${f1(x)} ${f1(y)}l${f1((az() - 0.5) * 9)} ${f1(5 + az() * 16)}`; } return `<path d="${e}" stroke="${col}" stroke-width=".9" stroke-linecap="round" opacity=".75"/><path d="${r}" stroke="${col}" stroke-width=".22" opacity=".3"/>`; };
const anillo_ = (x, y, a, b, g, col, w, adelante) => `<path d="M${f1(x - a)} ${f1(y)}A${f1(a)} ${f1(b)} 0 0 ${adelante ? 0 : 1} ${f1(x + a)} ${f1(y)}" fill="none" stroke="${col}" stroke-width="${w}" transform="rotate(${f1(g)} ${f1(x)} ${f1(y)})"/>`;
const ondaD = (az, y, a, n, sube = 0) => { let d = `M-3 ${f1(y)}`; const paso = 106 / n; for (let i = 0; i < n; i++) { const k = a * (0.45 + az() * 0.8) * (i % 2 ? 1 : -1); const x = -3 + paso * i; d += `C${f1(x + paso * 0.35)} ${f1(y - sube * i + k * 1.5)} ${f1(x + paso * 0.65)} ${f1(y - sube * (i + 1) + k * 1.5)} ${f1(x + paso)} ${f1(y - sube * (i + 1))}`; } return d; };
const DIBUJOS = {
  cosmos(m, az) {
    const cual = Math.floor(az() * 6); const cx = 40 + az() * 20; const cy = 42 + az() * 14; const id = `co${++serieE}`; const g = -28 + az() * 56; const neon_ = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 3}" stroke-linecap="round" stroke-linejoin="round" opacity=".22"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const suelo = `<defs><radialGradient id="${id}" cx="${f1(cx)}%" cy="${f1(cy)}%" r="70%"><stop offset="0" stop-color="${m[2]}" stop-opacity=".85"/><stop offset=".35" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[0]}"/></radialGradient></defs><rect width="100" height="100" fill="url(#${id})"/>${cielo_(az, 34, '#fff')}`; const luz = (x, y, r) => `<path d="M${f1(x)} ${f1(y - r)}Q${f1(x + r * 0.09)} ${f1(y - r * 0.09)} ${f1(x + r * 0.6)} ${f1(y)}Q${f1(x + r * 0.09)} ${f1(y + r * 0.09)} ${f1(x)} ${f1(y + r)}Q${f1(x - r * 0.09)} ${f1(y + r * 0.09)} ${f1(x - r * 0.6)} ${f1(y)}Q${f1(x - r * 0.09)} ${f1(y - r * 0.09)} ${f1(x)} ${f1(y - r)}z" fill="#FFF6E2"/>`;
    if (cual === 0) { const r = 17 + az() * 8; return `${suelo}${anillo_(cx, cy, r * 1.9, r * 0.5, g, m[3], 4.5)}<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${m[0]}"/>${neon_(redondel(cx, cy, r, az, 0.01), m[4], 1.8)}${anillo_(cx, cy, r * 1.9, r * 0.5, g, m[3], 4.5, true)}${anillo_(cx, cy, r * 1.55, r * 0.36, g, m[3], 1, true)}${luz(cx, cy, r * 0.5)}`; }
    if (cual === 1) return `${suelo}<g transform="translate(${f1(cx - 50)} ${f1(cy - 34)}) rotate(${f1(g / 3)} 50 40)"><path d="${LLORA}" fill="${m[0]}"/>${neon_(LLORA, m[3], 2)}${neon_(LLORA_CARA, m[3], 1.8)}<path d="${RIE}" fill="${m[0]}"/>${neon_(RIE, m[4], 2.4)}${neon_(RIE_CARA, m[4], 1.8)}</g>`;
    if (cual === 2) return `${suelo}${[0, 1, 2].map((i) => neon_(ondaD(az, cy + 14 - i * 3, 26 - i * 6, 9 + i * 2, 2.5), [m[4], m[3], m[2]][i], [1.8, 1, 0.8][i])).join('')}${luz(cx, cy, 15)}`;
    if (cual === 3) { let s = ''; for (let i = 5; i > 0; i--) s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${i * 6.4}" fill="${i === 5 ? m[3] : 'none'}" stroke="${i === 5 ? m[3] : m[0]}" stroke-width=".7"/>`; const p = []; for (let i = 0; i < 14; i++) p.push(`M${f1(cx)} ${f1(cy)}L${polar(cx, cy, 7 + az() * 21, az() * 6.28)}`); return `${suelo}${s}<path d="${p.join('')}" stroke="${m[2]}" stroke-width=".9"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="4.6" fill="${m[4]}"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="1.3" fill="${m[0]}"/>`; } // el disco de las sondas
    if (cual === 4) { let s = ''; for (let i = 0; i < 5; i++) s += anillo_(cx, cy, 13 + i * 9, (13 + i * 9) * 0.42, g, m[i % 2 ? 3 : 2], 0.9) + anillo_(cx, cy, 13 + i * 9, (13 + i * 9) * 0.42, g, m[i % 2 ? 3 : 2], 0.9, true); for (let i = 0; i < 5; i++) { const a = az() * 6.28; const R = 13 + i * 9; const x = Math.cos(a) * R; const y = Math.sin(a) * R * 0.42; const t = g * Math.PI / 180; s += `<circle cx="${f1(cx + x * Math.cos(t) - y * Math.sin(t))}" cy="${f1(cy + x * Math.sin(t) + y * Math.cos(t))}" r="${f1(1.8 + az() * 3)}" fill="${m[i % 2 ? 4 : 3]}"/>`; } return `${suelo}${s}${luz(cx, cy, 12)}`; }
    const h = 34 + az() * 8; return `${suelo}<path d="M-2 ${f1(cy + 4)}L${f1(cx - 8)} ${f1(cy)}" stroke="#fff" stroke-width="1.6"/>${[m[2], m[3], '#FFF6E2', m[4], m[1]].map((c, i) => `<path d="M${f1(cx + 7)} ${f1(cy)}L104 ${f1(cy - 24 + i * 11)}V${f1(cy - 13 + i * 11)}z" fill="${c}" opacity=".85"/>`).join('')}<path d="M${f1(cx)} ${f1(cy - h * 0.6)}L${f1(cx + h * 0.58)} ${f1(cy + h * 0.42)}H${f1(cx - h * 0.58)}z" fill="${m[0]}"/>${neon_(`M${f1(cx)} ${f1(cy - h * 0.6)}L${f1(cx + h * 0.58)} ${f1(cy + h * 0.42)}H${f1(cx - h * 0.58)}z`, m[4], 1.8)}`; // la luz se parte en colores
  },
  onda(m, az) {
    const cual = Math.floor(az() * 5); const p = az() < 0.5 ? m[4] : m[3]; const q = p === m[4] ? m[3] : m[4]; const cx = 30 + az() * 40; const cy = 32 + az() * 26; const zig = (x, y, n, c, w = 3) => { let d = `M${f1(x)} ${f1(y)}`; for (let i = 0; i < n; i++) d += `l5 ${i % 2 ? 6 : -6}`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; }; let pun = ''; for (let i = 0; i < 16; i++) pun += `M${f1(68 + (i % 4) * 7)} ${f1(70 + Math.floor(i / 4) * 7)}h0`;
    const extra = `<path d="${pun}" stroke="${m[0]}" stroke-width="2.600" stroke-linecap="round"/>${zig(4 + az() * 20, 84 + az() * 8, 7, m[2])}<path d="M${f1(80 + az() * 8)} 8l12 5-10 9z" fill="${m[2]}"/><circle cx="${f1(10 + az() * 10)}" cy="${f1(12 + az() * 10)}" r="5" fill="none" stroke="${m[1]}" stroke-width="3"/>`; const suelo = `<rect width="100" height="100" fill="${p}"/>`;
    if (cual === 0) { let s = ''; for (let i = 0; i < 6; i++) s += `<path d="M0 ${f1(cy + 4 + i * 6)}H100" stroke="${p}" stroke-width="${f1(1 + i * 0.9)}"/>`; let r = ''; for (let i = 0; i <= 10; i++) r += `M50 74L${i * 22 - 60} 104`; return `${suelo}<circle cx="${f1(cx)}" cy="${f1(cy + 6)}" r="29" fill="${m[2]}"/>${s}<rect y="74" width="100" height="30" fill="${m[0]}"/><path d="${r}M0 79H100M0 86H100M0 95H100" stroke="${q}" stroke-width="1"/><path d="M${f1(80 + az() * 8)} 8l12 5-10 9z" fill="${m[1]}"/>${zig(6, 18, 6, m[1])}`; }
    if (cual === 1) return `${suelo}${extra}<g transform="rotate(${f1(-14 + az() * 28)} 50 46)"><rect x="17" y="25" width="68" height="44" rx="5" fill="${m[0]}"/><rect x="14" y="22" width="68" height="44" rx="5" fill="${m[2]}"/><path d="M14 40H82V47H14z" fill="${m[1]}"/><path d="M20 27H76V38H20z" fill="${q}"/><rect x="26" y="41" width="44" height="17" rx="8.500" fill="${m[0]}"/><circle cx="35" cy="49.500" r="5.500" fill="${p}"/><circle cx="61" cy="49.500" r="5.500" fill="${p}"/><path d="M27 66l4-7h34l4 7z" fill="${m[0]}"/></g>`;
    if (cual === 2) { const k = 23 + az() * 5; return `${suelo}${extra}<path d="M28 104V76Q28 66 40 64V52H60V64Q72 66 72 76V104z" fill="${m[2]}"/><path d="${redondel(50, 36, k, az, 0.02)}" fill="${q}"/><path d="M${f1(50 - k)} 34Q${f1(44 - k)} 4 50 ${f1(8 - az() * 4)}Q${f1(60 + k)} 0 ${f1(51 + k)} 30Q40 22 ${f1(50 - k)} 34z" fill="${m[0]}"/><path d="M26 34H74L70 45Q61 50 53 41H47Q39 50 30 45z" fill="${m[1]}"/><path d="M33 37l8 0-5 6z" fill="${p}"/><path d="M43 52h14" stroke="${m[2]}" stroke-width="3.500" stroke-linecap="round"/>`; }
    if (cual === 3) { let t = ''; for (let i = 0; i < 9; i++) t += `<rect x="${11 + i * 8.8}" y="0" width="8" height="46" fill="${i % 3 === 1 ? m[2] : '#FFFDF4'}"/>`; for (const i of [0, 1, 3, 4, 5, 7]) t += `<rect x="${16.5 + i * 8.8}" y="0" width="5.400" height="28" fill="${m[0]}"/>`; return `${suelo}<g transform="translate(0 30) rotate(-12 50 24)"><rect x="6" y="-6" width="90" height="58" fill="${m[0]}"/>${t}</g>${zig(8, 90, 9, m[1])}<path d="${pun}" stroke="${m[2]}" stroke-width="2.600" stroke-linecap="round"/><path d="M8 8h18L17 23z" fill="${m[1]}"/>`; }
    let f = ''; for (let i = 0; i < 7; i++) f += `<path d="M${f1(-20 + i * 20)} 104L${f1(10 + i * 20)} -4h10L${f1(-10 + i * 20)} 104z" fill="${i % 2 ? m[2] : q}"/>`; return `${suelo}${f}<path d="${redondel(cx, cy + 12, 24, az, 0.01)}" fill="${m[0]}"/><circle cx="${f1(cx)}" cy="${f1(cy + 12)}" r="17" fill="none" stroke="${p}" stroke-width=".7"/><circle cx="${f1(cx)}" cy="${f1(cy + 12)}" r="9" fill="${m[4]}"/><circle cx="${f1(cx)}" cy="${f1(cy + 12)}" r="2" fill="${m[0]}"/>${zig(48, 88, 7, m[0], 3.5)}`;
  },
  gala(m, az) {
    const cual = Math.floor(az() * 5); const o = m[3]; let s = `<rect width="100" height="100" fill="${m[0]}"/>`; const abanico = (x, y, r, n, c1, c2, de = Math.PI, a = Math.PI) => { let t = ''; for (let i = 1; i < n; i += 2) t += `M${f1(x)} ${f1(y)}L${polar(x, y, r, de + (i / n) * a)}A${f1(r)} ${f1(r)} 0 0 1 ${polar(x, y, r, de + ((i + 1) / n) * a)}z`; return `<path d="M${polar(x, y, r, de)}A${f1(r)} ${f1(r)} 0 0 1 ${polar(x, y, r, de + a / 2)}A${f1(r)} ${f1(r)} 0 0 1 ${polar(x, y, r, de + a)}z" fill="${c2}"/><path d="${t}" fill="${c1}"/>`; };
    if (cual === 0) { const n = 3; const r = 100 / n; for (let y = 4; y > -1; y--) for (let x = -1; x <= n; x++) { const X = x * r + (y % 2 ? r / 2 : 0) + r / 2; const Y = y * r * 0.6 + 16; s += abanico(X, Y, r * 0.62, 7, m[1], m[2]) + `<path d="M${f1(X - r * 0.62)} ${f1(Y)}A${f1(r * 0.62)} ${f1(r * 0.62)} 0 0 1 ${f1(X + r * 0.62)} ${f1(Y)}" fill="none" stroke="${o}" stroke-width="1.300"/>`; } return s; }
    if (cual === 1) { s += abanico(50, 78, 92, 22, m[1], m[0], Math.PI, Math.PI); s += `<circle cx="50" cy="56" r="23" fill="${m[4]}"/><circle cx="42" cy="49" r="4" fill="${o}" opacity=".4"/><circle cx="58" cy="62" r="6" fill="${o}" opacity=".35"/>`; let c = ''; for (let i = 0; i < 9; i++) { const h = 12 + az() * 26; const x = i * 11.4; c += `M${f1(x)} 104V${f1(100 - h)}h4v-4h3v4h4V104z`; } return `${s}<path d="${c}" fill="${m[0]}" stroke="${o}" stroke-width=".9"/>`; }
    if (cual === 2) { s += abanico(50, 50, 80, 32, m[1], m[2], 0, Math.PI * 2); return `${s}<circle cx="50" cy="50" r="33" fill="${m[0]}" stroke="${o}" stroke-width="2"/>${[28, 24, 20, 16].map((r) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${o}" stroke-width=".5" opacity=".7"/>`).join('')}<circle cx="50" cy="50" r="12" fill="${o}"/><path d="M50 40l2.500 7.500H60l-6 4.500 2 7.500-6-4.500-6 4.500 2-7.500-6-4.500h7.500z" fill="${m[1]}"/>`; }
    if (cual === 3) { s += abanico(50, 104, 120, 18, m[1], m[2]); return `${s}<path d="M34 104h32l-4-6H38zM48 60h4v40h-4z" fill="${o}"/><rect x="35" y="12" width="30" height="48" rx="15" fill="${m[4]}" stroke="${o}" stroke-width="2.500"/><path d="M36 26H64M36 32H64M36 40H64M50 13V26M43 15V26M57 15V26M40 42V56M46 42V59M54 42V59M60 42V56" stroke="${m[0]}" stroke-width="1.800"/>`; }
    for (let i = 0; i < 7; i++) s += `<rect x="${f1(4 + i * 6.4)}" y="${f1(4 + i * 6.4)}" width="${f1(92 - i * 12.8)}" height="${f1(92 - i * 12.8)}" fill="${i % 2 ? m[1] : m[2]}" stroke="${o}" stroke-width="1"/>`; return `${s}<path d="M50 34L58 50L50 66L42 50z" fill="${m[4]}"/><path d="M4 4L43 43M96 4L57 43M4 96L43 57M96 96L57 57" stroke="${o}" stroke-width=".8"/>`;
  },
  /** Aviso de tubos sobre la cordillera: el tubo se interrumpe donde lo sujetan, como los de verdad. */
  neon(m, az) {
    const cual = Math.floor(az() * 6); const cx = 24 + az() * 50; const cy = 30 + az() * 10; const r = 19 + az() * 6;
    /** `apagado`: siempre hay un tubo fundido en el aviso. */
    const tubo = (d, c, corte = '60 3', w = 1.7, apagado = false) => apagado ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".3"/>` : `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${corte}" stroke-dashoffset="${f1(az() * 40)}"><path d="${d}" stroke-width="${f1(w * 4.4)}" opacity=".16"/><path d="${d}" stroke-width="${f1(w * 2.2)}" opacity=".32"/><path d="${d}" stroke-width="${w}"/></g><path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(w * 0.32)}" stroke-linejoin="round" stroke-dasharray="${corte}" opacity=".75"/>`;
    const aro = (q) => `M${polar(cx, cy, q, 0)}A${f1(q)} ${f1(q)} 0 1 1 ${polar(cx, cy, q, 6.27)}`; let s = `<rect width="100" height="100" fill="${m[0]}"/>`; let fig = '';
    const estrellas = () => { let d = ''; for (let i = 0; i < 9; i++) d += `M${f1(az() * 100)} ${f1(az() * 46)}h0`; return `<path d="${d}" stroke="${m[3]}" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`; };
    if (cual === 0) fig = tubo(aro(r) + aro(r * 0.3), m[4], '34 3') + tubo(aro(r * 0.74), m[4], '', 1.7, true) + tubo(`M${f1(cx + r * 1.5)} ${f1(cy - r)}L${f1(cx + r * 0.62)} ${f1(cy + r * 0.2)}l-4 5`, m[3], '40 3');
    if (cual === 1) { // palmas de cera del Cocora: altísimas, solas y despeinadas
      const mata = (x, y, q, c, off) => { let h = ''; for (let i = 0; i < 6; i++) { const a = [2.6, 3.3, 4.1, 4.9, 5.8, 6.7][i] + (az() - 0.5) * 0.3; h += `M${f1(x)} ${f1(y)}q${f1(Math.cos(a) * q * 0.55)} ${f1(Math.sin(a) * q * 0.7 - 1)} ${f1(Math.cos(a) * q)} ${f1(Math.sin(a) * q * 0.55 + 4)}`; } return tubo(`M${f1(x)} ${f1(y)}Q${f1(x + 2)} 50 ${f1(x - 1)} 90`, m[3], '30 2.5', q / 9, off) + tubo(h, c, '30 2', q / 9, off); };
      const x = 26 + az() * 12; fig = mata(x + 42, 27, 9, m[4], true) + mata(x + 22, 34, 8, m[4], false) + mata(x, 13, 13, m[4], false);
    }
    if (cual === 5) fig = tubo('M22 40H70C70 58 60 68 46 68C32 68 22 58 22 40zM70 44C80 42 84 50 80 55C77 59 71 58 66 58', m[4], '52 3') + tubo('M14 74H78', m[3], '40 3') + tubo('M34 34C28 27 40 23 34 14M58 34C52 27 64 23 58 14', m[3], '22 2') + tubo('M46 35C39 27 53 21 46 9', m[3], '', 1.7, true); // un tinto
    if (cual === 2) { // requinto
      fig = `<g transform="rotate(${f1(28 + az() * 16)} 50 44)">${tubo('M46 34C40 34 37 40 41 46C44 50 37 53 36 61C35 71 43 76 50 76C57 76 65 71 64 61C63 53 56 50 59 46C63 40 60 34 54 34z', m[4], '52 3')}${tubo('M48 34V2H52V34M46 5H42M46 10H42', m[3], '30 2', 1.3)}${tubo('M54 5H58M54 10H58', m[3], '', 1.3, true)}${tubo('M50 53a5 5 0 1 0 .1 0', m[3], '14 2', 1.3)}</g>`;
    }
    if (cual === 3) { // colibrí
      fig = `<g transform="translate(${f1(az() * 14 - 7)} ${f1(az() * 8 - 4)})">${tubo('M8 30L34 34C38 27 47 27 50 34C58 40 66 48 72 62L80 74L68 66C56 66 44 58 40 44L34 38', m[4], '46 3')}${tubo('M48 38C52 22 66 10 84 8C82 26 72 40 58 46', m[3], '38 3')}${tubo('M60 34L74 18M62 39L79 27', m[3], '', 1.1, true)}<circle cx="42" cy="34" r="1.6" fill="#fff"/></g>`;
    }
    if (cual === 4) { // trompeta
      fig = `<g transform="rotate(${f1(-22 + az() * 12)} 50 40)">${tubo('M10 38H62C72 38 80 32 86 22V60C80 50 72 44 62 44H34C26 44 26 56 34 56H56C64 56 64 44 56 44', m[4], '44 3')}${tubo('M38 34V28M45 34V28M52 34V28M35 28H41M42 28H48M49 28H55', m[3], '18 2', 1.3)}${tubo('M38 44V54M45 44V54M52 44V54', m[3], '', 1.3, true)}</g>`;
    }
    s += estrellas(); const izq = az() * 16 - 8;
    for (let i = 0; i < 3; i++) { const y = 62 + i * 12; const q = i < 2; let d = `M0 ${f1(y + izq)}`; for (let x = 0; x < 100; ) { const w = 9 + az() * 15; x = Math.min(100, x + w); d += `L${f1(x)} ${f1(y + izq * (1 - x / 50) * (1 - i / 3) + (az() - 0.5) * (q ? 11 : 5))}`; } s += `<path d="${d}V100H0z" fill="${m[2 - i]}"/>${i ? '' : fig}<path d="${d}" fill="none" stroke="${m[3]}" stroke-width=".7" stroke-linejoin="round" opacity="${f1(0.8 - i * 0.2)}"/>`; }
    return s;
  },
  /** Cada canción, una viñeta. La idea es siempre un objeto que suena. */
  vineta(m, az) {
    const tinta = m[0]; const cx = 34 + az() * 30; const cy = 36 + az() * 14; const cual = Math.floor(az() * VINETAS.length); const giro = az() * 24 - 12;
    const rayos = (n, color) => { let d = ''; const g = az() * 6; for (let i = 0; i < n; i++) { const a = g + (i / n) * Math.PI * 2; const b = a + (Math.PI * 2 / n) * (0.25 + az() * 0.4); d += `M${polar(cx, cy, 9 + az() * 16, (a + b) / 2)}L${polar(cx, cy, 150, a)}L${polar(cx, cy, 150, b)}z`; } return `<path d="${d}" fill="${color}"/>`; };
    const disco = (x, y, r) => `<path d="${redondel(x, y, r, az, 0.012)}" fill="${tinta}"/>${[0.86, 0.73, 0.6, 0.49].map((k, i) => `<path d="M${polar(x, y, r * k, 3.4 + i * 0.16)}A${f1(r * k)} ${f1(r * k)} 0 0 1 ${polar(x, y, r * k, 5.1 - az() * 0.7)}M${polar(x, y, r * k, 0.3 + i * 0.16)}A${f1(r * k)} ${f1(r * k)} 0 0 1 ${polar(x, y, r * k, 1.9 - az() * 0.6)}" fill="none" stroke="${PAPEL}" stroke-width="${f1(1.5 - i * 0.2)}" stroke-linecap="round"/>`).join('')}<path d="${redondel(x, y, r * 0.35, az)}" fill="${m[4]}"/><path d="M${polar(x, y, r * 0.24, 3.2)}A${f1(r * 0.24)} ${f1(r * 0.24)} 0 0 1 ${polar(x, y, r * 0.24, 5.8)}" fill="none" stroke="${m[2]}" stroke-width="${f1(r * 0.07)}"/><path d="${redondel(x, y, Math.max(1.6, r * 0.06), az)}" fill="${tinta}"/>`;
    return VINETAS[cual](m, az, { cx, cy, giro, rayos, disco });
  },
  /** La inicial del título contra una figura; donde se cruzan las dos tintas sale un tercer color. Las tintas no calzan del todo y al papel le faltan motas. */
  cartel(m, az, semilla) {
    const c = (String(semilla).split('|')[1] || String(semilla)).normalize('NFC').toUpperCase().match(/[A-ZÑ0-9ÁÉÍÓÚÜ]/)?.[0] || 'L'; const letra = LETRAS_CARTEL[c] || LETRAS_CARTEL[c.normalize('NFD')[0]]; const id = `ct${++serieE}`; const cual = Math.floor(az() * 7); const x = 30 + az() * 40; const y = 32 + az() * 22; let fig = '';
    if (cual === 0) fig = `<path d="${redondel(x, y, 29 + az() * 10, az, 0.04)}"/>`;
    if (cual === 1) for (let i = 0; i < 5; i++) { const w = 12 + az() * 7; fig += `<path d="M${f1(-60 + i * 36)} 104L${f1(-14 + i * 36)} -4H${f1(-14 + w + i * 36)}L${f1(-60 + w + i * 36)} 104z"/>`; }
    if (cual === 2) for (let i = 0; i < 12; i++) fig += `<path d="M${f1(x)} 84L${polar(x, 84, 130, Math.PI + ((i + az() * 0.15) / 12) * Math.PI)}L${polar(x, 84, 130, Math.PI + ((i + 0.42 + az() * 0.2) / 12) * Math.PI)}z"/>`;
    if (cual === 3) { // sombrero vueltiao visto desde arriba
      for (let i = 4; i > 0; i--) { const r = i * 10.5; let d = ''; const n = 16 + i * 2; for (let j = 0; j <= n; j++) d += `${j ? 'L' : 'M'}${polar(x, y + 4, r + (j % 2 ? 3 : -3), (j / n) * Math.PI * 2)}`; fig += `<path d="${d}z" fill="none" stroke="${m[2]}" stroke-width="${i === 4 ? 5 : 4}"/>`; } fig += `<path d="${redondel(x, y + 4, 5, az)}"/>`;
    }
    if (cual === 4) fig = `<path d="M-4 ${f1(y)}L16 ${f1(y - 24)}L36 ${f1(y)}L56 ${f1(y - 24)}L76 ${f1(y)}L96 ${f1(y - 24)}L106 ${f1(y - 12)}V${f1(y + 22)}L96 ${f1(y + 10)}L76 ${f1(y + 34)}L56 ${f1(y + 10)}L36 ${f1(y + 34)}L16 ${f1(y + 10)}L-4 ${f1(y + 34)}z"/>`;
    if (cual === 5) fig = `<path d="M-4 ${f1(y + 4)}C18 ${f1(y - 34)} 82 ${f1(y - 34)} 104 ${f1(y + 4)}C82 ${f1(y + 40)} 18 ${f1(y + 40)} -4 ${f1(y + 4)}zM50 ${f1(y - 13)}a17 17 0 1 0 .1 0z" fill-rule="evenodd"/><path d="${redondel(50, y + 4, 9, az)}"/>${[...Array(7)].map((_, i) => `<path d="M${f1(12 + i * 12.500)} ${f1(y - 20 - Math.sin((i / 6) * Math.PI) * 9)}l${f1((i - 3) * 2)} -11l5 1l${f1((3 - i) * 1.2)} 12z"/>`).join('')}`;
    if (cual === 6) fig = `<path d="M-6 ${f1(y + 2)}C18 ${f1(y - 6)} 34 ${f1(y - 30)} 44 ${f1(y - 24)}Q50 ${f1(y - 19)} 56 ${f1(y - 24)}C68 ${f1(y - 30)} 84 ${f1(y - 6)} 106 ${f1(y + 2)}C82 ${f1(y + 44)} 20 ${f1(y + 44)} -6 ${f1(y + 2)}zM14 ${f1(y + 2)}Q50 ${f1(y - 14)} 88 ${f1(y + 2)}Q50 ${f1(y + 24)} 14 ${f1(y + 2)}z" fill-rule="evenodd"/>`;
    const L = (dx, dy = 0) => `<path d="${letra}"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}/>`; let motas = ''; for (let i = 0; i < 16; i++) { const a = az() * 100; const b = az() * 84; motas += `M${f1(a)} ${f1(b)}l${f1(az() * 1.6)} ${f1(az())}l${f1(-az())} ${f1(az() * 1.3)}z`; }
    return `<rect width="100" height="100" fill="${m[3]}"/><g fill="${m[2]}">${fig}</g><g fill="${m[4]}">${L(-3.4, 1.2)}</g><g fill="${m[0]}">${L(0)}</g><clipPath id="${id}">${L(0)}</clipPath><g clip-path="url(#${id})" fill="${m[1]}">${cual === 3 ? fig.replaceAll(m[2], m[1]) : fig}</g><path d="${motas}" fill="${m[3]}"/><path d="M5 88.400L95 87.600L94.500 94.800L5.600 94.200z" fill="${m[0]}"/><path d="M9 91.300H${f1(34 + az() * 20)}M66 91.200L91 91" stroke="${m[4]}" stroke-width="2.400"/>`;
  },
  /** Una ventana: vidrios cortados a mano, plomo que engorda en las uniones y vetas adentro del vidrio. */
  vitral(m, az) {
    const cual = Math.floor(az() * 4); const plomo = m[0]; const C = [m[2], m[4], m[1], m[3]].map((x) => [az(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let s = ''; const V = (d, c) => { s += `<path d="${d}" fill="${c}"/>`; }; const t = (n) => n + (az() - 0.5) * 3; let nudos = ''; const nudo = (x, y) => { nudos += `M${f1(x)} ${f1(y)}h0`; };
    /** Vidrios de fondo: gajos desde un punto, partidos a distinta altura. */
    const fondo = (cx, cy, n, colores) => { const g = az(); const b = [...Array(n)].map((_, i) => g + ((i + (az() - 0.5) * 0.35) / n) * Math.PI * 2); const r = b.map(() => 34 + az() * 14); for (let i = 0; i < n; i++) { const j = (i + 1) % n; V(`M${f1(cx)} ${f1(cy)}L${polar(cx, cy, r[i], b[i])}L${polar(cx, cy, r[j], b[j])}z`, colores[i % colores.length]); V(`M${polar(cx, cy, r[i], b[i])}L${polar(cx, cy, 150, b[i])}L${polar(cx, cy, 150, b[j])}L${polar(cx, cy, r[j], b[j])}z`, colores[(i + 2) % colores.length]); s += `<circle cx="${f1(cx + Math.cos(b[i]) * r[i])}" cy="${f1(cy + Math.sin(b[i]) * r[i])}" r="1.6" fill="${plomo}"/>`; } };
    if (cual === 0) { // rosetón, con el pulso de quien cortó el vidrio
      const n = [6, 7, 8, 9, 10][Math.floor(az() * 5)]; const g = az(); const paso = (Math.PI * 2) / n; const c = 50; for (const [i, p] of ['M0 0H50V50H0z', 'M50 0H100V50H50z', 'M100 100H50V50H100z', 'M0 100V50H50V100z'].entries()) V(p, C[i % 2 ? 0 : 3]);
      const A = [...Array(n)].map((_, i) => g + (i + (az() - 0.5) * 0.16) * paso); const sig = (i) => A[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0);
      for (let i = 0; i < n; i++) { const a = A[i]; const b = sig(i); V(`M${polar(c, c, 29, a)}L${polar(c, c, 48, a)}A48 48 0 0 1 ${polar(c, c, 48, b)}L${polar(c, c, 29, b)}z`, C[i % 2]); nudo(c + Math.cos(a) * 48, c + Math.sin(a) * 48); nudo(c + Math.cos(a) * 29, c + Math.sin(a) * 29); }
      for (let i = 0; i < n; i++) { const a = (A[i] + sig(i)) / 2; V(redondel(c + Math.cos(a) * 39, c + Math.sin(a) * 39, Math.min(6.4, 58 / n), az, 0.1), C[2 + (i % 2)]); }
      for (let i = 0; i < n; i++) { const a = A[i]; const b = sig(i); V(`M${polar(c, c, 8, a)}Q${polar(c, c, 30, a - paso * 0.1)} ${polar(c, c, t(31), (a + b) / 2)}Q${polar(c, c, 30, b + paso * 0.1)} ${polar(c, c, 8, b)}z`, C[(i % 2) + 1]); } V(redondel(c, c, 9, az, 0.08), C[3]);
    }
    if (cual === 1) { // sol, cordillera y río
      const x = 30 + az() * 40; fondo(x, 36, 11, [m[1], m[2], m[4]]); V(redondel(x, 36, 15, az, 0.04), m[3]); const y = [t(62), t(48), t(66), t(52), t(60)]; V(`M0 ${f1(y[0])}L24 ${f1(y[1])}L36 ${f1(y[1] + 12)}L20 100H0z`, m[2]); V(`M24 ${f1(y[1])}L46 ${f1(y[2])}L40 100H20L36 ${f1(y[1] + 12)}z`, m[1]); V(`M46 ${f1(y[2])}L72 ${f1(y[3])}L68 ${f1(y[3] + 16)}L60 100H40z`, m[2]); V(`M72 ${f1(y[3])}L100 ${f1(y[4])}V100H60L68 ${f1(y[3] + 16)}z`, m[1]); for (const [a, b] of [[24, y[1]], [46, y[2]], [72, y[3]]]) nudo(a, b); V('M0 78Q26 70 50 80T100 76V88Q74 94 50 88T0 90z', m[4]); V('M0 90Q26 84 50 88T100 88V101H0z', m[3]);
    }
    if (cual === 2) { // colibrí
      fondo(50, 48, 9, [m[1], m[2], m[1]]); V('M2 24L33 31L32 36z', m[0]); V('M31 37C29 27 40 21 48 28L46 43C39 45 32 43 31 37z', m[4]); V('M48 28L62 41L54 57L46 43z', '#FFF3DC'); V('M62 41L72 58L64 69L54 57z', m[4]); V('M72 58L95 92L80 86L64 69z', m[3]); V('M64 69L80 86L66 95z', m[4]); V('M48 28L58 4L70 20L62 41z', m[3]); V('M58 4L92 3L70 20z', '#FFF3DC'); V('M92 3L88 32L62 41L70 20z', m[3]); for (const p of [[48, 28], [62, 41], [70, 20], [64, 69], [54, 57]]) nudo(...p); s += `<circle cx="39" cy="32" r="1.6" fill="${plomo}"/>`;
    }
    if (cual === 3) { // requinto entre hojas
      fondo(50, 40, 12, [m[1], m[4], m[1], m[2]]); V('M44 4H56L55 40H45z', m[1]); V('M45 40H50V67C40 67 41 58 36 60C28 52 36 42 45 40z', m[3]); V('M55 40H50V67C60 67 59 58 64 60C72 52 64 42 55 40z', m[2]); V('M36 60C24 66 24 92 50 94V67C42 67 41 58 36 60z', m[2]); V('M64 60C76 66 76 92 50 94V67C58 67 59 58 64 60z', m[3]); V(redondel(50, 67, 7.5, az, 0.05), plomo); V('M36 86H64V90H36z', m[4]); nudo(50, 40); nudo(50, 94); nudo(36, 60); nudo(64, 60);
    }
    let veta = ''; for (let i = 0; i < 9; i++) { const x = az() * 110 - 10; const y = az() * 90; veta += `M${f1(x)} ${f1(y)}q${f1(5 + az() * 6)} ${f1(-4 - az() * 5)} ${f1(13 + az() * 12)} ${f1(-7 - az() * 6)}`; }
    return `<rect width="100" height="100" fill="${plomo}"/><g stroke="${plomo}" stroke-width="2.300" stroke-linejoin="round">${s}</g><path d="${veta}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".2"/><path d="${nudos}" stroke="${plomo}" stroke-width="5" stroke-linecap="round"/><path d="M0 0H62L0 74z" fill="#fff" opacity=".08"/>`;
  },
};
/** Carátula propia: el mismo nombre da siempre el mismo dibujo dentro de cada estética. */
export function caratula(semilla, e = esteticaDe(semilla), forzar = -1) {
  let h = huella(semilla || '?'); let n = 0; const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; return n++ || forzar < 0 ? h / 4294967296 : forzar; };
  return `<svg class="arte-propia" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DIBUJOS[e](coloresDe(semilla, e), az, semilla || '?')}</svg>`;
}
