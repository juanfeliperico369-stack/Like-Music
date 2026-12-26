// Karaoke: la letra grande con la entrada anunciada, la voz del disco que se aparta y un afinador que oye la tuya y la compara con la melodía.
import { $, esc, ES_ANDROID, reloj } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { analizar } from './identidad.js';
import { enFoco, posFoco } from './puentes.js';
import { decodificar } from './pulso.js';
import { AJENA, MEZCLA, aplicarMezcla, vozAjena } from './sonido.js';
import { vVozAjena } from './sala.js';
import { boton, soloIcono } from './vistas.js';
import { desfaseLetra, letraVigente, lineaEn, msLetra, vCuadre, vozDeFoco } from './letra.js';
import { cantado } from './boca.js';

const SALTO_K = 40; // milisegundos entre notas
/** Tono de un trozo de sonido (YIN): devuelve la nota MIDI, o 0 si no hay una clara. */
export function tonoEn(x, i0, hz, { n = 512, min = 80, max = 900, limite = 0.18 } = {}) {
  const t0 = Math.floor(hz / max); const t1 = Math.ceil(hz / min); if (i0 + n + t1 > x.length) return 0; let e = 0; for (let i = 0; i < n; i++) e += x[i0 + i] * x[i0 + i]; if (e / n < 4e-5) return 0;
  const d = new Float32Array(t1 + 2); let suma = 0; let mejor = 0;
  for (let t = 1; t <= t1 + 1; t++) { let s = 0; for (let i = 0; i < n; i++) { const q = x[i0 + i] - x[i0 + i + t]; s += q * q; } suma += s; d[t] = suma ? (s * t) / suma : 1; }
  for (let t = t0; t <= t1; t++) if (d[t] < limite) { while (t < t1 && d[t + 1] < d[t]) t++; mejor = t; break; } if (!mejor) return 0;
  const [a, b, c] = [d[mejor - 1], d[mejor], d[mejor + 1]]; const w = a + c - 2 * b; const f = hz / (mejor + (w ? (a - c) / (2 * w) : 0)); return 69 + 12 * Math.log2(f / 440);
}
/** Qué tan lejos quedó una nota de otra, en semitonos y sin importar la octava: cada quien canta en la suya. */
export const distancia = (a, b) => { const d = ((((a - b) % 12) + 18) % 12) - 6; return Math.abs(d); };
/** Melodía de la voz: resta lo que no está en el centro, quita graves y busca el tono cada 40 ms. */
async function melodiaDe(p) {
  const b = await decodificar(p, 11025); const L = b.getChannelData(0); const R_ = b.numberOfChannels > 1 ? b.getChannelData(1) : L; const hz = b.sampleRate; const x = new Float32Array(L.length); let y = 0; let antes = 0; const k = Math.exp((-2 * Math.PI * 160) / hz);
  for (let i = 0; i < x.length; i++) { const m = (L[i] + R_[i]) / 2; const s = Math.abs(L[i] - R_[i]) / 2; const v = Math.sign(m) * Math.max(0, Math.abs(m) - s * 0.6); y = k * (y + v - antes); antes = v; x[i] = y; }
  const paso = (hz * SALTO_K) / 1000; const n = Math.floor((x.length - 900) / paso); const r = new Float32Array(Math.max(0, n)); for (let i = 0; i < n; i++) { r[i] = tonoEn(x, Math.floor(i * paso), hz, { limite: 0.22 }); if (i % 400 === 399) await new Promise((ok) => setTimeout(ok)); }
  for (let i = 1; i < n - 1; i++) if (r[i] && !r[i - 1] && !r[i + 1]) r[i] = 0; return r;
}
const melodias = new Map();

