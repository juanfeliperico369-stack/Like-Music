// El rastro de una grabación: los puntos más fuertes de su sonido, tomados de a pares. Sirve para reconocerla con ruido encima.
// Cálculo puro: ni micrófono ni pantalla. Trabaja a 11.025 muestras por segundo, en un canal.
export const HZ_RASTRO = 11025;
const TAM = 1024; const SALTO = 512; const BANDAS_R = [6, 14, 26, 44, 74, 124, 210, 372]; const VENTANA = Float32Array.from({ length: TAM }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / TAM));
const COS = Float64Array.from({ length: TAM / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / TAM)); const SEN = Float64Array.from({ length: TAM / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / TAM));
const VUELTA = Uint16Array.from({ length: TAM }, (_, i) => { let r = 0; for (let b = 1; b < TAM; b <<= 1) { r = (r << 1) | (i & 1); i >>= 1; } return r; });
function transformar(re, im) {
  for (let largo = 2; largo <= TAM; largo <<= 1) { const medio = largo >> 1; const paso = TAM / largo; for (let i = 0; i < TAM; i += largo) for (let j = 0, k = 0; j < medio; j++, k += paso) { const a = i + j; const b = a + medio; const x = re[b] * COS[k] + im[b] * SEN[k]; const y = im[b] * COS[k] - re[b] * SEN[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
/** @param {Float32Array} x @returns {{h:Uint32Array,t:Uint16Array}} pares ordenados por su número, para buscar rápido */
export function rastroDe(x, abre = 5) { const g = rastroPasos(x, abre); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** Lo mismo a pedazos, para que la pantalla no se trabe mientras aprende. */
export const rastroPasos = function* (x, abre = 5) {
  const cuadros = Math.max(0, Math.floor((x.length - TAM) / SALTO) + 1); const nb = BANDAS_R.length - 1; const fuerza = new Float32Array(cuadros * nb); const donde = new Uint16Array(cuadros * nb); const re = new Float64Array(TAM); const im = new Float64Array(TAM);
  for (let c = 0; c < cuadros; c++) {
    if (c % 160 === 159) yield; const p = c * SALTO; for (let i = 0; i < TAM; i++) { const j = VUELTA[i]; re[i] = x[p + j] * VENTANA[j]; im[i] = 0; } transformar(re, im);
    for (let b = 0; b < nb; b++) { let m = 0; let d = 0; for (let i = BANDAS_R[b]; i < BANDAS_R[b + 1]; i++) { const v = re[i] * re[i] + im[i] * im[i]; if (v > m) { m = v; d = i; } } fuerza[c * nb + b] = Math.log1p(m * 100); donde[c * nb + b] = d; }
  }
  const picos = [];
  for (let c = 0; c < cuadros; c++) {
    let media = 0; for (let b = 0; b < nb; b++) media += fuerza[c * nb + b]; media /= nb;
    for (let b = 0; b < nb; b++) { const v = fuerza[c * nb + b]; if (v < 0.05 || v < media * 0.8) continue; let es = true; for (let o = -5; o <= 5 && es; o++) { const y = c + o; if (o && y >= 0 && y < cuadros) { const w = fuerza[y * nb + b]; if (w > v || (w === v && o < 0)) es = false; } } if (es) picos.push([c, donde[c * nb + b]]); }
  }
  const pares = [];
  for (let i = 0; i < picos.length; i++) { const [t, f] = picos[i]; for (let j = i + 1, n = 0; j < picos.length && n < abre; j++) { const dt = picos[j][0] - t; if (dt < 2) continue; if (dt > 63) break; pares.push([f * 32768 + picos[j][1] * 64 + dt, t]); n++; } }
  pares.sort((a, b) => a[0] - b[0]); return { h: Uint32Array.from(pares, (p) => p[0]), t: Uint16Array.from(pares, (p) => p[1]) };
};
/** Compara un pedazo con una canción: cuántos pares caen en el mismo sitio y en qué segundo de la canción. */
export function comparar(q, r) {
  const m = new Map(); let j = 0; let puntos = 0; let mejor = 0;
  for (let i = 0; i < q.h.length; i++) { const v = q.h[i]; while (j < r.h.length && r.h[j] < v) j++; for (let k = j; k < r.h.length && r.h[k] === v; k++) { const d = r.t[k] - q.t[i]; const n = (m.get(d) || 0) + 1; m.set(d, n); if (n > puntos) { puntos = n; mejor = d; } } }
  let segundo = 0; for (const [d, n] of m) if (Math.abs(d - mejor) > 2 && n > segundo) segundo = n;
  return { puntos, segundo, ms: Math.max(0, (mejor * SALTO * 1000) / HZ_RASTRO) };
}
/** La mejor de todas, o null si ninguna gana con claridad. @param {Iterable<{id:string,h:Uint32Array,t:Uint16Array}>} todos */
export function reconocer(q, todos) {
  let a = null; let otro = 0; for (const r of todos) { const c = comparar(q, r); if (!a || c.puntos > a.puntos) { if (a && a.grupo !== r.grupo) otro = Math.max(otro, a.puntos); a = { ...c, id: r.id, grupo: r.grupo }; } else if (a.grupo !== r.grupo) otro = Math.max(otro, c.puntos); }
  return a && a.puntos >= 14 && a.puntos >= otro * 1.9 && a.puntos >= a.segundo * 1.5 ? a : null;
}
