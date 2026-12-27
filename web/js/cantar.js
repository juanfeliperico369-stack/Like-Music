// Cantar de verdad: a quién le toca cada verso, cómo quedó, cuál es tu tono, y la grabación de tu voz sobre la pista. Nada de esto sale del equipo.
import { llave } from './identidad.js';
import { MEZCLA, gananciasMezcla, mezclaMovida } from './sonido.js';
import { nombreNota } from './golpe.js';
import { decodificar } from './pulso.js';
import { tratar } from './altura.js';
import { armarM4a, codificarSonido } from './cinta.js';
import { enWav } from './taller.js';

// ---- A dúo ----
/** Reparte la letra entre dos: 0 y 1 se turnan por estrofas; lo que se repite, el coro, va juntos (2). -1, sin letra. Pura. */
export function repartirDuo(lineas) {
  const veces = new Map(); const l = lineas.map((x) => llave(x.x || '')); for (const k of l) if (k) veces.set(k, (veces.get(k) || 0) + 1); const r = []; let quien = 0; let van = 0; let antes = null;
  lineas.forEach((x, i) => {
    if (!l[i]) { if (van) { quien = 1 - quien; van = 0; } antes = null; r.push(-1); return; } const coro = veces.get(l[i]) > 1; const aire = antes !== null && x.t - antes > 9000; if (van && (aire || van >= 4)) { quien = 1 - quien; van = 0; } antes = x.t;
    if (coro) { if (van) { quien = 1 - quien; van = 0; } r.push(2); return; } van++; r.push(quien);
  }); if (r.includes(0) && r.includes(1)) return r; let n = 0; return r.map((x) => (x < 0 ? -1 : (n++ >> 1) & 1));
}

