// El oído de los ejercicios: abre el micrófono, dice qué nota y qué acorde suenan, y toca los sonidos de muestra. Lo que oye no se guarda ni sale del equipo.
import { ES_ANDROID } from './base.js';
import { salidaAhora } from './sonido.js';
import { tonoEn } from './karaoke.js';
import { aLento, cromaEn } from './acordes.js';
import { notaDe } from './taller.js';

const OI = { mic: null, c: null, reloj: 0, toca: null, hechas: new Map() }; const HZN = 44100;
export const oyendo = () => !!OI.mic;
const contextoOi = () => { const Ctx = window.AudioContext || window.webkitAudioContext; if (!OI.c || OI.c.state === 'closed') { OI.c = new Ctx({ latencyHint: 'interactive' }); OI.hechas.clear(); } if (OI.c.state === 'suspended') OI.c.resume(); return OI.c; };
/** Empieza a oír. alOir recibe { nota, fuerza, croma, t } unas quince veces por segundo. que: 'nota' o 'acorde'. Lanza un mensaje que se puede mostrar. */
export async function oirMic(alOir, que = 'nota') {
  dejarDeOir(); if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador no presta el micrófono a las páginas.'); const turno = OI.turno = {}; let mic; const solos = que === 'acorde' || (ES_ANDROID && ['audifonos', 'auditivo'].includes(salidaAhora().clase)); try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !solos, noiseSuppression: false, autoGainControl: que !== 'acorde' } }); } catch { throw new Error('Falta el permiso del micrófono.'); }
  if (OI.turno !== turno) { mic.getTracks().forEach((t) => t.stop()); return false; } const c = contextoOi(); const an = c.createAnalyser(); an.fftSize = que === 'acorde' ? 16384 : 4096; const f = c.createMediaStreamSource(mic); f.connect(an); const x = new Float32Array(an.fftSize); OI.mic = mic; OI.f = f; const hz = c.sampleRate;
  OI.reloj = setInterval(() => { if (document.hidden) return; an.getFloatTimeDomainData(x); let s = 0; const de = x.length - 2048; for (let i = de; i < x.length; i++) s += x[i] * x[i]; const fuerza = Math.sqrt(s / 2048); if (que === 'acorde') { const { x: y, hz: h } = aLento(x, hz, 12000); alOir({ fuerza, croma: fuerza > 0.004 ? cromaEn(y, 0, y.length, h) : null, t: performance.now() }); } else alOir({ fuerza, nota: fuerza > 0.004 ? tonoEn(x, Math.max(0, x.length - Math.floor(hz * 0.045)), hz, { n: Math.floor(hz * 0.028), min: 65, max: 1100, limite: 0.16 }) : 0, t: performance.now() }); }, que === 'acorde' ? 110 : 55); return true;
}
export function dejarDeOir() { OI.turno = null; clearInterval(OI.reloj); OI.mic?.getTracks().forEach((t) => t.stop()); OI.f?.disconnect(); OI.mic = null; OI.f = null; }
export function callarN() { const c = OI.c; if (OI.toca && c) { OI.toca.gain.cancelScheduledValues(c.currentTime); OI.toca.gain.setTargetAtTime(0, c.currentTime, 0.03); } OI.toca = null; }
/** Toca notas: [{ m, t, s }] en segundos desde ya. Devuelve cuánto dura. */
export function tocarN(l, timbre = 'piano', vol = 0.5) { callarN(); const c = contextoOi(); const g = c.createGain(); g.gain.value = vol; g.connect(c.destination); OI.toca = g; let fin = 0; for (const x of l) { const k = `${timbre}:${x.m}:${x.s.toFixed(2)}`; if (!OI.hechas.has(k)) { if (OI.hechas.size > 90) OI.hechas.delete(OI.hechas.keys().next().value); const y = notaDe(timbre, x.m, x.s); const b = c.createBuffer(1, y.length, HZN); b.copyToChannel(y, 0); OI.hechas.set(k, b); } const f = c.createBufferSource(); f.buffer = OI.hechas.get(k); f.connect(g); f.start(c.currentTime + 0.05 + x.t); fin = Math.max(fin, x.t + x.s); } return fin; }
/** Un acorde rasgado: las cuerdas suenan una tras otra, como con la mano. */
export const rasgar = (notas, timbre = 'cuerda', s = 1.4) => tocarN(notas.map((m, i) => ({ m, t: i * 0.022, s })), timbre, 0.36);
export function cerrarOyente() { dejarDeOir(); callarN(); const { c } = OI; OI.c = null; if (c) setTimeout(() => c.close().catch(() => {}), 200); }
