// El oído de la radio: una emisora no se puede estudiar antes, así que la app la oye un par de segundos antes que la persona. En ese rato encuentra los golpes, arma las notas de los juegos y sabe qué tan encendida va.
import { ANTESALA, ponerVivo } from './pulso.js';

/** Va por la radio cuadro por cuadro y dice qué oye. az: el azar de los caminos. `oir(t, b)` recibe el momento en que ese pedazo va a sonar, en ms, y sus 16 niveles de 0 a 100; devuelve una nota { t, c, l, n, x, y } o nada. Puro: no toca la pantalla ni el reloj. */
export function crearOido(az = Math.random) {
  const N = 256; const flujos = new Float32Array(N); const tiempos = new Float64Array(N); let van = 0; let antes = null; let media = 0.02; let ancho = 0.02; let previo = null; let ult = -1e9; const de = [-1e9, -1e9]; let tono = -1; let c = 1; let igual = 0; let an = az() * 6.283; const dadas = []; let compas = null; let desdeC = 0;
  /** El paso de la canción: cada cuánto se repite lo que salta. Se busca de a ratos en los últimos seis segundos. */
  const buscarPaso = () => {
    // Un celular apurado entrega los cuadros a destiempo: cada salto se pone en la hora en que pasó, en una regla pareja de 20 ms.
    const m0 = Math.min(van, N); if (m0 < 150) return; const dt = 20; const fin = tiempos[(van - 1) % N]; const n = Math.min(320, Math.floor((fin - tiempos[(van - m0) % N]) / dt)); if (n < 180) return; const l = new Array(n).fill(0); for (let i = van - m0; i < van; i++) { const p = n - 1 - (fin - tiempos[i % N]) / dt; const k = Math.floor(p); const r = p - k; if (k >= 0) l[k] += flujos[i % N] * (1 - r); if (k + 1 >= 0 && k + 1 < n) l[k + 1] += flujos[i % N] * r; }
    const m = l.reduce((a, x) => a + x, 0) / n; let w = 0; for (let i = 0; i < n; i++) { const x = l[i] - m; l[i] = (x + w) / 2; w = x; } const r = (k) => { let s = 0; for (let i = k; i < n; i++) s += l[i] * l[i - k]; return s / (n - k); }; const r0 = r(0) || 1e-9;
    let mejor = 0; let q = 0; for (let k = Math.round(300 / dt); k <= Math.round(1000 / dt); k++) { const v = (r(k) + 0.6 * r(2 * k <= n * 0.7 ? 2 * k : k)) / 1.6 / r0 * (1 - Math.abs(Math.log2((k * dt) / 540)) * 0.12); if (v > q) { q = v; mejor = k; } }
    if (q < 0.12) { compas = null; return; } let fase = 0; let f0 = -1e9; for (let i = 0; i < mejor; i++) { let s = 0; for (let j = n - 1 - i; j >= 0; j -= mejor) s += l[j]; if (s > f0) { f0 = s; fase = i; } } compas = { paso: mejor * dt, uno: fin - fase * dt, q };
  };
  return {
    oir(t, b) {
      const x = b.map((v) => v / 100); let nota = null; const f = antes ? (() => { let r = 0; for (let k = 0; k < 16; k++) r += Math.max(0, x[k] - antes[k]) * (k < 4 ? 1.5 : k < 10 ? 1 : 0.7); return r / 16; })() : 0;
      flujos[van % N] = f; tiempos[van % N] = t; van++; if (van - desdeC > 60) { desdeC = van; buscarPaso(); }
      // Un golpe es un pico: se decide un cuadro después, cuando ya se ve que empezó a bajar.
      if (previo && previo.f > f && previo.f > media + ancho * 1.5 + 0.012 && previo.f >= previo.a && previo.t - ult > 170) {
        const fuerza = (previo.f - media) / (ancho + 0.004); const p = compas && compas.q > 0.16 ? (previo.t - compas.uno) / compas.paso : null; const cae = p === null || Math.abs(p - Math.round(p)) < 0.17; const doble = p !== null && Math.round(p) % 2 === 0; const n = cae && previo.t - de[0] > 820 && (doble || fuerza > 4.5) ? 0 : cae && previo.t - Math.max(...de) > 430 ? 1 : 2; if (n < 2) de[n] = previo.t; ult = previo.t; dadas.push(ult); while (dadas[0] < ult - 12000) dadas.shift();
        let pe = 0; let su = 0; for (let k = 3; k < 14; k++) { const e = previo.x[k] ** 2; pe += e * k; su += e; } const alto = su > 0.001 ? pe / su : tono; const d = tono < 0 ? 0 : alto - tono; tono = alto; const antesC = c; if (Math.abs(d) > 0.18) { c += Math.sign(d) * (Math.abs(d) > 1.5 ? 2 : 1); igual = 0; } else if (++igual > 1) { c += az() < 0.5 ? 1 : -1; igual = 0; } if (c < 0) c = antesC ? 0 : 1; if (c > 3) c = antesC < 3 ? 3 : 2;
        an += (Math.abs(d) > 0.18 ? Math.sign(d) : az() < 0.5 ? 1 : -1) * (0.55 + az() * 0.5); const r = 0.55 + az() * 0.45; nota = { t: Math.round(previo.t), c, l: 0, n, x: Math.round((0.5 + Math.cos(an) * r * 0.36) * 1000) / 1000, y: Math.round((0.5 + Math.sin(an) * r * 0.27) * 1000) / 1000, f: Math.min(1, fuerza / 7) };
      }
      media += (f - media) * 0.03; ancho += (Math.abs(f - media) - ancho) * 0.03; previo = { t, f, x, a: previo?.f || 0 }; antes = x; return nota;
    },
    /** Lo que va oyendo: golpes por minuto (0 si no hay paso), qué tan seguro está del paso y qué tan encendida va, de 0 a 1. Lo encendido sale de cuánto pasa y no del volumen: así vale lo mismo una emisora que grita que una bajita. */
    get va() { const seg = van > 40 ? Math.min(12, (previo.t - tiempos[van <= N ? 0 : van % N]) / 1000) : 0; const nps = seg > 2 ? dadas.filter((x) => x > previo.t - seg * 1000).length / seg : 1.5; return { bpm: compas && compas.q > 0.16 ? Math.round(60000 / compas.paso) : 0, seguro: van < 150 ? -1 : compas?.q || 0, energia: Math.min(1, 0.12 + nps * 0.18) }; },
  };
}

