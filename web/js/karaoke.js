// Karaoke: la letra grande con la entrada anunciada, la voz del disco que se aparta, un afinador que oye la tuya, el turno de cada quien a dúo y la grabación de tu versión.
import { $, $$, esc, ES_ANDROID, num, reloj } from './base.js';
import { db } from './almacen.js';
import { S, guardarAjustes } from './estado.js';
import { analizar } from './identidad.js';
import { enFoco, posFoco } from './puentes.js';
import { actual, alternar, buscar, pausar } from './reproductor.js';
import { guardarDibujo } from './oido.js';
import { decodificar } from './pulso.js';
import { AJENA, MEZCLA, aplicarMezcla, retardoWeb, salidaAhora, vozAjena } from './sonido.js';
import { vVozAjena } from './sala.js';
import { boton, soloIcono } from './vistas.js';
import { traduccionL } from './enlengua.js';
import { horarioLetra, letraVigente, lineaEn, msLetra, vCuadre } from './letra.js';
import { llenado } from './boca.js';
import { NOTAS_C, SALAS, abrirGrabadora, armarToma, curvaAfinada, enBufer_, hacerToma, huellaMezcla, nombrarNota, notaVerso, prepararToma, rangoDe, repartirDuo, sumarRango, tonoPara } from './cantar.js';
import { tratar } from './altura.js';

export const SALTO_K = 40; // milisegundos entre notas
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
export async function melodiaDe(p) {
  const b = await decodificar(p, 11025); const L = b.getChannelData(0); const R_ = b.numberOfChannels > 1 ? b.getChannelData(1) : L; const hz = b.sampleRate; const x = new Float32Array(L.length); let y = 0; let antes = 0; const k = Math.exp((-2 * Math.PI * 160) / hz);
  for (let i = 0; i < x.length; i++) { const m = (L[i] + R_[i]) / 2; const s = Math.abs(L[i] - R_[i]) / 2; const v = Math.sign(m) * Math.max(0, Math.abs(m) - s * 0.6); y = k * (y + v - antes); antes = v; x[i] = y; }
  const paso = (hz * SALTO_K) / 1000; const n = Math.floor((x.length - 900) / paso); const r = new Float32Array(Math.max(0, n)); let va = performance.now(); for (let i = 0; i < n; i++) { r[i] = tonoEn(x, Math.floor(i * paso), hz, { limite: 0.22 }); if (i % 20 === 19 && performance.now() - va > 9) { await new Promise((ok) => setTimeout(ok)); va = performance.now(); } }
  for (let i = 1; i < n - 1; i++) if (r[i] && !r[i - 1] && !r[i + 1]) r[i] = 0; return r;
}
const melodias = new Map();

