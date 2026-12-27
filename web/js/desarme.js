// El desarme: la canción se separa en notas para jugarla. Los golpes dicen cuándo, la melodía dice dónde y la fuerza dice cuántas. Nada es al azar suelto: la misma canción da siempre el mismo nivel.
import { PASO } from './medida.js';
import { semilla } from './escenas.js';

/** Los tiempos de la canción en milisegundos. Sin medida, un compás parejo. Puro. */
export function tiemposDe(p, dur, bpm = 112) { const r = p?.rej?.golpes; if (r?.length > 8) return r.map((x) => x * 1000); const paso = 60000 / (p?.rej?.bpm || p?.bpm || bpm); const l = []; for (let t = 1200; t < (dur || 240000); t += paso) l.push(t); return l; }
/** Qué tan fuerte suena alrededor de un momento, de 0 a 1. Puro. */
export function fuerzaEn(p, t) { if (!p?.g) return 0.45; const i = Math.floor(t / PASO); let s = 0; let c = 0; for (let j = Math.max(0, i - 30); j < Math.min(p.n, i + 30); j++) { s += p.g[j] * 0.65 + p.a[j] * 0.35; c++; } return c ? s / c / 255 : 0.45; }
/** El sonido que de verdad cae cerca de un tiempo, o nada. La lista va en orden. */
function vecino(l, t, tol) { let a = 0; let b = l.length - 1; while (a < b) { const m = (a + b) >> 1; if (l[m] < t) a = m + 1; else b = m; } let r = null; for (const i of [a - 1, a]) if (l[i] !== undefined && Math.abs(l[i] - t) <= tol && (r === null || Math.abs(l[i] - t) < Math.abs(r - t))) r = l[i]; return r; }
/** Las notas para jugar: [{ t, c, l, n, x, y }]. t: cuándo, en ms; c: el camino, de 0 a 3, sube y baja con la melodía; l: cuánto se sostiene; n: desde qué grado sale (0 suave, 1 normal, 2 bravo); x, y: dónde nace, de 0 a 1. Puro. */
export function nivelNotas(p, dur, sem) {
  const b = tiemposDe(p, dur); const az = semilla(`${sem}notas`); const uno = p?.rej?.uno || 0; const son = p?.finos || p?.golpes?.map((i) => i * PASO) || []; const nota = (t) => { const v = p?.notas?.[Math.floor(t / 100)]; return v === undefined || v > 11 ? -1 : v; };
  // Cuántos tiempos hay de una nota a la siguiente en cada grado: se cuida que el dedo alcance y que no se haga eterno, vaya la canción rápida o lenta.
  const cada = (paso, meta) => { let k = 1; while (paso * k < meta * 0.72 && k < 4) k *= 2; return k; }; const cand = []; for (let i = 4; i < b.length - 2; i++) {
    const paso = b[i + 1] - b[i]; const q = (((i - uno) % 4) + 4) % 4; const f = fuerzaEn(p, b[i]); const quieta = f < 0.28; const n = q % cada(paso, quieta ? 1500 : f > 0.6 ? 760 : 950) === 0 ? 0 : q % cada(paso, quieta ? 800 : 520) === 0 ? 1 : 2; cand.push({ t: vecino(son, b[i], 45) ?? b[i], n, paso, f });
    // Entre tiempo y tiempo solo va lo que de verdad suena: un golpe o un cambio de la melodía.
    const h = (b[i] + b[i + 1]) / 2; const s = vecino(son, h, 48) ?? (nota(h + 60) >= 0 && nota(h + 60) !== nota(h - 140) ? h : null); if (s !== null && paso >= 330) cand.push({ t: s, n: paso > 760 && !quieta ? 1 : 2, paso, f });
  }
  const l = []; let c = 1; let va = -1; let igual = 0; let hasta = -1; let an = az() * 6.283;
  for (const x of cand) {
    if (x.t < hasta || (l.length && x.t - l.at(-1).t < 145)) continue; const m = nota(x.t + 40); let d = 0; if (m >= 0 && va >= 0) { d = m - va; if (d > 6) d -= 12; if (d < -6) d += 12; } if (m >= 0) va = m; const antes = c;
    if (d) c += Math.sign(d) * (Math.abs(d) > 4 ? 2 : 1); else if (m < 0 || ++igual > 1) { c += az() < 0.5 ? 1 : -1; igual = 0; } if (c < 0) c = antes ? 0 : 1; if (c > 3) c = antes < 3 ? 3 : 2;
    let largo = 0; if (m >= 0 && x.n === 0) { let k = 1; while (k < 26 && nota(x.t + 40 + k * 100) === m) k++; if (k * 100 > x.paso * 1.7 && az() < 0.5) { largo = Math.round(Math.min(k * 100, x.paso * 3) - 140); hasta = x.t + largo + 130; } }
    an += (d ? Math.sign(d) : az() < 0.5 ? 1 : -1) * (0.55 + az() * 0.5); const r = 0.55 + az() * 0.45; l.push({ t: Math.round(x.t), c, l: largo, n: x.n, x: Math.round((0.5 + Math.cos(an) * r * 0.36) * 1000) / 1000, y: Math.round((0.5 + Math.sin(an) * r * 0.27) * 1000) / 1000 });
  }
  return { notas: l };
}
/** Qué tan bien cayó un toque: de 3 (perfecto) a 0 (no fue). Puro. */
export const juzgar = (d) => { const x = Math.abs(d); return x <= 48 ? 3 : x <= 100 ? 2 : x <= 165 ? 1 : 0; };
/** El juego se acomoda a quien juega: con casi todo bien, llegan más notas; con muchas perdidas, menos. l: los últimos resultados, 1 o 0. Puro. */
export const gradoQueSigue = (g, l) => { if (l.length < 14) return g; const q = l.reduce((a, x) => a + x, 0) / l.length; return q >= 0.93 ? Math.min(2, g + 1) : q <= 0.55 ? Math.max(0, g - 1) : g; };
/** El tramo que más pega: ahí se propone jugar. Devuelve cuándo empieza, en ms, o -1. Puro. */
export function mejorMomento(p, partes) { const e = (p?.momentos || []).filter((x) => x.tipo === 'estallido').sort((a, b) => b.f - a.f)[0]; if (e) return e.t; const l = (partes || []).slice(1).sort((a, b) => b.f - a.f)[0]; return l ? l.de : -1; }
/** El juego que le queda a cada vibra. */
export const JUEGO_DE = { calma: 'destellos', emotiva: 'destellos', fiesta: 'pasos', furia: 'salto', trance: 'rueda', psicodelia: 'destellos', calle: 'pasos', gala: 'teclas', ola: 'teclas', misterio: 'salto', espacio: 'rueda', raiz: 'teclas' };
