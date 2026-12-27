// La mesa: dos platos que suenan a la vez, se igualan por sus golpes y se mezclan. Aquí vive el sonido; lo que se ve está en dj.js.
import { decodificar } from './pulso.js';
import { medirAparte } from './medida.js';
import { partesDe } from './viaje.js';
import { bpmEn, casan, encaje, golpeEn, pulsoEn } from './golpe.js';
import { TARDA_TONO, nodoHilo, tardaCapas } from './altura.js';

export const MESA = { c: null, lados: [null, null], cruce: 0, sola: false, mezclando: null, graba: null, caja: [], hilos: null, con: false, fijo: false, relevo: false, aviso() {}, cambio() {} };
const HZ_MESA = 44100; const APAGA = -42; let latido_ = 0;
const ahoraM = () => MESA.c.currentTime; const suaveM = (p, v, s = 0.015) => { const t = ahoraM(); p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s); };

/** Abre la mesa la primera vez que se usa: el navegador solo deja sonar después de un toque. */
export function abrirMesa() {
  if (MESA.c) { if (MESA.c.state === 'suspended') MESA.c.resume(); return MESA.c; } const Ctx = window.AudioContext || window.webkitAudioContext; let c; try { c = new Ctx({ sampleRate: HZ_MESA, latencyHint: 'interactive' }); } catch { c = new Ctx(); } MESA.c = c;
  const suma = c.createGain(); suma.gain.value = 0.85; const tope = c.createDynamicsCompressor(); tope.threshold.value = -5; tope.knee.value = 4; tope.ratio.value = 14; tope.attack.value = 0.003; tope.release.value = 0.12; suma.connect(tope); tope.connect(c.destination); MESA.suma = suma; MESA.tope = tope; MESA.vias = [viaDe(c, suma), viaDe(c, suma)]; ponerCruce(MESA.cruce); latido_ = setInterval(latidoMesa, 100); return c;
}
function viaDe(c, suma) {
  const f = (tipo, hz, q = 0.7) => { const x = c.createBiquadFilter(); x.type = tipo; x.frequency.value = hz; x.Q.value = q; return x; }; const v = { entra: c.createGain(), bajos: f('lowshelf', 220), medios: f('peaking', 1100, 0.75), agudos: f('highshelf', 3600), lp: f('lowpass', 20000, 0.9), hp: f('highpass', 12, 0.9), corta: c.createGain(), fade: c.createGain(), manda: c.createGain(), eco: c.createDelay(3), vuelve: c.createGain(), eq: [0, 0, 0], filtro: 0, g: [1, 1, 1, 1], t: 0 };
  let u = v.entra; for (const k of ['bajos', 'medios', 'agudos', 'lp', 'hp', 'corta', 'fade']) { u.connect(v[k]); u = v[k]; } v.fade.connect(suma); v.manda.gain.value = 0; v.vuelve.gain.value = 0.58; v.fade.connect(v.manda); v.manda.connect(v.eco); v.eco.connect(v.vuelve); v.vuelve.connect(v.eco); v.eco.connect(suma); return v;
}
export function cerrarMesa() { if (!MESA.c) return; if (MESA.graba) pararGrabar(); clearInterval(latido_); for (const l of MESA.lados) if (l) pararLado(l); MESA.c.close().catch(() => {}); Object.assign(MESA, { c: null, lados: [null, null], cruce: 0, sola: false, mezclando: null, vias: null, hilos: null, con: false }); }

