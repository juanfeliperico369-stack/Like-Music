// Una sola cara para dos motores: <audio> en la web y el servicio nativo en Android.
import { ES_ANDROID } from './base.js';
import { S, agregarEscuchas, guardarAjustes, obraDePista, todasLasObras, vetada } from './estado.js';
import { db } from './almacen.js';
import { cuenta } from './metricas.js';
import { GENERO, aplicarSonido, ecualizar, emparejar, escucharPista, mezclaMovida } from './sonido.js';

export const R = { cola: [], i: -1, sonando: false, pos: 0, dur: 0, error: '', dormir: 0, radio: null, cargando: false };
export const actual = () => R.cola[R.i] || null;
/** La mezcla sola (fusion.js) pone aquí si está encendida y cómo se pasa de una canción a otra. */
export const FUNDE = { si: false, plan: () => null };
const oyentes = new Set();
export const alCambiar = (f) => oyentes.add(f);
const emitir = (que = 'estado') => { for (const f of oyentes) f(que); };

/** Mide tiempo realmente escuchado (no la posición), para que adelantar no infle los números. */
export class Contador {
  constructor(datos) { this.d = datos; this.ms = 0; this.desde = 0; this.t = Date.now(); }
  suena(si) { if (si && !this.desde) this.desde = Date.now(); else if (!si && this.desde) { this.ms += Date.now() - this.desde; this.desde = 0; } }
  async cerrar(dur) {
    this.suena(false); const { ms, d, t } = this; this.ms = 0;
    if (ms < 3000 || !d.ti) return;
    await agregarEscuchas([{ id: `w:${t}:${Math.random().toString(36).slice(2, 7)}`, t, d: Math.round(ms), dur: Math.round(dur || 0), ti: d.ti, ar: d.ar || '', al: d.al || '', f: d.f, via: 'escucha', ...(cuenta(ms, dur) ? {} : { s: 1 }) }]);
    emitir('escucha');
  }
}

export function barajar(lista, primero) {
  const r = lista.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  if (primero) { r.splice(r.indexOf(primero), 1); r.unshift(primero); }
  return r;
}

/** El azar que la gente pide: primero lo que hace más que no suena, sin repetir hasta dar casi toda la vuelta, y nunca dos seguidas del mismo artista si se puede. ultima(x) dice cuándo sonó. Pura. */
export function barajarBien(lista, primero, ultima, az = Math.random) {
  const mezcla_ = (l) => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }; const l = lista.filter((x) => x !== primero);
  const oidas = l.filter((x) => ultima(x) > 0).sort((a, b) => ultima(b) - ultima(a)).slice(0, Math.floor(l.length * 0.6)); const ya = new Set(oidas); const r = mezcla_(l.filter((x) => !ya.has(x))); oidas.reverse(); const tanda = Math.max(4, Math.ceil(oidas.length / 5)); for (let i = 0; i < oidas.length; i += tanda) r.push(...mezcla_(oidas.slice(i, i + tanda)));
  if (primero) r.unshift(primero); for (let i = 1; i < r.length; i++) { const choca = (x) => x.ar && (x.ar === r[i - 1].ar || x.ar === r[i - 2]?.ar); if (!choca(r[i])) continue; const j = r.findIndex((x, n) => n > i && n < i + 14 && !choca(x)); if (j > 0) r.splice(i, 0, r.splice(j, 1)[0]); } return r;
}
const ultimaDe = (p) => todasLasObras().get(obraDePista(p))?.ultima || 0; const alAzarR = (l, primero) => barajarBien(l, primero, ultimaDe);