// ---- Cómo quedó ----
export const NOTAS_C = ['', 'Vas bien', 'Muy bien', 'Clavada'];
/** La nota de un verso: de 0 (no alcanzó a oírse) a 3. Pura. */
export const notaVerso = ({ bien, total }) => { if (total < 6) return 0; const q = bien / total; return q > 0.72 ? 3 : q > 0.45 ? 2 : 1; };
const percentil = (l, q) => l[Math.min(l.length - 1, Math.max(0, Math.round(q * (l.length - 1))))];
/** De qué nota a qué nota llega una voz, sin contar los extremos sueltos. Null con pocas notas. Pura. */
export function rangoDe(notas) { if (notas.length < 120) return null; const l = [...notas].sort((a, b) => a - b); const r = [Math.round(percentil(l, 0.05)), Math.round(percentil(l, 0.95))]; return r[1] - r[0] >= 4 ? r : null; }
/** Junta lo que ya se sabía con lo de hoy: el rango se abre fácil y se cierra despacio. Pura. */
export const sumarRango = (a, b) => (!a ? b : !b ? a : [Math.round(Math.min(b[0], a[0] + (b[0] - a[0]) * 0.2)), Math.round(Math.max(b[1], a[1] + (b[1] - a[1]) * 0.2))]);
/** Cuántos semitonos mover la canción para que quede en esa voz, en la octava que mejor le quede. 0 si ya le queda. Pura. */
export function tonoPara(mel, rango) {
  const l = [...mel].filter(Boolean); if (!rango || l.length < 200) return 0; const cuenta = new Map(); for (const v of l) { const k = Math.round(v); cuenta.set(k, (cuenta.get(k) || 0) + 1); }
  // Las notas muy sueltas suelen ser un error al leer la melodía.
  const buenas = [...cuenta].filter(([, n]) => n > l.length * 0.004); const todo = buenas.reduce((s, x) => s + x[1], 0) || 1; const fuera = (s) => { let m = 1e9; for (const o of [-24, -12, 0, 12, 24]) { let q = 0; for (const [v, n] of buenas) { const x = v + s + o; const d = x < rango[0] ? rango[0] - x : x > rango[1] ? x - rango[1] : 0; q += n * Math.min(4, d); } m = Math.min(m, q / todo); } return m; };
  const quieta = fuera(0); let mejor = 0; let nota = quieta; for (const s of [-1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) { const q = fuera(s) + Math.abs(s) * 0.03; if (q < nota - 1e-6) { nota = q; mejor = s; } } return quieta - nota > 0.12 ? mejor : 0;
}
export const nombrarNota = (v) => `${nombreNota(Math.round(v))} ${Math.floor(Math.round(v) / 12) - 1}`;

// ---- Grabar ----
/** Oye el micrófono y anota en qué momento de la canción cayó cada pedazo. pos() da la posición en ms, o null si no suena. */
export async function abrirGrabadora(ctx, fuente, pos) {
  const g = { hz: ctx.sampleRate, tramos: [], n: 0, cerrar() {} }; const TROZO = 2048;
  const anotar = (x, t) => { const p = pos(); if (p === null) { g.corte = true; return; } if (g.n > g.hz * 720) return; const e = p / 1000 - ctx.currentTime * g.ritmo; let u = g.tramos.at(-1); if (!u || g.corte || Math.abs(e - u.e) > 0.35) { u = { t, e, es: [], l: [] }; g.tramos.push(u); g.corte = false; } u.es.push(e); if (u.es.length % 24 === 0) u.e = percentil([...u.es].sort((a, b) => a - b), 0.5); const y = new Int16Array(x.length); for (let i = 0; i < x.length; i++) y[i] = Math.max(-1, Math.min(1, x[i])) * 32767; u.l.push(y); g.n += x.length; };
  g.ritmo = MEZCLA.ritmo / 100; const nulo = ctx.createGain(); nulo.gain.value = 0; nulo.connect(ctx.destination);
  try {
    const u = URL.createObjectURL(new Blob([`registerProcessor('oidor',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(${TROZO});this.i=0;}process([e]){const x=e[0];if(!x)return true;for(let i=0;i<x.length;i++){this.b[this.i++]=x[i];if(this.i===${TROZO}){this.port.postMessage({x:this.b.slice(),t:currentTime-(${TROZO}-i-1)/sampleRate});this.i=0;}}return true;}});`], { type: 'text/javascript' }));
    try { await ctx.audioWorklet.addModule(u); } finally { URL.revokeObjectURL(u); } const n = new AudioWorkletNode(ctx, 'oidor'); n.port.onmessage = ({ data }) => anotar(data.x, data.t); fuente.connect(n); n.connect(nulo); g.cerrar = () => { n.port.onmessage = null; fuente.disconnect(n); n.disconnect(); };
  } catch { const n = ctx.createScriptProcessor(TROZO, 1, 1); n.onaudioprocess = (e) => anotar(e.inputBuffer.getChannelData(0).slice(), e.playbackTime - (2 * TROZO) / ctx.sampleRate); fuente.connect(n); n.connect(nulo); g.cerrar = () => { n.onaudioprocess = null; fuente.disconnect(n); n.disconnect(); }; }
  return g;
}
/** Pone cada pedazo en su sitio de la canción. Si se repitió un verso, queda el último intento. Devuelve la voz a lo largo de toda la pista, en el tiempo en que se cantó. Pura. */
export function coserVoz({ tramos, hz, ritmo = 1 }, dura) {
  const r = new Float32Array(Math.ceil((dura / ritmo) * hz)); const filo = Math.round(hz * 0.01);
  for (const u of tramos) { const e = percentil([...u.es].sort((a, b) => a - b), 0.5); let i = Math.round(((u.t * ritmo + e) / ritmo) * hz); const largo = u.l.reduce((s, x) => s + x.length, 0); let k = 0; for (const x of u.l) for (const v of x) { if (i >= 0 && i < r.length) { const q = Math.min(1, k / filo, (largo - k) / filo); r[i] = r[i] * (1 - q) + (v / 32768) * q; } i++; k++; } } return r;
}
/** Hacia qué nota empujar la voz en cada paso, en semitonos. fuerza: de 0 a 1. Solo donde hay una nota clara. Pura. */
export function curvaAfinada(tonos, fuerza) { const r = new Float32Array(tonos.length); let meta = 0; for (let i = 0; i < tonos.length; i++) { const v = tonos[i]; if (!v) continue; const cerca = Math.round(v); if (!meta || Math.abs(v - meta) > 0.62) meta = cerca; r[i] = Math.max(-1, Math.min(1, meta - v)) * fuerza; } return r; }

/** Dónde se canta: cuánto dura el eco del lugar, qué tan brillante es y cuánto se oye. */
export const SALAS = { seca: ['Seca', 0, 0, 0], cuarto: ['Cuarto', 0.45, 0.55, 0.2], teatro: ['Teatro', 1.5, 0.4, 0.26], estadio: ['Estadio', 3, 0.28, 0.3], radio: ['Radio vieja', 0.3, 0.3, 0.12] };
/** El eco de un lugar inventado: muchos rebotes que se apagan, distintos en cada oído. */
function ecoDe(c, dura, brillo) { const n = Math.max(1, Math.round(dura * c.sampleRate)); const b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); let s = 0; let q = 1234567 + k * 7919; const de = Math.round(c.sampleRate * (0.008 + dura * 0.012)); for (let i = de; i < n; i++) { q = (q * 16807) % 2147483647; const t = i / n; const v = (q / 1073741823.5 - 1) * Math.exp(-6.2 * t); const a = brillo * (1 - t * 0.6); s += (v - s) * a; x[i] = s; } let e = 1e-9; for (const v of x) e += v * v; e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) x[i] *= e; } return b; }
/** La cadena de la mezcla: sirve igual en vivo que para hacer el archivo. Devuelve cómo mover cada cosa. */
export function armarToma(c, { pista, voz, nivel, sala = 'cuarto', fuerza = 0, ritmo = 1 }) {
  const g = (v = 1) => { const x = c.createGain(); x.gain.value = v; return x; }; const f = (tipo, hz, db = 0, q = 0.8) => { const x = c.createBiquadFilter(); x.type = tipo; x.frequency.value = hz; x.gain.value = db; x.Q.value = q; return x; }; const cinta = (...l) => { l.reduce((a, b) => (a.connect(b), b)); return l.at(-1); };
  const suma = g(0.9); const tope = c.createDynamicsCompressor(); tope.threshold.value = -3; tope.knee.value = 2; tope.ratio.value = 16; tope.attack.value = 0.003; tope.release.value = 0.15; suma.connect(tope); tope.connect(c.destination); const m = c.createBufferSource(); m.buffer = pista; m.playbackRate.value = ritmo; m.connect(suma);
  const v = c.createBufferSource(); v.buffer = voz; const parejo = c.createDynamicsCompressor(); parejo.threshold.value = -26; parejo.ratio.value = 3.5; parejo.attack.value = 0.006; parejo.release.value = 0.18; const vol = g(nivel * 10 ** (fuerza / 20)); const seco = g(); const va = g(0); const eco = c.createConvolver(); eco.normalize = false; const abre = f('highpass', 90); const cierra = f('lowpass', 19000);
  cinta(v, abre, f('peaking', 280, -2), f('highshelf', 5200, 2.5), cierra, parejo, vol); vol.connect(seco); seco.connect(suma); vol.connect(va); va.connect(eco); eco.connect(suma);
  const ponerSala = (k) => { const [, dura, brillo, cuanto] = SALAS[k] || SALAS.seca; va.gain.value = cuanto; if (dura) eco.buffer = ecoDe(c, dura, brillo); const vieja = k === 'radio'; abre.frequency.value = vieja ? 420 : 90; cierra.frequency.value = vieja ? 2900 : 19000; }; ponerSala(sala);
  return { m, v, ponerSala, ponerFuerza: (db) => { vol.gain.value = nivel * 10 ** (db / 20); } };
}
const fuerzaDe_ = (l, hz) => { const n = Math.round(hz * 0.4); const r = []; for (let i = 0; i + n < l.length; i += n) { let s = 0; for (let j = i; j < i + n; j += 4) s += l[j] * l[j]; r.push(Math.sqrt(s / (n / 4))); } r.sort((a, b) => a - b); return percentil(r.filter((x) => x > 0.004), 0.75) || 0; };
/** Prepara la toma: la pista sin la voz del disco y en el tono en que se cantó, y la voz en su sitio. */
export async function prepararToma(pista, g, alVa) {
  const ritmo = g.ritmo; const b = await decodificar(pista, 44100); const hz = b.sampleRate; let canales = [0, 1].map((k) => b.getChannelData(Math.min(k, b.numberOfChannels - 1)).slice()); const t = g.tono - 12 * Math.log2(ritmo); if (g.capas || Math.abs(t) > 0.01) canales = await tratar({ canales, hz, g: g.capas, t }, alVa);
  const voz = coserVoz(g, b.duration); const musica = Math.max(0.02, fuerzaDe_(canales[0], hz)); const mia = fuerzaDe_(voz, g.hz); return { canales, hz, voz, hzVoz: g.hz, ritmo, nivel: mia ? Math.min(12, (musica * 1.15) / mia) : 1, dura: b.duration / ritmo, oida: mia > 0 };
}
export const huellaMezcla = () => ({ capas: mezclaMovida() ? gananciasMezcla() : null, tono: MEZCLA.tono });
export const enBufer_ = (c, canales, hz) => { const b = c.createBuffer(canales.length, canales[0].length, hz); canales.forEach((x, k) => b.copyToChannel(x, k)); return b; };
/** El archivo final, con lo que la persona escogió. corre: segundos que se adelanta la voz. */
export async function hacerToma(toma, { sala, fuerza, corre, voz = toma.voz }, titulo) {
  const HZ = 48000; const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext; const cola = sala === 'estadio' ? 2 : 0.8; const c = new Fuera(2, Math.ceil((toma.dura + cola) * HZ), HZ); const x = armarToma(c, { pista: enBufer_(c, toma.canales, toma.hz), voz: enBufer_(c, [voz], toma.hzVoz), nivel: toma.nivel, sala, fuerza, ritmo: toma.ritmo }); x.m.start(0); x.v.start(Math.max(0, -corre), Math.max(0, corre)); const b = await c.startRendering(); const canales = [0, 1].map((k) => b.getChannelData(k));
  const a = await codificarSonido({ hz: HZ, canales }); return a ? new Blob(armarM4a(a, titulo), { type: 'audio/mp4' }) : enWav(canales, HZ);
}