// ---- En la app: lo que está por sonar ----
const LUEGO = []; const OV = { oido: null, notas: [], n: 0, adel: 0, visto: -1e9, sinPaso: 0, hablan: false, perfil: null, tPerfil: -1e9 };
/** Otra emisora, u otra sala: se empieza a oír de cero. */
export function limpiarVivo() { LUEGO.length = 0; Object.assign(OV, { oido: null, notas: [], n: 0, adel: 0, visto: -1e9, sinPaso: 0, hablan: false, perfil: null, tPerfil: -1e9 }); }
/** Llega un cuadro que todavía no se oye. t: cuándo va a sonar, en el reloj de la página. A las escenas les llega justo a tiempo; al oído, ya. */
export function ponerLuego(t, b) {
  const ahora = performance.now(); if (ahora - OV.visto > 4000) limpiarVivo(); OV.oido ||= crearOido(); OV.visto = ahora; OV.adel += (t - ahora - OV.adel) * (OV.n < 8 ? 0.5 : 0.06); if (OV.n++ % 2 === 0) LUEGO.push({ t, b: b.map((x) => Math.min(100, x)) }); if (LUEGO.length > 300) LUEGO.splice(0, 150);
  const nota = OV.oido.oir(t, b); if (OV.n % 40 === 0) { const q = OV.oido.va.seguro; if (q > 0.16) { OV.sinPaso = 0; OV.hablan = false; } else if (q >= 0 && q < 0.1 && ++OV.sinPaso > 6) OV.hablan = true; } if (nota && !OV.hablan) { OV.notas.push(nota); if (OV.notas.length > 240) OV.notas.splice(0, 120); }
}
ANTESALA.pasar = () => { const ahora = performance.now(); let u = null; while (LUEGO.length && LUEGO[0].t <= ahora) u = LUEGO.shift(); if (u && ahora - u.t < 400) ponerVivo(u.b); };
/** Las notas que vienen, en orden. */
export const notasVivas = () => OV.notas;
/** Cómo va la emisora ahora, o nada si no se le puede oír el sonido. adelanto: cuántos milisegundos lleva la app por delante. hablan: hace rato no hay un paso que seguir (noticias, avisos o alguien que conversa). */
export function vivoVa() { if (!OV.oido || performance.now() - OV.visto > 1500) return null; return { ...OV.oido.va, adelanto: OV.adel, hablan: OV.hablan }; }
/** Lo que se puede saber del sonido de una emisora sin conocer la canción. Se renueva cada veinte segundos, para que la luz no ande cambiando. */
export function perfilVivo() { const v = vivoVa(); if (!v || v.seguro < 0 || v.hablan) return OV.perfil; const ahora = performance.now(); if (OV.perfil && ahora - OV.tPerfil < 20000) return OV.perfil; OV.tPerfil = ahora; return OV.perfil = { bpm: v.bpm, energia: v.energia }; }