let sesion_ = null; let KX = { pintar() {}, avisar() {}, abrirHoja() {}, cerrarHoja() {}, guardar() {}, sonido() {} };
export const iniciarKaraoke = (x) => Object.assign(KX, x);
export const karaokeActivo = () => !!sesion_;
const DE_QUIEN = ['Voz 1', 'Voz 2', 'Juntos'];
export function vKaraoke() {
  const f = enFoco(); const cab = (t) => `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${t}</h1>${soloIcono('alcance', 'lupa', 'Buscar en tu música')}<a class="btn" href="#/atril">Acordes</a><a class="btn" href="#/letra">Letra</a></header>`;
  if (!f || (f.tipo === 'radio' && !f.cancion)) return `${cab('Karaoke')}<section class="vacio"><cara-de quien="medialuz"></cara-de><h2>Pon una canción</h2><p>Sirve con tus archivos y con lo que suena en Spotify, YouTube y las demás apps.</p><p class="acciones centro"><a class="btn" href="#/biblioteca">Ir a la biblioteca</a><a class="btn" href="#/cantar">Cantar una letra tuya</a></p></section>`;
  const a = analizar({ ti: f.p.ti, ar: f.p.ar, al: f.p.al, f: f.p.ajena ? 'spotify' : 'local' }); const l = letraVigente(); const local = f.tipo === 'local'; const { voz } = S.ajustes.karaoke; const s = sesion_; const graba = !!s?.graba; const no = graba ? ' disabled' : '';
  return `<div class="cante">${cab(esc(a.titulo))}<div id="cante" aria-live="off">${l.espera ? '<p class="nota busca" role="status">Buscando la letra…</p>' : l.lineas ? '' : `<section class="vacio"><cara-de quien="medialuz"></cara-de><h2>${l.x ? 'Esta letra no trae los tiempos' : 'No encontramos la letra'}</h2><p>${l.x ? 'En «Letra» le pones los tiempos mientras suena, con un toque por línea.' : 'En «Letra» puedes pegar una que tengas.'}</p><a class="btn principal" href="#/letra">Abrir la letra</a></section>`}</div>
  <p id="premio" aria-hidden="true"></p><canvas id="afinador"${s?.mic ? '' : ' hidden'} role="img" aria-label="La melodía y tu voz"></canvas><p id="puntaje" class="nota" aria-live="polite"></p>
  <div class="cabina">${local ? `${S.ajustes.bases?.[f.p.id] ? '' : `<label class="dial"><span>Voz del disco</span><input type="range" min="-24" max="0" step="1" value="${voz}" data-k="voz"${no} aria-label="Voz del disco"><output>${voz <= -24 ? 'Fuera' : voz ? `${voz} dB` : 'Normal'}</output></label>`}<label class="dial"><span>Tono</span><input type="range" min="-6" max="6" step="1" value="${MEZCLA.tono}" data-k="tono"${no} aria-label="Tono"><output>${tonoTexto(MEZCLA.tono)}</output></label><div id="mi-tono">${vMiTono()}</div><label class="dial"><span>Ritmo</span><input type="range" min="60" max="130" step="5" value="${MEZCLA.ritmo}" data-k="ritmo"${no} aria-label="Ritmo"><output>${MEZCLA.ritmo} %</output></label>` : vVozAjena(f.k) || `<p class="nota">Suena en ${esc(f.nombre)}. Para apartar la voz hace falta un archivo tuyo.</p>`}
  <p class="acciones centro">${boton('foco-alternar', f.suena ? 'Pausar' : 'Reproducir', { ic: f.suena ? 'pausa' : 'play', clase: graba ? '' : 'principal' })}${graba ? boton('cante-fin', 'Terminar', { ic: 'punto', clase: 'principal' }) : `${boton('cante-mic', s?.mic ? 'Dejar de oírme' : 'Oír mi voz', { ic: 'oido' })}${local ? boton('cante-graba', 'Grabarme', { ic: 'punto' }) : ''}`}${l.lineas ? `<button type="button" data-a="cante-duo" aria-pressed="${!!S.ajustes.karaoke.duo}">A dúo</button>` : ''}</p>${graba ? '<p class="nota centro">Si repites un verso, queda el último. Con audífonos la grabación sale más limpia.</p>' : l.lineas ? `<details class="nota-v"><summary>¿La letra va corrida?</summary>${vCuadre()}</details>` : ''}</div></div>`;
}
const tonoTexto = (v) => `${v > 0 ? '+' : ''}${v}`;
/** Si la app ya conoce tu voz, dice en qué tono te queda esta canción. */
function vMiTono() { const s = sesion_; const q = s?.sugiere; if (!q || MEZCLA.tono === q || s.graba) return ''; return `<p class="nota">Para tu voz queda mejor con el tono en ${tonoTexto(q)}. ${boton('cante-tono', 'Ponerla en mi tono')}</p>`; }
const miTonoAlDia = () => { const n = $('#mi-tono'); if (n) n.innerHTML = vMiTono(); };
/** Dibuja la letra: la línea que va, cómo va llenándose, la que sigue y la cuenta antes de entrar. */
function pintarCante() {
  const s = sesion_; if (!s) return; s.raf = requestAnimationFrame(pintarCante); const n = $('#cante'); const f = enFoco(); if (s.mic && f?.tipo === 'local') { if (f.suena) s.ultima = posFoco(); else if (f.dur && s.ultima > f.dur - 2500) { s.ultima = 0; terminarCante(); return; } }
  if (!n || document.hidden) return; const l = letraVigente(); if (!l.lineas) { if (s.mic) afinar_(s, -1); return; }
  const ls = l.lineas; if (s.duoDe !== ls) { s.duoDe = ls; s.duo = repartirDuo(ls); } const ms = msLetra() + 40; const i = lineaEn(ls, ms); const va = ls[i]; const sig = ls.slice(i + 1).find((x) => x.x); const falta = sig ? sig.t - ms : 0; const fin = ls[i + 1]?.t ?? (va ? va.t + 5000 : 0); if (s.va !== i) { premiar(s, s.va); s.va = i; }
  const calla = !va?.x || (falta > 6000 && ms - va.t > Math.min(9000, 1500 + va.x.length * 120)); const con = !!S.ajustes.karaoke.duo; const forma = `${i}|${calla}|${l.id}|${con}`;
  if (s.forma !== forma) {
    s.forma = forma; const partes = (x) => (va.px || x.split(/\s+/).filter(Boolean)).map((w) => `<span>${esc(w)}</span>`).join(' '); const j = ls.indexOf(sig); const de = (q) => (con && s.duo[q] >= 0 ? ` q${s.duo[q]}` : ''); const quien = (q) => (con && s.duo[q] >= 0 ? `<small class="quien">${DE_QUIEN[s.duo[q]]}</small>` : ''); const otro = con && sig && s.duo[j] !== s.duo[i];
    n.innerHTML = `<p class="paso">${esc(ls[i - 1]?.x || '')}</p>${calla ? '<p class="entra"><i></i><i></i><i></i><i></i><b></b></p>' : `<p class="va${de(i)}">${quien(i)}${partes(va.x)}</p>${traduccionL(va.x) ? `<p class="en-mio">${esc(traduccionL(va.x))}</p>` : ''}`}<p class="viene${de(j)}">${calla || otro ? quien(j) : ''}${esc(sig?.x || '')}</p><p class="viene lejos">${esc(ls.slice(j + 1).find((x) => x.x)?.x || '')}</p>`; s.w = [...n.querySelectorAll('.va span')];
  }
  if (calla) { const q = Math.ceil(falta / 1000); n.querySelectorAll('.entra i').forEach((x, j) => x.classList.toggle('ya', falta > 0 && falta < (4 - j) * 700)); n.querySelector('.entra b').textContent = falta > 4000 ? reloj(falta) : falta > 0 && q > 0 ? 'Entras' : ''; } else if (va.w) { s.w.forEach((w, j) => { const a = va.w[j]; const b = Math.min(va.w[j + 1] ?? Math.min(fin, a + 900), a + 1800); w.style.setProperty('--q', `${Math.max(0, Math.min(1, (ms - a) / Math.max(80, b - a))) * 100}%`); }); } else {
    // Sin tiempos por palabra, cada una se llena cuando la voz de verdad la canta.
    const h = horarioLetra()?.[i]; if (h) s.w.forEach((w, j) => w.style.setProperty('--q', `${llenado(h, j, ms) * 100}%`));
  }
  if (s.mic) afinar_(s, i);
}
/** Al pasar de verso dice cómo quedó, si quedó bien. Lo que no salió no se comenta. */
function premiar(s, i) { const v = s.versos.get(i); const n = $('#premio'); if (!v || !n || !s.mic) return; const q = notaVerso(v); if (!q) return; n.textContent = NOTAS_C[q]; n.className = `n${q}`; void n.offsetWidth; n.classList.add('sale'); }
function afinar_(s, i) {
  const c = $('#afinador'); if (!c) return; const f = enFoco(); const local = f?.tipo === 'local'; const ms = posFoco() - (local ? retardoWeb() : 0); const sube = local ? MEZCLA.tono : 0;
  if (performance.now() - s.oyo > SALTO_K) { s.oyo = performance.now(); s.an.getFloatTimeDomainData(s.buf); const v = tonoEn(s.buf, 0, s.ctx.sampleRate, { n: Math.floor(s.ctx.sampleRate * 0.03), limite: 0.2 }); if (v && f?.suena) { const j = Math.round((ms - 50) / SALTO_K); s.notas.push([ms, v]); if (s.notas.length > 400) s.notas.shift(); const m = s.mel; if (m) { let d = 9; for (let q = j - 3; q <= j + 3; q++) if (m[q]) d = Math.min(d, distancia(v, m[q] + sube)); if (d < 9) { const u = s.versos.get(i) || { bien: 0, total: 0 }; u.total++; s.total++; if (d < 1.1) { s.bien++; u.bien++; s.mias.push(v); } s.versos.set(i, u); } } } }
  const r = c.getBoundingClientRect(); const z = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(r.width * z)) { c.width = Math.round(r.width * z); c.height = Math.round(r.height * z); } const g = c.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, r.width, r.height); const [w, h] = [r.width, r.height]; const de = ms - 2200; const px = w / 6000; const cs = getComputedStyle(c);
  const m = s.mel; if (m && (!s.medio || Math.abs(ms - s.medioT) > 4000)) { const l = []; for (let j = Math.max(0, Math.floor((ms - 6000) / SALTO_K)); j < Math.min(m.length, (ms + 8000) / SALTO_K); j++) if (m[j]) l.push(m[j]); l.sort((a, b) => a - b); if (l.length) s.medio = l[l.length >> 1]; s.medioT = ms; } const medio = (s.medio || s.notas.at(-1)?.[1] || 60) + sube; const y = (v) => { let q = v; while (q - medio > 9) q -= 12; while (medio - q > 9) q += 12; return h / 2 - ((q - medio) / 20) * h; };
  g.fillStyle = cs.getPropertyValue('--accion'); g.globalAlpha = 0.55; if (m) for (let j = Math.max(0, Math.floor(de / SALTO_K)); j < Math.min(m.length, (de + 6000) / SALTO_K); j++) if (m[j]) g.fillRect((j * SALTO_K - de) * px, y(m[j] + sube) - 4, SALTO_K * px + 1, 8); g.globalAlpha = 1; g.fillStyle = '#fff'; for (const [t, v] of s.notas) if (t > de && t <= ms + 100) { g.beginPath(); g.arc((t - de) * px, y(v), 3.2, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 0.4; g.fillRect(2200 * px, 0, 1.5, h); g.globalAlpha = 1;
  if (performance.now() - (s.dijo || 0) > 1000) { s.dijo = performance.now(); $('#puntaje').textContent = s.falla || (!m ? (local ? 'Leyendo la melodía…' : 'Con otras apps ves tu nota; la melodía solo se lee de tus archivos.') : s.total > 25 ? `${s.graba ? 'Grabando · ' : ''}Afinación aproximada: ${Math.round((s.bien / s.total) * 100)} %` : 'Canta: tu voz son los puntos.'); }
}
const limpiarCante = (s) => Object.assign(s, { notas: [], bien: 0, total: 0, versos: new Map(), mias: [], va: -1, ultima: 0 });
async function abrirMic(s) {
  // Con audífonos no hay eco que quitar, y sin ese filtro la voz queda más natural.
  const solos = ES_ANDROID && ['audifonos', 'auditivo'].includes(salidaAhora().clase); s.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !solos, noiseSuppression: !solos, autoGainControl: !solos } }); const Ctx = window.AudioContext || window.webkitAudioContext; s.ctx = new Ctx(); s.an = s.ctx.createAnalyser(); s.an.fftSize = 4096; s.buf = new Float32Array(4096); s.fuente = s.ctx.createMediaStreamSource(s.mic); s.fuente.connect(s.an); if (s.ctx.state === 'suspended') await s.ctx.resume(); limpiarCante(s); Object.assign(s, { oyo: 0, falla: '' });
}
/** La melodía del archivo que suena. Se lee una vez por canción. */
async function traerMelodia(s) { const f = enFoco(); if (f?.tipo !== 'local' || s.mel) return; try { if (!melodias.has(f.p.id)) { const m = await melodiaDe(f.p); guardarDibujo(f.p, m, SALTO_K / 1000); melodias.clear(); melodias.set(f.p.id, m); } if (sesion_ === s && s.id === f.p.id) { s.mel = melodias.get(f.p.id); s.sugiere = tonoPara(s.mel, S.ajustes.karaoke.rango); miTonoAlDia(); } } catch { s.falla = 'La melodía de este archivo no se pudo leer.'; } }
async function oirVoz() { const s = sesion_; if (!s) return; if (s.mic) { if (s.total > 60) return terminarCante(); cerrarMic(s); return KX.pintar(); } await abrirMic(s); KX.pintar(); traerMelodia(s); }
function cerrarMic(s) { s.graba?.cerrar(); s.graba = null; s.mic?.getTracks().forEach((t) => t.stop()); s.ctx?.close().catch(() => {}); s.mic = null; }