let sesion_ = null;
export const karaokeActivo = () => !!sesion_;
export function vKaraoke() {
  const f = enFoco(); const cab = (t) => `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${t}</h1><a class="btn" href="#/letra">Letra</a></header>`;
  if (!f || (f.tipo === 'radio' && !f.cancion)) return `${cab('Karaoke')}<section class="vacio"><h2>Pon una canción</h2><p>Sirve con tus archivos y con lo que suena en Spotify, YouTube y las demás apps.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>`;
  const a = analizar({ ti: f.p.ti, ar: f.p.ar, al: f.p.al, f: f.p.ajena ? 'spotify' : 'local' }); const l = letraVigente(); const local = f.tipo === 'local'; const { voz } = S.ajustes.karaoke;
  return `<div class="cante">${cab(esc(a.titulo))}<div id="cante" aria-live="off">${l.espera ? '<p class="nota" role="status">Buscando la letra…</p>' : l.lineas ? '' : `<section class="vacio"><h2>${l.x ? 'Esta letra no trae los tiempos' : 'No encontramos la letra'}</h2><p>${l.x ? 'En «Letra» le pones los tiempos mientras suena, con un toque por línea.' : 'En «Letra» puedes pegar una que tengas.'}</p><a class="btn principal" href="#/letra">Abrir la letra</a></section>`}</div>
  <canvas id="afinador"${sesion_?.mic ? '' : ' hidden'} role="img" aria-label="La melodía y tu voz"></canvas><p id="puntaje" class="nota" aria-live="polite"></p>
  <div class="cabina">${local ? `<label class="dial"><span>Voz del disco</span><input type="range" min="-24" max="0" step="1" value="${voz}" data-k="voz" aria-label="Voz del disco"><output>${voz <= -24 ? 'Fuera' : voz ? `${voz} dB` : 'Normal'}</output></label>${ES_ANDROID ? `<label class="dial"><span>Tono</span><input type="range" min="-6" max="6" step="1" value="${MEZCLA.tono}" data-k="tono" aria-label="Tono"><output>${MEZCLA.tono > 0 ? '+' : ''}${MEZCLA.tono}</output></label>` : ''}<label class="dial"><span>Ritmo</span><input type="range" min="60" max="130" step="5" value="${MEZCLA.ritmo}" data-k="ritmo" aria-label="Ritmo"><output>${MEZCLA.ritmo} %</output></label>` : vVozAjena(f.k) || `<p class="nota">Suena en ${esc(f.nombre)}. Para apartar la voz hace falta un archivo tuyo.</p>`}
  <p class="acciones centro">${boton('foco-alternar', f.suena ? 'Pausar' : 'Reproducir', { ic: f.suena ? 'pausa' : 'play', clase: 'principal' })}${boton('cante-mic', sesion_?.mic ? 'Dejar de oírme' : 'Oír mi voz', { ic: 'oido' })}</p>${l.lineas ? `<details class="nota-v"><summary>¿La letra va corrida?</summary>${vCuadre()}</details>` : ''}</div></div>`;
}
/** Dibuja la letra: la línea que va, cómo va llenándose, la que sigue y la cuenta antes de entrar. */
function pintarCante() {
  const s = sesion_; if (!s) return; s.raf = requestAnimationFrame(pintarCante); const n = $('#cante'); if (!n || document.hidden) return; const l = letraVigente(); if (!l.lineas) { if (s.habia !== l.espera) { s.habia = l.espera; } return; }
  const ls = l.lineas; const ms = msLetra() + 40; const i = lineaEn(ls, ms); const va = ls[i]; const sig = ls.slice(i + 1).find((x) => x.x); const falta = sig ? sig.t - ms : 0; const fin = ls[i + 1]?.t ?? (va ? va.t + 5000 : 0);
  const calla = !va?.x || (falta > 6000 && ms - va.t > Math.min(9000, 1500 + va.x.length * 120)); const forma = `${i}|${calla}|${l.id}`;
  if (s.forma !== forma) {
    s.forma = forma; const partes = (x) => (va.px || x.split(' ')).map((w) => `<span>${esc(w)}</span>`).join(' ');
    n.innerHTML = `<p class="paso">${esc(ls[i - 1]?.x || '')}</p>${calla ? `<p class="entra"><i></i><i></i><i></i><i></i><b></b></p>` : `<p class="va">${partes(va.x)}</p>`}<p class="viene">${esc(sig?.x || '')}</p><p class="viene lejos">${esc(ls.slice(ls.indexOf(sig) + 1).find((x) => x.x)?.x || '')}</p>`; s.w = [...n.querySelectorAll('.va span')]; const t = s.w.map((w) => w.textContent.length + 1.5); const tot = t.reduce((a, b) => a + b, 0) || 1; let c = 0; s.cortes = t.map((x) => { const y = [c / tot, (c + x) / tot]; c += x; return y; });
  }
  if (calla) { const q = Math.ceil(falta / 1000); n.querySelectorAll('.entra i').forEach((x, j) => x.classList.toggle('ya', falta > 0 && falta < (4 - j) * 700)); n.querySelector('.entra b').textContent = falta > 4000 ? reloj(falta) : falta > 0 && q > 0 ? 'Entras' : ''; } else if (va.w) { s.w.forEach((w, j) => { const a = va.w[j]; const b = Math.min(va.w[j + 1] ?? Math.min(fin, a + 900), a + 1800); w.style.setProperty('--q', `${Math.max(0, Math.min(1, (ms - a) / Math.max(80, b - a))) * 100}%`); }); } else {
    // Sin tiempos por palabra, se reparte la línea según el largo de cada una y se deja un respiro al final.
    const canta = Math.min(fin - va.t, 700 + va.x.length * 105); const voz = vozDeFoco(); const real = desfaseLetra(); const q = voz ? cantado(voz, va.t - real, Math.min(fin, va.t + canta * 1.8) - real, ms - real) : Math.min(1, (ms - va.t) / canta); s.w.forEach((w, j) => { const [a, b] = s.cortes[j]; w.style.setProperty('--q', `${Math.max(0, Math.min(1, (q - a) / (b - a))) * 100}%`); });
  }
  if (s.mic) afinar_(s, ms);
}
function afinar_(s, ms) {
  const c = $('#afinador'); if (!c) return; if (performance.now() - s.oyo > SALTO_K) { s.oyo = performance.now(); s.an.getFloatTimeDomainData(s.buf); const v = tonoEn(s.buf, 0, s.ctx.sampleRate, { n: Math.floor(s.ctx.sampleRate * 0.03), limite: 0.2 }); const f = enFoco(); if (v && f?.suena) { const j = Math.round((ms - 90) / SALTO_K); s.notas.push([ms, v]); if (s.notas.length > 400) s.notas.shift(); const m = s.mel; if (m) { let d = 9; for (let q = j - 3; q <= j + 3; q++) if (m[q]) d = Math.min(d, distancia(v, m[q])); if (d < 9) { s.total++; if (d < 1.1) s.bien++; } } } }
  const r = c.getBoundingClientRect(); const z = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(r.width * z)) { c.width = Math.round(r.width * z); c.height = Math.round(r.height * z); } const g = c.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, r.width, r.height); const [w, h] = [r.width, r.height]; const de = ms - 2200; const px = w / 6000; const cs = getComputedStyle(c);
  const m = s.mel; if (m && (!s.medio || Math.abs(ms - s.medioT) > 4000)) { const l = []; for (let j = Math.max(0, Math.floor((ms - 6000) / SALTO_K)); j < Math.min(m.length, (ms + 8000) / SALTO_K); j++) if (m[j]) l.push(m[j]); l.sort((a, b) => a - b); if (l.length) s.medio = l[l.length >> 1]; s.medioT = ms; } const medio = s.medio || s.notas.at(-1)?.[1] || 60; const y = (v) => { let q = v; while (q - medio > 9) q -= 12; while (medio - q > 9) q += 12; return h / 2 - ((q - medio) / 20) * h; };
  g.fillStyle = cs.getPropertyValue('--accion'); g.globalAlpha = 0.55; if (m) for (let j = Math.max(0, Math.floor(de / SALTO_K)); j < Math.min(m.length, (de + 6000) / SALTO_K); j++) if (m[j]) g.fillRect((j * SALTO_K - de) * px, y(m[j]) - 4, SALTO_K * px + 1, 8); g.globalAlpha = 1; g.fillStyle = '#fff'; for (const [t, v] of s.notas) if (t > de && t <= ms + 100) { g.beginPath(); g.arc((t - de) * px, y(v), 3.2, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 0.4; g.fillRect(2200 * px, 0, 1.5, h); g.globalAlpha = 1;
  if (performance.now() - (s.dijo || 0) > 1000) { s.dijo = performance.now(); $('#puntaje').textContent = s.falla || (!m ? (enFoco()?.tipo === 'local' ? 'Leyendo la melodía…' : 'Con otras apps ves tu nota; la melodía solo se lee de tus archivos.') : s.total > 25 ? `Afinación aproximada: ${Math.round((s.bien / s.total) * 100)} %` : 'Canta: tu voz son los puntos.'); }
}
async function oirVoz(pintar) {
  const s = sesion_; if (s.mic) { cerrarMic(s); return pintar(); }
  s.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); const Ctx = window.AudioContext || window.webkitAudioContext; s.ctx = new Ctx(); s.an = s.ctx.createAnalyser(); s.an.fftSize = 4096; s.buf = new Float32Array(4096); s.ctx.createMediaStreamSource(s.mic).connect(s.an); Object.assign(s, { notas: [], bien: 0, total: 0, oyo: 0, mel: null, falla: '' }); pintar();
  const f = enFoco(); if (f?.tipo === 'local') { try { if (!melodias.has(f.p.id)) { melodias.clear(); melodias.set(f.p.id, await melodiaDe(f.p)); } if (sesion_ === s) s.mel = melodias.get(f.p.id); } catch { s.falla = 'La melodía de este archivo no se pudo leer.'; } }
}
function cerrarMic(s) { s.mic?.getTracks().forEach((t) => t.stop()); s.ctx?.close().catch(() => {}); s.mic = null; }
/** Se llama en cada repintado de #/karaoke; entra una sola vez por canción. */
export function entrarKaraoke() {
  const f = enFoco(); const id = f?.p.id || ''; if (sesion_ && sesion_.id !== id) { sesion_.id = id; Object.assign(sesion_, { mel: null, notas: [], bien: 0, total: 0, medio: 0 }); } if (sesion_) { sesion_.forma = ''; return; }
  sesion_ = { id, forma: '', raf: 0, antes: MEZCLA.voz, ajena: AJENA.v, bloqueo: null }; if (f?.tipo === 'local') { MEZCLA.voz = S.ajustes.karaoke.voz; aplicarMezcla(); } navigator.wakeLock?.request('screen').then((x) => { if (sesion_) sesion_.bloqueo = x; else x.release(); }).catch(() => {}); pintarCante();
}
export function salirKaraoke() { const s = sesion_; if (!s) return; sesion_ = null; cancelAnimationFrame(s.raf); cerrarMic(s); s.bloqueo?.release().catch(() => {}); MEZCLA.voz = s.antes; if (AJENA.v !== s.ajena) vozAjena(s.ajena); MEZCLA.tono = 0; MEZCLA.ritmo = 100; aplicarMezcla(); }
export const accionesKaraoke = ({ pintar, avisar }) => ({ 'cante-mic': () => oirVoz(pintar).catch(() => avisar('Sin permiso para el micrófono no se puede oír tu voz.')) });
/** Los diales de la cabina. Devuelve el texto del valor. */
export function moverCabina(k, v) { MEZCLA[k] = v; if (k === 'voz') { S.ajustes.karaoke.voz = v; guardarAjustes(); } aplicarMezcla(); return k === 'voz' ? (v <= -24 ? 'Fuera' : v ? `${v} dB` : 'Normal') : k === 'ritmo' ? `${v} %` : `${v > 0 ? '+' : ''}${v}`; }