let audio = null; let contador = null; let url = ''; let relojDormir = 0; let fallos = 0;
// El relevo es la canción que sigue, ya cargada: entra apenas termina la actual, sin leer nada en el medio.
let relevo = null; let preparando = false;
const marcar = (si) => { R.sonando = si; contador?.suena(si); if ('mediaSession' in navigator) navigator.mediaSession.playbackState = si ? 'playing' : 'paused'; emitir(); };
function crearAudio() {
  const a = new Audio(); a.preload = 'auto'; const mio = (f) => () => { if (a === audio) f(); };
  a.onplaying = mio(() => { fallos = 0; marcar(true); }); a.onpause = mio(() => { if (!a.ended) marcar(false); }); a.onwaiting = mio(() => contador?.suena(false));
  a.ontimeupdate = mio(() => { R.pos = a.currentTime * 1000; emitir('tiempo'); if (a.duration - a.currentTime < (FUNDE.si ? 60 : 25)) prepararRelevo(); if (FUNDE.si) vigilarFusion(); });
  a.ondurationchange = mio(() => { R.dur = Number.isFinite(a.duration) ? a.duration * 1000 : 0; emitir('tiempo'); });
  a.onended = mio(() => { if (R.dormir === -1) { R.dormir = 0; marcar(false); return; } avanzar(1, true); });
  a.onerror = mio(() => { if (!a.src || !actual()) return; R.error = 'Este archivo no se puede reproducir en el navegador.'; emitir('error'); if (++fallos < 4) avanzar(1, true); else { fallos = 0; R.sonando = false; emitir(); } });
  return a;
}
if (!ES_ANDROID && typeof Audio !== 'undefined') { audio = crearAudio(); addEventListener('pagehide', () => contador?.cerrar(R.dur)); }

/** La que sonaría sola al terminar esta. */
export function proxima() { if (S.ajustes.repetir === 'una') return actual(); return R.cola[R.i + 1] || (S.ajustes.repetir === 'todo' ? R.cola[0] : null) || null; }
function soltarRelevo() { if (!relevo) return; const r = relevo; relevo = null; r.a.removeAttribute('src'); URL.revokeObjectURL(r.url); }
async function prepararRelevo() {
  if (R.dormir === -1) return soltarRelevo(); const p = proxima(); if (p?.url || actual()?.url) return; if (preparando || relevo?.p === p) return; soltarRelevo(); if (!p || p.manejador) { if (!p || await p.manejador.queryPermission({ mode: 'read' }) !== 'granted') return; }
  preparando = true;
  try { const f = await archivoDe(p); const r = { p, a: crearAudio(), url: URL.createObjectURL(f) }; r.a.src = r.url; soltarRelevo(); relevo = r; ecualizar(r.a); emparejar(r.a, p, archivoDe); } catch { /* si no se puede, la canción se carga cuando le toque */ } finally { preparando = false; }
}

