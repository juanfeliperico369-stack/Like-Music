// El dial: pasar de una emisora a otra corriendo la aguja, con el ruidito de por medio. Y lo que ha sonado en la radio, para que ninguna canción se pierda.
import { $, esc, num, sinMover } from './base.js';
import { S, obraDe, pistasDe } from './estado.js';
import { letraTexto, portada } from './arte.js';
import { arteObra, boton, ruta, soloIcono } from './vistas.js';

const PASO_D = 96;
/** Dónde queda la aguja al correr el dial: no pasa de las puntas y ahí se siente duro. x: la emisora, con decimales. Pura. */
export const correrDial = (x, n) => (x < 0 ? -0.35 * (1 - Math.exp(x * 1.6)) : x > n - 1 ? n - 1 + 0.35 * (1 - Math.exp((n - 1 - x) * 1.6)) : x);
/** Cuánto ruido hay entre dos emisoras: nada encima de una y todo en la mitad. Pura. */
export const ruidoEn = (x) => { const d = Math.abs(x - Math.round(x)) * 2; return d < 0.18 ? 0 : Math.min(1, (d - 0.18) / 0.6); };
let RU = null;
/** El ruido de buscar: soplido con un silbido que sube al alejarse, como en los radios de onda larga. Se hace aquí mismo; no es una grabación. */
function ruidoD(x) {
  const n = ruidoEn(x); if (!RU) { if (!n) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const ctx = new C(); const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * 0.7 + (Math.random() * 2 - 1) * 0.3; d[i] = v * (0.75 + 0.25 * Math.sin(i / 900)); } const f = ctx.createBufferSource(); f.buffer = b; f.loop = true; const q = ctx.createBiquadFilter(); q.type = 'bandpass'; q.Q.value = 0.8; const s = ctx.createOscillator(); const gs = ctx.createGain(); gs.gain.value = 0; const g = ctx.createGain(); g.gain.value = 0; f.connect(q); q.connect(g); s.connect(gs); gs.connect(g); g.connect(ctx.destination); f.start(); s.start(); RU = { ctx, q, s, gs, g }; }
  const t = RU.ctx.currentTime; RU.g.gain.setTargetAtTime(n * 0.16, t, 0.03); RU.q.frequency.setTargetAtTime(900 + 1800 * Math.abs(Math.sin(x * 9)), t, 0.05); RU.s.frequency.setTargetAtTime(180 + Math.abs(x - Math.round(x)) * 2600, t, 0.04); RU.gs.gain.setTargetAtTime(n > 0 ? 0.05 : 0, t, 0.04);
}
function callarD() { const r = RU; if (!r) return; RU = null; r.g.gain.setTargetAtTime(0, r.ctx.currentTime, 0.05); setTimeout(() => r.ctx.close().catch(() => {}), 400); }
export const vDial = (l, i) => (l.length < 2 ? '' : `<div class="dial aguja"><canvas id="dial" tabindex="0" role="slider" aria-label="Dial de emisoras" aria-valuemin="1" aria-valuemax="${l.length}" aria-valuenow="${i + 1}" aria-valuetext="${esc(l[i]?.ti || '')}"></canvas></div>`);
const DI = { x: 0, nodo: null, raf: 0 };
/** l: las emisoras; i: la que suena; ir: qué hacer al soltar; bajito: baja la emisora mientras se busca. */
export function montarDial({ l, i, ir, bajito }) {
  const n = $('#dial'); if (!n) { cancelAnimationFrame(DI.raf); DI.nodo = null; callarD(); return; } if (DI.nodo === n) return; DI.nodo = n; const c = n.getContext('2d'); let w = 1; let h = 1; let mano = null; let v = 0; let meta = i; let x = i; let busca = false; const quieto = sinMover(); const estilo = getComputedStyle(n); const tinta = estilo.color; const aguja = estilo.getPropertyValue('--aguja').trim() || '#FF4A3D';
  const tam = () => { const r = n.getBoundingClientRect(); const z = Math.min(2.5, devicePixelRatio || 1); w = r.width || 1; h = r.height || 1; n.width = Math.round(w * z); n.height = Math.round(h * z); c.setTransform(z, 0, 0, z, 0, 0); };
  const dibujar = () => {
    c.clearRect(0, 0, w, h); const X = (k) => w / 2 + (k - x) * PASO_D; c.fillStyle = tinta; const de = Math.floor(x - w / PASO_D / 2) - 1; const a = Math.ceil(x + w / PASO_D / 2) + 1; for (let k = de * 8; k <= a * 8; k++) { const q = k / 8; if (q < -0.01 || q > l.length - 0.99) continue; const p = X(q); const en = k % 8 === 0; c.globalAlpha = (en ? 0.9 : 0.3) * Math.max(0, 1 - Math.abs(p - w / 2) / (w * 0.56)); c.fillRect(p - (en ? 1.25 : 0.5), h * 0.14, en ? 2.5 : 1, en ? h * 0.32 : k % 4 === 0 ? h * 0.2 : h * 0.12); }
    c.textAlign = 'center'; c.textBaseline = 'top'; for (let k = Math.max(0, de); k <= Math.min(l.length - 1, a); k++) { const p = X(k); const cerca = Math.max(0, 1 - Math.abs(k - x)); c.globalAlpha = Math.max(0, 1 - Math.abs(p - w / 2) / (w * 0.52)) * (0.55 + cerca * 0.45); c.font = [cerca > 0.5 ? 700 : 500, '13px', letraTexto()].join(' '); let t = l[k].ti; if (c.measureText(t).width > PASO_D - 10) { while (t.length > 3 && c.measureText(`${t}…`).width > PASO_D - 10) t = t.slice(0, -1); t = `${t.trim()}…`; } c.fillText(t, p, h * 0.62); }
    c.globalAlpha = 1; c.fillStyle = aguja; c.fillRect(w / 2 - 1.5, h * 0.04, 3, h * 0.52); c.beginPath(); c.arc(w / 2, h * 0.04 + 3, 5, 0, 7); c.fill();
  };
  const soltar = () => { busca = false; callarD(); bajito(false); const k = Math.round(Math.max(0, Math.min(l.length - 1, x))); if (k !== i) ir(k); };
  const paso = () => { DI.raf = 0; if (!n.isConnected) return callarD(); if (!mano) { if (Math.abs(v) > 0.004) { x = correrDial(x + v, l.length); v *= 0.9; meta = Math.round(Math.max(0, Math.min(l.length - 1, x + v * 6))); } else { v = 0; x += (meta - x) * (quieto ? 1 : 0.22); } if (busca) ruidoD(x); if (!v && Math.abs(meta - x) < 0.006) { x = meta; dibujar(); if (busca) soltar(); return; } } dibujar(); DI.raf = requestAnimationFrame(paso); }; const andar = () => { if (!DI.raf) DI.raf = requestAnimationFrame(paso); };
  new ResizeObserver(() => { tam(); dibujar(); }).observe(n); cancelAnimationFrame(DI.raf); DI.raf = 0; tam(); dibujar();
  n.onpointerdown = (e) => { n.setPointerCapture(e.pointerId); mano = { x: e.clientX, de: x, va: e.clientX, t: e.timeStamp, corre: false }; v = 0; };
  n.onpointermove = (e) => { if (!mano) return; const antes = Math.round(x); if (!mano.corre && Math.abs(e.clientX - mano.x) < 5) return; if (!mano.corre) { mano.corre = busca = true; bajito(true); } x = correrDial(mano.de - (e.clientX - mano.x) / PASO_D, l.length); const dt = Math.max(1, e.timeStamp - mano.t); v = v * 0.5 - ((e.clientX - mano.va) / PASO_D / dt) * 16 * 0.5; mano.va = e.clientX; mano.t = e.timeStamp; ruidoD(x); if (Math.round(x) !== antes) navigator.vibrate?.(6); andar(); };
  n.onpointerup = n.onpointercancel = (e) => { if (!mano) return; const r = n.getBoundingClientRect(); if (!mano.corre && e.type === 'pointerup') { meta = Math.max(0, Math.min(l.length - 1, Math.round(x + (e.clientX - r.left - w / 2) / PASO_D))); if (meta === i) { mano = null; return; } busca = true; bajito(true); } else { if (e.timeStamp - mano.t > 90) v = 0; meta = Math.round(Math.max(0, Math.min(l.length - 1, x))); } mano = null; andar(); };
  n.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d || !l[i + d]) return; e.preventDefault(); e.stopPropagation(); ir(i + d); };
}

