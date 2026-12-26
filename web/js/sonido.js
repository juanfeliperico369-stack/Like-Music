// Cómo suena todo: perfil por aparato, refuerzo de volumen, capas y volumen parejo. En Android lo aplica el sistema nativo, también a las otras apps; aquí va la web.
import { ES_ANDROID } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { rige } from './acceso.js';
import { db } from './almacen.js';
import { BANDAS, CURVAS, claseDe, colchon, curvaEn, perfilNuevo } from './perfiles.js';
import { Capas, PARTES } from './capas.js';
import { correccion, medirRetrato, sumarPerfil } from './retrato.js';

const TOPE_MEDIR = 15 * 60000; const REFERENCIA = -18; // LUFS, la misma de ReplayGain

/** Volumen que ya trae anotado el archivo (ReplayGain), en decibeles. Null si no lo trae. */
export function gananciaAnotada(d) {
  let s = ''; for (const b of d) if (b) s += String.fromCharCode(b); // sin ceros: así sirve también para textos en UTF-16
  const m = /replaygain_track_gain[^-+\d]{0,6}([-+]?\d{1,2}(?:\.\d+)?)/i.exec(s); return m ? +m[1] : null;
}
/** Solo se baja lo que suena fuerte; subir lo suave podría distorsionar. */
export const ajusteDe = (db_) => Math.max(-15, Math.min(0, db_));

let retratos = null; const midiendo = new Map();
/** Lo que dinamico.js sabe de cada canción: { familia, viejo, vivo }. */
export const GENERO = { de: () => ({ familia: '', viejo: false, vivo: false }) };
/** El retrato de un archivo: { a: cuánto bajar, v: volumen, d: contraste, b: diez bandas }. Se mide una vez y queda guardado. */
export async function retratoDe(p, leer, dur = 0) {
  retratos ||= (await db.leer('varios', 'retratos').catch(() => null)) || {}; if (retratos[p.id]) return retratos[p.id]; if (midiendo.has(p.id)) return midiendo.get(p.id);
  const medir = (async () => {
    const r = { a: 0 }; const largo = p.dur || dur;
    try {
      const f = await leer(p); const anotada = gananciaAnotada(new Uint8Array(await f.slice(0, 131072).arrayBuffer()));
      if (f.size < 6e7 && !(largo > TOPE_MEDIR)) {
        // Una canción muy larga se mide con menos detalle para no llenar la memoria del celular.
        const fino = largo && largo < 7.5 * 60000; const b = await new OfflineAudioContext(fino ? 2 : 1, 1, fino ? 44100 : 11025).decodeAudioData(await f.arrayBuffer());
        const m = medirRetrato(Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)), b.sampleRate); if (m) Object.assign(r, m, { a: ajusteDe(REFERENCIA - m.v) });
      }
      if (anotada !== null) r.a = ajusteDe(anotada);
    } catch { /* formato que no se deja medir: queda a su volumen */ }
    r.a = Math.round(r.a * 10) / 10; retratos[p.id] = r; midiendo.delete(p.id); db.guardar('varios', retratos, 'retratos').catch(() => {}); return r;
  })(); midiendo.set(p.id, medir); return medir;
}
const duraAudio = (a) => (a.duration > 0 ? Promise.resolve(a.duration * 1000) : new Promise((ok) => { const f = () => ok(Number.isFinite(a.duration) ? a.duration * 1000 : 0); a.addEventListener('loadedmetadata', f, { once: true }); setTimeout(f, 4000); }));
/** Lo que está sonando aquí, con su retrato y lo que se le retoca. La pantalla de Sonido lo muestra; en Android llega de allá. */
export const SUENA = { p: null, retrato: null, familia: '', cambio: null, oyente() {} };
export async function escucharPista(a, p, leer) {
  if (ES_ANDROID) return; if (SUENA.p === p && SUENA.retrato) return decidir(); SUENA.p = p; SUENA.retrato = null; SUENA.familia = ''; SUENA.cambio = null; const s = S.ajustes.sonido; if (!s.si || !s.din) return; if (p.url) return decidir();
  decidir(); const r = await retratoDe(p, leer, await duraAudio(a)); if (SUENA.p !== p) return; SUENA.retrato = r.v === undefined ? null : r; decidir();
}
/** Vuelve a calcular el retoque de lo que suena: cambió el retrato, el género o cuánto se quiere. */
export function decidir() {
  const { p, retrato: r } = SUENA; const s = S.ajustes.sonido; if (ES_ANDROID || !p) return; const x = GENERO.de(p); SUENA.familia = x.familia;
  SUENA.cambio = s.si && s.din && (r || x.familia) && salidaAhora().clase !== 'auditivo' ? correccion(r?.b || null, x.familia, { cuanto: s.cuanto, viejo: x.viejo, vivo: x.vivo }) : null; aplicarSonido(); SUENA.oyente();
}
/** Deja un <audio> al volumen que le toca. Mientras se mide suena normal y después baja con suavidad. */
export async function emparejar(a, p, leer) {
  a.dataset.p = p.id; if (!S.ajustes.parejo || p.url) { a.volume = 1; return; }
  const { a: v } = await retratoDe(p, leer, await duraAudio(a)); if (a.dataset.p !== p.id) return;
  const meta = S.ajustes.parejo ? 10 ** (v / 20) : 1; if (a.paused) { a.volume = meta; return; }
  const ini = a.volume; let i = 0; const r = setInterval(() => { i++; if (a.dataset.p === p.id) a.volume = ini + (meta - ini) * (i / 10); if (i === 10) clearInterval(r); }, 30);
}