// ---- Dos canciones a la vez ----
let saliente = null; let citaF = 0; let vuelveF = 0; let volumenFijo = null;
function soltarSaliente() { clearTimeout(citaF); citaF = 0; clearInterval(vuelveF); if (!saliente) return; const s = saliente; saliente = null; clearInterval(s.r); s.a.pause(); s.a.removeAttribute('src'); if (s.url) URL.revokeObjectURL(s.url); if (audio && s.vb) audio.volume = s.vb; }
/** Mira cuánto falta para la mezcla y la cita en el momento exacto. */
function vigilarFusion() {
  if (citaF || saliente || !relevo || relevo.p !== proxima() || R.dormir === -1 || S.ajustes.repetir === 'una' || relevo.a.readyState < 3 || audio.paused) return; const pl = FUNDE.plan(actual(), relevo.p, R.dur); if (!pl?.dura) return; if (!pl.seca && volumenFijo === null) { const v = relevo.a.volume; relevo.a.volume = 0.5; volumenFijo = Math.abs(relevo.a.volume - 0.5) > 0.01; relevo.a.volume = v; } if (volumenFijo && !pl.seca) return; // el iPhone no deja mover el volumen desde la página
  const falta = (pl.sale - audio.currentTime * 1000) / (audio.playbackRate || 1); if (falta > 400) return; if (Math.abs(relevo.a.currentTime * 1000 - pl.entra) > 30) relevo.a.currentTime = pl.entra / 1000; citaF = setTimeout(() => { citaF = 0; fundirWeb(pl); }, Math.max(0, falta));
}
async function fundirWeb(pl) {
  const r = relevo; const viejo = audio; const queda = (viejo.duration - viejo.currentTime) * 1000 - 120; const dura = Math.min(pl.dura, queda); if (!r || r.p !== proxima() || viejo.paused || dura < (pl.seca ? 40 : 700)) return; const base = viejo.playbackRate || 1; const [va, vb] = [viejo.volume, r.a.volume]; if (!pl.seca) r.a.volume = 0; try { r.a.playbackRate = base * pl.ritmo; await r.a.play(); } catch { r.a.volume = vb; return; } if (relevo !== r || audio !== viejo) { r.a.pause(); return; }
  contador?.cerrar(R.dur); pedido++; relevo = null; audio = r.a; const vieja = url; url = r.url; R.i = R.cola.indexOf(r.p, R.i + 1) < 0 ? 0 : R.i + 1; contador = new Contador({ ti: r.p.ti, ar: r.p.ar, al: r.p.al, f: 'local' }); contador.suena(true); Object.assign(R, { pos: pl.entra, dur: (r.a.duration || 0) * 1000, error: '', sonando: true });
  const t0 = performance.now(); saliente = { a: viejo, url: vieja, vb, r: setInterval(() => { const q = Math.min(1, (performance.now() - t0) / dura); const x = (q * Math.PI) / 2; viejo.volume = va * Math.cos(x); if (!pl.seca) audio.volume = vb * Math.sin(x); if (q === 1) { soltarSaliente(); if (pl.ritmo !== 1) volverAlPaso(r.a, base * pl.ritmo, base); } }, 25) }; escucharPista(audio, r.p, archivoDe); sesion(r.p); emitir('pista');
}
/** Después de mezclar, la que entró vuelve a su velocidad de a poquito. */
function volverAlPaso(a, v, meta) { clearInterval(vuelveF); vuelveF = setInterval(() => { if (a !== audio) return clearInterval(vuelveF); v += Math.sign(meta - v) * Math.min(0.003, Math.abs(meta - v)); a.playbackRate = v; if (v === meta) clearInterval(vuelveF); }, 250); }
let antesDeVoz = null;
/** Baja la música mientras alguien habla encima. En Android lo hace el sistema. */
export function agachar(si) { if (ES_ANDROID || !audio) return; if (emisora?.atras && antesDeVoz === null) { const t = emisora.ctx.currentTime; emisora.mojado.gain.cancelScheduledValues(t); emisora.mojado.gain.setTargetAtTime(si ? 0.3 : 1, t, 0.08); return; } if (si && antesDeVoz === null && !saliente) { antesDeVoz = audio.volume; deslizar(audio, antesDeVoz * 0.3); } else if (!si && antesDeVoz !== null) { deslizar(audio, antesDeVoz); antesDeVoz = null; } }
/** El volumen cambia en un cuarto de segundo, sin saltos. */
let deslizaV = 0; function deslizar(a, meta) { clearInterval(deslizaV); const de = a.volume; let i = 0; deslizaV = setInterval(() => { if (saliente) return clearInterval(deslizaV); a.volume = de + (meta - de) * (++i / 8); if (i === 8) clearInterval(deslizaV); }, 32); }
export const refrescarSonido = () => { aplicarSonido(audio?.src ? audio : null, relevo?.a); if (!ES_ANDROID) { if (actual() && audio.src) { emparejar(audio, actual(), archivoDe); escucharPista(audio, actual(), archivoDe); } if (relevo) emparejar(relevo.a, relevo.p, archivoDe); } };

export async function archivoDe(p) {
  if (p.archivo) return p.archivo;
  if (p.manejador) {
    if (await p.manejador.queryPermission({ mode: 'read' }) !== 'granted' && await p.manejador.requestPermission({ mode: 'read' }) !== 'granted') throw new Error('Falta el permiso para leer la carpeta.');
    return p.manejador.getFile();
  }
  throw new Error('No se encontró el archivo.');
}

/** El archivo de cualquier pista, en la web o en el celular. */
export async function audioDe(p) {
  if (!ES_ANDROID) return archivoDe(p);
  const r = await fetch(`/sonido/${p.nid}`); if (!r.ok) throw new Error('No se pudo abrir uno de los archivos.'); return r.blob();
}

