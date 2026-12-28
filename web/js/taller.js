// El taller: instrumentos hechos con números, ritmos que se tocan en la calle y lo que hace falta para armar una pista. Ningún sonido viene de una grabación ajena.
const HZT = 44100; const TAU_ = Math.PI * 2;
const azarT = (h) => () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return h / 4294967296; };
const ruidoT = (() => { let r = null; return () => { if (r) return r; const a = azarT(77); r = Float32Array.from({ length: HZT }, () => a() * 2 - 1); return r; }; })();
/** Suma ruido filtrado: hp y lp en hercios, cae en segundos. */
function soplo(x, { de = 0, dura, v, hp = 20, lp = 18000, sube = 0.0006, corre = 0 }) { const r = ruidoT(); const i0 = Math.floor(de * HZT); const n = Math.min(x.length - i0, Math.floor(dura * HZT)); const kh = 1 - Math.exp((-TAU_ * hp) / HZT); const kl = 1 - Math.exp((-TAU_ * lp) / HZT); let a = 0; let a2 = 0; let b = 0; for (let i = 0; i < n; i++) { const s = r[(i + corre) % HZT]; a += kh * (s - a); const h = s - a; a2 += kh * (h - a2); b += kl * (h - a2 - b); x[i0 + i] += b * v * Math.min(1, i / (sube * HZT)) * Math.exp((-6.5 * i) / n); } }
/** Suma un tono que puede caer de altura, como un cuero al golpearlo. */
function cuero(x, { f, a = f, v, dura, baja = 0.03, de = 0, forma = 0 }) { const i0 = Math.floor(de * HZT); const n = Math.min(x.length - i0, Math.floor(dura * HZT)); let fase = 0; for (let i = 0; i < n; i++) { fase += (TAU_ * (a + (f - a) * Math.exp(-i / (baja * HZT)))) / HZT; const s = Math.sin(fase); x[i0 + i] += (forma ? s + forma * Math.sin(fase * 1.593) : s) * v * Math.min(1, i / 40) * Math.exp((-6 * i) / n); } }
const vacioT = (s) => new Float32Array(Math.ceil(s * HZT));
const GOLPES_T = {
  bombo: () => { const x = vacioT(0.42); cuero(x, { f: 170, a: 47, v: 1, dura: 0.42, baja: 0.028 }); soplo(x, { dura: 0.012, v: 0.35, hp: 900 }); return x; },
  caja: () => { const x = vacioT(0.24); cuero(x, { f: 240, a: 178, v: 0.5, dura: 0.13 }); soplo(x, { dura: 0.23, v: 0.95, hp: 1300, lp: 9000 }); return x; },
  aro: () => { const x = vacioT(0.07); cuero(x, { f: 1720, a: 1650, v: 0.5, dura: 0.045, forma: 0.6 }); soplo(x, { dura: 0.012, v: 0.5, hp: 2000 }); return x; },
  palmas: () => { const x = vacioT(0.26); for (const de of [0, 0.011, 0.023]) soplo(x, { de, dura: 0.014, v: 1.1, hp: 800, lp: 4200, corre: de * 9e5 }); soplo(x, { de: 0.034, dura: 0.21, v: 0.8, hp: 900, lp: 4600 }); return x; },
  cerrado: () => { const x = vacioT(0.06); soplo(x, { dura: 0.055, v: 0.75, hp: 7000 }); return x; },
  abierto: () => { const x = vacioT(0.34); soplo(x, { dura: 0.33, v: 0.6, hp: 6500 }); return x; },
  clave: () => { const x = vacioT(0.1); cuero(x, { f: 2480, a: 2460, v: 0.75, dura: 0.085, forma: 0.25 }); return x; },
  campana: () => { const x = vacioT(0.32); for (const [f, v] of [[562, 0.42], [845, 0.36], [1690, 0.14], [2540, 0.08]]) cuero(x, { f, v, dura: 0.31 }); soplo(x, { dura: 0.01, v: 0.4, hp: 2500 }); return x; },
  conga: () => { const x = vacioT(0.3); cuero(x, { f: 390, a: 322, v: 0.8, dura: 0.27, baja: 0.012, forma: 0.22 }); soplo(x, { dura: 0.014, v: 0.35, hp: 700, lp: 5000 }); return x; },
  tumba: () => { const x = vacioT(0.36); cuero(x, { f: 250, a: 206, v: 0.9, dura: 0.34, baja: 0.014, forma: 0.18 }); soplo(x, { dura: 0.012, v: 0.25, hp: 500, lp: 4000 }); return x; },
  tambora: () => { const x = vacioT(0.4); cuero(x, { f: 138, a: 84, v: 1, dura: 0.38, baja: 0.03, forma: 0.2 }); soplo(x, { dura: 0.02, v: 0.3, hp: 1200, lp: 6000 }); return x; },
  timbal: () => { const x = vacioT(0.26); cuero(x, { f: 560, a: 470, v: 0.7, dura: 0.24, baja: 0.01, forma: 0.45 }); soplo(x, { dura: 0.05, v: 0.35, hp: 2500 }); return x; },
  guacharaca: () => { const x = vacioT(0.13); for (let i = 0; i < 9; i++) soplo(x, { de: i * 0.012, dura: 0.013, v: 0.34 + i * 0.05, hp: 3200, lp: 11000, corre: i * 991 }); return x; },
  maraca: () => { const x = vacioT(0.08); soplo(x, { dura: 0.07, v: 0.6, hp: 5200, sube: 0.008 }); return x; },
};
export const NOMBRES_T = { bombo: 'Bombo', caja: 'Caja', aro: 'Aro', palmas: 'Palmas', cerrado: 'Platillo cerrado', abierto: 'Platillo abierto', clave: 'Clave', campana: 'Campana', conga: 'Conga', tumba: 'Tumbadora', tambora: 'Tambora', timbal: 'Timbal', guacharaca: 'Guacharaca', maraca: 'Maraca' };
const hzDe = (m) => 440 * 2 ** ((m - 69) / 12);
/** Cuerda pulsada: un poco de ruido que da vueltas y se va gastando, como una cuerda de verdad (Karplus y Strong, 1983). */
function cuerdaT(m, s) { const f = hzDe(m); const n = Math.ceil(s * HZT); const x = new Float32Array(n); const P = HZT / f; const L = Math.floor(P); const resto = P - L; const r = ruidoT(); let a = 0; const b = new Float32Array(L + 1); for (let i = 0; i <= L; i++) { a += 0.5 * (r[(i * 7 + m * 131) % HZT] - a); b[i] = a; } let p = 0; let ult = 0; const gasto = 0.9965 - (m - 40) * 0.00004; for (let i = 0; i < n; i++) { const v = b[p]; const sig = b[(p + 1) % (L + 1)]; x[i] = v * 1.5; const y = v * (1 - resto) + sig * resto; b[p] = (y * 0.62 + ult * 0.38) * gasto; ult = y; p = (p + 1) % (L + 1); } return x; }
/** Timbres: reciben la nota MIDI y los segundos que se sostiene. */
const TIMBRES_T = {
  redondo: { n: 'Redondo', de: 'b', s: 0.12, h: (t, w) => Math.sin(w * t) + 0.28 * Math.sin(2 * w * t) * Math.exp(-t * 9) + 0.12 * Math.sin(3 * w * t) * Math.exp(-t * 16), cae: 1.6 },
  sucio: { n: 'Sucio', de: 'b', s: 0.08, h: (t, w) => { let s = 0; for (let k = 1; k < 9; k++) s += (Math.sin(k * w * t) / k) * Math.exp(-t * k * 1.4); return Math.tanh(s * 1.5) * 0.85; }, cae: 1.2 },
  hondo: { n: 'Hondo', de: 'b', s: 0.35, h: (t, w) => Math.tanh(1.7 * Math.sin(w * t + 5 * Math.exp(-t * 34))), cae: 0.9 },
  piano: { n: 'Piano eléctrico', de: 'am', s: 0.25, h: (t, w) => 0.8 * Math.sin(w * t + 1.5 * Math.exp(-t * 3.2) * Math.sin(w * t)) + 0.16 * Math.sin(14 * w * t) * Math.exp(-t * 26), cae: 1.7 },
  organo: { n: 'Órgano', de: 'am', s: 0.04, h: (t, w) => { const v = 1 + 0.0022 * Math.sin(38 * t); return (Math.sin(w * t * v) + 0.6 * Math.sin(2 * w * t) + 0.38 * Math.sin(3 * w * t) + 0.22 * Math.sin(4 * w * t) + 0.14 * Math.sin(6 * w * t)) * 0.5; }, cae: 0 },
  cuerda: { n: 'Guitarra', de: 'am', s: 0.5, cuerda: true, cae: 0 },
  marimba: { n: 'Marimba', de: 'am', s: 0.3, h: (t, w) => Math.sin(w * t) * Math.exp(-t * 5) + 0.34 * Math.sin(3.93 * w * t) * Math.exp(-t * 17) + 0.1 * Math.sin(9.4 * w * t) * Math.exp(-t * 40), cae: 0 },
  acordeon: { n: 'Acordeón', de: 'am', s: 0.05, sube: 0.025, h: (t, w) => { let s = 0; for (const [k, v] of [[1, 1], [2, 0.62], [3, 0.5], [4, 0.26], [5, 0.3], [6, 0.14], [7, 0.16]]) s += v * (Math.sin(k * w * t) + Math.sin(k * w * 1.0045 * t)); return s * 0.24; }, cae: 0 },
  flauta: { n: 'Gaita', de: 'm', s: 0.07, sube: 0.04, h: (t, w) => { const v = w * t + 0.05 * Math.min(1, t * 3) * Math.sin(33 * t); return Math.sin(v) + 0.3 * Math.sin(2 * v) + 0.17 * Math.sin(3 * v); }, aire: 0.05, cae: 0 },
  sinte: { n: 'Sintetizador', de: 'am', s: 0.16, sube: 0.006, h: (t, w) => { let s = 0; const abre = 9 * Math.exp(-t * 5) + 2.5; for (let k = 1; k < 12; k++) { const g = Math.exp(-k / abre) / k; s += g * (Math.sin(k * w * t) + Math.sin(k * w * 1.007 * t + k)); } return s * 0.7; }, cae: 0.5 },
  nube: { n: 'Nube', de: 'a', s: 0.7, sube: 0.18, h: (t, w) => { let s = 0; for (const d of [0.994, 1, 1.006]) s += Math.sin(w * d * t) + 0.35 * Math.sin(2 * w * d * t + d) + 0.14 * Math.sin(3 * w * d * t); return s * 0.3; }, cae: 0 },
};
export const TIMBRES = Object.fromEntries(Object.entries(TIMBRES_T).map(([k, x]) => [k, { n: x.n, de: x.de }]));
/** Una nota ya hecha sonido. */
export function notaDe(timbre, m, seg) {
  const t = TIMBRES_T[timbre] || TIMBRES_T.piano; const w = TAU_ * hzDe(m); const total = seg + t.s; const n = Math.ceil(total * HZT); const x = t.cuerda ? cuerdaT(m, total) : new Float32Array(n); const sube = (t.sube || 0.003) * HZT; const r = ruidoT(); const suelta = seg * HZT;
  for (let i = 0; i < n; i++) { const s = i / HZT; let v = t.cuerda ? x[i] : t.h(s, w); if (t.aire) v += r[i % HZT] * t.aire; v *= Math.min(1, i / sube); if (t.cae) v *= Math.exp(-s * t.cae); if (i > suelta) v *= Math.max(0, 1 - (i - suelta) / (n - suelta)) ** 2; x[i] = v * 0.5; } return x;
}
export const golpeTambor = (que) => (GOLPES_T[que] || GOLPES_T.bombo)();