// ---- Perfiles ----
/** El aparato por donde sale el sonido ahora. En la web no se sabe cuál es. */
export const salidaAhora = () => { const s = S.salida || { id: '', tipo: '', n: '' }; const v = S.ajustes.sonido.vistos[s.id]; return { ...s, clase: v?.clase || (s.id ? claseDe(s.tipo, s.n) : 'audifonos') }; };
export const perfilActivo = () => S.ajustes.sonido.perfiles[S.salida?.id] || S.ajustes.sonido.general;
/** Cambia el perfil del aparato que está sonando y deja los demás como estaban. */
export function moverPerfil(x) { const s = S.ajustes.sonido; const p = { ...perfilNuevo(), ...perfilActivo(), ...x }; if (S.salida?.id) s.perfiles[S.salida.id] = p; else s.general = p; s.si = true; }
export const curvaActual = () => Object.keys(CURVAS).find((k) => CURVAS[k][1].every((v, i) => v === perfilActivo().g[i])) || '';
export const guardarSonido = () => guardarAjustes();

// ---- Capas: viven mientras suena la música; al cerrar la app todo vuelve a su sitio ----
export const MEZCLA = { voz: 0, bateria: 0, bajo: 0, resto: 0, tono: 0, ritmo: 100 }; const CALLA = -24;
export const mezclaMovida = () => PARTES.some((k) => MEZCLA[k] !== 0);
const lineal = (d) => (d <= CALLA ? 0 : 10 ** (d / 20));
export const gananciasMezcla = () => PARTES.map((k) => lineal(MEZCLA[k]));