// ---- Grabar tu versión ----
/** Un toque: abre el micrófono, vuelve la canción al comienzo y graba hasta que se acabe o la persona diga. */
async function grabarme() {
  const s = sesion_; const p = actual(); if (!s || !p || enFoco()?.tipo !== 'local') return; const tope = (navigator.deviceMemory || 8) <= 4 ? 6 : 9; if (p.dur > tope * 60000) return KX.avisar(`Para grabarte, la canción debe durar menos de ${tope} minutos.`); if (!s.mic) await abrirMic(s); else limpiarCante(s); if (sesion_ !== s) return cerrarMic(s);
  s.graba = await abrirGrabadora(s.ctx, s.fuente, () => { const f = enFoco(); return f?.tipo === 'local' && f.suena && f.p.id === p.id ? posFoco() : null; }); Object.assign(s.graba, huellaMezcla(), { p }); buscar(0); if (!enFoco()?.suena) alternar(); KX.pintar(); traerMelodia(s);
}
const LINEAS_C = [['La pista ya quedó marcada. La próxima suelta un poco más la voz.', 'Hay canción y hay voz. Con otra pasada queda.'], ['Ahí hay algo. Esa voz tiene cuerpo.', 'Se oyó con ganas, y las ganas se contagian.'], ['Eso sonó a tarima.', 'Buena función. El público pide otra.'], ['¡Qué belleza! Esa se manda a los amigos.', 'De pie todo el mundo. Así se canta.']];
/** Lo que se cuenta al final: afinación, el mejor verso, hasta dónde llegó la voz y, a dúo, cómo le fue a cada quien. */
function resumirCante(s) {
  const q = s.total ? s.bien / s.total : 0; let mejor = null; for (const [i, v] of s.versos) if (v.total >= 12 && (!mejor || v.bien / v.total > mejor.q)) mejor = { q: v.bien / v.total, x: s.duoDe?.[i]?.x || '' }; const duo = S.ajustes.karaoke.duo && s.duo ? [0, 1].map((k) => { let [b, t] = [0, 0]; for (const [i, v] of s.versos) if (s.duo[i] === k || s.duo[i] === 2) { b += v.bien; t += v.total; } return t > 20 ? Math.round((b / t) * 100) : null; }) : null;
  return { afin: s.total > 40 ? Math.round(q * 100) : null, mejor: mejor?.q > 0.4 ? mejor.x : '', rango: rangoDe(s.mias), duo };
}
const TOMA = { x: null, vivo: null, sala: 'cuarto', fuerza: 0, corre: 0, afina: 0, voz: null, tonos: null, t0: 0, de: 0 };
async function terminarCante() {
  const s = sesion_; if (!s) return; const r = resumirCante(s); const g = s.graba; const clave = `cante:${s.k}`; const cual = g?.p; g?.cerrar(); s.graba = null; cerrarMic(s); limpiarCante(s); if (enFoco()?.tipo === 'local' && enFoco().suena) pausar(); KX.pintar();
  if (r.rango) { S.ajustes.karaoke.rango = sumarRango(S.ajustes.karaoke.rango, r.rango); guardarAjustes(); } const antes = await db.leer('varios', clave).catch(() => null); if (r.afin !== null) db.guardar('varios', { n: (antes?.n || 0) + 1, afin: Math.max(antes?.afin || 0, r.afin), t: Date.now() }, clave).catch(() => {});
  const con = g && g.n > g.hz * 4; if (r.afin === null && !con) { if (g) KX.avisar('No se oyó tu voz. Revisa el permiso del micrófono y prueba otra vez.'); return; }
  const f = r.afin === null ? 1 : r.afin > 74 ? 3 : r.afin > 52 ? 2 : r.afin > 30 ? 1 : 0; const dice = LINEAS_C[f][Date.now() % 2]; const dato = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`;
  KX.abrirHoja('Tu función', `<div class="funcion"><cara-de quien="mr"></cara-de><p>${dice}</p></div><dl class="cuentas">${r.afin !== null ? dato('Afinación', `${r.afin} %`) : ''}${antes?.afin && r.afin !== null ? dato(r.afin > antes.afin ? 'Tu marca anterior' : 'Tu mejor marca', `${antes.afin} %`) : ''}${r.duo?.every((x) => x !== null) ? dato('Voz 1', `${r.duo[0]} %`) + dato('Voz 2', `${r.duo[1]} %`) : ''}${r.rango ? dato('Tu voz llegó', `${nombrarNota(r.rango[0])} a ${nombrarNota(r.rango[1])}`) : ''}</dl>${r.mejor ? `<p class="mejor-v"><small>Tu mejor verso</small>«${esc(r.mejor)}»</p>` : ''}<div id="toma">${con ? '<p role="status" id="toma-va">Preparando tu grabación…</p>' : `<p class="acciones">${boton('cante-otra', 'Cantarla otra vez', { clase: 'principal' })}</p>`}</div>`); if (!con) return;
  $('#hoja').addEventListener('close', soltarToma, { once: true }); try {
    const x = await prepararToma(cual, g, (v) => { const n = $('#toma-va'); if (n) n.textContent = `Preparando tu grabación: ${num(Math.round(v * 100))} %`; }); if (!$('#toma')) return; Object.assign(TOMA, { x, voz: x.voz, tonos: null, afina: 0, fuerza: 0, sala: S.ajustes.karaoke.sala || 'cuarto', corre: S.ajustes.karaoke.corre ?? Math.round((ES_ANDROID ? 110 : retardoWeb() + 40) / 10) * 10, de: 0, p: cual }); pintarToma(); if (!x.oida) KX.avisar('Tu voz quedó muy bajita en la grabación.');
  } catch (e) { console.error(e); const n = $('#toma'); if (n) n.innerHTML = '<p>No se pudo armar la grabación. Cierra otras apps y prueba otra vez.</p>'; }
}
function pintarToma() {
  const n = $('#toma'); if (!n || !TOMA.x) return; const c = S.ajustes.karaoke; const q = (a, k, t, si) => `<button type="button" data-a="${a}" data-k="${k}" aria-pressed="${si}">${t}</button>`;
  n.innerHTML = `<p class="acciones">${boton('toma-oir', TOMA.vivo ? 'Parar' : 'Oír mi versión', { ic: TOMA.vivo ? 'pausa' : 'play', clase: 'principal' })}${boton('toma-guardar', 'Guardar', { ic: 'bajar' })}</p><h3>Dónde cantaste</h3><div class="periodo" role="group" aria-label="Dónde cantaste">${Object.entries(SALAS).map(([k, [t]]) => q('toma-sala', k, t, TOMA.sala === k)).join('')}</div><h3>Afinar</h3><div class="periodo" role="group" aria-label="Afinar">${[['0', 'Como canté'], ['0.6', 'Un poco'], ['1', 'Como robot']].map(([k, t]) => q('toma-afina', k, t, TOMA.afina === +k)).join('')}</div>
  <label class="dial"><span>Mi voz</span><input type="range" min="-12" max="12" step="1" value="${TOMA.fuerza}" data-k="toma-fuerza" aria-label="Mi voz"><output>${tonoTexto(TOMA.fuerza)} dB</output></label><label class="dial"><span>A tiempo</span><input type="range" min="-200" max="500" step="10" value="${TOMA.corre}" data-k="toma-corre" aria-label="Adelantar mi voz"><output>${TOMA.corre} ms</output></label><p class="nota" id="toma-nota" role="status">Si tu voz llega tarde, sube «A tiempo». Queda guardado para la próxima.${c.duo ? ' A dúo, las dos voces van juntas.' : ''} Nada de esto sale de tu equipo.</p><p class="acciones">${boton('cante-otra', 'Cantarla otra vez', { clase: 'leve' })}</p>`;
}
function pararToma() { const v = TOMA.vivo; if (!v) return; TOMA.vivo = null; TOMA.de += v.c.currentTime - v.t0; v.x.m.onended = null; v.c.close().catch(() => {}); }
function soltarToma() { pararToma(); Object.assign(TOMA, { x: null, voz: null, tonos: null }); }
/** Oír la toma con lo escogido. Se arma en vivo: cambiar de sala o de fuerza no la detiene. */
function oirToma() {
  const { x } = TOMA; if (!x) return; pausar(); const Ctx = window.AudioContext || window.webkitAudioContext; const c = new Ctx({ latencyHint: 'playback' }); const y = armarToma(c, { pista: enBufer_(c, x.canales, x.hz), voz: enBufer_(c, [TOMA.voz], x.hzVoz), nivel: x.nivel, sala: TOMA.sala, fuerza: TOMA.fuerza, ritmo: x.ritmo }); if (TOMA.de >= x.dura - 1) TOMA.de = 0; const t0 = c.currentTime + 0.06; const co = TOMA.corre / 1000 + TOMA.de; y.m.start(t0, TOMA.de * x.ritmo); y.v.start(t0 + Math.max(0, -co), Math.max(0, co)); y.m.onended = () => { pararToma(); TOMA.de = 0; pintarToma(); }; TOMA.vivo = { c, x: y, t0 };
}
async function afinarToma(q) {
  const { x } = TOMA; if (!x) return; TOMA.afina = q; const suena = !!TOMA.vivo; pararToma(); if (!q) TOMA.voz = x.voz; else {
    const n = $('#toma-nota'); if (n) n.textContent = 'Afinando…'; if (!TOMA.tonos) { const k = Math.max(1, Math.round(x.hzVoz / 11025)); const hz = x.hzVoz / k; const y = new Float32Array(Math.floor(x.voz.length / k)); for (let i = 0; i < y.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += x.voz[i * k + j]; y[i] = s / k; } const m = Math.floor((y.length / hz - 0.2) / 0.04); const r = new Float32Array(Math.max(0, m)); let va = performance.now(); for (let i = 0; i < m; i++) { r[i] = tonoEn(y, Math.floor(i * 0.04 * hz), hz, { limite: 0.2 }); if (i % 20 === 19 && performance.now() - va > 12) { await new Promise((ok) => setTimeout(ok)); va = performance.now(); } } TOMA.tonos = r; }
    if (TOMA.x !== x) return; const [v] = await tratar({ canales: [x.voz.slice(), x.voz.slice()], hz: x.hzVoz, curva: curvaAfinada(TOMA.tonos, q), paso: 0.04 }); if (TOMA.x !== x || TOMA.afina !== q) return; TOMA.voz = v; } if (suena) oirToma(); pintarToma();
}
async function guardarToma() {
  const { x, p } = TOMA; if (!x) return; pararToma(); const n = $('#toma-nota'); if (n) n.textContent = 'Haciendo tu canción…'; $$('#toma button,#toma input').forEach((b) => { b.disabled = true; }); const nombre = `${p.ti} (mi versión)`; try { const blob = await hacerToma(x, { sala: TOMA.sala, fuerza: TOMA.fuerza, corre: TOMA.corre / 1000, voz: TOMA.voz }, nombre); KX.guardar({ blob, nombre, titulo: 'Tu versión está lista', nota: 'La música es de sus autores: guárdala y muéstrala a los tuyos. Para publicarla hace falta su permiso.' }); } catch (e) { console.error(e); pintarToma(); KX.avisar('No se pudo guardar. Cierra otras apps y prueba otra vez.'); }
}
/** Se llama en cada repintado de #/karaoke; entra una sola vez por canción. */
export function entrarKaraoke() {
  const f = enFoco(); const id = f?.p.id || ''; if (sesion_ && sesion_.id !== id) { if (sesion_.mic && (sesion_.graba || sesion_.total > 60)) { terminarCante(); } sesion_.id = id; sesion_.k = f?.k || ''; limpiarCante(sesion_); Object.assign(sesion_, { mel: null, medio: 0, sugiere: 0 }); if (S.ajustes.karaoke.rango || sesion_.mic) traerMelodia(sesion_); } if (sesion_) { sesion_.forma = ''; return; }
  sesion_ = { id, k: f?.k || '', forma: '', raf: 0, antes: MEZCLA.voz, ajena: AJENA.v, bloqueo: null, mic: null, mel: null }; limpiarCante(sesion_); if (f?.tipo === 'local') { MEZCLA.voz = S.ajustes.bases?.[id] ? 0 : S.ajustes.karaoke.voz; aplicarMezcla(); KX.sonido(); } navigator.wakeLock?.request('screen').then((x) => { if (sesion_) sesion_.bloqueo = x; else x.release(); }).catch(() => {}); if (S.ajustes.karaoke.rango) traerMelodia(sesion_); pintarCante();
}
export function salirKaraoke() { const s = sesion_; if (!s) return; if (s.graba && s.graba.n > s.graba.hz * 10) terminarCante(); sesion_ = null; cancelAnimationFrame(s.raf); cerrarMic(s); s.bloqueo?.release().catch(() => {}); MEZCLA.voz = s.antes; if (AJENA.v !== s.ajena) vozAjena(s.ajena); MEZCLA.tono = 0; MEZCLA.ritmo = 100; aplicarMezcla(); KX.sonido(); }
const SIN_MIC = 'Sin permiso para el micrófono no se puede oír tu voz.';
export const accionesKaraoke = {
  'cante-mic': () => oirVoz().catch(() => KX.avisar(SIN_MIC)), 'cante-graba': () => grabarme().catch((e) => { console.warn(e); KX.avisar(SIN_MIC); }), 'cante-fin': () => terminarCante(), 'cante-otra': () => { KX.cerrarHoja(); if (sesion_) grabarme().catch(() => KX.avisar(SIN_MIC)); else location.hash = '#/karaoke'; },
  'cante-duo': async () => { S.ajustes.karaoke.duo = !S.ajustes.karaoke.duo; await guardarAjustes(); KX.pintar(); if (S.ajustes.karaoke.duo) KX.avisar('Se turnan por estrofas. El coro va juntos.'); }, 'cante-tono': () => { MEZCLA.tono = sesion_?.sugiere || 0; aplicarMezcla(); KX.sonido(); KX.pintar(); },
  'toma-oir': () => { if (TOMA.vivo) pararToma(); else oirToma(); pintarToma(); }, 'toma-sala': (d) => { TOMA.sala = d.k; S.ajustes.karaoke.sala = d.k; guardarAjustes(); TOMA.vivo?.x.ponerSala(d.k); pintarToma(); }, 'toma-afina': (d) => afinarToma(+d.k), 'toma-guardar': () => guardarToma(),
};
/** Los controles de la toma, dentro de la hoja. Devuelve true si era de aquí. */
export function moverToma(t) { const k = t.dataset.k; if (k !== 'toma-fuerza' && k !== 'toma-corre') return false; const v = +t.value; if (k === 'toma-fuerza') { TOMA.fuerza = v; TOMA.vivo?.x.ponerFuerza(v); t.nextElementSibling.textContent = `${tonoTexto(v)} dB`; } else { TOMA.corre = v; t.nextElementSibling.textContent = `${v} ms`; } return true; }
export function soltarTonoToma(t) { if (t.dataset.k !== 'toma-corre') return false; S.ajustes.karaoke.corre = TOMA.corre; guardarAjustes(); if (TOMA.vivo) { pararToma(); oirToma(); } return true; }
/** Los diales de la cabina. Devuelve el texto del valor. */
export function moverCabina(k, v) { MEZCLA[k] = v; if (k === 'voz') { S.ajustes.karaoke.voz = v; guardarAjustes(); } aplicarMezcla(); if (k === 'tono') miTonoAlDia(); return k === 'voz' ? (v <= -24 ? 'Fuera' : v ? `${v} dB` : 'Normal') : k === 'ritmo' ? `${v} %` : tonoTexto(v); }
