// Ejemplo para conocer la app sin datos propios: una pieza original compuesta por código y un historial inventado. Se quita con un botón.
import { ES_ANDROID, huella } from './base.js';
import { S, guardarAjustes, invalidar } from './estado.js';
import { db } from './almacen.js';

const QUIEN = 'La Ruta del Faro';
const CANCIONES = [
  ['Río de Neón', QUIEN, 'Marea Alta', 92], ['Cable a la Luna', 'Nadie en el Andén', 'Última Estación', 61], ['Mango Biche con Sal', 'Los Bombillos de Abajo', 'Esquina Caliente', 54], ['Tres Pisos de Lluvia', 'Aurora Sin Prisa', 'Ventanas', 43], ['El Bus de las Seis', 'Nadie en el Andén', 'Última Estación', 37],
  ['Polvo de Tarima', 'Los Bombillos de Abajo', 'Esquina Caliente', 33], ['Carta sin Estampilla', 'Aurora Sin Prisa', 'Ventanas', 29], ['Kilómetro Cero Azul', QUIEN, 'Marea Alta', 26], ['Cometa en Agosto', 'Trío Cordillera Eléctrica', 'Ventisca', 22], ['Tinto a Medianoche', 'Trío Cordillera Eléctrica', 'Ventisca', 19],
  ['Zapatos Prestados', 'Doña Marea y su Combo', 'Con Todo', 17], ['La Lámpara Roja', 'Doña Marea y su Combo', 'Con Todo', 14], ['Ascensor al Mar', 'Papel Celofán', 'Rebobinar', 12], ['Semáforo en Verde', 'Papel Celofán', 'Rebobinar', 10], ['Olor a Pólvora Fría', 'Trío Cordillera Eléctrica', 'Ventisca', 8], ['Domingo sin Cuerda', 'Aurora Sin Prisa', 'Ventanas', 7],
];
const CARAS = [['', '', 0.58, 'spotify'], [' (Video Oficial)', null, 0.18, 'youtube'], [' (Remasterizado 2024)', '', 0.13, 'spotify'], [' (En Vivo)', '', 0.11, 'local']];
const HORAS_EJEMPLO = [7, 7, 7, 8, 8, 12, 12, 13, 17, 17, 18, 18, 18, 18, 21, 21, 21, 22, 22, 10, 15, 23];

function historial() {
  let h = huella('ejemplo'); const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return h / 4294967296; }; const l = []; const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  CANCIONES.forEach(([ti, ar, al, n], i) => {
    const centro = i % 5 === 4 ? 250 : i % 3 === 2 ? 90 : 0; const caras = i < 6 ? CARAS : CARAS.slice(0, 1 + (i % 3));
    for (let j = 0; j < n * 2; j++) {
      const atras = Math.floor(centro + az() ** 1.7 * (centro ? 120 : 400)); let q = az(); const c = caras.find((x) => (q -= x[2]) < 0) || caras[0]; const t = new Date(hoy.getTime()); t.setDate(t.getDate() - atras); t.setHours(HORAS_EJEMPLO[Math.floor(az() * HORAS_EJEMPLO.length)], Math.floor(az() * 60), Math.floor(az() * 60)); if (t > Date.now()) t.setDate(t.getDate() - 1);
      const dur = 170000 + (i * 7919) % 90000; const salto = az() < 0.05; l.push({ id: `ej:${i}:${j}`, t: t.getTime(), d: salto ? 9000 : dur, dur, ti: ti + c[0], ar, al: c[1] === null ? '' : al, f: c[3], via: 'ejemplo', ...(salto ? { s: 1 } : {}) });
    }
  });
  return l;
}