// ---- La música: escalas, acordes y ritmos ----
export const MODOS_T = { mayor: { n: 'Mayor', e: [0, 2, 4, 5, 7, 9, 11], p: [0, 2, 4, 7, 9], d: 'alegre' }, menor: { n: 'Menor', e: [0, 2, 3, 5, 7, 8, 10], p: [0, 3, 5, 7, 10], d: 'melancólica' }, dorico: { n: 'Dórico', e: [0, 2, 3, 5, 7, 9, 10], p: [0, 3, 5, 7, 10], d: 'nocturna' }, mixo: { n: 'Mixolidio', e: [0, 2, 4, 5, 7, 9, 10], p: [0, 2, 4, 7, 9], d: 'de fiesta' } };
/** Las tres notas de un acorde, dentro de la misma octava para que no salten. */
export function acordeDe(p, grado) { const { e } = MODOS_T[p.modo] || MODOS_T.mayor; return [0, 2, 4].map((k) => { let m = 48 + p.tono + e[(grado + k) % 7]; while (m < 55) m += 12; while (m > 67) m -= 12; return m; }).sort((a, b) => a - b); }
export function tipoAcorde(p, grado) { const { e } = MODOS_T[p.modo] || MODOS_T.mayor; const s = (k) => (e[(grado + k) % 7] - e[grado] + 12) % 12; return { raiz: (p.tono + e[grado]) % 12, tipo: s(4) === 6 ? '°' : s(2) === 3 ? 'm' : '' }; }
/** Las diez alturas de la melodía: solo notas que nunca chocan con la escala. */
export const alturaMel = (p, fila) => { const { p: q } = MODOS_T[p.modo] || MODOS_T.mayor; return 60 + p.tono + q[fila % 5] + 12 * Math.floor(fila / 5) - (p.tono > 6 ? 12 : 0); };
export const FILAS_BAJO = ['1', '3', '5', '8', 'n'];
function notaBajo(p, parte, compas, c) { const g = parte.ac[c === 'n' ? (compas + 1) % 4 : compas]; const { e } = MODOS_T[p.modo] || MODOS_T.mayor; const alto = (k) => { const i = g + k; return e[i % 7] + 12 * Math.floor(i / 7); }; let m = 36 + p.tono + (c === '3' ? alto(2) : c === '5' ? alto(4) : e[g]); if (p.tono + e[g] > 9) m -= 12; if (c === '8') m += 12; return m; }
/** Cómo se tocan los acordes: [paso, cuánto dura, qué notas]. */
export const TOQUES = {
  largo: { n: 'Largos', l: [[0, 16, 't']] }, cortes: { n: 'Cortes', l: [[4, 2, 't'], [12, 2, 't']] }, contra: { n: 'A contratiempo', l: [[2, 2, 't'], [6, 2, 't'], [10, 2, 't'], [14, 2, 't']] },
  montuno: { n: 'Montuno', l: [[0, 2, 0], [2, 1, 1], [3, 2, 2], [5, 1, 1], [6, 2, 0], [8, 2, 't'], [10, 1, 1], [11, 2, 2], [13, 1, 1], [14, 2, 0]] }, arpegio: { n: 'Arpegio', l: [[0, 2, 0], [2, 2, 1], [4, 2, 2], [6, 2, 1], [8, 2, 0], [10, 2, 1], [12, 2, 2], [14, 2, 1]] },
  rasgueo: { n: 'Rasgueo', l: [[0, 3, 't'], [4, 2, 't'], [6, 2, 't'], [8, 3, 't'], [11, 1, 't'], [12, 2, 't'], [14, 2, 't']] }, golpeado: { n: 'Golpeados', l: [[0, 3, 't'], [3, 3, 't'], [6, 4, 't'], [10, 3, 't'], [13, 3, 't']] },
};
// Patrones de tradición oral: la clave, el tumbao, el dembow o la guacharaca no son de nadie. «x» suena, «X» suena más fuerte.
export const RITMOS = {
  cumbia: { n: 'Cumbia', d: 'Guacharaca que camina y tambora que responde', bpm: 92, giro: 8, tono: 9, modo: 'menor', filas: [['tambora', 'X.....x.X.....x.'], ['conga', '..x...x...x...x.'], ['guacharaca', 'X.xxX.xxX.xxX.xx'], ['campana', '....x.......x...'], ['timbal', '................'], ['maraca', '..x...x...x...x.']], bajo: '1...5.1.1...5.8.', ac: [0, 0, 4, 0], ac2: [3, 0, 4, 0], toque: 'contra', t: ['redondo', 'acordeon', 'flauta'] },
  salsa: { n: 'Salsa', d: 'Clave tres‑dos y un bajo que se adelanta', bpm: 96, giro: 0, tono: 9, modo: 'menor', filas: [['clave', 'x..x..x...x.x...'], ['conga', '....x.......x.x.'], ['tumba', '......x.......xx'], ['campana', 'X...x.x.X...x.x.'], ['maraca', 'x.x.x.x.x.x.x.x.'], ['timbal', '................']], bajo: '......5.....n...', ac: [0, 3, 4, 0], ac2: [5, 3, 1, 4], toque: 'montuno', t: ['redondo', 'piano', 'sinte'] },
  dembow: { n: 'Reguetón', d: 'El dembow: caja que tropieza sobre un bombo recto', bpm: 94, giro: 0, tono: 2, modo: 'menor', filas: [['bombo', 'X...x...X...x...'], ['caja', '...x..x....x..x.'], ['cerrado', 'x.x.x.x.x.x.x.x.'], ['aro', '..............x.'], ['palmas', '................'], ['abierto', '................']], bajo: '1..1..1.1..1..5.', ac: [0, 5, 2, 6], ac2: [5, 6, 0, 0], toque: 'golpeado', t: ['hondo', 'cuerda', 'sinte'] },
  champeta: { n: 'Champeta', d: 'Guitarra corta y bajo que no se sienta', bpm: 112, giro: 0, tono: 7, modo: 'mayor', filas: [['bombo', 'X..x..x.X..x..x.'], ['caja', '....x..x....x.x.'], ['cerrado', 'xxxxxxxxxxxxxxxx'], ['campana', 'x.x..x.xx.x..x.x'], ['conga', '..x..x....x..xx.'], ['palmas', '................']], bajo: '1..5..8.5..3..1.', ac: [0, 3, 4, 3], ac2: [0, 0, 3, 4], toque: 'arpegio', t: ['redondo', 'cuerda', 'cuerda'] },
  merengue: { n: 'Merengue', d: 'Tambora galopando y güira sin descanso', bpm: 140, giro: 0, tono: 0, modo: 'mayor', filas: [['tambora', 'X.......X...x.xx'], ['aro', '..x.x.x...x.....'], ['guacharaca', 'X.xxX.xxX.xxX.xx'], ['bombo', 'x.......x.......'], ['conga', '....x..x....x..x'], ['campana', '................']], bajo: '1...5...1...5...', ac: [0, 0, 4, 4], ac2: [3, 0, 4, 0], toque: 'montuno', t: ['redondo', 'acordeon', 'acordeon'] },
  bossa: { n: 'Bossa', d: 'Aro en clave y guitarra que susurra', bpm: 126, giro: 0, tono: 5, modo: 'mayor', filas: [['aro', 'x..x..x...x..x..'], ['bombo', 'x..xx..xx..xx..x'], ['cerrado', 'xxxxxxxxxxxxxxxx'], ['maraca', '..x...x...x...x.'], ['caja', '................'], ['clave', '................']], bajo: '1..51..51..51..5', ac: [0, 5, 1, 4], ac2: [3, 6, 2, 5], toque: 'golpeado', t: ['redondo', 'cuerda', 'flauta'] },
  house: { n: 'House', d: 'Bombo en cada golpe y platillo en el medio', bpm: 124, giro: 6, tono: 9, modo: 'menor', filas: [['bombo', 'X...X...X...X...'], ['palmas', '....x.......x...'], ['abierto', '..x...x...x...x.'], ['cerrado', 'x.xxx.xxx.xxx.xx'], ['conga', '.......x..x....x'], ['campana', '................']], bajo: '..1..1...1..8.1.', ac: [0, 5, 2, 6], ac2: [3, 0, 4, 5], toque: 'golpeado', t: ['sucio', 'piano', 'sinte'] },
  boombap: { n: 'Hip hop', d: 'Caja pesada y platillos que cojean', bpm: 88, giro: 42, tono: 2, modo: 'dorico', filas: [['bombo', 'X......x..X.....'], ['caja', '....X.......X...'], ['cerrado', 'x.x.x.x.x.x.x.x.'], ['aro', '...............x'], ['abierto', '..............x.'], ['maraca', '................']], bajo: '1......1..5.....', ac: [0, 0, 3, 3], ac2: [0, 4, 3, 1], toque: 'largo', t: ['redondo', 'piano', 'marimba'] },
  trap: { n: 'Trap', d: 'Bajo que retumba y platillos que tartamudean', bpm: 140, giro: 0, tono: 1, modo: 'menor', filas: [['bombo', 'X.....x...x.....'], ['caja', '........X.......'], ['cerrado', 'x.x.x.xxx.x.xxxx'], ['abierto', '..............x.'], ['palmas', '........x.......'], ['clave', '...........x....']], bajo: '1.........1...5.', ac: [0, 0, 5, 4], ac2: [5, 5, 0, 0], toque: 'largo', t: ['hondo', 'nube', 'marimba'] },
  rock: { n: 'Rock', d: 'Bombo, caja y ganas', bpm: 132, giro: 0, tono: 4, modo: 'mixo', filas: [['bombo', 'X.....x.X.......'], ['caja', '....X.......X...'], ['cerrado', 'x.x.x.x.x.x.x.x.'], ['abierto', '................'], ['palmas', '................'], ['campana', '................']], bajo: '1.1.1.1.1.1.1.5.', ac: [0, 6, 3, 0], ac2: [3, 3, 0, 4], toque: 'rasgueo', t: ['sucio', 'cuerda', 'sinte'] },
};
const deTexto = (s) => [...s].map((c) => (c === 'X' ? 2 : c === 'x' ? 1 : 0));
export const PARTES_T = ['A', 'B', 'C', 'D'];
/** Un tema nuevo a partir de un ritmo, ya con dos partes y una melodía inventada. Puro. */
export function temaNuevo(id, ritmo, nombre, semilla = 1) {
  const r = RITMOS[ritmo] || RITMOS.cumbia; const parte = (ac) => ({ bat: Object.fromEntries(r.filas.map(([k, s]) => [k, deTexto(s)])), bajo: [...r.bajo].map((c) => (c === '.' ? '' : c)), ac: [...ac], mel: Array(64).fill(-1), remate: false });
  const t = { id, n: nombre, ritmo, bpm: r.bpm, giro: r.giro, tono: r.tono, modo: r.modo, filas: r.filas.map(([k]) => k), toque: r.toque, timbres: { bajo: r.t[0], ac: r.t[1], mel: r.t[2] }, vol: { bat: 85, bajo: 80, ac: 55, mel: 70, clips: 80 }, sala: 18, partes: { A: parte(r.ac), B: parte(r.ac2), C: parte(r.ac), D: parte(r.ac2) }, clips: [], orden: [], t: 0 };
  t.partes.A.mel = inventar(t, 'A', semilla); t.partes.B.mel = inventar(t, 'B', semilla + 7); t.partes.B.remate = true; t.orden = ordenar(); return t;
}
// Lo que la gente dice cuando pide una canción. Cada renglón: palabras sueltas y qué cambian.
const RITMO_DE = { cumbia: 'cumbia vallenato porro gaita sonidera', salsa: 'salsa son guaguanco timba bolero mambo chachacha', dembow: 'reggaeton reggaeton dembow perreo urbano', champeta: 'champeta soukous picotera zouk', merengue: 'merengue bachata dominicano', bossa: 'bossa bosanova samba jazz lounge', house: 'house techno electronica disco dance edm', boombap: 'hip hop rap boom bap lofi', trap: 'trap drill', rock: 'rock punk metal balada pop indie' };
const ANIMO_T = [['triste melancólica lloro despecho tusa dolor soledad nostálgica', { modo: 'menor', q: 0.88, sala: 34 }], ['alegre feliz contenta fiesta celebrar cumpleaños verano', { modo: 'mayor', q: 1.06 }], ['lenta suave tranquila calmada dormir relajada', { q: 0.78, toque: 'arpegio', sala: 36 }], ['rápida movida veloz energía correr gimnasio', { q: 1.16 }], ['oscura misteriosa nocturna noche miedo', { modo: 'dorico', q: 0.96, sala: 30 }], ['romántica amor enamorada tierna', { modo: 'mayor', q: 0.86, toque: 'arpegio', sala: 30 }]];
const llanoT = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}+/gu, ''); const NOTA_T = [[/\b(do|c)\b/, 0], [/\b(re|d)\b/, 2], [/\b(mi|e)\b/, 4], [/\b(fa|f)\b/, 5], [/\b(sol|g)\b/, 7], [/\b(la|a)\b/, 9], [/\b(si|b)\b/, 11]];
/** De lo que alguien pide con sus palabras, un tema listo para sonar. Lo que no se entiende se deja al azar. Pura. */
export function pideTema(texto, id, semilla = 1) {
  const s = llanoT(texto); const w = s.match(/[\p{L}]+/gu) || []; const hay = (l) => llanoT(l).split(' ').some((x) => x.length > 2 && w.some((y) => y === x || (x.length > 4 && y.startsWith(x.slice(0, -1))))); const az = azarT(semilla * 31 + 7); const todos = Object.keys(RITMOS); const r = todos.find((k) => hay(RITMO_DE[k] || k)) || todos[Math.floor(az() * todos.length)];
  const t = temaNuevo(id, r, texto.trim().slice(0, 60).replace(/^./u, (c) => c.toUpperCase()), semilla); let q = 1; for (const [l, c] of ANIMO_T) if (hay(l)) { if (c.modo) t.modo = c.modo; if (c.toque) t.toque = c.toque; if (c.sala) t.sala = c.sala; q *= c.q || 1; } const m = s.match(/\b(\d{2,3})\s*(bpm)?\b/); t.bpm = m && +m[1] > 49 && +m[1] < 201 ? +m[1] : Math.round(Math.max(56, Math.min(180, t.bpm * q))); if (/\b(menor|minor|mineur|minore|moll|mineur)\b/.test(s)) t.modo = 'menor'; else if (/\b(mayor|major|maior|majeur|maggiore|dur)\b/.test(s)) t.modo = 'mayor';
  const n = s.match(/\b(?:en|in|em|tono|key)\s+(?:de\s+)?(do|re|mi|fa|sol|la|si|[a-g])\b(?=\s+(?:menor|mayor|minor|major|maior|mineur|majeur|minore|maggiore|moll|dur|sostenido|bemol|sharp|flat)|\s*$)/); if (n) { t.tono = NOTA_T.find(([re]) => re.test(n[1]))[1]; if (/sostenido|sharp|♯|#/.test(s)) t.tono = (t.tono + 1) % 12; if (/bemol|flat|♭/.test(s)) t.tono = (t.tono + 11) % 12; } else if (semilla % 3) t.tono = Math.floor(az() * 12);
  const AC = { mayor: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 0], [5, 3, 0, 4]], menor: [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 4], [0, 5, 3, 4]], dorico: [[0, 3, 0, 3], [0, 6, 3, 0]], mixo: [[0, 6, 3, 0], [0, 3, 6, 0]] }[t.modo]; const uno = Math.floor(az() * AC.length); t.partes.A.ac = [...AC[uno]]; t.partes.B.ac = [...AC[(uno + 1) % AC.length]]; t.partes.A.mel = inventar(t, 'A', semilla); t.partes.B.mel = inventar(t, 'B', semilla + 7); return t;
}
/** Inventa una melodía de cuatro compases: una frase, su respuesta y vuelta a casa. Los golpes fuertes caen en notas del acorde. Pura. */
export function inventar(t, cual, semilla) {
  const az = azarT(semilla * 7919 + 13); const parte = t.partes[cual]; const mel = Array(64).fill(-1); const CELDAS = ['x..x..x.x...x...', 'x...x.x.x.......', '..x.x.x.x..x....', 'x.x.x...x..x..x.', 'x.....x.x.x.....', '....x.x.x...x.x.']; const uno = CELDAS[Math.floor(az() * CELDAS.length)]; const dos = CELDAS[Math.floor(az() * CELDAS.length)]; const forma = [uno, dos, uno, 'x...x...x.......']; let f = 3 + Math.floor(az() * 4); const frase = [];
  const enAcorde = (fila, compas) => { const ac = acordeDe(t, parte.ac[compas]).map((m) => m % 12); return ac.includes(alturaMel(t, fila) % 12); }; const cerca_ = (fila, compas) => { for (let d = 0; d < 6; d++) for (const s of [d, -d]) if (fila + s >= 0 && fila + s <= 9 && enAcorde(fila + s, compas)) return fila + s; return fila; };
  forma.forEach((celda, c) => { let k = 0; [...celda].forEach((x, i) => { if (x === '.') return; if (c === 2 && frase[k] !== undefined && az() < 0.7) f = frase[k]; else { const paso = az(); f += paso < 0.34 ? 1 : paso < 0.68 ? -1 : paso < 0.8 ? 2 : paso < 0.92 ? -2 : 0; } f = Math.max(0, Math.min(9, f)); if (i % 8 === 0) f = cerca_(f, c); if (c === 0) frase.push(f); mel[c * 16 + i] = f; k++; }); });
  const ult = mel.findLastIndex((v) => v >= 0); mel[ult] = cerca_(mel[ult], 3); return mel;
}
const TODO_T = ['bat', 'bajo', 'ac', 'mel', 'clips'];
/** Una canción armada: entra de a poco, crece, respira y cierra. */
export const ordenar = () => [['A', ['bat']], ['A', ['bat', 'bajo', 'ac']], ['A', TODO_T], ['B', TODO_T], ['A', TODO_T], ['B', ['ac', 'mel', 'clips']], ['A', TODO_T], ['B', TODO_T], ['A', ['bajo', 'ac', 'mel']]].map(([p, con]) => ({ p, con: [...con] }));
export const pasoSeg = (t) => 60 / t.bpm / 4;
export const duraParte = (t) => pasoSeg(t) * 64;
export const duraTema = (t) => t.orden.length * duraParte(t);
/** Lo que suena en un paso: [{ via, que | m, s (segundos), v, tarde (segundos) }]. Puro: lo usan igual el ensayo y el archivo final. */
export function sucesos(t, cual, i, con = TODO_T) {
  const parte = t.partes[cual]; const compas = i >> 4; const p = i & 15; const seg = pasoSeg(t); const tarde = p % 2 ? (seg * t.giro) / 100 / 1.5 : 0; const l = [];
  if (con.includes('bat')) { const remata = parte.remate && compas === 3 && p >= 12; for (const f of t.filas) { const v = parte.bat[f]?.[p]; if (v && !(remata && f !== 'bombo')) l.push({ via: 'bat', que: f, v: v === 2 ? 1 : 0.68, tarde }); } if (remata) l.push({ via: 'bat', que: t.filas.includes('timbal') || t.filas.includes('conga') ? 'timbal' : 'caja', v: 0.5 + (p - 12) * 0.15, tarde }); }
  if (con.includes('bajo') && parte.bajo[p]) { let d = 1; while (d < 6 && p + d < 16 && !parte.bajo[p + d]) d++; l.push({ via: 'bajo', m: notaBajo(t, parte, compas, parte.bajo[p]), s: seg * d * 0.92, v: 0.9, tarde }); }
  if (con.includes('ac')) for (const [q, d, cuales] of (TOQUES[t.toque] || TOQUES.largo).l) if (q === p) { const ac = acordeDe(t, parte.ac[compas]); for (const m of cuales === 't' ? ac : [ac[cuales]]) l.push({ via: 'ac', m, s: seg * d * 0.94, v: cuales === 't' ? 0.42 : 0.62, tarde }); }
  if (con.includes('mel') && parte.mel[i] >= 0) { let d = 1; while (d < 8 && i + d < 64 && !(parte.mel[i + d] >= 0)) d++; l.push({ via: 'mel', m: alturaMel(t, parte.mel[i]), s: seg * d * 0.9, v: 0.8, tarde }); }
  if (con.includes('clips') && i === 0) for (const c of t.clips) if (c.en.includes(cual)) l.push({ via: 'clips', clip: c, v: 1, tarde: 0 }); return l;
}
/** Un tema que se guardó puede venir incompleto: aquí queda sano o se descarta. */
export function temaSano(t) { if (!t || typeof t.id !== 'string' || !t.partes?.A?.bat) return null; const b = temaNuevo(t.id, RITMOS[t.ritmo] ? t.ritmo : 'cumbia', String(t.n || ''), 1); const x = { ...b, ...t, vol: { ...b.vol, ...t.vol }, timbres: { ...b.timbres, ...t.timbres }, partes: { ...b.partes, ...t.partes }, clips: Array.isArray(t.clips) ? t.clips.filter((c) => c?.datos?.length && Array.isArray(c.en)) : [], orden: (Array.isArray(t.orden) ? t.orden : b.orden).filter((s) => PARTES_T.includes(s?.p) && Array.isArray(s.con)).slice(0, 40) }; x.bpm = Math.max(50, Math.min(200, +x.bpm || 92)); if (!MODOS_T[x.modo]) x.modo = 'mayor'; return x; }
/** WAV de 16 bits a partir de dos canales. */
export function enWav([a, b], hz) { const n = a.length; const w = new DataView(new ArrayBuffer(44 + n * 4)); const pon = (i, s) => { for (let j = 0; j < s.length; j++) w.setUint8(i + j, s.charCodeAt(j)); }; pon(0, 'RIFF'); w.setUint32(4, 36 + n * 4, true); pon(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 2, true); w.setUint32(24, hz, true); w.setUint32(28, hz * 4, true); w.setUint16(32, 4, true); w.setUint16(34, 16, true); pon(36, 'data'); w.setUint32(40, n * 4, true); for (let i = 0; i < n; i++) { w.setInt16(44 + i * 4, Math.max(-1, Math.min(1, a[i])) * 32767, true); w.setInt16(46 + i * 4, Math.max(-1, Math.min(1, b[i])) * 32767, true); } return new Blob([w.buffer], { type: 'audio/wav' }); }

