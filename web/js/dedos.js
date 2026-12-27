// Los dedos en la escena: la luz sigue la mano, la mirada se corre con ella y lo que se siembra con un toque se abre con el siguiente golpe de la música. Vale para todas las escenas, sin que ellas lo sepan.
const VIDA_D = 750; const ESPERA_D = 1100;
/** Cuándo se abre lo sembrado: con el golpe que venga o, si no hay golpe, al rato. Pura. */
export const seAbre = (edad, pega) => (pega && edad > 60) || edad > ESPERA_D;
/** Hacia dónde mira la escena mientras la mano arrastra: de -1 a 1, con más freno cerca de los bordes. Pura. */
export const miradaDe = (de, a) => Math.tanh((a - de) * 2.2);
/** Un halo: blanco en el centro, el color alrededor y nada en el borde. Se dibuja una vez y se repite, que no gasta. */
function haloD(col) { const n = document.createElement('canvas'); n.width = n.height = 96; const c = n.getContext('2d'); const g = c.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.1, '#FFFFFF'); g.addColorStop(0.17, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, 96, 96); c.globalCompositeOperation = 'destination-in'; const m = c.createRadialGradient(48, 48, 6, 48, 48, 48); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.25, 'rgba(0,0,0,.42)'); m.addColorStop(0.55, 'rgba(0,0,0,.12)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(0, 0, 96, 96); return n; }
/** colores: los del mineral de la canción, de oscuro a claro. */
export function crearDedos(colores) {
  const hilo = []; const brotes = []; let mano = null; const va = [0, 0]; const quiere = [0, 0]; let base = 0; let antes = 0; let pegaba = false; let halo = null; const luz = (c, x, y, r, o) => { if (r < 0.5 || o <= 0) return; c.globalAlpha = Math.min(1, o); c.drawImage(halo, x - r, y - r, r * 2, r * 2); };
  const sembrar = (x, y, f) => { brotes.push({ x, y, f, t: performance.now(), abre: 0, giro: (x * 7 + y * 3) % 6.28 }); if (brotes.length > 7) brotes.shift(); };
  return {
    get ix() { return va[0]; }, get iy() { return va[1]; }, get quieta() { return !mano && !hilo.length && !brotes.length; },
    baja(x, y, w, h) { mano = { x, y, x0: x / w, y0: y / h, t: performance.now(), corre: false }; hilo.push({ x, y, t: mano.t, corta: true }); },
    mueve(x, y, w, h) { if (!mano) return; const u = hilo.at(-1); if (u && Math.hypot(x - u.x, y - u.y) < 5) return; mano.x = x; mano.y = y; if (Math.hypot(x / w - mano.x0, y / h - mano.y0) > 0.03) mano.corre = true; hilo.push({ x, y, t: performance.now() }); if (hilo.length > 70) hilo.shift(); if (mano.corre) { quiere[0] = miradaDe(mano.x0, x / w); quiere[1] = miradaDe(mano.y0, y / h); } },
    /** Al soltar, lo que se juntó sale: un toque corto siembra poquito y uno sostenido, bastante. */
    sube() { if (!mano) return; const f = Math.min(1, (performance.now() - mano.t) / 1500); if (!mano.corre || f > 0.5) sembrar(mano.x, mano.y, mano.corre ? f * 0.6 : f); mano = null; quiere[0] = quiere[1] = 0; },
    pintar(c, w, h, t, golpe) {
      const dt = Math.min(0.07, (t.ahora - (antes || t.ahora)) / 1000); antes = t.ahora; const k = Math.min(1, dt * (mano ? 9 : 2.6)); va[0] += (quiere[0] - va[0]) * k; va[1] += (quiere[1] - va[1]) * k;
      const g = t.g || 0; const fuerte = golpe === undefined ? g > base * 1.3 + 0.1 : golpe > 0.6; base += (g - base) * 0.08; const pega = fuerte && !pegaba; pegaba = fuerte; if (!mano && !hilo.length && !brotes.length) return;
      halo ||= haloD(colores[4]); const u = Math.min(w, h); const suave = t.liso || t.quieto ? 0.45 : 1; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round'; while (hilo.length && t.ahora - hilo[0].t > VIDA_D) hilo.shift(); if (hilo.length) hilo[0].corta = true;
      // El hilo vibra con los agudos y se adelgaza hacia la cola.
      const p = hilo.map((o, i) => { const v = hilo[i - 1]; if (!v || o.corta) return [o.x, o.y]; const an = Math.atan2(o.y - v.y, o.x - v.x) + 1.571; const n = Math.sin(i * 1.7 + t.ahora / 60) * (t.a || 0) * u * 0.014; return [o.x + Math.cos(an) * n, o.y + Math.sin(an) * n]; });
      for (const [col, z, o] of [[colores[3], 0.05, 0.13], [colores[4], 0.022, 0.4], ['#FFFFFF', 0.007, 0.9]]) { c.strokeStyle = col; for (let i = 1; i < hilo.length; i++) { if (hilo[i].corta) continue; const q = Math.max(0, 1 - (t.ahora - hilo[i].t) / VIDA_D); const a = hilo[i - 1].corta || i < 2 ? p[i - 1] : [(p[i - 2][0] + p[i - 1][0]) / 2, (p[i - 2][1] + p[i - 1][1]) / 2]; c.globalAlpha = q * o * suave; c.lineWidth = Math.max(0.6, u * z * q * (0.8 + g * 0.6)); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(p[i - 1][0], p[i - 1][1], (p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2); c.stroke(); } }
      if (mano?.corre) luz(c, mano.x, mano.y, u * (0.13 + g * 0.05), 0.9 * suave);
      // Mientras el dedo se queda quieto, la luz de alrededor se junta en él.
      if (mano) { const f = Math.min(1, (t.ahora - mano.t) / 1500); if (f > 0.14 && !mano.corre) { luz(c, mano.x, mano.y, u * (0.05 + f * 0.16) * (1 + g * 0.15), f * suave); for (let i = 0; i < 14; i++) { const a = i * 0.449 + t.ahora / 900; const r = u * (0.2 - 0.15 * ((t.ahora / 900 + i * 0.37) % 1)) * (1.15 - f * 0.4); luz(c, mano.x + Math.cos(a) * r, mano.y + Math.sin(a) * r, u * (0.014 + f * 0.014), f * 0.8 * suave); } } }
      for (let i = brotes.length - 1; i >= 0; i--) {
        const b = brotes[i]; const edad = t.ahora - b.t; if (!b.abre) { if (seAbre(edad, pega)) b.abre = t.ahora; else { luz(c, b.x, b.y, u * (0.05 + b.f * 0.1) * (1 + 0.18 * Math.sin(edad / 70)), suave); continue; } }
        const q = (t.ahora - b.abre) / (650 + b.f * 750); if (q >= 1) { brotes.splice(i, 1); continue; } const s = 1 - (1 - q) ** 3; const r = u * (0.09 + b.f * 0.3) * s; const n = 9 + Math.round(b.f * 11); luz(c, b.x, b.y, r * 1.5, (1 - q) ** 2 * suave); c.strokeStyle = colores[4]; c.globalAlpha = (1 - q) * 0.45 * suave; c.lineWidth = u * 0.005 * (1 - q) + 0.5; c.beginPath(); c.arc(b.x, b.y, r * 0.62, 0, 7); c.stroke();
        // Las chispas salen con fuerza, frenan y caen un poco, como las de verdad.
        for (let j = 0; j < n; j++) { const a = b.giro + (j / n) * 6.283; const l = r * (0.72 + ((j * 0.618) % 1) * 0.5); const x = b.x + Math.cos(a) * l; const y = b.y + Math.sin(a) * l + q * q * u * 0.05; c.strokeStyle = colores[j % 2 ? 3 : 4]; c.globalAlpha = (1 - q) * 0.8 * suave; c.lineWidth = u * (0.007 + b.f * 0.004) * (1 - q); c.beginPath(); c.moveTo(b.x + Math.cos(a) * l * (0.35 + s * 0.45), b.y + Math.sin(a) * l * (0.35 + s * 0.45)); c.lineTo(x, y); c.stroke(); luz(c, x, y, u * (0.024 + b.f * 0.016) * (1 - q * 0.6), (1 - q) * suave); }
      } c.restore();
    },
  };
}
