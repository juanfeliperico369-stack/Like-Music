// Cómo suena: ecualizador de cinco bandas y volumen parejo entre canciones. En Android lo aplica el servicio nativo; aquí va la web.
import { ES_ANDROID } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { db } from './almacen.js';

export const BANDAS = [[60, 'Bajos'], [230, 'Cuerpo'], [910, 'Medios'], [3600, 'Presencia'], [14000, 'Brillo']];
export const CURVAS = { plana: ['Plana', [0, 0, 0, 0, 0]], bajos: ['Más bajos', [6, 4, 0, 0, 0]], voz: ['Voz al frente', [-3, 0, 3, 4, 0]], aire: ['Más aire', [0, 0, 0, 3, 6]], noche: ['De noche', [-5, -1, 2, 1, -3]], chico: ['Parlante pequeño', [-6, 4, 2, 2, 1]] };
const TOPE_MEDIR = 15 * 60000; const REFERENCIA = -18; // dBFS

/** Volumen que ya trae anotado el archivo (ReplayGain), en decibeles. Null si no lo trae. */
export function gananciaAnotada(d) {
  let s = ''; for (const b of d) if (b) s += String.fromCharCode(b); // sin ceros: así sirve también para textos en UTF-16
  const m = /replaygain_track_gain[^-+\d]{0,6}([-+]?\d{1,2}(?:\.\d+)?)/i.exec(s); return m ? +m[1] : null;
}
/** Volumen medio en dBFS. Los silencios no cuentan: una canción con pausas no es una canción suave. */
export function volumenMedio(x, hz) {
  const n = Math.max(1, Math.round(hz * 0.4)); const l = [];
  for (let i = 0; i + n <= x.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += x[j] * x[j]; const e = s / n; if (e > 1e-5) l.push(e); }
  if (!l.length) return null; const media = (v) => v.reduce((a, b) => a + b, 0) / v.length; const corte = media(l) / 10;
  return 10 * Math.log10(media(l.filter((e) => e >= corte)));
}
/** Solo se baja lo que suena fuerte; subir lo suave podría distorsionar. */
export const ajusteDe = (db_) => Math.max(-15, Math.min(0, db_));

let volumenes = null; const midiendo = new Set();
async function volumenDe(p, leer) {
  volumenes ||= (await db.leer('varios', 'volumenes').catch(() => null)) || {};
  if (volumenes[p.id] !== undefined || midiendo.has(p.id)) return volumenes[p.id] ?? null;
  midiendo.add(p.id); let v = 0;
  try {
    const f = await leer(p); const anotada = gananciaAnotada(new Uint8Array(await f.slice(0, 131072).arrayBuffer()));
    if (anotada !== null) v = ajusteDe(anotada);
    else if (f.size < 6e7 && !(p.dur > TOPE_MEDIR)) { const b = await new OfflineAudioContext(1, 1, 11025).decodeAudioData(await f.arrayBuffer()); const m = volumenMedio(b.getChannelData(0), b.sampleRate); if (m !== null) v = ajusteDe(REFERENCIA - m); }
  } catch { /* formato que no se deja medir: queda a su volumen */ }
  midiendo.delete(p.id); volumenes[p.id] = Math.round(v * 10) / 10; db.guardar('varios', volumenes, 'volumenes').catch(() => {}); return volumenes[p.id];
}
/** Deja un <audio> al volumen que le toca. Mientras se mide suena normal y después baja con suavidad. */
export async function emparejar(a, p, leer) {
  a.dataset.p = p.id; if (!S.ajustes.parejo) { a.volume = 1; return; }
  const v = await volumenDe(p, leer); if (v === null || a.dataset.p !== p.id) return;
  const meta = S.ajustes.parejo ? 10 ** (v / 20) : 1; if (a.paused) { a.volume = meta; return; }
  const ini = a.volume; let i = 0; const r = setInterval(() => { i++; if (a.dataset.p === p.id) a.volume = ini + (meta - ini) * (i / 10); if (i === 10) clearInterval(r); }, 30);
}

let ctx = null; let filtros = []; let previo = null;
/** Pasa un <audio> por el ecualizador. Solo si se ha encendido: sin él, el navegador suena por su camino normal. */
export function ecualizar(a) { if (!ctx || a.conectado) return; ctx.createMediaElementSource(a).connect(previo); a.conectado = true; }
export function aplicarSonido(...audios) {
  const { eq } = S.ajustes;
  if (ES_ANDROID) { window.LMAndroid.orden(JSON.stringify({ o: 'sonido', eq: eq.si, g: eq.g, parejo: S.ajustes.parejo })); return; }
  if (eq.si && !ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); previo = ctx.createGain(); let ultimo = previo;
    filtros = BANDAS.map(([hz], i) => { const f = ctx.createBiquadFilter(); f.type = i === 0 ? 'lowshelf' : i === 4 ? 'highshelf' : 'peaking'; f.frequency.value = i === 0 ? 110 : i === 4 ? 8000 : hz; f.Q.value = 0.8; ultimo.connect(f); ultimo = f; return f; });
    ultimo.connect(ctx.destination);
  }
  if (!ctx) return;
  for (const a of audios) if (a) ecualizar(a);
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  // Lo que se sube en una banda se descuenta del total, para que no se sature.
  previo.gain.setTargetAtTime(eq.si ? 10 ** (-Math.max(0, ...eq.g) / 20) : 1, ctx.currentTime, 0.03);
  filtros.forEach((f, i) => f.gain.setTargetAtTime(eq.si ? eq.g[i] : 0, ctx.currentTime, 0.03));
}
export const curvaActual = () => Object.keys(CURVAS).find((k) => CURVAS[k][1].every((v, i) => v === S.ajustes.eq.g[i])) || '';
export async function cambiarEq(x) { S.ajustes.eq = { ...S.ajustes.eq, ...x }; await guardarAjustes(); }
