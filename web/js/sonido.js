// Cómo suena todo: perfil por aparato, refuerzo de volumen, capas y volumen parejo. En Android lo aplica el sistema nativo, también a las otras apps; aquí va la web.
import { ES_ANDROID } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { rige } from './acceso.js';
import { db } from './almacen.js';
import { BANDAS, CLASES, CURVAS, NOMBRES_AP, cambioDeFuerza, claseDe, colchon, curvaEn, deFabrica, deNoche, perfilNuevo, quieto } from './perfiles.js';
import { Capas, PARTES } from './capas.js';
import { TARDA_TONO, nodoHilo, tardaCapas } from './altura.js';
import { REFERENCIA, alzaDe, correccion, medirRetrato, sumarPerfil, pegarTrozos } from './retrato.js';

const TOPE_MEDIR = 15 * 60000; const RG = -18; // LUFS, la referencia de ReplayGain

/** Volumen que ya trae anotado el archivo (ReplayGain), en decibeles. Null si no lo trae. */
export function gananciaAnotada(d) {
  let s = ''; for (const b of d) if (b) s += String.fromCharCode(b); // sin ceros: así sirve también para textos en UTF-16
  const m = /replaygain_track_gain[^-+\d]{0,6}([-+]?\d{1,2}(?:\.\d+)?)/i.exec(s); return m ? +m[1] : null;
}
/** Aquí solo se baja lo que suena fuerte. Lo suave lo sube la cadena, que tiene un tope para los picos. */
export const ajusteDe = (db_) => Math.max(-15, Math.min(0, db_));
/** Cuánto se baja un archivo con lo que ya se sabe de él. */
export const bajaDe = (r) => ajusteDe(Number.isFinite(r.v) ? REFERENCIA - r.v : r.a + REFERENCIA - RG);
/** Quién mide el retrato: un hilo aparte cuando lo hay (lo pone fusion.js). */
export const MIDE = { retrato: async (l, hz) => medirRetrato(l, hz) };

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
        const fino = largo && largo < 7.5 * 60000; const b = await new OfflineAudioContext(fino ? 2 : 1, 1, fino ? 32000 : 11025).decodeAudioData(await f.arrayBuffer());
        const m = await MIDE.retrato(pegarTrozos(Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)), b.sampleRate), b.sampleRate); if (m) Object.assign(r, m, { a: ajusteDe(RG - m.v) });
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
/** Lo que la persona pidió para todo un género se suma al retoque de la canción. */
const conGusto = (c, familia) => { const q = CURVAS[S.ajustes.sonido.gusto[familia]]?.[1]; return q ? { ...c, g: c.g.map((v, i) => Math.max(-10, Math.min(10, v + q[i]))) } : c; };
/** Vuelve a calcular el retoque de lo que suena: cambió el retrato, el género o cuánto se quiere. */
export function decidir() {
  const { p, retrato: r } = SUENA; const s = S.ajustes.sonido; if (ES_ANDROID || !p) return; const x = GENERO.de(p); SUENA.familia = x.familia;
  SUENA.cambio = s.si && s.din && (r || x.familia) && salidaAhora().clase !== 'auditivo' ? conGusto(correccion(r?.b || null, x.familia, { cuanto: s.cuanto, viejo: x.viejo, vivo: x.vivo }), x.familia) : null; aplicarSonido(); SUENA.oyente();
}
/** Deja un <audio> al volumen que le toca. Mientras se mide suena normal y después baja con suavidad. */
export async function emparejar(a, p, leer) {
  a.dataset.p = p.id; if (!S.ajustes.parejo || p.url) { a.volume = 1; return; }
  const v = bajaDe(await retratoDe(p, leer, await duraAudio(a))); if (a.dataset.p !== p.id) return;
  const meta = S.ajustes.parejo ? 10 ** (v / 20) : 1; if (a.paused) { a.volume = meta; return; }
  const ini = a.volume; let i = 0; const r = setInterval(() => { i++; if (a.dataset.p === p.id) a.volume = ini + (meta - ini) * (i / 10); if (i === 10) clearInterval(r); }, 30);
}