/** «Río de Neón»: clave son 3-2, bajo, marimba y guacharaca. Se escribe muestra por muestra: tarda menos de un segundo. */
export function componer(vivo) {
  const hz = 22050; const bpm = vivo ? 92 : 100; const p = 60 / bpm / 4; const compases = 28; const largo = compases * 16 * p + 3; const x = new Float32Array(Math.ceil(largo * hz));
  const ONDA = { sine: Math.sin, triangle: (f) => (2 / Math.PI) * Math.asin(Math.sin(f)) };
  const nota = (t, f, d, v, tipo = 'sine', cae = 1) => { const o = ONDA[tipo]; const i0 = Math.floor(t * hz); const n = Math.min(x.length - i0, Math.floor(d * hz)); const baja = Math.exp(-6.4 / (d * hz)); let e = v; let fase = 0; const w = (2 * Math.PI * f) / hz; for (let i = 0; i < n; i++) { fase += cae === 1 ? w : w * (1 + (cae - 1) * Math.exp(-i / (hz * 0.018))); x[i0 + i] += o(fase) * e * Math.min(1, i / 110); e *= baja; } };
  let az = 1; const raspa = (t, d, v) => { const i0 = Math.floor(t * hz); const n = Math.min(x.length - i0, Math.floor(d * hz)); const baja = Math.exp(-6 / (d * hz)); let e = v; let antes = 0; for (let i = 0; i < n; i++) { az = Math.imul(az, 1664525) + 1013904223 | 0; const r = az / 2147483648; x[i0 + i] += (r - antes) * e * 0.7; antes = r; e *= baja; } };
  const st = (n) => 220 * 2 ** (n / 12); const acordes = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]; const clave = [0, 3, 6, 10, 12]; const canto = [[12, 0], [15, 3], [14, 5], [12, 6], [10, 8], [7, 10], [10, 12], [12, 14]];
  for (let k = 0; k < compases; k++) {
    const t = k * 16 * p + 0.05; const a = acordes[k % 4]; const calma = k < 2 || (k >= 14 && k < 16) || k >= 26; const lleno = k >= 4 && !calma;
    for (const i of clave) nota(t + i * p, 1900, 0.07, 0.2, 'triangle');
    if (!calma) for (const [i, n] of [[0, 0], [6, 0], [8, 7], [12, 7], [14, 0]]) nota(t + i * p, st(a[0] + (n ? 7 : 0) - 24), 0.34, 0.6, 'triangle');
    if (lleno) for (const i of [0, 8]) nota(t + i * p, 52, 0.3, 0.85, 'sine', 3);
    if (lleno) for (let i = 0; i < 16; i++) raspa(t + i * p, i % 4 === 2 ? 0.12 : 0.04, i % 4 === 2 ? 0.17 : 0.08);
    for (const i of [2, 6, 10, 14]) for (const n of a) nota(t + i * p, st(n), calma ? 0.7 : 0.22, 0.09, 'triangle');
    if (k % 8 >= 4 || calma) for (const [n, i] of canto) if ((i + k) % 5) { nota(t + i * p, st(n + (k % 4 === 3 ? -2 : 0)), 0.5, 0.17); nota(t + i * p, st(n + 12), 0.16, 0.06); }
  }
  if (vivo) { const eco = Math.floor(0.17 * hz); for (let i = eco; i < x.length; i++) x[i] += x[i - eco] * 0.32; }
  let tope = 0; for (const v of x) tope = Math.max(tope, Math.abs(v)); const e = tope ? 0.9 / tope : 1; const w = new DataView(new ArrayBuffer(44 + x.length * 2)); const pon = (i, s) => { for (let j = 0; j < s.length; j++) w.setUint8(i + j, s.charCodeAt(j)); };
  pon(0, 'RIFF'); w.setUint32(4, 36 + x.length * 2, true); pon(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, hz, true); w.setUint32(28, hz * 2, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); pon(36, 'data'); w.setUint32(40, x.length * 2, true); for (let i = 0; i < x.length; i++) w.setInt16(44 + i * 2, x[i] * e * 32767, true);
  return { archivo: new File([w.buffer], `rio-de-neon${vivo ? '-en-vivo' : ''}.wav`, { type: 'audio/wav' }), dur: Math.round(largo * 1000) };
}

export async function ponerEjemplo() {
  const l = historial(); await db.guardarVarias('escuchas', l); S.escuchas = S.escuchas.concat(l).sort((a, b) => a.t - b.t);
  if (!ES_ANDROID) { const ps = []; for (const vivo of [false, true]) ps.push({ id: `ej:${vivo ? 'vivo' : 'original'}`, ti: `Río de Neón${vivo ? ' (En Vivo)' : ''}`, ar: QUIEN, al: 'Marea Alta', a: 2024, arte: null, ...componer(vivo) }); await db.guardarVarias('pistas', ps); S.pistas = S.pistas.concat(ps); }
  S.ajustes.ejemplo = true; S.ajustes.periodo = '365'; await guardarAjustes(); invalidar();
}
/** Quita todo lo del ejemplo, incluidas las veces que se oyó aquí. Lo tuyo no se toca. */
export async function quitarEjemplo() {
  const suya = (e) => e.id.startsWith('ej:') || e.ar === QUIEN; await db.borrar('escuchas', S.escuchas.filter(suya).map((e) => e.id)); S.escuchas = S.escuchas.filter((e) => !suya(e));
  const ps = S.pistas.filter((p) => p.id.startsWith('ej:')).map((p) => p.id); await db.borrar('pistas', ps); S.pistas = S.pistas.filter((p) => !ps.includes(p.id));
  S.ajustes.ejemplo = false; S.ajustes.actos = {}; S.ajustes.acto = null; await guardarAjustes(); invalidar();
}