let pedido = 0;
async function cargarWeb() {
  const p = actual(); if (!p) return;
  const mio = ++pedido; soltarSaliente(); contador?.cerrar(R.dur); // sin esperar: guardar la cuenta no debe abrir un silencio
  R.radio = null; if (p.url) return tocarEmisora(p, mio); soltarEmisora();
  contador = new Contador({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); R.pos = 0; R.dur = p.dur || 0; R.error = '';
  if (!p.url && (S.ajustes.sonido.si || mezclaMovida())) aplicarSonido(audio);
  try {
    if (relevo?.p === p) {
      const r = relevo; const [viejo, vieja] = [audio, url]; relevo = null; audio = r.a; url = r.url; viejo.pause();
      if (Number.isFinite(audio.duration)) R.dur = audio.duration * 1000;
      sesion(p); emitir('pista'); escucharPista(audio, p, archivoDe);
      try { await audio.play(); viejo.removeAttribute('src'); if (vieja) URL.revokeObjectURL(vieja); return; } catch (e) {
        if (mio !== pedido) return; // Algunos navegadores solo dejan sonar al primer reproductor: se vuelve a él.
        URL.revokeObjectURL(r.url); audio = viejo; url = vieja; if (e.name === 'AbortError') return;
      }
    }
    const f = await archivoDe(p); if (mio !== pedido) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(f); audio.src = url; emparejar(audio, p, archivoDe); escucharPista(audio, p, archivoDe);
    sesion(p); emitir('pista'); await audio.play();
  } catch (e) { if (e.name === 'AbortError' || mio !== pedido) return; R.error = e.message; R.sonando = false; emitir('error'); }
}
/** La radio suena en un reproductor propio: así no pasa por el ecualizador, que el navegador no permite con sonido de otros sitios. */
let emisora = null; let suenaDesde = 0; const cerrarTiempo = (p) => { if (suenaDesde) window.dispatchEvent(new CustomEvent('lm-radio', { detail: { id: p.id, n: p.ti, ms: Date.now() - suenaDesde } })); suenaDesde = 0; };
function soltarEmisora() { if (!emisora) return; const e = emisora; emisora = null; cerrarTiempo(e.p); R.cargando = false; e.ctx?.close().catch(() => {}); e.a.pause(); e.a.removeAttribute('src'); e.a.load(); if (audio === e.a) audio = crearAudio(); }
/** Pide el sonido con permiso de verse: si la emisora lo da, las escenas se mueven con ella. */
async function tocarEmisora(p, mio) {
  soltarEmisora(); contador = null; audio.pause(); audio.removeAttribute('src'); if (url) { URL.revokeObjectURL(url); url = ''; } soltarRelevo(); Object.assign(R, { pos: 0, dur: 0, error: '', sonando: false, cargando: true });
  const a = new Audio(); a.ajeno = true; let abierta = true; a.crossOrigin = 'anonymous'; emisora = { a, p }; audio = a; const si = (f) => () => { if (emisora?.a === a) f(); };
  const quieta = () => { R.cargando = false; }; a.onplaying = si(() => { suenaDesde ||= Date.now(); if (emisora.ctx?.state === 'suspended') emisora.ctx.resume(); a.vueltas = 0; a.onended = si(() => a.onerror()); quieta(); marcar(true); emitir('pista'); }); a.onwaiting = si(() => { R.cargando = true; emitir('pista'); }); a.onpause = si(() => { emisora.ctx?.suspend(); cerrarTiempo(p); marcar(false); }); a.onerror = si(() => { if (abierta && !suenaDesde) { abierta = false; a.removeAttribute('crossorigin'); a.src = p.url; a.play().catch(() => {}); return; } if (suenaDesde || a.vueltas) { if ((a.vueltas = (a.vueltas || 0) + 1) < 30 && mio === pedido) { cerrarTiempo(p); R.cargando = true; emitir('pista'); setTimeout(si(() => { a.src = p.url; a.play().catch(() => {}); }), Math.min(20000, 1000 * a.vueltas)); return; } } quieta(); R.error = 'Esta emisora no respondió. Prueba otra.'; cerrarTiempo(p); R.sonando = false; emitir('error'); });
  a.src = p.url; sesion(p); emitir('pista'); try { await a.play(); } catch (e) { if (mio === pedido && e.name !== 'AbortError' && e.name !== 'NotSupportedError' && !R.error) { quieta(); R.error = 'Esta emisora no respondió. Prueba otra.'; emitir('error'); } }
}
const ATRAS = 2.4; // segundos
/** Corre en el hilo del sonido: cuarenta veces por segundo mide 16 niveles, de lo grave a lo agudo, y dice de qué momento son. */
function enElSonido() {
  /* global sampleRate, currentTime, registerProcessor, AudioWorkletProcessor */
  const N = 1024; const paso = Math.round(sampleRate / 40); const w = Float32Array.from({ length: N }, (_, i) => 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / N) + 0.08 * Math.cos((4 * Math.PI * i) / N)); const de = new Int8Array(N / 2).fill(-1); const m = new Uint16Array(16); for (let k = 1; k < N / 2; k++) { const b = Math.max(0, Math.floor((Math.log((k * sampleRate) / N / 40) / Math.log(400)) * 16)); if (b < 16) { de[k] = b; m[b]++; } }
  const medir = (re, im) => { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const x = re[i]; re[i] = re[j]; re[j] = x; } } for (let l = 2; l <= N; l <<= 1) { const h = l >> 1; for (let k = 0; k < h; k++) { const a = (-2 * Math.PI * k) / l; const c = Math.cos(a); const s = Math.sin(a); for (let i = k; i < N; i += l) { const p = re[i + h] * c - im[i + h] * s; const q = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - p; im[i + h] = im[i] - q; re[i] += p; im[i] += q; } } } };
  registerProcessor('lm-oye', class extends AudioWorkletProcessor {
    constructor() { super(); this.x = new Float32Array(N); this.i = 0; this.n = 0; this.s = new Float32Array(N / 2); this.vive = true; this.port.onmessage = () => { this.vive = false; }; }
    process([e]) {
      if (!e.length) return this.vive; const n = e[0].length; for (let i = 0; i < n; i++) { this.x[this.i] = e.length > 1 ? (e[0][i] + e[1][i]) / 2 : e[0][i]; this.i = (this.i + 1) % N; } this.n += n; if (this.n < paso) return this.vive; this.n -= paso;
      const re = new Float32Array(N); const im = new Float32Array(N); for (let i = 0; i < N; i++) re[i] = this.x[(this.i + i) % N] * w[i]; medir(re, im); const r = new Float32Array(16); for (let k = 1; k < N / 2; k++) { const v = this.s[k] = this.s[k] * 0.3 + (Math.hypot(re[k], im[k]) / N) * 0.7; if (de[k] >= 0) r[de[k]] += Math.max(0, (255 / 70) * (20 * Math.log10(v + 1e-12) + 100)); }
      this.port.postMessage({ t: currentTime + (n - N / 2) / sampleRate, b: Array.from(r, (v, b) => (m[b] ? (v / m[b] / 255) * (70 + b * 5) : b ? r[b - 1] / 2.55 : 0)) }); return this.vive;
    }
  });
}
/** Los niveles de la emisora en la web, cuando ella deja leer su sonido. luego(t, niveles): t es la hora en que ese pedazo se oye. Devuelve cómo soltarlos, o null. */
export function oirEmisora(luego) {
  const e = emisora; if (!e || !e.a.crossOrigin) return null; try { if (!e.an) { const C = window.AudioContext || window.webkitAudioContext; e.ctx = new C(); e.an = e.ctx.createAnalyser(); e.an.fftSize = 1024; e.an.smoothingTimeConstant = 0.3; e.an.maxDecibels = -10; // una emisora fuerte pasa de lo que el medidor trae puesto y el bombo se perdería
      const f = e.fuente = e.ctx.createMediaElementSource(e.a); f.connect(e.an); e.seco = e.ctx.createGain(); e.mojado = e.ctx.createGain(); e.mojado.gain.value = 0; const z = e.ctx.createDelay(3); z.delayTime.value = ATRAS; f.connect(e.seco); f.connect(z); z.connect(e.mojado); e.seco.connect(e.ctx.destination); e.mojado.connect(e.ctx.destination); e.lleno = e.ctx.currentTime + ATRAS + 0.1; } if (e.ctx.state !== 'running') e.ctx.resume(); } catch { return null; }
  // Lo mejor es medir en el hilo del sonido, que no se atrasa aunque la pantalla vaya apurada. Si el navegador no puede, se mide aquí.
  const oye = (t, l) => { if (emisora === e && !e.a.paused) luego(t + (e.atras ? ATRAS * 1000 : 0), l); }; const cuando = (ct) => { const s = e.ctx.getOutputTimestamp?.(); return s?.performanceTime > 0 && s.contextTime > 0 ? s.performanceTime + (ct - s.contextTime) * 1000 : performance.now() + (ct - e.ctx.currentTime + (e.ctx.outputLatency || 0)) * 1000; };
  const d = new Uint8Array(e.an.frequencyBinCount); const hz = e.ctx.sampleRate; let r = setInterval(() => { if (emisora !== e || e.a.paused) return; e.an.getByteFrequencyData(d); const s = new Float32Array(16); const m = new Uint16Array(16); for (let k = 1; k < d.length; k++) { const b = Math.max(0, Math.floor((Math.log((k * hz) / 1024 / 40) / Math.log(400)) * 16)); if (b < 16) { s[b] += d[k]; m[b]++; } } oye(cuando(e.ctx.currentTime - 512 / hz), Array.from(s, (v, b) => (m[b] ? (v / m[b] / 198) * (70 + b * 5) : b ? s[b - 1] / 2 : 0))); }, 25);
  let nodo = null; let fuera = false; if (e.ctx.audioWorklet) { const u = URL.createObjectURL(new Blob([`(${enElSonido})()`], { type: 'text/javascript' })); e.ctx.audioWorklet.addModule(u).then(() => { if (fuera || emisora !== e) return; nodo = new AudioWorkletNode(e.ctx, 'lm-oye', { numberOfOutputs: 0 }); nodo.port.onmessage = ({ data }) => { clearInterval(r); r = 0; oye(cuando(data.t), data.b); }; e.fuente.connect(nodo); }).catch(() => {}).finally(() => URL.revokeObjectURL(u)); }
  return () => { fuera = true; clearInterval(r); if (nodo) { nodo.port.onmessage = null; e.fuente.disconnect(nodo); nodo.port.postMessage('fin'); } };
}
/** Para jugar hay que oír antes: la emisora se devuelve dos segundos y pico, como quien echa el disco atrás, y desde ahí la app va por delante. Si sale bien, queda así hasta cambiar de emisora. */
export function devolverEmisora() {
  const e = emisora; if (!e?.mojado || e.atras) return !!e?.atras; const falta = Math.max(0, e.lleno - e.ctx.currentTime); setTimeout(() => { if (emisora !== e || e.atras) return; const t = e.ctx.currentTime; e.seco.gain.setValueAtTime(1, t); e.seco.gain.linearRampToValueAtTime(0, t + 0.09); e.mojado.gain.setValueAtTime(0, t); e.mojado.gain.linearRampToValueAtTime(1, t + 0.09); e.atras = true; }, falta * 1000); return true;
}
function sesion(p) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: p.ti, artist: p.ar, album: p.al, artwork: p.arte ? [{ src: URL.createObjectURL(p.arte) }] : [] });
  const h = { play: alternar, pause: alternar, previoustrack: () => avanzar(-1), nexttrack: () => avanzar(1), seekto: (e) => buscar(e.seekTime * 1000) };
  for (const [k, f] of Object.entries(h)) try { navigator.mediaSession.setActionHandler(k, f); } catch { /* acción no disponible */ }
}

