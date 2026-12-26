// El viaje: las escenas por dentro, una detrás de otra. Cambia de lugar cuando la canción cambia de parte.
import { PASO, momentosGrandes } from './pulso.js';
import { HACER, semilla } from './escenas.js';

const MINIMO = 16; const CADA_VIAJE = 42000;
/** Dónde cambia una canción. Compara los doce segundos que vienen con los doce que pasaron y se queda con los cambios más fuertes. Pura: devuelve [{ de, f }], en milisegundos y con su fuerza de 0 a 1. */
export function partesDe(p) {
  const n = Math.floor((p.n * PASO) / 1000); if (n < MINIMO * 2) return [{ de: 0, f: 0.5 }]; const por = 1000 / PASO; const seg = (l) => Array.from({ length: n }, (_, i) => { let s = 0; for (let j = 0; j < por; j++) s += l[i * por + j]; return s / por / 255; }); const g = seg(p.g); const a = seg(p.a);
  const golpes = new Array(n).fill(0); for (const i of p.golpes) { const k = Math.floor((i * PASO) / 1000); if (k < n) golpes[k] += 0.25; } const media = (l, x, y) => { const d = Math.max(0, x); const h = Math.min(n, y); let s = 0; for (let i = d; i < h; i++) s += l[i]; return h > d ? s / (h - d) : 0; };
  const salto = g.map((_, i) => (i < MINIMO * 0.6 || i > n - MINIMO * 0.6 ? 0 : [g, a, golpes].reduce((s, l) => s + Math.abs(media(l, i, i + 12) - media(l, i - 12, i)), 0))); const cortes = [];
  for (const [i, v] of salto.map((v, i) => [i, v]).sort((x, y) => y[1] - x[1])) { if (v < 0.1 || cortes.length >= Math.min(8, Math.floor(n / 24))) break; if (cortes.every((c) => Math.abs(c - i) >= MINIMO) && i >= MINIMO && n - i >= MINIMO) cortes.push(i); }
  // Una canción muy pareja también viaja: se parte por la mitad de sus tramos largos.
  const l = [0, ...cortes.sort((x, y) => x - y), n]; for (let i = 0; i < l.length - 1;) if (l[i + 1] - l[i] > 75) l.splice(i + 1, 0, Math.round((l[i] + l[i + 1]) / 2)); else i++;
  return l.slice(0, -1).map((de, i) => ({ de: de * 1000, f: media(g, de, l[i + 1]) * 0.6 + media(a, de, l[i + 1]) * 0.25 + Math.min(1, media(golpes, de, l[i + 1])) * 0.15 }));
}
/** Le agrega al pulso sus momentos grandes, para que las escenas los vean venir. */
export const conMomentos = (p) => { if (p && !p.momentos) p.momentos = momentosGrandes(p, partesDe(p)); return p; };
/** A qué lugar va cada parte: las más fuertes, al concierto; las más calmadas, al agua o al bosque. Nunca el mismo lugar dos veces seguidas. */
export function rutaDe(partes, az) {
  const orden = partes.map((x) => x.f).sort((a, b) => a - b); const rango = (f) => (orden.length < 2 ? 0.5 : orden.indexOf(f) / (orden.length - 1)); let antes = '';
  return partes.map((x, i) => { const r = rango(x.f); const l = (i === 0 && r < 0.8 ? ['carretera'] : r > 0.66 ? ['concierto', 'tunel', 'vuelo', 'vitral', 'fogata'] : r > 0.33 ? ['ciudad', 'vuelo', 'orbita', 'fogata', 'carretera', 'lluvia'] : ['mar', 'bosque', 'lluvia', 'orbita']).filter((y) => y !== antes); antes = l[Math.floor(az() ** 1.7 * Math.min(l.length, 4))] || l[0]; return { ...x, id: antes }; });
}
function hacerViaje(o) {
  const lugares = new Map(); let ruta = null; let de = null; let va = null; let cruce = 1; let antes = 0; let llego = 0; let deTiempo = null; const DURA = 2.6; const chico = document.createElement('canvas'); chico.width = chico.height = 8;
  const lugar = (id) => { let e = lugares.get(id); if (!e) lugares.set(id, e = HACER[id]({ ...o, k: o.k + id })); return e; };
  /** Cuando no se puede medir el sonido (otra app, una emisora), se cambia cada cierto tiempo. */
  const sinMedir = (ms) => { if (!deTiempo) { const az = semilla(o.k + 'ruta'); deTiempo = rutaDe(Array.from({ length: 40 }, () => ({ f: az() })), az); } return deTiempo[Math.floor(Math.max(0, ms) / (o.cada || CADA_VIAJE)) % 40]; };
  const parada = (t, ms) => { if (!t.pulso) return sinMedir(ms); ruta ||= rutaDe(partesDe(t.pulso), semilla(o.k + 'ruta')); let x = ruta[0]; for (const y of ruta) if (y.de <= ms) x = y; return x; };
  return {
    get lugar() { return va; }, suelta() { if (va) lugar(va).suelta?.(); }, soltar() { for (const e of lugares.values()) e.soltar?.(); lugares.clear(); }, toque(...a) { if (va) lugar(va).toque?.(...a); },
    pintar(c, w, h, t) {
      const dt = Math.min(80, t.ahora - (antes || t.ahora)) / 1000; antes = t.ahora; const { id } = parada(t, t.ms); if (!va) { va = t.quieto || t.ms > 20000 && t.pulso ? id : 'carretera'; llego = t.ahora; } if (t.quieto) { lugar(cruce > 0.5 ? va : de || va).pintar(c, w, h, t); return; }
      if (id !== va && cruce >= 1 && t.ahora - llego > 6000) { llego = t.ahora; de = va; va = id; cruce = 0; o.alLlegar?.(id); }
      // Un lugar nuevo se arma un poco antes de llegar, para que el cambio no se trabe.
      const luego = parada(t, t.ms + 7000).id; if (cruce >= 1 && luego !== va && !lugares.has(luego)) { const x = chico.getContext('2d'); lugar(luego).pintar(x, 8, 8, { ...t, quieto: true }); }
      if (cruce >= 1) return lugar(va).pintar(c, w, h, t); cruce = Math.min(1, cruce + dt / DURA); const s = cruce * cruce * (3 - 2 * cruce);
      // Se avanza hacia adentro del lugar que se deja, y el nuevo aparece al fondo.
      const acercar = (z, id_, alfa) => { c.save(); c.globalAlpha = alfa; c.translate(w / 2, h * 0.55); c.scale(z, z); c.translate(-w / 2, -h * 0.55); lugar(id_).pintar(c, w, h, t); c.restore(); };
      acercar(1 + s * 0.45, de, 1); if (s > 0.02) acercar(1.16 - s * 0.16, va, Math.min(1, s * 1.15)); if (cruce >= 1) de = null;
    },
  };
}
HACER.viaje = hacerViaje;
