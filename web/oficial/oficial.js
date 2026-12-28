// La página oficial: la loma con los nueve músicos. Todos tocan la misma melodía a su manera, y la melodía es la montaña del fondo.
const q_ = (s) => document.querySelector(s); const quieto_ = matchMedia('(prefers-reduced-motion: reduce)');
// Medio compás que todos conocen, en ocho corcheas por compás. 0 es silencio; el número es la nota MIDI.
const MELODIA_O = [69, 0, 72, 74, 0, 0, 77, 0, 76, 0, 74, 0, 71, 0, 0, 0, 72, 0, 76, 79, 0, 0, 76, 0, 77, 0, 76, 0, 73, 0, 69, 0];
const ACORDES_O = [[50, 57, 60, 65], [43, 55, 59, 65], [48, 55, 59, 64], [45, 55, 61, 64]];
const PASOS_O = MELODIA_O.length; const CORCHEA = 60 / 96 / 2;
const BANDA_O = [
  { id: 'medialuz', en: 'Media Luz', q: 'la canta bajito', qe: 'hums it softly' }, { id: 'surco', en: 'Surco', q: 'la trae de lejos, en campanas', qe: 'brings it from afar, on bells' }, { id: 'onda', en: 'Onda', q: 'la dibuja con luces', qe: 'draws it with lights' },
  { id: 'rebobina', en: 'Rebobina', q: 'la toca en la guitarra de la esquina', qe: 'plays it on a street guitar' }, { id: 'alma', en: 'El Alma', q: 'la canta riendo y llorando', qe: 'sings it laughing and crying' }, { id: 'candela', en: 'Candela', q: 'la grita con los pitos', qe: 'shouts it on the horns' },
  { id: 'roble', en: 'Roble', q: 'le pone la voz grave', qe: 'gives it the low voice' }, { id: 'mr', en: 'Mr Music', q: 'le pone el golpe', qe: 'gives it the beat' }, { id: 'compas', en: 'Compás', q: 'la lleva a tiempo', qe: 'keeps it in time' },
];
let ingles = false; const activos = new Set(); const golpe_ = {}; let ac = null; let salidaO = null; let reloj_ = 0; let paso_ = 0; let cuando_ = 0; let raf_ = 0; let cinta_ = []; let ruido_ = null;
const hz_ = (n) => 440 * 2 ** ((n - 69) / 12);
/** Una nota con ataque y caída. forma: el timbre; corte: hasta dónde deja pasar el brillo. */
function suena_(t, n, dur, { forma = 'triangle', v = 0.1, corte = 5000, ataque = 0.01, desliz = 0, vib = 0 } = {}) {
  const o = ac.createOscillator(); const g = ac.createGain(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; o.type = forma; o.frequency.setValueAtTime(hz_(n + desliz), t); if (desliz) o.frequency.exponentialRampToValueAtTime(hz_(n), t + 0.07);
  if (vib) { const l = ac.createOscillator(); const p = ac.createGain(); l.frequency.value = 5.2; p.gain.value = vib; l.connect(p).connect(o.detune); l.start(t); l.stop(t + dur + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(f).connect(g).connect(salidaO); o.start(t); o.stop(t + dur + 0.05);
}
function chasquido_(t, dur, v, corte, tipo = 'highpass') { const s = ac.createBufferSource(); s.buffer = ruido_; const f = ac.createBiquadFilter(); f.type = tipo; f.frequency.value = corte; const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f).connect(g).connect(salidaO); s.start(t); s.stop(t + dur + 0.02); }
/** Qué hace cada quien en la corchea p. Devuelve la fuerza con la que se mueve, o 0. */
const TOCAN = {
  medialuz(t, p, m) { if (p % 4 !== 0) return 0; const n = MELODIA_O[p] || MELODIA_O[p + 2] || MELODIA_O[p + 3] || 69; suena_(t, n, CORCHEA * 5, { forma: 'sine', v: 0.11, ataque: 0.16, vib: 9 }); return 0.7; },
  surco(t, p, m) { if (!m || p % 2) return 0; suena_(t, m + 12, 1.5, { forma: 'sine', v: 0.06 }); suena_(t, m + 31, 0.5, { forma: 'sine', v: 0.016 }); return 0.6; },
  onda(t, p) { const a = ACORDES_O[p >> 3]; for (const k of [0, 1]) suena_(t + k * CORCHEA / 2, a[(p * 2 + k) % 4] + 24, 0.11, { forma: 'square', v: 0.016, corte: 2600 }); return p % 2 ? 0.35 : 0.6; },
  rebobina(t, p, m) { const a = ACORDES_O[p >> 3]; suena_(t, m || a[1 + (p % 3)] + 12, m ? 0.7 : 0.35, { forma: 'sawtooth', v: m ? 0.07 : 0.026, corte: 1700, ataque: 0.004 }); return m ? 0.8 : 0.3; },
  alma(t, p, m) { if (!m) return 0; suena_(t, m, CORCHEA * 2.3, { v: 0.12, ataque: 0.03, vib: 14, corte: 3200 }); suena_(t, m - ([71, 74].includes(m) ? 3 : 4), CORCHEA * 2.3, { forma: 'sine', v: 0.075, ataque: 0.05, vib: 11 }); return 1; },
  candela(t, p, m) { const d = [3, 6, 11, 14].includes(p % 16); if (!d) return 0; const a = ACORDES_O[p >> 3]; for (const n of [m || a[3] + 12, a[2] + 12]) suena_(t, n, 0.24, { forma: 'sawtooth', v: 0.045, corte: 3400, ataque: 0.012, desliz: -1 }); return 1; },
  roble(t, p) { const a = ACORDES_O[p >> 3]; const c = p % 8; if (![0, 3, 4, 6].includes(c)) return 0; suena_(t, (c === 4 ? a[1] - 12 : c === 6 ? a[0] + 7 : a[0]) - (a[0] > 47 ? 12 : 0), 0.5, { v: 0.26, corte: 520 }); return c === 0 ? 0.9 : 0.5; },
  mr(t, p) { const c = p % 8; if (c === 0 || c === 5) { const o = ac.createOscillator(); const g = ac.createGain(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(43, t + 0.13); g.gain.setValueAtTime(0.42, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g).connect(salidaO); o.start(t); o.stop(t + 0.26); return 1; } if (c === 2 || c === 6) { chasquido_(t, 0.13, 0.13, 1500, 'bandpass'); return 0.7; } return 0; },
  compas(t, p) { const clave = [0, 3, 6, 10, 12].includes(p % 16); chasquido_(t, 0.035, p % 2 ? 0.02 : 0.035, 7000); if (clave) suena_(t, 96, 0.07, { v: 0.075, ataque: 0.002 }); return clave ? 0.9 : 0.25; },
};
function preparar_() { if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); salidaO = ac.createGain(); salidaO.gain.value = 0.85; salidaO.connect(c).connect(ac.destination); ruido_ = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate); const d = ruido_.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
function adelantar_() { while (cuando_ < ac.currentTime + 0.14) { const m = MELODIA_O[paso_]; for (const id of activos) { const f = TOCAN[id](cuando_, paso_, m); if (f) cinta_.push([cuando_, id, f]); } cinta_.push([cuando_, '', paso_]); paso_ = (paso_ + 1) % PASOS_O; cuando_ += CORCHEA; } }
function arrancar_() { preparar_(); ac.resume(); if (reloj_) return; paso_ = 0; cuando_ = ac.currentTime + 0.06; cinta_ = []; reloj_ = setInterval(adelantar_, 30); raf_ = requestAnimationFrame(cuadro_); }
function callar_() { clearInterval(reloj_); reloj_ = 0; cancelAnimationFrame(raf_); cinta_ = []; for (const k in golpe_) golpe_[k] = 0; ac?.suspend(); aqui_ = -1; pintarTodo_(); }

// ---- El dibujo ----
const casas_ = new Map(); let aqui_ = -1; const oscuro_ = '#0B1526';
/** Una casa de la loma: el músico asomado a la terraza, y abajo la ventana, prendida si está tocando. */
function casa_(id, t) {
  const k = casas_.get(id); if (!k) return; const { l, c } = k; const w = l.width; const h = l.height; const si = activos.has(id); const col = COMPANIA[id].col; const b = golpe_[id] || 0; c.clearRect(0, 0, w, h);
  const piso = h * 0.66; const cara = w * 0.74; c.save(); c.globalAlpha = si ? 1 : 0.62; const salto = si && !quieto_.matches ? b * h * 0.045 : 0; c.translate(w / 2 - cara / 2, piso - cara * 0.98 - salto);
  if (id === 'alma') { c.translate(-cara * 0.06, cara * 0.2); c.scale(cara * 1.12 / 100, cara * 1.12 / 100); for (const [d, rot] of [[LLORA, 1], [RIE, -1]]) { const p = new Path2D(d); c.save(); c.translate(50, 60); if (si) c.rotate(rot * b * 0.05); c.translate(-50, -60); c.fillStyle = oscuro_; c.fill(p); c.lineWidth = 3.6; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = si ? COMPANIA.alma.col : '#C96A78'; c.stroke(p); const r = new Path2D(rot > 0 ? LLORA_CARA : RIE_CARA); c.fillStyle = c.strokeStyle; c.fill(r); c.restore(); } }
  else pintarRetrato(c, id, cara, { linea: '#130B1E', rasgo: '#130B1E', claro: '#FFF6E4', fondo: si ? col : '#7E8AAE', pinta: si ? col : '#7E8AAE', piel: '#C98B52', brasa: '#FFD166', luz: '#FFF1CF', tinta: '#130B1E', traje: '#4A4368', W: 0.085, t, b: si ? b : 0, o: si ? b * 0.8 : 0, va: si ? Math.sin(t * 2.4) * 0.5 : 0 });
  c.restore(); c.fillStyle = si ? col : '#33406B'; c.fillRect(w * 0.08, piso, w * 0.84, h - piso); c.fillStyle = si ? '#130B1E' : '#1A2448'; c.fillRect(w * 0.04, piso - h * 0.012, w * 0.92, h * 0.045);
  for (const x of [0.2, 0.56]) { c.fillStyle = si ? `rgba(255,244,220,${0.72 + b * 0.28})` : '#1A2448'; c.fillRect(w * x, piso + h * 0.1, w * 0.24, h * 0.16); c.fillStyle = si ? '#130B1E' : '#33406B'; c.fillRect(w * (x + 0.112), piso + h * 0.1, w * 0.016, h * 0.16); }
}
/** La montaña: la melodía como línea. Cada quien que entra deja su línea encima, y todas son la misma. */
function cerro_() {
  const l = q_('#cerro'); const r = l.getBoundingClientRect(); const px = Math.min(2, devicePixelRatio || 1); if (l.width !== Math.round(r.width * px)) { l.width = Math.round(r.width * px); l.height = Math.round(r.height * px); } const c = l.getContext('2d'); const w = l.width; const h = l.height; c.clearRect(0, 0, w, h);
  const pts = []; MELODIA_O.forEach((n, i) => { if (n) pts.push([(i + 0.5) / PASOS_O * w, h * (0.95 - (n - 67) / 12 * 0.55), i]); }); const ruta = (dy) => { c.beginPath(); c.moveTo(-20, h * 0.94 + dy); for (const [x, y] of pts) c.lineTo(x, y + dy); c.lineTo(w + 20, h * 0.94 + dy); };
  ruta(0); c.lineTo(w + 20, h); c.lineTo(-20, h); c.closePath(); const g = c.createLinearGradient(0, h * 0.3, 0, h); g.addColorStop(0, '#1B2752'); g.addColorStop(1, 'rgba(11,21,38,0)'); c.fillStyle = g; c.fill(); c.lineJoin = c.lineCap = 'round'; let k = 0;
  if (!activos.size) { ruta(0); c.strokeStyle = '#3B4A86'; c.lineWidth = 2 * px; c.stroke(); } for (const { id } of BANDA_O) if (activos.has(id)) { ruta(-k * 3 * px); c.strokeStyle = COMPANIA[id].col; c.lineWidth = 2 * px; c.stroke(); k++; }
  if (aqui_ >= 0) { let p = pts[0]; for (const x of pts) if (x[2] <= aqui_) p = x; c.fillStyle = '#FFF4DC'; c.beginPath(); c.arc(p[0], p[1] - Math.max(0, k - 1) * 3 * px, 6 * px, 0, Math.PI * 2); c.fill(); }
}
function pintarTodo_() { const t = ac ? ac.currentTime : 1.3; for (const { id } of BANDA_O) casa_(id, t); cerro_(); }
function cuadro_() { if (!reloj_) return; const t = ac.currentTime; for (const k in golpe_) golpe_[k] *= 0.88; let cambio = false; while (cinta_.length && cinta_[0][0] <= t) { const [, id, f] = cinta_.shift(); if (id) golpe_[id] = Math.max(golpe_[id] || 0, f); else { aqui_ = f; cambio = true; } } for (const id of activos) casa_(id, t); if (cambio) cerro_(); raf_ = requestAnimationFrame(cuadro_); }
function medir_() { const px = Math.min(2, devicePixelRatio || 1); for (const { l } of casas_.values()) { const r = l.getBoundingClientRect(); l.width = Math.round(r.width * px); l.height = Math.round(r.height * px); } pintarTodo_(); }

// ---- Lo que se lee ----
const CORTE_O = [[70, 'La original', 'The original', '#FFC145'], [31, 'La del casete, con la tos', 'The cassette, with the cough', '#35D0FF'], [12, 'La rápida', 'The fast one', '#FF9A4A'], [8, 'En vivo', 'Live', '#7ED08A'], [4, 'La del paradero', 'The one at the bus stop', '#B9A6FF']];
const CARAS_O = [
  ['cb', '#/cine', 'Se vuelve una película', 'It becomes a film', 'La app lee qué siente cada parte y escoge lugar, luz y personajes.', 'The app reads how each part feels and picks a place, a light and a cast.'],
  ['tj', '#/juegos', 'Se deja jugar', 'You can play it', 'Los golpes y la melodía arman el nivel. También con la radio en vivo.', 'The beat and the melody build the level. It works with live radio too.'],
  ['tb', '#/radio', 'Viene de otro país', 'It comes from abroad', 'Miles de emisoras en un globo que se gira con el dedo.', 'Thousands of stations on a globe you spin with your finger.'],
  ['pr', '#/karaoke', 'Se canta', 'You sing it', 'La letra a tiempo, tu tono, y tu versión grabada.', 'Lyrics in time, your key, and your own recording.'],
  ['pl', '#/baul', 'Guarda un recuerdo', 'It keeps a memory', 'Con quién estabas, cuándo y dónde. Con una foto o con tu voz.', 'Who you were with, when and where. With a photo or your voice.'],
  ['on', '#/barrio', 'Te presenta a alguien', 'It introduces you to someone', 'Siete casas al día, cada una un artista que no has oído. Y se acaba.', 'Seven houses a day, each one an artist you have not heard. Then it ends.'],
  ['ga', '#/escuela', 'Te enseña', 'It teaches you', 'A cantar, a afinar y a leer música con tus propias canciones.', 'To sing, to tune and to read music with your own songs.'],
];
function decir_() {
  document.documentElement.lang = ingles ? 'en' : 'es-CO'; for (const n of document.querySelectorAll('[data-en]')) { n.dataset.es ??= n.innerHTML; n.innerHTML = ingles ? n.dataset.en : n.dataset.es; }
  q_('#lengua').textContent = ingles ? 'Español' : 'English'; q_('#lengua').lang = ingles ? 'es' : 'en'; q_('#priv').href = ingles ? '../privacidad.en.html' : '../privacidad.html'; document.title = ingles ? 'Like Music, the official page' : 'Like Music, la página oficial';
  q_('#corte').innerHTML = CORTE_O.map(([n, es, en, c]) => `<li><b>${n}</b><i style="--n:${n};--c:${c}">${ingles ? en : es}</i></li>`).join(''); q_('#caras').innerHTML = CARAS_O.map(([k, r, a, b, d, e]) => `<li><a href="../${r}"><strong class="${k}">${ingles ? b : a}</strong><span>${ingles ? e : d}</span></a></li>`).join('');
  for (const x of BANDA_O) { const b = casas_.get(x.id).b; b.lastChild.textContent = x.en; b.setAttribute('aria-label', `${x.en}: ${ingles ? x.qe : x.q}`); b.title = ingles ? x.qe : x.q; } mandos_();
}
function mandos_() { q_('#todos').textContent = activos.size === BANDA_O.length ? (ingles ? 'Silence' : 'Que se callen') : ingles ? 'Everybody in' : 'Que entren todos'; for (const x of BANDA_O) casas_.get(x.id).b.setAttribute('aria-pressed', activos.has(x.id)); }
function cambiar_(id, si) { if (si) activos.add(id); else { activos.delete(id); golpe_[id] = 0; } mandos_(); if (activos.size) arrancar_(); else if (reloj_) callar_(); pintarTodo_(); }
q_('#marca').innerHTML = marcaChica();
BANDA_O.forEach((x, i) => { const b = document.createElement('button'); b.className = 'casa'; b.style.setProperty('--y', `${[10, 0, 14, -4, 6, -8, 4, -6, 8][i]}px`); const l = document.createElement('canvas'); b.append(l, document.createElement('span')); b.onclick = () => cambiar_(x.id, !activos.has(x.id)); q_('#banda').append(b); casas_.set(x.id, { l, c: l.getContext('2d'), b }); });
q_('#todos').onclick = () => { if (activos.size === BANDA_O.length) { activos.clear(); mandos_(); callar_(); return; } BANDA_O.forEach((x) => activos.add(x.id)); mandos_(); arrancar_(); pintarTodo_(); };
q_('#lengua').onclick = () => { ingles = !ingles; decir_(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && activos.size) { activos.clear(); mandos_(); callar_(); } });
ingles = !/^(es|ca|pt|gl)/.test(navigator.language || 'es'); decir_(); medir_(); addEventListener('resize', medir_);