let ctx = null; let red = null; let capa = null;
/** En la web, lo que se demora el sonido en salir cuando pasa por el ecualizador. */
export const retardoWeb = () => (ctx && !ES_ANDROID ? Math.min(600, ((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1000) : 0);
/** Pasa un <audio> por la cadena. Solo si hace falta: sin ella, el navegador suena por su camino normal. */
export function ecualizar(a) { if (!ctx || a.conectado || a.ajeno) return; ctx.createMediaElementSource(a).connect(red.entra); a.conectado = true; }
function armarRed() {
  const g = () => ctx.createGain(); const entra = g(); const previo = g(); entra.connect(previo); let u = previo;
  const bandas = BANDAS.map((hz) => { const f = ctx.createBiquadFilter(); f.type = 'peaking'; f.frequency.value = hz; f.Q.value = 1.1; u.connect(f); return u = f; });
  // Ancho: el centro queda igual y lo que es distinto entre los dos lados se abre.
  const parte = ctx.createChannelSplitter(2); const une = ctx.createChannelMerger(2); u.channelCount = 2; u.channelCountMode = 'explicit'; u.connect(parte); const cruz = [[g(), g()], [g(), g()]]; for (const i of [0, 1]) for (const j of [0, 1]) { parte.connect(cruz[i][j], i); cruz[i][j].connect(une, 0, j); }
  const nivel = ctx.createDynamicsCompressor(); const fuerza = g(); const tope = ctx.createDynamicsCompressor(); une.connect(nivel); nivel.connect(fuerza); fuerza.connect(tope); tope.connect(ctx.destination);
  tope.threshold.value = -2; tope.knee.value = 0; tope.ratio.value = 20; tope.attack.value = 0.002; tope.release.value = 0.09;
  return { entra, previo, bandas, cruz, nivel, fuerza };
}
/** El separador corre en su propio hilo; si el navegador no lo deja, en el de la página. */
async function ponerCapa() {
  if (capa || !ctx) return; capa = { g() {} };
  const conectar = (n, g) => { red.entra.disconnect(); red.entra.connect(n); n.connect(red.previo); capa = { n, g }; g(gananciasMezcla()); };
  try {
    const codigo = `${Capas.toString()};registerProcessor('capas',class extends AudioWorkletProcessor{constructor(){super();this.c=new Capas(sampleRate);this.port.onmessage=(e)=>this.c.poner(e.data);}process([a],[b]){if(a[0])this.c.pasar(a[0],a[1]||a[0],b[0],b[1],b[0].length);return true;}});`;
    const u = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u); const n = new AudioWorkletNode(ctx, 'capas', { outputChannelCount: [2] }); conectar(n, (g) => n.port.postMessage(g));
  } catch { const n = ctx.createScriptProcessor(4096, 2, 2); const c = new Capas(ctx.sampleRate); n.onaudioprocess = ({ inputBuffer: a, outputBuffer: b }) => c.pasar(a.getChannelData(0), a.getChannelData(1), b.getChannelData(0), b.getChannelData(1)); conectar(n, (g) => c.poner(g)); }
}
const mandarNativo = () => { const s = S.ajustes.sonido; window.LMAndroid.orden(JSON.stringify({ o: 'sonido', si: s.si, todas: s.todas, metodo: s.metodo, parejo: S.ajustes.parejo, general: s.general, perfiles: s.perfiles, vistos: s.vistos, din: s.din, cuanto: s.cuanto, suave: s.suave })); };
let crudo = false; /** Mientras se mantiene oprimido «Comparar» suena sin cambios. */
export function oirCrudo(si) { crudo = si; if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'crudo', si })); else aplicarSonido(); }
export function aplicarMezcla() { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'capas', g: gananciasMezcla(), si: mezclaMovida(), tono: MEZCLA.tono, ritmo: MEZCLA.ritmo })); else { if (mezclaMovida()) ponerCapa(); capa?.g(gananciasMezcla()); } }
export function aplicarSonido(...audios) {
  if (ES_ANDROID) { mandarNativo(); return; }
  const { si } = S.ajustes.sonido; const p = !si || crudo ? perfilNuevo() : SUENA.cambio ? sumarPerfil(perfilActivo(), SUENA.cambio) : perfilActivo();
  const mono = rige('mono'); if ((si || mezclaMovida() || mono) && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); red = armarRed(); }
  if (!ctx) return;
  for (const a of audios) if (a) { ecualizar(a); a.preservesPitch = true; a.playbackRate = a.defaultPlaybackRate = a.ajeno ? 1 : MEZCLA.ritmo / 100; }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (mezclaMovida() || capa) aplicarMezcla();
  const pon = (x, v) => x.setTargetAtTime(v, ctx.currentTime, audios.length ? 0.03 : 0.25); const lin = (d) => 10 ** (d / 20);
  // Lo que se sube en una banda se descuenta de la entrada; el refuerzo va después y el tope impide que reviente.
  pon(red.previo.gain, lin(-colchon(p) * 0.7)); red.bandas.forEach((f, i) => pon(f.gain, curvaEn(p, BANDAS[i])));
  const an = 1 + p.espacio * 0.07; const [m, l] = mono ? [0.5, 0.5] : [(1 + an) / 2, (1 - an) / 2]; const [bi, bd] = [Math.min(1, 1 - p.balance / 10), Math.min(1, 1 + p.balance / 10)]; pon(red.cruz[0][0].gain, m * bi); pon(red.cruz[1][0].gain, l * bi); pon(red.cruz[0][1].gain, l * bd); pon(red.cruz[1][1].gain, m * bd);
  pon(red.nivel.threshold, -10 - p.nivelar * 2.4); pon(red.nivel.ratio, 1 + p.nivelar * 0.35); red.nivel.knee.value = 10; red.nivel.attack.value = 0.01; red.nivel.release.value = 0.2; pon(red.fuerza.gain, lin(p.fuerza));
}
/** Para medir desde afuera lo que sale (escenas en la web y pruebas). */
export const cadena = () => (ctx ? { ctx, sale: red.fuerza } : null);

// ---- Prueba de oído: un tono de referencia y otro que se iguala, banda por banda ----
let oye = null;
export function tonoOido(hz, nivel) {
  callarTono(); const Ctx = window.AudioContext || window.webkitAudioContext; const c = new Ctx(); oye = c; const t0 = c.currentTime + 0.05;
  for (let i = 0; i < 40; i++) { const o = c.createOscillator(); const g = c.createGain(); const mio = i % 2; const t = t0 + i * 0.55; o.frequency.value = mio ? hz : 1000; const v = 0.05 * 10 ** ((mio ? nivel : 0) / 20); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.04); g.gain.setValueAtTime(v, t + 0.38); g.gain.linearRampToValueAtTime(0, t + 0.45); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.5); }
}
export function callarTono() { const c = oye; oye = null; c?.close().catch(() => {}); }
/** La voz de lo que suena en otra app. No viene separada: se aleja o se acerca con el ecualizador del aparato. De -10 a 10; 0 la deja como es. */
export const AJENA = { v: 0 };
export function vozAjena(v) { AJENA.v = v; if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'voz-fuera', v })); }
export const textoAjena = (v) => (v <= -8 ? 'Lejos' : v < 0 ? 'Atrás' : v >= 8 ? 'Casi sola' : v > 0 ? 'Adelante' : 'Normal');