// ---- El tono y las capas de cada plato ----
/** Los dos platos pasan por un hilo igual, para que se demoren lo mismo. Solo se arma si alguien lo pide. */
async function abrirHilos() { const c = abrirMesa(); MESA.hilos ||= (async () => { const l = [await nodoHilo(c), await nodoHilo(c)]; if (MESA.c !== c) return false; l.forEach((n, i) => { const v = MESA.vias[i]; v.hilo = n; v.entra.disconnect(); v.entra.connect(n); n.connect(v.bajos); }); return true; })().catch(() => { MESA.hilos = null; return false; }); return MESA.hilos; }
const semitonosDe = (i) => { const l = MESA.lados[i]; return MESA.vias[i].t + (MESA.fijo && l ? -12 * Math.log2(l.rate) : 0); };
function mandarHilo(i, suave = true) { const v = MESA.vias?.[i]; if (!v?.hilo) return; const t = semitonosDe(i); if (!suave || Math.abs(t - (v.mandado ?? 9)) > 0.02) { v.mandado = t; v.hilo.port.postMessage({ t }); } }
/** Cuánto se demora el sonido en pasar por el hilo, en segundos: con eso las ondas se dibujan donde se oyen. */
export const tardaMesa = () => (MESA.vias?.[0].hilo ? TARDA_TONO + (MESA.con ? tardaCapas(MESA.c.sampleRate) : 0) : 0);
/** Prende o calla capas de un plato: [voz, batería, bajo, lo demás], de 0 a 1. */
export async function ponerCapas(i, g) { if (!(await abrirHilos())) return false; MESA.vias[i].g = g; MESA.con = true; for (const k of [0, 1]) MESA.vias[k].hilo.port.postMessage({ g: MESA.vias[k].g, con: true }); return true; }
/** Sube o baja el tono de un plato, en semitonos, sin cambiarle la velocidad. */
export async function ponerTono(i, t) { if (!(await abrirHilos())) return false; MESA.vias[i].t = t; mandarHilo(i, false); return true; }
export async function fijarTono(si) { if (si && !(await abrirHilos())) return false; MESA.fijo = si; mandarHilo(0, false); mandarHilo(1, false); return true; }
/** El tono con que suena de verdad. */
export const tonoAhora = (l) => (l?.tono ? { ...l.tono, i: (((l.tono.i + Math.round(MESA.vias?.[l.i]?.t || 0)) % 12) + 12) % 12 } : null);
/** Los semitonos que hay que mover b para que case con a: el camino más corto. Si con tres no casa del todo, lo que más se acerque. Pura. */
export function semitonosPara(a, b) { if (!a || !b) return 0; const c = (s) => casan(a, { ...b, i: (((b.i + s) % 12) + 12) % 12 }); const l = [0, -1, 1, -2, 2, -3, 3]; return l.find((s) => c(s) === 2) ?? l.find((s) => c(s) === 1) ?? 0; }
/** La voz de un plato sobre la música del otro, a la misma velocidad y en tonos que casan. Devuelve qué faltó, o ''. */
export async function cruzarVoces(i) {
  const l = MESA.lados[i]; const o = MESA.lados[1 - i]; if (!l?.listo || !o?.listo) return 'falta'; if (!puedenIr(l, o)) return 'golpe'; if (!(await ponerCapas(i, [1, 0, 0, 0]))) return 'hilo'; await ponerCapas(1 - i, [0, 1, 1, 1]); await ponerTono(i, MESA.vias[i].t + semitonosPara(tonoAhora(o), tonoAhora(l))); for (const k of [0, 1]) { ponerFiltro(k, 0); for (const b of [0, 1, 2]) ponerEq(k, b, 0); } if (!o.suena) sonarLado(o, posLado(o)); igualar(l, true); if (!l.suena) tocarLado(l); ponerCruce(0); return '';
}

