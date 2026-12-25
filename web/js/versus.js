// Cara a cara: dos versiones de una canción que se cambian en el mismo punto, sin parar. Compara al mismo volumen.
import { PASO, medir, decodificar } from './pulso.js';

/** Curva de fuerza a 100 ms, centrada y normalizada, para comparar dos grabaciones. */
function curva(p, junta) { const n = Math.floor(p.n / junta); const x = new Float32Array(n); let m = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < junta; j++) s += p.g[i * junta + j] + p.a[i * junta + j] * 0.6; x[i] = s; m += s; } m /= n || 1; let v = 0; for (let i = 0; i < n; i++) { x[i] -= m; v += x[i] * x[i]; } v = Math.sqrt(v / (n || 1)) || 1; for (let i = 0; i < n; i++) x[i] /= v; return x; }
function parecido(a, b, r, d, salto) { let s = 0; let c = 0; for (let i = 0; i < a.length; i += salto) { const j = Math.round(i * r + d); if (j < 0) continue; if (j >= b.length) break; s += a[i] * b[j]; c++; } return c * salto < Math.min(a.length, b.length / r) * 0.6 ? -1 : s / c; }
/** Encuentra a qué punto de q corresponde cada punto de p: t2 = t1 · r + d (segundos). seguro dice si las dos grabaciones de verdad encajan. */
export function alinear(p, q) {
  const a = curva(p, 2); const b = curva(q, 2); let m = { v: -9, r: 1, d: 0 };
  const probar = (x, y, r, d, salto) => { const c = parecido(x, y, r, d, salto); const v = c - Math.abs(r - 1) * 0.25; if (v > m.v) m = { v, c, r, d }; };
  for (let r = 0.84; r <= 1.161; r += 0.004) for (let d = -150; d <= 150; d++) probar(a, b, r, d, 3);
  // Segunda pasada fina: con el doble de detalle y sin saltarse muestras.
  const a2 = curva(p, 1); const b2 = curva(q, 1); const g = { r: m.r, d: m.d * 2 }; m = { v: -9, r: 1, d: 0 };
  for (let r = g.r - 0.004; r <= g.r + 0.0041; r += 0.0005) for (let d = g.d - 8; d <= g.d + 8; d++) probar(a2, b2, r, d, 1);
  return m.c >= 0.3 ? { r: m.r, d: (m.d * PASO) / 1000, seguro: true } : { r: 1, d: 0, seguro: false };
}

const HZ_CARA = 32000; let duelo = null;
export const dueloActivo = () => duelo;
export function cerrarDuelo() { if (!duelo) return; callar(); duelo.c.close(); duelo = null; }
/** Prepara dos archivos. lados[0] y lados[1] pueden venir en cualquier orden. */
export async function abrirDuelo(k, pistas, alCambio) {
  cerrarDuelo(); const Ctx = window.AudioContext || window.webkitAudioContext; const yo = duelo = { k, ids: pistas.map((p) => p.id), c: new Ctx(), lados: [], cual: 0, suena: false, pos: 0, mapa: { r: 1, d: 0, seguro: false }, listo: false, alCambio };
  for (const p of pistas) {
    const b = await decodificar(p, HZ_CARA); if (duelo !== yo) return null; let s = 0; let n = 0; const m = new Float32Array(b.length);
    for (let j = 0; j < b.numberOfChannels; j++) { const x = b.getChannelData(j); for (let i = 0; i < x.length; i++) m[i] += x[i] / b.numberOfChannels; }
    for (let i = 0; i < m.length; i += 3) { s += m[i] * m[i]; n++; } yo.lados.push({ p, b, rms: Math.sqrt(s / n) || 1e-4, pulso: medir(m, b.sampleRate) });
  }
  const bajo = Math.min(...yo.lados.map((l) => l.rms)); for (const l of yo.lados) l.vol = bajo / l.rms;
  yo.mapa = alinear(yo.lados[0].pulso, yo.lados[1].pulso); for (const l of yo.lados) l.pulso = null; yo.listo = true; return yo;
}
export const posDuelo = () => (duelo?.suena ? duelo.pos + duelo.c.currentTime - duelo.desde : duelo?.pos || 0);
export const largoDuelo = () => duelo?.lados[duelo.cual]?.b.duration || 0;
function callar(suave = 0.03) { const f = duelo?.fuente; if (!f) return; const t = duelo.c.currentTime; f.s.onended = null; f.g.gain.cancelScheduledValues(t); f.g.gain.setValueAtTime(f.g.gain.value, t); f.g.gain.linearRampToValueAtTime(0, t + suave); f.s.stop(t + suave + 0.01); duelo.fuente = null; }
function sonar(pos) {
  const l = duelo.lados[duelo.cual]; const { c } = duelo; const yo = duelo; if (c.state === 'suspended') c.resume(); callar(); const s = c.createBufferSource(); const g = c.createGain(); s.buffer = l.b; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(l.vol, c.currentTime + 0.03); s.connect(g); g.connect(c.destination);
  duelo.pos = Math.min(Math.max(0, pos), l.b.duration - 0.05); duelo.desde = c.currentTime; s.start(0, duelo.pos); duelo.fuente = { s, g }; duelo.suena = true; s.onended = () => { if (duelo !== yo) return; yo.fuente = null; yo.suena = false; yo.pos = 0; yo.alCambio(); };
}
export function alternarDuelo() { if (duelo.suena) { duelo.pos = posDuelo(); callar(); duelo.suena = false; } else sonar(duelo.pos); duelo.alCambio(); }
export function irDuelo(s) { if (duelo.suena) sonar(s); else duelo.pos = s; }
/** Pasa al otro lado en el punto que le corresponde. */
export function pasarA(i) {
  if (i === duelo.cual) return; const { r, d } = duelo.mapa; const t = posDuelo(); const otro = i ? t * r + d : (t - d) / r; duelo.cual = i; const p = Math.min(Math.max(0, otro), duelo.lados[i].b.duration - 0.05); if (duelo.suena) sonar(p); else duelo.pos = p; duelo.alCambio();
}