// ---- Lo que ha sonado ----
/** Las canciones que pusieron las emisoras, de la más nueva a la más vieja y sin repetir seguidas. em: solo las de una. Pura. */
export function sonadas(escuchas, em = '', tope = 200) { const r = []; for (let i = escuchas.length - 1; i >= 0 && r.length < tope; i--) { const e = escuchas[i]; if (e.f !== 'radio' || !e.ti || (em && e.em !== em)) continue; const u = r.at(-1); if (u && u.ti === e.ti && u.ar === e.ar && u.em === e.em) continue; r.push(e); } return r; }
const horaD = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const filaSono = (e, conEm = true) => { const k = obraDe({ ti: e.ti, ar: e.ar, al: '', f: 'radio' }); const mia = pistasDe(k).length; const g = S.ajustes.gustan[k]; const txt = `${portada(k, arteObra(k))}<span class="txt"><strong>${esc(e.ti)}</strong><small>${esc(e.ar || '')}${conEm && e.em ? ` · ${esc(e.em)}` : ''} · ${horaD(e.t)}</small></span>`; return `<li class="fila">${mia ? `<button type="button" class="toca" data-a="tocar-obra" data-k="${esc(k)}">${txt}</button>` : `<a class="toca" href="${ruta('cancion', k)}">${txt}</a>`}${soloIcono('gusta', g ? 'gustado' : 'gusta', 'Me gusta', { k }, g ? 'activo' : '')}${soloIcono('deseo-de', S.ajustes.deseos[k] ? 'ok' : 'mas', S.ajustes.deseos[k] ? 'Ya está en Por oír' : 'Guardar en Por oír', { ti: e.ti, ar: e.ar })}</li>`; };
export function vSono(dia, cab) {
  const l = sonadas(S.escuchas); const dias = []; for (const e of l) { const d = dia(e.t); if (dias.at(-1)?.d !== d) dias.push({ d, l: [] }); dias.at(-1).l.push(e); }
  return `${cab}<p class="entrada">Las canciones que han puesto tus emisoras. Las que tienes suenan al tocarlas; las demás se guardan para después.</p>${dias.map((x) => `<section><h2>${esc(x.d)}</h2><ul class="lista simple">${x.l.map((e) => filaSono(e)).join('')}</ul></section>`).join('') || `<section class="vacio"><cara-de quien="onda"></cara-de><h2>Todavía no hay canciones</h2><p>Cuando una emisora diga qué está poniendo, queda aquí.</p>${boton('radio-para-mi', 'Poner la radio')}</section>`}${l.length ? `<p class="nota">${num(l.length)} canciones. Si la emisora no dice qué suena, no se puede anotar.</p>` : ''}`;
}
