// Luces de fondo: mientras suena algo, el color de la canción se mueve detrás de toda la app. Solo cambia posición y opacidad, así casi no gasta.
import { $, sinMover } from './base.js';
import { S } from './estado.js';
import { conAmbiente, rige } from './acceso.js';
import { R, posAhora } from './reproductor.js';
import { AHORRO } from './lente.js';
import { detallista, nivelEn, pulsoListo, vivoAhora } from './pulso.js';
import { enFoco } from './puentes.js';

const NO_AQUI = ['escena', 'cine', 'sonando', 'versus', 'karaoke', 'video', 'juegos', 'calma', 'facil', 'sentir', 'bienvenida'];
let raf_ = 0; let ultimo_ = 0;
export function moverAmbiente(tipo) {
  const f = enFoco(); const va = conAmbiente() && !AHORRO.si && !!f?.suena && !NO_AQUI.includes(tipo) && !rige('contraste'); let n = $('#ambiente'); if (!va) { if (n) n.classList.remove('va'); cancelAnimationFrame(raf_); raf_ = 0; return; }
  if (!n) { n = document.createElement('div'); n.id = 'ambiente'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = '<i></i><i></i><i></i><i></i>'; document.body.prepend(n); } requestAnimationFrame(() => n.classList.add('va')); if (raf_ || sinMover()) return;
  const l = [...n.children]; let g = 0; let a = 0; let s = 0; const fino = detallista(); let med = 0; let plato = 0;
  const paso = (t) => { raf_ = requestAnimationFrame(paso); if (document.hidden || t - ultimo_ < 32) return; const dt = Math.min(0.1, (t - ultimo_) / 1000); ultimo_ = t; const p = f.tipo === 'local' ? pulsoListo(R.cola[R.i]) : null; const x = p ? nivelEn(p, posAhora()) : vivoAhora() || { g: 0.25 + 0.15 * Math.sin(t / 460), a: 0.2 }; const suave = rige('liso') ? 2.5 : 9; g += (x.g - g) * Math.min(1, dt * (x.g > g ? suave * 2 : suave / 2)); a += (x.a - a) * Math.min(1, dt * suave); const d = fino({ ...x, pulso: p, ms: p ? posAhora() : 0, suena: true }, dt); med += ((d.m || 0) - med) * Math.min(1, dt * 5); plato += ((d.plato || 0) - plato) * Math.min(1, dt * 8); s += dt * (0.12 + a * 0.35);
    const pon = (i, X, Y, z, o) => { l[i].style.transform = `translate3d(${X.toFixed(1)}vw,${Y.toFixed(1)}vh,0) scale(${z.toFixed(3)})`; l[i].style.opacity = Math.min(0.85, o).toFixed(3); };
    pon(0, 12 + 14 * Math.sin(s), 62 + 9 * Math.cos(s * 0.8), 0.8 + g * 0.55, 0.16 + g * 0.6); pon(1, 74 + 12 * Math.cos(s * 0.7), 18 + 14 * Math.sin(s * 0.9), 0.75 + med * 0.5, 0.12 + med * 0.5); pon(2, 46 + 26 * Math.sin(s * 0.5 + 2), 92 + 7 * Math.sin(s * 1.1), 0.8 + a * 0.5, 0.1 + a * 0.5); pon(3, 88 + 8 * Math.sin(s * 0.6 + 1), 78 + 10 * Math.cos(s), 0.6 + plato * 0.4, 0.08 + plato * 0.42); }; raf_ = requestAnimationFrame(paso);
}