/** Mide un sonido ya abierto: golpes, tono, fuerza y los momentos que valen la pena. */
export async function estudiar(b, conocido = null) {
  const { rms, r, medida, tono: hallado } = await medirAparte('mesa', b); if (conocido) { const p = 60 / conocido.bpm; Object.assign(r, { bpm: conocido.bpm, firme: true, uno: 0, golpes: Array.from({ length: Math.floor((b.duration - conocido.de) / p) }, (_, i) => conocido.de + i * p) }); } const tono = conocido?.tono || hallado;
  return { rms, r, tono, momentos: momentosDe(r, b.duration < 1000 ? partesDe(medida) : [], b.duration) };
}
/** Cuatro marcas para empezar: el primer compás y los cambios más fuertes, siempre en un golpe. Pura. */
export function momentosDe(r, partes, dura) {
  const alGolpe = (t) => { if (!r.bpm) return t; const { i, f } = pulsoEn(r, t); let k = i + (f > 0.5 ? 1 : 0); while ((((k - r.uno) % 4) + 4) % 4) k++; return Math.max(0, golpeEn(r, k)); }; const l = [alGolpe(0)]; const cambios = partes.slice(1).map((x, i) => ({ t: x.de / 1000, v: x.f - partes[i].f })).sort((a, b) => b.v - a.v); for (const x of cambios) { const t = alGolpe(x.t); if (l.length < 4 && t < dura - 8 && l.every((y) => Math.abs(y - t) > 6)) l.push(t); } return l.sort((a, b) => a - b);
}
const sabidas = new Map();
export const sabido = (id) => sabidas.get(id);
export const recordarSabido = (id, x) => sabidas.set(id, x);
export const recordarMarcas = (l) => sabidas.set(l.que.id, { ...sabidas.get(l.que.id), marcas: [...l.marcas] });
/** Pone un sonido en un plato. que: { id, ti, ar, k, pista } o { …, hacer(): AudioBuffer, conocido }. */
export async function cargarLado(i, que) {
  abrirMesa(); const viejo = MESA.lados[i]; if (viejo) { pararLado(viejo); viejo.b = null; } const l = MESA.lados[i] = { i, que, listo: false, suena: false, pos0: 0, t0: 0, rate: 1, pegado: false, lazo: null, marcas: [null, null, null, null], fuerza: 1, efectos: {}, mano: null }; soltarEfectos(i); MESA.cambio();
  const b = que.pista ? await decodificar(que.pista, HZ_MESA) : await que.hacer(); if (MESA.lados[i] !== l) return null; const x = await estudiar(b, que.conocido); if (MESA.lados[i] !== l) return null;
  Object.assign(l, { b, r: x.r, tono: x.tono, nivel: Math.min(2.5, 0.16 / x.rms), marcas: [0, 1, 2, 3].map((k) => x.momentos[k] ?? null), pos0: x.momentos[0] || 0, listo: true }); const antes = sabidas.get(que.id); if (antes?.marcas) l.marcas = [...antes.marcas]; sabidas.set(que.id, { ...antes, bpm: x.r.bpm, tono: x.tono }); MESA.vias[i].entra.gain.value = l.nivel * l.fuerza; const o = otroDe(l); if (o?.listo && o.r.bpm && l.r.bpm) igualar(l, true); MESA.cambio(); return l;
}
const otroDe = (l) => MESA.lados[1 - l.i];
/** Dónde va la aguja, en segundos de la canción. */
export function posLado(l) { if (!l?.b) return 0; if (l.mano) return l.mano.pos; if (!l.suena) return l.pos0; let p = l.pos0 + Math.max(0, ahoraM() - l.t0) * l.rate; if (l.lazo && p >= l.lazo.a) p = l.lazo.de + ((p - l.lazo.de) % (l.lazo.a - l.lazo.de)); return Math.min(p, l.b.duration); }
function pararLado(l) { const s = l.src; l.src = null; l.suena = false; if (!s) return; s.s.onended = null; const t = ahoraM(); s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, 0.004); s.s.stop(t + 0.03); }
function sonarLado(l, pos, cuando = 0) {
  const estaba = l.suena; pararLado(l); const c = MESA.c; const t = Math.max(c.currentTime + (estaba ? 0 : 0.01), cuando); const s = c.createBufferSource(); const g = c.createGain(); s.buffer = l.b; s.playbackRate.value = l.rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.006); s.connect(g); g.connect(MESA.vias[l.i].entra); const p = Math.max(0, Math.min(pos, l.b.duration - 0.02)); if (l.lazo) { if (p < l.lazo.a) Object.assign(s, { loop: true, loopStart: l.lazo.de, loopEnd: l.lazo.a }); else l.lazo = null; }
  s.start(t, p); l.src = { s, g }; l.pos0 = p; l.t0 = t; l.suena = true; s.onended = () => { if (l.src?.s === s) { l.src = null; l.suena = false; l.pos0 = l.marcas[0] || 0; MESA.cambio(); } };
}
function ponerRitmo(l, rate) { if (Math.abs(rate - l.rate) < 1e-6) return; const p = posLado(l); l.pos0 = p; l.t0 = Math.max(l.t0, ahoraM()); l.rate = rate; if (l.src) { l.src.s.playbackRate.cancelScheduledValues(ahoraM()); l.src.s.playbackRate.setValueAtTime(rate, ahoraM()); } if (MESA.fijo) mandarHilo(l.i); }
/** La velocidad a mano, en porcentaje sobre la original. Al moverla, el plato deja de seguir al otro. */
export function velocidad(l, por) { l.pegado = false; ponerRitmo(l, 1 + por / 100); const o = otroDe(l); if (o?.pegado) seguir(o, true); }
export const bpmAhora = (l) => (l?.r?.bpm ? bpmEn(l.r, posLado(l)) * l.rate : 0);
/** Cuánto se adelanta l frente a su compañero, en segundos reales; positivo si va adelante. Solo cuenta la fracción del golpe. */
function desfase(l, o) { const pl = posLado(l); const po = posLado(o); const a = pulsoEn(l.r, pl); const b = pulsoEn(o.r, po); const dl = 60 / bpmAhora(l); const do_ = 60 / bpmAhora(o); const d = Math.min(dl, do_); const mia = (a.f * dl) % d; const suya = (b.f * do_) % d; let e = mia - suya; if (e > d / 2) e -= d; if (e < -d / 2) e += d; return e; }
const puedenIr = (l, o) => !!(l?.listo && o?.listo && l.r.bpm && o.r.bpm);
function seguir(l, salta) {
  const o = otroDe(l); if (!puedenIr(l, o)) return; const base = encaje(bpmAhora(o), bpmEn(l.r, posLado(l))); if (!l.suena || !o.suena || l.mano || o.mano) { ponerRitmo(l, base); return; }
  if (salta) { ponerRitmo(l, base); const e = desfase(l, o); if (Math.abs(e) > 0.004) { if (l.lazo) l.lazo = null; sonarLado(l, posLado(l) - e * l.rate); } return; } const e = desfase(l, o); ponerRitmo(l, Math.abs(e) < 0.005 ? base : base * (1 - Math.max(-0.03, Math.min(0.03, e * 0.6))));
}
/** Pone un plato a la velocidad del otro y golpe con golpe. Devuelve cuánto hubo que cambiarlo, o null si no se puede. */
export function igualar(l, si = !l.pegado) { const o = otroDe(l); if (!si) { l.pegado = false; return l.rate; } if (!puedenIr(l, o)) return null; if (o.pegado) o.pegado = false; l.pegado = true; seguir(l, true); return l.rate; }
/** Suena o para. Si el otro plato suena y van igualados, entra justo en su próximo golpe. */
export function tocarLado(l, pos = posLado(l)) { if (!l?.listo) return; if (l.suena) { l.pos0 = posLado(l); pararLado(l); return; } const o = otroDe(l); if (l.pegado && puedenIr(l, o) && o.suena) return entrarA(l, pos, 1); sonarLado(l, pos); }
/** Arranca en el próximo golpe (cada=1) o compás (cada=4) del otro plato. Devuelve cuándo. */
function entrarA(l, pos, cada) { const o = otroDe(l); const p = posLado(o); let { i } = pulsoEn(o.r, p + 0.04 * o.rate); i++; while (cada > 1 && (((i - o.r.uno) % cada) + cada) % cada) i++; const cuando = ahoraM() + (golpeEn(o.r, i) - p) / o.rate; ponerRitmo(l, encaje(bpmAhora(o), bpmEn(l.r, pos))); const a = pulsoEn(l.r, pos); const k = a.i + (a.f > 0.5 ? 1 : 0); sonarLado(l, Math.max(0, golpeEn(l.r, k)), cuando); return cuando; }
export function irLado(l, pos) { if (!l?.listo) return; l.lazo = null; if (l.suena) { sonarLado(l, pos); if (l.pegado) seguir(l, true); } else l.pos0 = Math.max(0, Math.min(pos, l.b.duration - 0.05)); }