// ---- Perfiles ----
/** El aparato por donde sale el sonido ahora. En la web no se sabe cuál es. */
export const salidaAhora = () => { const s = S.salida || { id: '', tipo: '', n: '' }; const v = S.ajustes.sonido.vistos[s.id]; return { ...s, clase: v?.clase || (s.id ? claseDe(s.tipo, s.n) : 'audifonos') }; };
/** ¿Este aparato arranca con el ajuste que se pone solo? Vale mientras la persona no mueva nada en él ni haya dejado uno general. */
export const deSerie = () => { const s = S.ajustes.sonido; return !!(s.auto && S.salida?.id && !s.perfiles[S.salida.id] && quieto(s.general)); };
export const perfilActivo = () => S.ajustes.sonido.perfiles[S.salida?.id] || (deSerie() ? { ...perfilNuevo(), ...deFabrica(salidaAhora().clase) } : S.ajustes.sonido.general);
/** Todo lo que se está sumando ahora: el aparato, la canción, la hora y lo que le falta de volumen a una grabación suave. */
export function perfilTotal(p = perfilActivo()) {
  const s = S.ajustes.sonido; const { clase } = salidaAhora(); const r = ES_ANDROID ? S.retrato : SUENA.retrato; let c = SUENA.cambio; if (ES_ANDROID && r?.c) c = { g: r.c.slice(0, 10), golpe: r.c[10], voz: r.c[11], claridad: r.c[12], espacio: r.c[13], nivelar: r.c[14] };
  let q = c ? sumarPerfil(p, c) : p; const t = new Date(); const n = s.noche && deNoche(t.getHours() + t.getMinutes() / 60, clase); if (n) q = sumarPerfil(q, n); return { ...q, alza: S.ajustes.parejo && clase !== 'auditivo' && r && (!ES_ANDROID || r.propia) ? alzaDe(r.v, r.d) : 0 };
}
/** Cambia el perfil del aparato que está sonando y deja los demás como estaban. */
export function moverPerfil(x) { const s = S.ajustes.sonido; const p = { ...perfilNuevo(), ...perfilActivo(), ...x }; if (S.salida?.id) s.perfiles[S.salida.id] = p; else s.general = p; s.si = true; }
export const curvaActual = () => Object.keys(CURVAS).find((k) => CURVAS[k][1].every((v, i) => v === perfilActivo().g[i])) || '';
export const guardarSonido = () => guardarAjustes();

// ---- Capas: viven mientras suena la música; al cerrar la app todo vuelve a su sitio ----
export const MEZCLA = { voz: 0, bateria: 0, bajo: 0, resto: 0, tono: 0, ritmo: 100 }; const CALLA = -24;
export const mezclaMovida = () => PARTES.some((k) => MEZCLA[k] !== 0); const retoca = () => mezclaMovida() || MEZCLA.tono !== 0;
const lineal = (d) => (d <= CALLA ? 0 : 10 ** (d / 20));
export const gananciasMezcla = () => PARTES.map((k) => lineal(MEZCLA[k]));