// ---- El sonido: el mismo tablero sirve para ensayar y para hacer el archivo ----
/** Arma el camino del sonido en un contexto: una entrada por instrumento, una sala compartida y un tope para que nada reviente. */
export function tablero(c, t, sale = c.destination) {
  const vias = {}; const suma = c.createGain(); const tope = c.createDynamicsCompressor(); tope.threshold.value = -7; tope.ratio.value = 12; tope.attack.value = 0.003; tope.release.value = 0.16; const fin = c.createGain(); fin.gain.value = 0.92; suma.connect(tope); tope.connect(fin); fin.connect(sale);
  const sala = c.createConvolver(); const n = Math.floor(c.sampleRate * 1.7); const eco = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const x = eco.getChannelData(k); const az = azarT(k * 99 + 5); let y = 0; for (let i = 0; i < n; i++) { y += 0.45 * (az() * 2 - 1 - y); x[i] = y * (1 - i / n) ** 2.6; } } sala.buffer = eco; const moja = c.createGain(); sala.connect(moja); moja.connect(suma);
  for (const v of TODO_T) { const g = c.createGain(); g.connect(suma); const m = c.createGain(); m.gain.value = { bat: 0.35, bajo: 0, ac: 0.8, mel: 1, clips: 0.6 }[v]; g.connect(m); m.connect(sala); vias[v] = g; }
  const tb = { c, vias, moja, fin, hechos: new Map() }; volumenes(tb, t); return tb;
}
export function volumenes(tb, t) { for (const v of TODO_T) tb.vias[v].gain.value = ((t.vol[v] ?? 70) / 100) ** 1.6; tb.moja.gain.value = (t.sala / 100) * 0.55; }
const enBufer = (c, x, hz = HZT) => { const b = c.createBuffer(1, x.length, hz); b.copyToChannel(x, 0); return b; };
function hecho(tb, clave, hacer) { if (!tb.hechos.has(clave)) { if (tb.hechos.size > 260) tb.hechos.delete(tb.hechos.keys().next().value); tb.hechos.set(clave, enBufer(tb.c, hacer())); } return tb.hechos.get(clave); }
const PAN = { cerrado: 0.25, abierto: 0.25, campana: -0.35, conga: 0.3, tumba: -0.25, guacharaca: -0.3, maraca: 0.4, clave: -0.15, timbal: 0.2, palmas: 0.1, aro: -0.1 };
/** Pone a sonar un suceso en un momento del reloj. */
export function sonarSuceso(tb, t, x, cuando) {
  const { c } = tb; const f = c.createBufferSource(); const g = c.createGain(); const a = cuando + x.tarde; g.gain.value = x.v; f.connect(g); let fin = g;
  if (x.via === 'clips') { const k = x.clip; f.buffer = hecho(tb, `clip:${k.id}`, () => k.datos); f.playbackRate.value = (k.hz / HZT) * (k.bpm ? t.bpm / k.bpm : 1) * ({ grave: 0.79, aguda: 1.26 }[k.efecto] || 1); if (k.efecto === 'lejos') { const l = c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = 1500; l.Q.value = 1.4; g.connect(l); fin = l; } if (k.vuelta) f.loop = true; f.start(a); f.stop(a + (k.vuelta ? duraParte(t) : Math.min(duraParte(t) * 2, f.buffer.duration / f.playbackRate.value))); } else { f.buffer = x.que ? hecho(tb, x.que, () => golpeTambor(x.que)) : hecho(tb, `${t.timbres[x.via]}:${x.m}:${x.s.toFixed(3)}`, () => notaDe(t.timbres[x.via], x.m, x.s)); f.start(a); }
  if (x.que && PAN[x.que] && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = PAN[x.que]; g.connect(p); fin = p; } fin.connect(tb.vias[x.via]); return f;
}
/** El tema completo hecho sonido. Con `orden` se puede pedir solo un pedazo. */
export async function rendir(t, orden = t.orden) {
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext; const seg = pasoSeg(t); const c = new Fuera(2, Math.ceil((orden.length * 64 * seg + 1.6) * HZT), HZT); const tb = tablero(c, t); const pistas = {}; const notas = new Map();
  // Las notas se suman a mano: miles de fuentes conectadas a la vez hacían esperar más de diez segundos.
  const suma = (x, cuando) => {
    const clave = x.que || `${x.via}:${x.m}:${x.s.toFixed(3)}`; if (!notas.has(clave)) notas.set(clave, x.que ? golpeTambor(x.que) : notaDe(t.timbres[x.via], x.m, x.s)); const n = notas.get(clave);
    const canales = pistas[x.via] ||= Array.from({ length: x.via === 'bat' ? 2 : 1 }, () => new Float32Array(c.length)); const i0 = Math.max(0, Math.round((cuando + x.tarde) * HZT)); const fin = Math.min(n.length, c.length - i0); const lado = x.que && PAN[x.que] ? ((PAN[x.que] + 1) * Math.PI) / 4 : null;
    canales.forEach((y, k) => { const g = x.v * (lado === null ? 1 : k ? Math.sin(lado) : Math.cos(lado)); for (let i = 0; i < fin; i++) y[i0 + i] += n[i] * g; });
  };
  let vez = performance.now(); for (let k = 0; k < orden.length; k++) { const s = orden[k]; for (let i = 0; i < 64; i++) for (const x of sucesos(t, s.p, i, s.con)) { const cuando = (k * 64 + i) * seg + 0.02; if (x.via === 'clips') sonarSuceso(tb, t, x, cuando); else suma(x, cuando); } if (performance.now() - vez > 30) { await new Promise((r) => setTimeout(r)); vez = performance.now(); } }
  for (const [via, canales] of Object.entries(pistas)) { const bf = c.createBuffer(canales.length, c.length, HZT); canales.forEach((y, k) => bf.copyToChannel(y, k)); const f = c.createBufferSource(); f.buffer = bf; f.connect(tb.vias[via]); f.start(); }
  return c.startRendering();
}