// ---- Vueltas y marcas ----
/** Repite n golpes desde el más cercano. Volver a tocar el mismo tamaño suelta la vuelta; otro tamaño la cambia sin moverla. */
export function vuelta(l, n) {
  if (!l?.listo) return; if (l.lazo?.n === n) { l.pos0 = posLado(l); l.t0 = Math.max(l.t0, ahoraM()); l.lazo = null; if (l.src) l.src.s.loop = false; return; } const p = posLado(l); let de; if (l.lazo) de = l.lazo.de; else if (l.r.bpm) { const { i, f } = pulsoEn(l.r, p); de = Math.max(0, golpeEn(l.r, f > 0.85 ? i + 1 : i)); } else de = p; const pulso = l.r.bpm ? 60 / bpmEn(l.r, p) : 0.5; const a = Math.min(l.b.duration, l.r.bpm ? golpeEn(l.r, pulsoEn(l.r, de + 0.002).i + n) : de + pulso * n); if (a - de < 0.03) return;
  l.pos0 = p; l.t0 = Math.max(l.t0, ahoraM()); l.lazo = { de, a, n }; if (l.src) { if (p >= a) sonarLado(l, de + ((p - de) % (a - de))); else Object.assign(l.src.s, { loopStart: de, loopEnd: a, loop: true }); }
}
/** Sin marca, la pone en el golpe de ahora; con marca, salta a ella sin perder el paso. */
export function marcaMesa(l, k) { if (!l?.listo) return ''; if (l.marcas[k] == null) { const p = posLado(l); const { i, f } = l.r.bpm ? pulsoEn(l.r, p) : { i: 0, f: 0 }; l.marcas[k] = l.r.bpm ? Math.max(0, golpeEn(l.r, f > 0.5 ? i + 1 : i)) : p; return 'puesta'; } const t = l.marcas[k]; if (!l.suena) { l.pos0 = t; tocarLado(l, t); return 'salta'; } const { f } = l.r.bpm ? pulsoEn(l.r, posLado(l)) : { f: 0 }; l.lazo = null; sonarLado(l, l.r.bpm ? t + f * (60 / bpmEn(l.r, t)) - (f > 0.6 ? 60 / bpmEn(l.r, t) : 0) : t); if (l.pegado) seguir(l, true); return 'salta'; }
export function borrarMarcas(l) { if (l) l.marcas = [null, null, null, null]; }