let ctx = null; let red = null; let capa = null;
/** En la web, lo que se demora el sonido en salir cuando pasa por el ecualizador. */
export const retardoWeb = () => (ctx && !ES_ANDROID ? Math.min(600, ((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1000) + (capa?.tarda?.() || 0) * 1000 : 0);
/** Pasa un <audio> por la cadena. Solo si hace falta: sin ella, el navegador suena por su camino normal. */
export function ecualizar(a) { if (!ctx || a.conectado || a.ajeno) return; ctx.createMediaElementSource(a).connect(red.entra); a.conectado = true; }
function armarRed() {
  const g = () => ctx.createGain(); const entra = g(); const previo = g(); entra.connect(previo); let u = previo;
  const bandas = BANDAS.map((hz) => { const f = ctx.createBiquadFilter(); f.type = 'peaking'; f.frequency.value = hz; f.Q.value = 1.1; u.connect(f); return u = f; });
  // Ancho: el centro queda igual y lo que es distinto entre los dos lados se abre.
  const parte = ctx.createChannelSplitter(2); const une = ctx.createChannelMerger(2); u.channelCount = 2; u.channelCountMode = 'explicit'; u.connect(parte); const cruz = [[g(), g()], [g(), g()]]; for (const i of [0, 1]) for (const j of [0, 1]) { parte.connect(cruz[i][j], i); cruz[i][j].connect(une, 0, j); }
  const nivel = ctx.createDynamicsCompressor(); const fuerza = g(); const tope = ctx.createDynamicsCompressor(); une.connect(nivel); nivel.connect(fuerza); fuerza.connect(tope); tope.connect(ctx.destination);
  tope.threshold.value = -2; tope.knee.value = 0; tope.ratio.value = 20; tope.attack.value = 0.002; tope.release.value = 0.09;
  return { entra, previo, bandas, cruz, nivel, fuerza, ultima: u };
}
// Bajos que el parlante no alcanza: se fabrican sus armónicos, que sí alcanza, y el oído pone la nota que falta. La misma cuenta de Fino.java.
const curvaHondo = () => Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1; return 0.9 * Math.abs(x) + 0.5 * Math.tanh(3 * x) - 0.5 * x; });
function ponerFino(p, mono) {
  const g = () => ctx.createGain(); const f = (tipo, hz) => { const x = ctx.createBiquadFilter(); x.type = tipo; x.frequency.value = hz; x.Q.value = -3.01; return x; }; const pon = (x, v) => x.setTargetAtTime(v, ctx.currentTime, 0.1); const cuarto = p.cuarto && !mono;
  if (p.hondo && !red.hondo) { const uno = g(); uno.channelCount = 1; uno.channelCountMode = 'explicit'; const w = ctx.createWaveShaper(); w.curve = curvaHondo(); const s = red.hondo = g(); s.gain.value = 0; red.previo.connect(uno).connect(f('lowpass', 130)).connect(w).connect(f('highpass', 95)).connect(f('lowpass', 420)).connect(s).connect(red.nivel); } if (red.hondo) pon(red.hondo.gain, p.hondo ? 0.9 : 0);
  // Como dos parlantes en un cuarto: a cada oído le llega un poco del otro lado, sin agudos y un pelo después.
  if (cuarto && !red.pasa) { const parte = ctx.createChannelSplitter(2); const une = ctx.createChannelMerger(2); const s = red.pasa = g(); s.gain.value = 0; red.ultima.connect(parte); for (const i of [0, 1]) { const d = ctx.createDelay(0.01); d.delayTime.value = 0.00028; parte.connect(d, i); d.connect(f('lowpass', 700)).connect(une, 0, 1 - i); } une.connect(s).connect(red.nivel); } if (red.pasa) pon(red.pasa.gain, cuarto ? PASA * JUNTO : 0); return cuarto ? JUNTO : 1;
}
const PASA = 0.45; const JUNTO = 1 / (1 + PASA / 2);
/** Las capas y el tono corren en su propio hilo; si el navegador no lo deja, solo las capas, en el de la página. */
async function ponerCapa() {
  if (capa || !ctx) return; capa = { g() {} }; let con = false; const conectar = (n, g, tarda) => { red.entra.disconnect(); red.entra.connect(n); n.connect(red.previo); capa = { n, g, tarda }; g(); };
  try { const n = await nodoHilo(ctx); conectar(n, () => { con ||= mezclaMovida(); n.port.postMessage({ g: gananciasMezcla(), t: MEZCLA.tono, con }); }, () => TARDA_TONO + (con ? tardaCapas(ctx.sampleRate) : 0)); } catch { const n = ctx.createScriptProcessor(4096, 2, 2); const c = new Capas(ctx.sampleRate); n.onaudioprocess = ({ inputBuffer: x, outputBuffer: y }) => c.pasar(x.getChannelData(0), x.getChannelData(1), y.getChannelData(0), y.getChannelData(1)); conectar(n, () => c.poner(gananciasMezcla()), () => tardaCapas(ctx.sampleRate) + 4096 / ctx.sampleRate); }
}
const FABRICA = Object.fromEntries(Object.keys(CLASES).map((k) => [k, { ...perfilNuevo(), ...deFabrica(k) }])); const GUSTO_N = (s) => Object.fromEntries(Object.entries(s.gusto).filter(([, k]) => CURVAS[k]).map(([f, k]) => [f, CURVAS[k][1]]));
export const mandarNativo = () => { if (!ES_ANDROID) return; const s = S.ajustes.sonido; window.LMAndroid.orden(JSON.stringify({ o: 'sonido', noche: s.noche, gusto: GUSTO_N(s), ...(s.auto && quieto(s.general) ? { fabrica: FABRICA } : {}), clases: NOMBRES_AP.map(([k, re]) => [k, re.source]), si: s.si, todas: s.todas, metodo: s.metodo, parejo: S.ajustes.parejo, general: s.general, perfiles: s.perfiles, vistos: s.vistos, din: s.din, cuanto: s.cuanto, suave: s.suave })); };
let asi = null;
/** Suena con este perfil y nada más, hasta que se llame con null. */
export function oirAsi(p) { asi = p; if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'crudo', si: !!p, ...(p ? { p } : {}) })); else aplicarSonido(); }
/** Mientras se mantiene oprimido «Comparar» suena sin cambios, pero igual de fuerte: si no, gana siempre lo que suena más duro. */
export const oirCrudo = (si) => oirAsi(si ? { ...perfilNuevo(), alza: cambioDeFuerza(perfilTotal()) } : null);
export function aplicarMezcla() { if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'capas', g: gananciasMezcla(), si: mezclaMovida(), tono: MEZCLA.tono, ritmo: MEZCLA.ritmo })); else { if (retoca()) ponerCapa(); capa?.g(); } }
export function aplicarSonido(...audios) {
  if (ES_ANDROID) { mandarNativo(); return; }
  const { si } = S.ajustes.sonido; const p = asi || (si ? perfilTotal() : perfilNuevo());
  const mono = rige('mono'); if ((si || retoca() || mono) && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); red = armarRed(); }
  if (!ctx) return;
  for (const a of audios) if (a) { ecualizar(a); a.preservesPitch = true; a.playbackRate = a.defaultPlaybackRate = a.ajeno ? 1 : MEZCLA.ritmo / 100; }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (retoca() || capa) aplicarMezcla();
  const pon = (x, v) => x.setTargetAtTime(v, ctx.currentTime, audios.length ? 0.03 : 0.25); const lin = (d) => 10 ** (d / 20);
  // Lo que se sube en una banda se descuenta de la entrada; el refuerzo va después y el tope impide que reviente.
  const queda = ponerFino(p, mono); pon(red.previo.gain, lin(-colchon(p) * 0.7 + (p.alza || 0))); red.bandas.forEach((f, i) => pon(f.gain, curvaEn(p, BANDAS[i])));
  const an = 1 + p.espacio * 0.07; const [m, l] = mono ? [0.5, 0.5] : [((1 + an) / 2) * queda, ((1 - an) / 2) * queda]; const [bi, bd] = [Math.min(1, 1 - p.balance / 10), Math.min(1, 1 + p.balance / 10)]; pon(red.cruz[0][0].gain, m * bi); pon(red.cruz[1][0].gain, l * bi); pon(red.cruz[0][1].gain, l * bd); pon(red.cruz[1][1].gain, m * bd);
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