const mandar = (o, x = {}) => window.LMAndroid.orden(JSON.stringify({ o, ...x }));
const paraOido = (p) => { const x = GENERO.de(p); return { ...(x.familia ? { fam: x.familia } : {}), ...(x.viejo ? { viejo: true } : {}), ...(x.vivo ? { vivo: true } : {}) }; };
export const paraNativo = (p) => (p.url ? { id: p.id, url: p.url, url2: p.url2 || '', c: p.c, lat: p.lat, lon: p.lon, tags: p.tags, ti: p.ti, ar: p.ar, al: '', arte: p.icono || '' } : { id: p.nid, ti: p.ti, ar: p.ar, al: p.al, dur: p.dur, ...paraOido(p) });

export function tocar(lista, i = 0, azar = S.ajustes.azar) {
  if (!lista.length) return;
  const primero = lista[i]; if (primero.url) azar = false;
  // Lo vetado no entra solo; si es la que se escogió, sí.
  if (!primero.url && lista.length > 1 && Object.keys(S.ajustes.vetos || {}).length) lista = lista.filter((p) => p === primero || !vetada(obraDePista(p)));
  R.cola = azar ? alAzarR(lista, primero) : lista.slice(); R.i = azar ? 0 : lista.indexOf(primero);
  window.dispatchEvent(new Event('lm-toca-local'));
  if (ES_ANDROID) { mandar('cola', { cola: R.cola.map(paraNativo), i: R.i, repetir: S.ajustes.repetir }); emitir('pista'); } else cargarWeb();
}
export function alternar() {
  if (!actual()) return;
  if (ES_ANDROID) return mandar('alternar');
  if (!actual().url && (S.ajustes.sonido.si || mezclaMovida())) aplicarSonido(audio.src ? audio : null);
  if (actual().url) { if (R.sonando) { audio.pause(); return; } return cargarWeb(); }
  if (audio.paused) { window.dispatchEvent(new Event('lm-toca-local')); audio.src ? audio.play().catch(() => {}) : cargarWeb(); } else { soltarSaliente(); audio.pause(); }
}
export const pausar = () => { if (R.sonando) alternar(); };
export function avanzar(n, solo = false) {
  if (!R.cola.length) return;
  if (ES_ANDROID) return mandar(n > 0 ? 'siguiente' : 'anterior');
  if (solo && S.ajustes.repetir === 'una' && !R.error) return cargarWeb();
  if (n < 0 && R.pos > 4000) return buscar(0);
  let j = R.i + n;
  if (j >= R.cola.length) { if (solo && S.ajustes.repetir !== 'todo') { contador?.cerrar(R.dur); contador = null; R.sonando = false; pedido++; audio.removeAttribute('src'); R.pos = 0; emitir(); emitir('fin'); return; } j = 0; }
  R.i = j < 0 ? R.cola.length - 1 : j; cargarWeb();
}
export function buscar(ms) { if (actual()?.url) return; R.pos = ms; if (ES_ANDROID) mandar('buscar', { ms: Math.round(ms) }); else if (audio.src) { soltarSaliente(); audio.currentTime = ms / 1000; } emitir('tiempo'); }
export function irA(i) { if (!R.cola[i]) return; if (ES_ANDROID) mandar('ir', { i }); else { R.i = i; cargarWeb(); } }
export function ponerDespues(p) { if (!R.cola.length) return tocar([p]); R.cola.splice(R.i + 1, 0, p); if (ES_ANDROID) mandar('insertar', { p: paraNativo(p), i: R.i + 1 }); emitir('cola'); }
export function ponerAlFinal(p) { if (!R.cola.length) return tocar([p]); R.cola.push(p); cambiarCola(); }
/** Cambia lo que sigue sin tocar lo que suena. */
function cambiarCola() { if (ES_ANDROID) mandar('reordenar', { cola: R.cola.map(paraNativo), i: R.i }); emitir('cola'); }
export function quitarDeCola(i) { if (i <= R.i || !R.cola[i]) return; R.cola.splice(i, 1); cambiarCola(); }
export function subirEnCola(i) { if (i <= R.i + 1 || !R.cola[i]) return; [R.cola[i - 1], R.cola[i]] = [R.cola[i], R.cola[i - 1]]; cambiarCola(); }
/** Pone lo que sigue de una vez, sin tocar lo que suena. */
export function fijarCola(l) { const a = R.cola.slice(R.i + 1); if (a.length === l.length && a.every((x, i) => x === l[i])) return false; R.cola = [...R.cola.slice(0, R.i + 1), ...l]; cambiarCola(); return true; }
export function vaciarCola() { R.cola.length = R.i + 1; cambiarCola(); }
export function cambiarRepetir() { const m = ['no', 'todo', 'una']; S.ajustes.repetir = m[(m.indexOf(S.ajustes.repetir) + 1) % 3]; guardarAjustes(); if (ES_ANDROID) mandar('repetir', { modo: S.ajustes.repetir }); emitir(); }
export function cambiarAzar() {
  S.ajustes.azar = !S.ajustes.azar; guardarAjustes();
  const p = actual();
  if (p && S.ajustes.azar) { const resto = alAzarR(R.cola.slice(R.i + 1)); R.cola = [...R.cola.slice(0, R.i + 1), ...resto]; if (ES_ANDROID) mandar('reordenar', { cola: R.cola.map(paraNativo), i: R.i }); }
  emitir('cola');
}
/** Minutos; 0 es no apagar y −1, al terminar esta canción. */
export function dormirEn(min) {
  R.dormir = min > 0 ? Date.now() + min * 60000 : min;
  if (ES_ANDROID) mandar('dormir', { min }); else { clearTimeout(relojDormir); if (min > 0) relojDormir = setTimeout(() => { R.dormir = 0; pausar(); }, min * 60000); }
  emitir();
}
/** Al despertar, en la web, el sonido sube de a poco. */
export function subirPoco(min) { if (ES_ANDROID || !audio || !min) return; const a = audio; const fin = a.volume || 1; const t0 = Date.now(); a.volume = 0.05; const r = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / (min * 60000)); if (a !== audio || k >= 1) clearInterval(r); a.volume = Math.min(1, 0.05 + (fin - 0.05) * k); }, 500); }
let marca = 0;
/** Posición fina, en milisegundos: entre un aviso y otro del servicio se calcula con el reloj. */
/** Cambió el nombre de lo que pone la emisora. */
export const avisarRadio = () => emitir('pista');
let ritmoReal = 1; const alReloj = () => (actual()?.url ? R.pos : Math.min(R.dur || Infinity, R.pos + (R.sonando && !R.cargando ? (performance.now() - marca) * ritmoReal : 0)));
export const posAhora = () => (ES_ANDROID ? alReloj() : (audio?.currentTime || 0) * 1000);
/** El servicio dice por dónde va de verdad. Una diferencia chiquita se corrige de a poco para que la letra no salte. */
/** Lo que tardó el aviso en llegar del servicio a la página: sin sumarlo, todo se ve tarde. */
const viajo = (e) => (e.t && !e.radio ? Math.max(0, Math.min(400, Date.now() - e.t)) * (e.ritmo || 1) : 0);
/** Un reloj que no salta: entre aviso y aviso corre a la velocidad de la canción y se corrige de a poco. Solo brinca si la persona adelantó o devolvió. */
export function crearReloj() { let p = null; let t = 0; return (real, ahora, suena = true, ritmo = 1) => { if (p === null || !suena) p = real; else { const va = p + Math.min(250, ahora - t) * ritmo; const d = real - va; p = Math.abs(d) > 220 ? real : Math.max(p, va + d * 0.08); } t = ahora; return p; }; }
export const ritmoAhora = () => (ES_ANDROID ? ritmoReal : audio?.playbackRate || 1);
export function posNativa(e) { if (e.i !== R.i || !R.sonando) return; ritmoReal = e.ritmo || 1; const d = e.pos + viajo(e) - alReloj(); R.pos = alReloj() + (Math.abs(d) < 120 ? d * 0.4 : d); marca = performance.now(); }
/** El servicio nativo avisa su estado; la cola puede venir de una sesión anterior de la pantalla. */
export function desdeNativo(e) {
  const acabo_ = R.sonando && !e.sonando && R.i === R.cola.length - 1 && R.dur > 0 && R.pos > R.dur - 2500 && !actual()?.url;
  const antes = actual()?.id; const huella = () => [R.radio?.ti, R.cargando].join(); const era = huella(); const mal = R.error;
  if (e.cola) { const m = new Map(S.pistas.map((p) => [String(p.nid), p])); R.cola = e.cola.map((c) => (c.url ? { ...c } : m.get(String(c.id)) || { ...c, id: `a${c.id}`, nid: c.id })); }
  Object.assign(R, { i: e.i, sonando: e.sonando, pos: e.pos + (e.sonando ? viajo(e) : 0), dur: e.dur, dormir: e.dormir || 0, error: e.error || '', radio: e.radio ? { ...e.radio, t0: performance.now() - (e.radio.va || 0) } : null, cargando: !!(e.cargando && e.radio) }); ritmoReal = e.ritmo || 1;
  marca = performance.now();
  emitir(R.error && R.error !== mal ? 'error' : antes !== actual()?.id || era !== huella() || mal !== R.error || e.cola ? 'pista' : 'estado'); if (acabo_) emitir('fin');
}
if (ES_ANDROID) setInterval(() => { if (R.sonando && !document.hidden) { R.pos = alReloj(); marca = performance.now(); emitir('tiempo'); } }, 500);

export async function agregarPistas(entradas, leer, progreso) {
  const ya = new Set(S.pistas.map((p) => p.id)); let n = 0;
  const nuevas = [];
  for (const { f, manejador } of entradas) {
    progreso?.(++n, entradas.length);
    const id = `w:${f.name}:${f.size}`; if (ya.has(id)) continue; ya.add(id);
    const e = await leer(f);
    nuevas.push({ id, ti: e.ti || f.name.replace(/\.[^.]+$/, ''), ar: e.ar || '', al: e.al || '', a: +String(e.a || '').slice(0, 4) || 0, fn: f.name, ...(e.ge ? { ge: String(e.ge).slice(0, 80) } : {}), arte: e.arte || null, dur: 0, ...(manejador ? { manejador } : { archivo: f }) });
    if (nuevas.length >= 25) { const lote = nuevas.splice(0); await db.guardarVarias('pistas', lote); S.pistas = S.pistas.concat(lote); }
  }
  if (nuevas.length) { await db.guardarVarias('pistas', nuevas); S.pistas = S.pistas.concat(nuevas); }
  return n;
}