// ---- La mezcla ----
export function ponerCruce(x) { MESA.cruce = Math.max(-1, Math.min(1, x)); if (!MESA.vias) return; const q = ((MESA.cruce + 1) / 2) * (Math.PI / 2); suaveM(MESA.vias[0].fade.gain, Math.cos(q)); suaveM(MESA.vias[1].fade.gain, Math.sin(q)); }
export function ponerEq(i, banda, db) { const v = MESA.vias?.[i]; if (!v) return; v.eq[banda] = db; suaveM(v[['bajos', 'medios', 'agudos'][banda]].gain, db <= -24 ? APAGA : db); }
/** Un solo botón: a la izquierda se queda con lo grave, a la derecha con lo agudo. De -100 a 100. */
export function ponerFiltro(i, x) { const v = MESA.vias?.[i]; if (!v) return; v.filtro = x; suaveM(v.lp.frequency, x < 0 ? 20000 * (180 / 20000) ** (-x / 100) : 20000); suaveM(v.hp.frequency, x > 0 ? 12 * (5200 / 12) ** (x / 100) : 12); }
export function ponerFuerza(i, x) { const l = MESA.lados[i]; if (!l) return; l.fuerza = x; if (l.nivel) suaveM(MESA.vias[i].entra.gain, l.nivel * x); }
export function efecto(i, cual, si) {
  const v = MESA.vias?.[i]; const l = MESA.lados[i]; if (!v || !l?.listo) return; const t = ahoraM(); const pulso = 60 / (bpmAhora(l) || 120);
  if (cual === 'eco') { l.efectos.eco = si; v.eco.delayTime.setValueAtTime(Math.min(2.9, pulso * 0.75), t); suaveM(v.manda.gain, si ? 0.75 : 0, 0.02); }
  if (cual === 'corte') { l.efectos.corte = si ? { hasta: 0 } : null; if (!si) { v.corta.gain.cancelScheduledValues(t); v.corta.gain.setTargetAtTime(1, t, 0.005); } }
  if (cual === 'freno' && si && l.suena) { const d = 0.9; const p = posLado(l); const s = l.src; s.s.playbackRate.cancelScheduledValues(t); s.s.playbackRate.setValueAtTime(l.rate, t); s.s.playbackRate.linearRampToValueAtTime(0.01, t + d); l.src = null; l.suena = false; l.pegado = false; l.lazo = null; l.pos0 = Math.min(l.b.duration - 0.05, p + (l.rate * d) / 2); s.s.onended = null; s.g.gain.setTargetAtTime(0, t + d * 0.85, 0.04); s.s.stop(t + d + 0.1); }
}
function soltarEfectos(i) { const v = MESA.vias?.[i]; if (!v) return; const t = ahoraM(); v.manda.gain.setTargetAtTime(0, t, 0.02); v.corta.gain.cancelScheduledValues(t); v.corta.gain.setTargetAtTime(1, t, 0.005); for (const b of [0, 1, 2]) ponerEq(i, b, 0); ponerFiltro(i, 0); if (v.hilo) { v.g = [1, 1, 1, 1]; v.t = 0; v.hilo.port.postMessage({ g: v.g }); mandarHilo(i, false); } }

