// El viaje: las escenas por dentro, una detrás de otra. Cambia de lugar cuando la canción cambia de parte.
import { compasero, golpeador, momentosGrandes } from './pulso.js';
import { PASO } from './medida.js';
import { HACER, TAU, semilla } from './escenas.js';
import { VIBRAS, caminoVibra, oreja, perfilDe, vibraAhora } from './director.js';
import { alistarLente } from './lente.js';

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
// ---- Pasar de un lugar a otro ----
const suave_ = (x) => x * x * (3 - 2 * x); const lienzoEn = (c, w, h, z, a, f, cy = 0.55) => { c.save(); c.globalAlpha *= a; c.translate(w / 2, h * cy); c.scale(z, z); c.translate(-w / 2, -h * cy); f(); c.restore(); };
/** Cada cruce pinta el lugar que se deja (A) y el que llega (B). q va de 0 a 1; col es el color vivo de la canción. s: segundos que dura. Los que nunca pintan los dos a la vez no cargan el aparato. */
export const CRUCES = {
  /** Se avanza hacia adentro del lugar que se deja, y el nuevo aparece al fondo. */
  acercar: { s: 2.4, pintar(c, w, h, q, A, B) { const s = suave_(q); lienzoEn(c, w, h, 1 + s * 0.5, 1, A); if (s > 0.02) lienzoEn(c, w, h, 1.18 - s * 0.18, Math.min(1, s * 1.15), B); } },
  /** Una puerta redonda de luz que se abre desde el centro. */
  iris: { s: 1.9, pintar(c, w, h, q, A, B, col) { const s = q * q * (2.2 - 1.2 * q); const R = Math.hypot(w, h) * 0.56 * s; lienzoEn(c, w, h, 1 + q * 0.18, 1, A); c.save(); c.beginPath(); c.arc(w / 2, h * 0.48, Math.max(0.1, R), 0, TAU); c.clip(); lienzoEn(c, w, h, 1.35 - 0.35 * suave_(q), 1, B); c.restore(); c.strokeStyle = col; c.globalAlpha = 1 - q * 0.8; c.lineWidth = 3 + 16 * (1 - q) * s; c.shadowColor = col; c.shadowBlur = 26; c.beginPath(); c.arc(w / 2, h * 0.48, Math.max(0.1, R), 0, TAU); c.stroke(); } },
  /** Un filo de luz que barre la pantalla. */
  barrido: { s: 1.3, pintar(c, w, h, q, A, B, col) { const s = suave_(q); const x = -w * 0.2 + s * w * 1.4; A(); c.save(); c.beginPath(); c.moveTo(-1, 0); c.lineTo(x + w * 0.09, 0); c.lineTo(x - w * 0.09, h); c.lineTo(-1, h); c.clip(); B(); c.restore(); const g = c.createLinearGradient(x - w * 0.22, 0, x + w * 0.05, 0); g.addColorStop(0, `${col}00`); g.addColorStop(0.8, `${col}AA`); g.addColorStop(0.93, '#FFFFFF'); g.addColorStop(1, `${col}00`); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.save(); c.transform(1, 0, -w * 0.18 / h, 1, w * 0.09, 0); c.fillRect(x - w * 0.22, 0, w * 0.27, h); c.restore(); c.globalCompositeOperation = 'source-over'; } },
  /** Baja el telón, cambian el escenario y vuelve a subir. */
  telon: { s: 2.6, uno: true, pintar(c, w, h, q, A, B, col, osc) { const cierra = q < 0.46 ? suave_(q / 0.46) : q < 0.54 ? 1 : 1 - suave_((q - 0.54) / 0.46); (q < 0.5 ? A : B)(); const n = 8; const an = w * 0.505 * cierra; for (const s of [0, 1]) for (let i = 0; i < n; i++) { const a = (i / n) * an; const b = ((i + 1) / n) * an; const x = s ? w - b : a; const g = c.createLinearGradient(x, 0, x + b - a, 0); g.addColorStop(0, '#2B0410'); g.addColorStop(0.5, '#B3142F'); g.addColorStop(1, '#2B0410'); c.fillStyle = g; c.fillRect(x, 0, b - a + 1, h); c.fillStyle = '#E8B95A'; c.fillRect(x, h * 0.965, b - a + 1, h * 0.012); } } },
  /** La luz se va, queda un hilo, y el lugar nuevo se enciende desde él. */
  fundido: { s: 3.1, uno: true, pintar(c, w, h, q, A, B, col) { const m = q < 0.5 ? q * 2 : (1 - q) * 2; if (q < 0.5) lienzoEn(c, w, h, 1 + q * 0.4, 1, A); else lienzoEn(c, w, h, 1.2 - (q - 0.5) * 0.4, 1, B); c.fillStyle = `rgba(2,2,8,${suave_(m).toFixed(3)})`; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h * 0.48, 0, w / 2, h * 0.48, w * (0.12 + 0.6 * m)); g.addColorStop(0, `rgba(255,255,255,${(m ** 3 * 0.9).toFixed(3)})`); g.addColorStop(0.06, `${col}${Math.round(m ** 3 * 200).toString(16).padStart(2, '0')}`); g.addColorStop(1, `${col}00`); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, h * 0.48 - 2 - 10 * (1 - m), w, 4 + 20 * (1 - m)); c.globalCompositeOperation = 'source-over'; } },
  /** Tiras en diagonal que entran una por una. */
  tiras: { s: 1.05, pintar(c, w, h, q, A, B, col) { A(); const n = 7; c.save(); c.beginPath(); const L = w * 1.5; for (let i = 0; i < n; i++) { const s = suave_(Math.max(0, Math.min(1, q * 1.7 - i * 0.1))); const y0 = (i / n) * h * 1.3 - h * 0.15; const y1 = y0 + (h * 1.3) / n + 1; const x = i % 2 ? w + w * 0.2 - L * s : -w * 0.2 - L + L * s; c.moveTo(x, y0); c.lineTo(x + L, y0 - h * 0.08); c.lineTo(x + L, y1 - h * 0.08); c.lineTo(x, y1); c.closePath(); } c.strokeStyle = col; c.lineWidth = 6 * (1 - q); if (q < 0.97) c.stroke(); c.clip(); B(); c.restore(); } },
  /** Un remolino: se gira hacia adentro y se sale girando. */
  giro: { s: 1.7, uno: true, pintar(c, w, h, q, A, B) { const e = q < 0.5 ? (q * 2) ** 3 : (2 - q * 2) ** 3; c.fillStyle = '#030308'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate((q < 0.5 ? 1 : -1) * e * 1.1); const z = 1 + e * 3.4; c.scale(z, z); c.translate(-w / 2, -h / 2); (q < 0.5 ? A : B)(); c.restore(); c.fillStyle = `rgba(3,3,8,${(e * 0.8).toFixed(3)})`; c.fillRect(0, 0, w, h); } },
  /** El corte de cine: en el golpe, con un empujón de cámara. */
  corte: { s: 0.42, uno: true, pintar(c, w, h, q, A, B) { lienzoEn(c, w, h, 1 + 0.13 * (1 - q) ** 3, 1, B, 0.5); } },
};
function hacerViaje(o) {
  const lugares = new Map(); let ruta = null; let conPulso = null; let sabia; let de = null; let va = null; let q = 1; let antes = 0; let llego = -1e9; let espera = 0; let deTiempo = null; let previo = 0; let vuelta = 0; let cruce = CRUCES.acercar; let dura = 2; let Fa = 0; const golpe = golpeador(); const compas = compasero(); const oye = oreja(); let habla = 0; const chico = document.createElement('canvas'); chico.width = chico.height = 8; const azar = semilla(`${o.k}cruce${o.toma || 0}`);
  const lugar = (id) => { let e = lugares.get(id); if (!e) { lugares.set(id, e = HACER[id]({ ...o, k: o.k + id })); if (lugares.size > 5) for (const [x, y] of lugares) if (![id, va, de].includes(x)) { y.soltar?.(); lugares.delete(x); break; } } return e; };
  const semillaDe = () => semilla(`${o.k}ruta${o.toma || 0}${vuelta || ''}`); const vibra = (x) => { const v = vibraAhora(o.k0 || o.k, x, o.genero); if (v !== o.vibra) { o.vibra = v; o.ropa = o.ropa0 || VIBRAS[v].ropa.slice(0, 1); o.alVibrar?.(v, x); } return v; };
  /** Cuando no se puede medir el sonido (otra app, una emisora), se cambia cada cierto tiempo. */
  const sinMedir = (ms) => { if (!deTiempo) { const az = semillaDe(); deTiempo = caminoVibra(Array.from({ length: 40 }, () => ({ f: az() })), az, vibra(null)); } return deTiempo[Math.floor(Math.max(0, ms) / (o.cada || CADA_VIAJE)) % 40]; };
  const parada = (t, ms) => { if (!t.pulso) return sinMedir(ms); if (!ruta || conPulso !== t.pulso || (sabia !== o.sentir?.() && !t.quieto)) { conPulso = t.pulso; const partes = partesDe(t.pulso); const x_ = perfilDe(t.pulso, partes); const s_ = o.sentir?.(x_, partes); sabia = s_; ruta = caminoVibra(partes, semillaDe(), vibra(x_), s_?.arco); o.alRuta?.(ruta); if (va) { const y = ruta.findLast((z) => z.de <= t.ms) || ruta[0]; const i = ruta.indexOf(y); if (y.id !== va && ruta[i + 1]?.id !== va && ruta[i - 1]?.id !== va) y.id = va; } } let x = ruta[0]; for (const y of ruta) if (y.de <= ms) x = y; return x; };
  return {
    get lugar() { return va; }, get golpe() { return va ? lugares.get(va)?.golpe : 0; }, suelta() { if (va) lugar(va).suelta?.(); }, soltar() { for (const e of lugares.values()) e.soltar?.(); lugares.clear(); }, toque(...a) { if (va) lugar(va).toque?.(...a); },
    pintar(c, w, h, t) {
      const dt = Math.min(80, t.ahora - (antes || t.ahora)) / 1000; antes = t.ahora; if (t.ms < previo - 15000 && t.ms < 4000) { vuelta++; ruta = null; deTiempo = null; } previo = t.ms; const pega = golpe(t); const F = compas(t, pega); const cae_ = Math.floor(F) !== Math.floor(Fa); Fa = F;
      let { id } = parada(t, t.ms); if (o.radio) { habla = o.charla?.() ?? oye(t, dt); if (habla > (va === 'cabina' ? 0.4 : 0.6)) id = 'cabina'; }
      if (!va) { va = id; llego = t.ahora; o.alLlegar?.(id, true); } if (t.quieto) { lugar(q >= 1 || q > 0.5 ? va : de || va).pintar(c, w, h, t); return; }
      if (id !== va && q >= 1 && t.ahora - llego > 6000) {
        // Se cambia en el golpe, no a destiempo: se espera al que viene.
        espera ||= t.ahora; if (pega || cae_ || t.ahora - espera > 900) { espera = 0; llego = t.ahora; de = va; va = id; q = 0; const v = VIBRAS[o.vibra] || VIBRAS.trance; const revienta = t.pulso?.momentos?.some((x) => x.tipo === 'estallido' && Math.abs(x.t - t.ms) < 1300); cruce = CRUCES[t.liso ? 'fundido' : revienta ? (azar() < 0.6 ? 'corte' : 'iris') : v.c[Math.floor(azar() * v.c.length)]]; dura = cruce.s * (cruce.s > 0.6 ? v.pausa : 1); o.alLlegar?.(id); }
      }
      // El lugar que viene se arma antes: primero la tarjeta compila aparte, después se pinta uno pequeñito.
      const lejos = parada(t, t.ms + 14000).id; if (q >= 1 && lejos !== va) alistarLente(lejos); const luego = parada(t, t.ms + 6000).id; if (q >= 1 && luego !== va && !lugares.has(luego)) lugar(luego).pintar(chico.getContext('2d'), 8, 8, { ...t, quieto: true });
      if (q >= 1) return lugar(va).pintar(c, w, h, t); q = Math.min(1, q + dt / dura); const A = () => lugar(de).pintar(c, w, h, t); const B = () => lugar(va).pintar(c, w, h, t); c.save(); cruce.pintar(c, w, h, q, A, B, o.m[4], o.m[0]); c.restore(); if (q >= 1) de = null;
    },
  };
}
HACER.viaje = hacerViaje;