// ---- La mano sobre el disco ----
const VUELTA_S = 1.8; // un disco de 33⅓ tarda 1,8 segundos en dar una vuelta
export function agarrar(l) { if (!l?.listo || l.mano) return; const p = posLado(l); const sonaba = l.suena; pararLado(l); l.mano = { pos: p, meta: p, v: 0, sonaba, t: 0, reloj: setInterval(() => rascar(l), 18) }; }
export function girar(l, vueltas) { if (l?.mano) l.mano.meta = Math.max(0, Math.min(l.b.duration - 0.1, l.mano.meta + vueltas * VUELTA_S)); }
export function soltar(l) { const m = l?.mano; if (!m) return; clearInterval(m.reloj); l.mano = null; l.pos0 = m.pos; if (m.sonaba) { sonarLado(l, m.pos); if (l.pegado) seguir(l, true); } }
/** El sonido de rascar: se lee la canción hacia adelante o hacia atrás tan rápido como va la mano, por pedacitos que se pegan uno tras otro. */
function rascar(l) {
  const m = l.mano; const c = MESA.c; if (!m) return; const D = 0.024; if (m.t < c.currentTime + 0.004) m.t = c.currentTime + 0.012; while (m.t < c.currentTime + 0.05) {
    const n = Math.round(D * c.sampleRate); const quiere = Math.max(-5, Math.min(5, (m.meta - m.pos) / 0.07)); const v0 = m.v; const v1 = v0 + (quiere - v0) * 0.6; m.v = Math.abs(v1) < 0.004 ? 0 : v1; const b = c.createBuffer(2, n, c.sampleRate); let p = m.pos; const hz = l.b.sampleRate;
    for (let k = 0; k < 2; k++) { const x = l.b.getChannelData(Math.min(k, l.b.numberOfChannels - 1)); const y = b.getChannelData(k); p = m.pos; for (let i = 0; i < n; i++) { const v = v0 + ((m.v - v0) * i) / n; p += v / c.sampleRate; const q = Math.max(0, p) * hz; const j = Math.floor(q); const f = q - j; y[i] = ((x[j] || 0) * (1 - f) + (x[j + 1] || 0) * f) * Math.min(1, Math.abs(v) * 4); } } m.pos = Math.max(0, Math.min(l.b.duration - 0.05, p)); if (v0 || m.v) { const s = c.createBufferSource(); s.buffer = b; s.connect(MESA.vias[l.i].entra); s.start(m.t); } m.t += D;
  }
}

// ---- Mezclar sin manos ----
export const ladoVivo = () => { const [a, b] = MESA.lados; if (a?.suena && b?.suena) return MESA.cruce <= 0 ? a : b; return a?.suena ? a : b?.suena ? b : null; };
/** Pasa del plato que suena al otro en 16 golpes: entra en el compás, cambia los bajos a la mitad y deja solo el nuevo. */
export function mezclarYa(golpes = 16) {
  const a = ladoVivo(); if (!a || MESA.mezclando) return ''; const o = otroDe(a); if (!o?.listo) return 'falta'; const e = puedenIr(a, o) ? encaje(bpmAhora(a), o.r.bpm) : 0; const desde = MESA.cruce; const hasta = o.i ? 1 : -1; const pos = o.marcas[0] ?? 0; for (const b of [0, 1, 2]) ponerEq(o.i, b, 0); ponerFiltro(o.i, 0); if (o.suena) pararLado(o); o.lazo = null; a.pegado = false;
  if (!e || Math.abs(Math.log(e)) > 0.13) { // muy distintas: una se va con eco y la otra entra a su propio paso
    efecto(a.i, 'eco', true); o.pegado = false; ponerRitmo(o, 1); const t = ahoraM() + 1.4; o.pos0 = pos; sonarLado(o, pos, t); MESA.mezclando = { a, o, t0: ahoraM(), dura: 1.5, desde, hasta, corte: true }; return 'corte';
  }
  o.pegado = true; o.pos0 = pos; const t0 = entrarA(o, pos, 4); ponerEq(o.i, 0, -24); if (MESA.relevo && MESA.con) ponerCapas(o.i, [0, 1, 1, 1]); MESA.mezclando = { a, o, t0, dura: (golpes * 60) / bpmAhora(a), desde, hasta, bajos: false }; return 'va';
}
function pasoMezcla(m, t) {
  const q = Math.max(0, Math.min(1, (t - m.t0) / m.dura)); const s = m.corte ? (q > 0.9 ? 1 : 0) : q; ponerCruce(m.desde + (m.hasta - m.desde) * s); if (!m.corte && q >= 0.5 && !m.bajos) { m.bajos = true; ponerEq(m.o.i, 0, 0); ponerEq(m.a.i, 0, -24); if (MESA.relevo && MESA.con) { ponerCapas(m.o.i, [1, 1, 1, 1]); ponerCapas(m.a.i, [0, 1, 1, 1]); } }
  if (q < 1) return; MESA.mezclando = null; m.a.lazo = null; if (m.a.suena) { m.a.pos0 = 0; pararLado(m.a); } setTimeout(() => { if (MESA.c && !m.a.suena) soltarEfectos(m.a.i); }, m.corte ? 1800 : 60); m.o.pegado = false; m.o.vuelve = !m.corte; MESA.cambio(); MESA.alPasar?.(m.a.i);
}
/** Cada décima de segundo: los platos igualados se corrigen, el corte marca su ritmo y la mezcla sola mira cuánto falta. */
function latidoMesa() {
  const t = ahoraM(); const [x, y] = MESA.lados; for (const l of [x, y]) {
    if (!l?.listo) continue; if (l.pegado && l.suena) seguir(l, false); else if (l.vuelve && l.suena) { const d = 1 - l.rate; if (Math.abs(d) < 0.0008) { ponerRitmo(l, 1); l.vuelve = false; } else ponerRitmo(l, l.rate + Math.sign(d) * Math.min(Math.abs(d), 0.0006)); }
    const k = l.efectos.corte; if (k && l.suena) { const pulso = 60 / (bpmAhora(l) || 120) / 2; const g = MESA.vias[l.i].corta.gain; let q = k.hasta; if (q < t) { const { f } = l.r.bpm ? pulsoEn(l.r, posLado(l)) : { f: 0 }; const falta = ((1 - ((f * 2) % 1)) % 1) * pulso; q = t + falta; } while (q < t + 0.3) { g.setValueAtTime(1, q); g.setValueAtTime(0.02, q + pulso * 0.5); q += pulso; } k.hasta = q; }
  }
  if (MESA.mezclando) pasoMezcla(MESA.mezclando, t); else if (MESA.sola) { const a = ladoVivo(); const o = a && otroDe(a); if (a && o?.listo && !a.lazo && !a.mano) { const quedan = (a.b.duration - posLado(a)) / a.rate; if (quedan < 20 * (60 / (bpmAhora(a) || 120)) + 1) mezclarYa(16); } }
}
/** De una lista, las que mejor siguen: parecidas en velocidad y tono. sabe(id) da { bpm, tono } o nada. Pura. */
export function ordenarParaSeguir(lista, bpm, tono, sabe) { const n = (x) => { const s = sabe(x.id); if (!s?.bpm || !bpm) return 0.6; const e = Math.abs(Math.log(encaje(bpm, s.bpm))); return Math.min(1.5, e * 8) + (2 - casan(tono, s.tono)) * 0.35; }; return lista.map((x) => [n(x), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); }

/** Corrige los golpes con los toques de la persona: seis o más, siguiendo el ritmo. toques en segundos de la canción. */
export function golpesAMano(l, toques) { const n = toques.length; const pasos = toques.slice(1).map((t, i) => t - toques[i]).sort((a, b) => a - b); const p = (toques[n - 1] - toques[0]) / (n - 1); if (!(p > 0.25 && p < 1.4) || pasos.at(-1) > p * 1.6) return false; const fase = toques.reduce((s, t, i) => s + (t - i * p), 0) / n; let a = fase; while (a - p >= 0) a -= p; const g = []; for (let t = a; t < l.b.duration; t += p) if (t >= 0) g.push(t); Object.assign(l.r, { bpm: 60 / p, firme: true, golpes: g, uno: ((Math.round((toques[0] - g[0]) / p) % 4) + 4) % 4 }); sabidas.set(l.que.id, { ...sabidas.get(l.que.id), bpm: l.r.bpm, tono: l.tono }); return true; }

// ---- La caja de golpes: sonidos hechos aquí mismo, que caen en el golpe de lo que suena ----
const ruidoM = (c, s) => { const b = c.createBuffer(1, Math.round(c.sampleRate * s), c.sampleRate); const x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; };
const sopla = (c, t, s, v, tipo, hz, q = 1) => { const n = c.createBufferSource(); n.buffer = ruidoM(c, s); const f = c.createBiquadFilter(); f.type = tipo; f.frequency.value = hz; f.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(0, 0); n.connect(f); f.connect(g); g.connect(MESA.suma); n.start(t); return { f: f.frequency, g: g.gain, v }; };
const silba = (c, t, s, tipo, hz) => { const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(hz, t); const g = c.createGain(); g.gain.setValueAtTime(0, 0); o.connect(g); g.connect(MESA.suma); o.start(t); o.stop(t + s); return { f: o.frequency, g: g.gain }; };
const pega = (g, t, v, s) => { g.setValueAtTime(v, t); g.exponentialRampToValueAtTime(0.0008, t + s); };
const hondo = (c, t, v, s) => { const x = silba(c, t, s, 'sine', 150); x.f.exponentialRampToValueAtTime(42, t + s * 0.4); pega(x.g, t, v, s); };
/** Cada sonido: nombre, a qué parte del golpe se pega y cómo se hace. p es lo que dura un golpe. */
export const CAJA_M = {
  palmas: ['Palmas', 0.5, (c, t) => { for (const [d, v] of [[0, 0.5], [0.011, 0.4], [0.024, 0.7]]) pega(sopla(c, t + d, 0.25, 1, 'bandpass', 1400, 1.1).g, t + d, v, 0.16); }], bombo: ['Bombo', 0.5, (c, t) => hondo(c, t, 0.95, 0.42)],
  cencerro: ['Cencerro', 0.5, (c, t) => { for (const hz of [562, 845]) pega(silba(c, t, 0.4, 'square', hz).g, t, 0.13, 0.32); }], redoble: ['Redoble', 1, (c, t, p) => { for (let i = 0; i < 16; i++) { const u = t + (i * p) / 4; pega(sopla(c, u, 0.12, 1, 'highpass', 1500).g, u, 0.12 + (i / 16) * 0.34, 0.09); } }],
  subida: ['Subida', 1, (c, t, p) => { const s = p * 8; const x = sopla(c, t, s, 1, 'bandpass', 300, 2.2); x.f.setValueAtTime(300, t); x.f.exponentialRampToValueAtTime(7500, t + s); x.g.setValueAtTime(0.01, t); x.g.exponentialRampToValueAtTime(0.6, t + s * 0.98); x.g.linearRampToValueAtTime(0, t + s); }], caida: ['Caída', 1, (c, t) => { hondo(c, t, 1, 1.4); const x = sopla(c, t, 2.4, 1, 'lowpass', 6000); x.f.setValueAtTime(6000, t); x.f.exponentialRampToValueAtTime(120, t + 2.2); pega(x.g, t, 0.55, 2.3); }],
  sirena: ['Sirena', 1, (c, t, p) => { const s = p * 4; const x = silba(c, t, s, 'triangle', 480); for (let i = 0; i < 8; i++) x.f.exponentialRampToValueAtTime(i % 2 ? 480 : 1150, t + ((i + 1) * s) / 8); x.g.setValueAtTime(0, t); x.g.linearRampToValueAtTime(0.24, t + 0.05); x.g.setValueAtTime(0.24, t + s * 0.8); x.g.linearRampToValueAtTime(0, t + s); }], platillo: ['Platillo al revés', 1, (c, t, p) => { const s = p * 2; const x = sopla(c, t, s, 1, 'highpass', 4200); x.g.setValueAtTime(0.004, t); x.g.exponentialRampToValueAtTime(0.42, t + s * 0.99); x.g.linearRampToValueAtTime(0, t + s); }],
};
/** Suena un golpe de la caja en el próximo golpe de lo que va, o ya mismo si no suena nada. */
export function golpeCaja(k) { const x = CAJA_M[k]; if (!x) return; const c = abrirMesa(); const l = ladoVivo(); let t = c.currentTime + 0.01; let p = 0.5; if (l?.r.bpm) { p = 60 / bpmAhora(l); const { f } = pulsoEn(l.r, posLado(l) - tardaMesa() * l.rate); const falta = ((x[1] - (f % x[1])) % x[1]) * p; t = c.currentTime + (falta < 0.012 ? 0.012 : falta); } x[2](c, t, p); }
/** Baja la mezcla mientras alguien habla y la devuelve. */
export function agacharMesa(si) { if (MESA.c) suaveM(MESA.suma.gain, si ? 0.24 : 0.85, 0.12); }

// ---- Grabar la mezcla ----
const FORMAS_G = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
export function grabarMesa() { abrirMesa(); if (typeof MediaRecorder !== 'function') return false; const tipo = FORMAS_G.find((x) => MediaRecorder.isTypeSupported(x)); const d = MESA.c.createMediaStreamDestination(); MESA.tope.connect(d); const g = new MediaRecorder(d.stream, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 192000 }); const l = []; g.ondataavailable = (e) => { if (e.data.size) l.push(e.data); }; const fin = new Promise((ok) => { g.onstop = () => { MESA.tope?.disconnect(d); ok(new Blob(l, { type: (g.mimeType || 'audio/webm').split(';')[0] })); }; }); g.start(1000); MESA.graba = { g, t: Date.now(), fin }; return true; }
export function pararGrabar() { const x = MESA.graba; MESA.graba = null; if (!x) return Promise.resolve(null); if (x.g.state !== 'inactive') x.g.stop(); return x.fin.then((b) => ({ b, dura: Date.now() - x.t })); }
