// Calma: ratos para concentrarse, respirar, dejarse llevar y oír por capas. Y «Oír colores», que enseña a unir cada nota con un color. No es un tratamiento: es música con intención.
import { $, esc, plural, sinMover } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { icono } from './arte.js';
import { R, agachar, alternar } from './reproductor.js';
import { boton, soloIcono } from './vistas.js';
import { enFoco } from './puentes.js';
import { vivoAhora } from './pulso.js';
import { nombreNota } from './golpe.js';

export const CALMAS = {
  foco: { n: 'Concentrarme', d: 'Música sin sobresaltos, un reloj callado y una pausa al final.', min: [25, 45, 60], ic: 'espejo' },
  respirar: { n: 'Bajar el ritmo', d: 'El anillo se abre y se cierra. Respira con él: entra en cuatro, sale en seis.', min: [3, 5, 10], ic: 'dormir' },
  capas: { n: 'Oír por capas', d: 'Una sola canción, de otra manera: cada rato te digo qué seguir.', min: [4, 8], ic: 'galeria' },
};
/** Las guías de «Oír por capas». Se turnan sin afán. */
const GUIAS_C = ['Suelta los hombros y la mandíbula.', 'Sigue solo lo más grave. Déjalo caer en el pecho.', 'Ahora lo más agudo: platos, eses, dedos sobre cuerdas.', 'Busca un sonido que nunca habías notado.', 'Oye el lugar: ¿es un cuarto, una sala, un estadio?', 'Sigue la voz como si no entendieras el idioma.', 'Espera el silencio entre dos golpes.', 'Adivina lo que viene. ¿Acertaste?', '¿Dónde lo sientes en el cuerpo?', 'Ya no sigas nada. Deja que llegue todo junto.'];
/** En qué parte de la respiración va: { fase, q, n }. Cuatro segundos entra, seis sale. Pura. */
export function respiroEn(s) { const c = 10; const t = ((s % c) + c) % c; const suave = (x) => 0.5 - Math.cos(Math.PI * x) / 2; return t < 4 ? { fase: 'entra', q: suave(t / 4), n: Math.floor(s / c), va: 4 - Math.floor(t) } : { fase: 'sale', q: 1 - suave((t - 4) / 6), n: Math.floor(s / c), va: 10 - Math.floor(t) }; }
const CM = { que: '', min: 0, t0: 0, raf: 0, fin: false, dice: '', aviso: () => {}, pintar: () => {}, sesion: null, bajo: false };
export const iniciarCalma = (x) => Object.assign(CM, x);
export function salirCalma() { if (!CM.t0) return; cancelAnimationFrame(CM.raf); if (CM.bajo) { CM.bajo = false; agachar(false); } CM.t0 = 0; CM.que = ''; }
const FUENTES = `<details class="origen"><summary>De dónde sale esto</summary><p>Lo que generalmente se conoce: la música calmada relaja. Un análisis de 104 estudios (de Witte y otros, 2020) encontró que las sesiones con música bajan el estrés, un poco en el cuerpo y algo más en lo que la gente siente.</p><p>Lo poco conocido: el silencio también cuenta. En un experimento de 2006 (Bernardi y otros), una pausa de dos minutos entre músicas relajó más que la música lenta. Por eso al final de estos ratos hay silencio. Para leer, varios estudios coinciden en que la música con letra distrae más que la instrumental.</p><p>Esto acompaña; no reemplaza a un médico ni a un psicólogo. Si algo te preocupa, habla con uno.</p></details>`;
export function vCalma(k) {
  const x = CALMAS[k]; if (!x) { const f = enFoco(); return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Calma</h1></header><p class="entrada">Ratos para oír de verdad. ${f?.suena ? 'Usan lo que ya está sonando.' : 'Pon algo tranquilo, o deja que yo escoja.'}</p>
  <ul class="calmas">${Object.entries(CALMAS).map(([q, y]) => `<li class="bloque"><h2>${y.n}</h2><p>${y.d}</p><p class="acciones" role="group" aria-label="${y.n}">${y.min.map((m) => boton('calma-va', `${m} min`, { d: { q, m } })).join('')}</p></li>`).join('')}
  <li class="bloque"><h2>Oír colores</h2><p>Cada nota tiene un color en todas las escenas. Aquí aprendes a reconocerlo de oído.</p><p class="acciones"><a class="btn" href="#/colores">Entrenar</a></p></li>
  <li class="bloque"><h2>Dejarme llevar</h2><p>Un viaje lento: agua, seda, una estrella y nada más.</p><p class="acciones"><a class="btn" href="#/escena/seda">Seda</a><a class="btn" href="#/escena/nada">Nada</a><a class="btn" href="#/escena/orbita">Órbita</a></p></li></ul>
  ${CM.puente?.() || ''}${S.pistas.length > 5 ? `<p class="acciones">${boton('calma-musica', 'Escoge tú la música', { ic: 'azar', clase: 'principal' })}</p>` : ''}${FUENTES}`; }
  if (CM.que !== k) return '<section class="vacio"><cara-de quien="medialuz"></cara-de><h1>Calma</h1><p>Escoge cuánto tiempo tienes.</p><a class="btn" href="#/calma">Ver los ratos</a></section>';
  return `<div class="tablas calma"><canvas id="lienzo-c" aria-hidden="true"></canvas><header>${soloIcono('volver', 'atras', 'Terminar')}<span class="aire"></span><time id="c-reloj"></time></header><p id="c-dice" role="status"></p><footer>${soloIcono('foco-alternar', enFoco()?.suena ? 'pausa' : 'play', enFoco()?.suena ? 'Pausar' : 'Reproducir')}</footer></div>`;
}
const dosC = (n) => String(n).padStart(2, '0');
export function entrarCalma() {
  const l = $('#lienzo-c'); if (!l || !CM.que) return; const c = l.getContext('2d'); if (!CM.t0) { CM.t0 = performance.now(); CM.fin = false; CM.dice = ''; } cancelAnimationFrame(CM.raf); const estrellas = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]); let nivel = 0; let antes = 0;
  const cuadro_ = (ahora) => {
    if (!l.isConnected) return salirCalma(); CM.raf = requestAnimationFrame(cuadro_); if (document.hidden || ahora - antes < 30) return; antes = ahora; const r = l.getBoundingClientRect(); const z = Math.min(1.5, devicePixelRatio || 1); if (l.width !== Math.round(r.width * z) || l.height !== Math.round(r.height * z)) { l.width = Math.round(r.width * z); l.height = Math.round(r.height * z); } c.setTransform(z, 0, 0, z, 0, 0); const w = r.width; const h = r.height; const s = (ahora - CM.t0) / 1000; const total = CM.min * 60; const queda = Math.max(0, total - s); const callar = CM.que !== 'foco' && total > 150 ? 60 : 0;
    const v = vivoAhora(); nivel += ((v?.g || 0) - nivel) * 0.06; const b = respiroEn(CM.que === 'respirar' ? s : s * 0.6); const q = CM.que === 'foco' ? 0.35 + 0.1 * b.q : b.q; const f = c.createRadialGradient(w / 2, h * 0.47, 0, w / 2, h * 0.47, Math.max(w, h) * 0.75); f.addColorStop(0, `rgb(${Math.round(26 + 20 * q)},${Math.round(46 + 26 * q)},${Math.round(84 + 40 * q)})`); f.addColorStop(0.45, '#101D38'); f.addColorStop(1, '#070D1A'); c.fillStyle = f; c.fillRect(0, 0, w, h);
    c.fillStyle = '#F3E7D2'; for (const [x, y, k] of estrellas) { c.globalAlpha = 0.15 + 0.5 * k * (0.6 + 0.4 * Math.sin(s * 0.5 + k * 20)); c.fillRect(((x + s * 0.0006 * k) % 1) * w, y * h, 1 + k, 1 + k); } c.globalAlpha = 1;
    const R0 = Math.min(w, h) * (0.13 + 0.19 * q + nivel * 0.02); const y = h * 0.47; const g = c.createRadialGradient(w / 2, y, 0, w / 2, y, R0 * 1.7); g.addColorStop(0, '#FFF4DCEE'); g.addColorStop(0.08, '#FFE3B0AA'); g.addColorStop(0.5, '#FF5A6A2A'); g.addColorStop(1, '#FF5A6A00'); c.fillStyle = g; c.beginPath(); c.arc(w / 2, y, R0 * 1.7, 0, 7); c.fill(); const anillo = (a, o, an) => { c.strokeStyle = `rgba(243,231,210,${o})`; c.lineWidth = an; c.beginPath(); c.ellipse(w / 2, y, R0 * a, R0 * a * (CM.que === 'respirar' ? 1 : 0.34), CM.que === 'respirar' ? 0 : -0.32, 0, 7); c.stroke(); }; anillo(1, 0.95, 5); anillo(1.12, 0.35, 1.5); anillo(1.3, 0.15, 1);
    c.strokeStyle = '#3FE0A0'; c.globalAlpha = 0.55; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 80; i++) { const x = i / 80; c.lineTo(x * w, y + Math.sin(x * 22 + s * 0.8) * (4 + 26 * nivel + 8 * q) * Math.sin(x * Math.PI)); } c.stroke(); c.globalAlpha = 1;
    let t = ''; if (CM.fin) t = 'Listo. Quédate un momento así.'; else if (callar && queda < callar) { if (!CM.bajo) { CM.bajo = true; agachar(true); } t = 'Ahora un minuto casi en silencio.'; } else if (CM.que === 'respirar') t = b.fase === 'entra' ? 'Entra el aire' : 'Sale el aire'; else if (CM.que === 'capas') t = GUIAS_C[Math.floor(s / Math.max(18, (total - callar) / GUIAS_C.length)) % GUIAS_C.length]; else t = s < 8 ? 'Una sola cosa. Lo demás espera.' : '';
    if (t !== CM.dice) { CM.dice = t; const n = $('#c-dice'); if (n) { n.setAttribute('aria-live', CM.que === 'respirar' ? 'off' : 'polite'); n.textContent = t; } } const rl = $('#c-reloj'); const tx = `${Math.floor(queda / 60)}:${dosC(Math.floor(queda % 60))}`; if (rl && rl.textContent !== tx) rl.textContent = tx;
    if (!queda && !CM.fin) { CM.fin = true; if (CM.bajo) { CM.bajo = false; agachar(false); } const m = (S.ajustes.ratos ||= { n: 0, min: 0 }); m.n++; m.min += CM.min; guardarAjustes().catch(() => {}); if (CM.que === 'foco') CM.aviso('Se cumplió el rato. Párate, mira lejos y toma agua.'); }
    if (sinMover()) { cancelAnimationFrame(CM.raf); CM.raf = 0; setTimeout(() => { if (l.isConnected && CM.t0) CM.raf = requestAnimationFrame(cuadro_); }, 500); }
  }; CM.raf = requestAnimationFrame(cuadro_);
}
export const accionesCalma = () => ({ 'calma-va': ({ q, m }) => { salirCalma(); CM.que = q; CM.min = +m; location.hash = `#/calma/${q}`; }, 'calma-musica': () => CM.sesion?.('foco') });

// ---- Oír colores ----
/** El mismo color de cada nota en todas las escenas: el círculo de las notas puesto sobre el círculo de los colores. */
export const COLOR_NOTA = ['Rojo', 'Naranja', 'Amarillo', 'Lima', 'Verde', 'Esmeralda', 'Turquesa', 'Celeste', 'Azul', 'Violeta', 'Fucsia', 'Rosado'];
export const tonoNota = (n) => `hsl(${n * 30} 88% ${[2, 3, 4].includes(n) ? 50 : 60}%)`;
/** Se empieza con tres notas lejanas y se van sumando las de en medio. */
const ORDEN_N = [0, 4, 7, 9, 2, 5, 11, 10, 3, 6, 8, 1];
/** Cuántas notas hay abiertas: se abre otra cuando de las últimas diez van nueve bien. Pura. */
export const abiertasDe = (c) => ORDEN_N.slice(0, Math.max(3, Math.min(12, c?.n || 3)));
/** La que sigue: las que más se fallan salen más, y nunca la misma tres veces. Pura. */
export function otraNota(c, az, antes = []) { const l = abiertasDe(c).filter((n) => !(antes.length > 1 && antes[0] === n && antes[1] === n)); const peso = l.map((n) => 1 + 3 * (c?.f?.[n] || 0) / ((c?.b?.[n] || 0) + (c?.f?.[n] || 0) + 1) + (n === abiertasDe(c).at(-1) ? 0.8 : 0)); let x = az() * peso.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) { x -= peso[i]; if (x <= 0) return l[i]; } return l.at(-1); }
/** Anota una respuesta. Devuelve si se abrió otra nota. Pura salvo por c. */
export function anotarNota(c, n, bien) { c.n ||= 3; (bien ? c.b ||= {} : c.f ||= {})[n] = ((bien ? c.b : c.f)[n] || 0) + 1; (c.u ||= []).push(bien ? 1 : 0); if (c.u.length > 10) c.u.shift(); if (c.n < 12 && c.u.length === 10 && c.u.reduce((a, b) => a + b, 0) >= 9) { c.n++; c.u = []; return true; } return false; }
let CN = null; const NT = { va: -1, dijo: -1, antes: [], pausa: false, ayuda: true };
function sonarNota(n, cuando = 0) { CN ||= new (window.AudioContext || window.webkitAudioContext)(); CN.resume(); const t = CN.currentTime + 0.03 + cuando; const hz = 261.63 * 2 ** (n / 12); const g = CN.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.26, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.7); g.connect(CN.destination); const timbre = NT.antes.length % 3; for (const [k, v] of [[[1, 1], [2, 0.35], [3, 0.12]], [[1, 1], [3, 0.3], [5, 0.14]], [[1, 0.8], [2, 0.5], [4, 0.25]]][timbre]) { const o = CN.createOscillator(); const gg = CN.createGain(); o.type = 'sine'; o.frequency.value = hz * k; gg.gain.value = v; o.connect(gg).connect(g); o.start(t); o.stop(t + 1.8); } }
export function salirColores() { if (NT.pausa) { NT.pausa = false; if (!R.sonando) alternar(); } NT.va = NT.dijo = -1; }
export function vColores() {
  const c = S.ajustes.colores || { n: 3 }; const l = [...abiertasDe(c)].sort((a, b) => a - b); const suma = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0); const bien = suma(c.b); const todas = bien + suma(c.f); const ya = NT.dijo >= 0;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Oír colores</h1></header><p class="entrada">Suena una nota. ¿De qué color es? Son los mismos colores que encienden las escenas.</p>
  <section class="colores"><button type="button" class="sonar${ya ? ' ya' : ''}" data-a="color-oir" style="--c:${ya ? tonoNota(NT.va) : 'var(--campo)'}">${icono('parlante')}<span>${NT.va < 0 ? 'Empezar' : ya ? `${nombreNota(NT.va)}, ${COLOR_NOTA[NT.va].toLowerCase()}` : 'Oír otra vez'}</span></button>
  <p id="color-dice" role="status">${ya ? (NT.va === NT.dijo ? 'Sí, esa es.' : `Era ${COLOR_NOTA[NT.va].toLowerCase()}. Óyela otra vez pensando en ese color.`) : NT.va < 0 ? 'Con audífonos se oye mejor.' : '&nbsp;'}</p>
  <div class="paleta" role="group" aria-label="Colores">${l.map((n) => `<button type="button" data-a="color-es" data-n="${n}" style="--c:${tonoNota(n)}"${NT.va < 0 ? ' disabled' : ''}${ya && n === NT.va ? ' class="era"' : ''}><span>${COLOR_NOTA[n]}</span></button>`).join('')}</div>
  <p class="acciones">${ya ? boton('color-sig', 'Otra', { clase: 'principal' }) : ''}</p></section>
  <p class="nota">${todas ? `${bien} de ${plural(todas, 'nota', 'notas')} bien. Vas con ${l.length} de 12.` : 'Empiezas con tres notas. Cuando las domines, aparece otra.'}</p>
  <section class="bloque"><h2>Y con una canción</h2><p>En estas escenas la nota que manda pinta la luz. Ponlas y prueba a adivinar.</p><p class="acciones"><a class="btn" href="#/escena/aceite">Aceite</a><a class="btn" href="#/escena/nebulosa">Nebulosa</a><a class="btn" href="#/escena/solista">Solista</a></p></section>
  <details class="origen"><summary>De dónde sale esto</summary><p>Lo que generalmente se conoce: hay personas que ven colores al oír música. Se llama sinestesia y casi siempre viene de nacimiento.</p><p>Lo poco conocido: la asociación se entrena. En 2014 (Bor y otros, <i>Scientific Reports</i>) un grupo practicó con letras de colores media hora al día, cinco días por semana, durante nueve semanas, y varios terminaron viendo los colores. A los tres meses de parar, casi se les había ido. No se sabe si es la misma sinestesia de nacimiento. Aquí lo que se gana seguro es oído.</p></details>`;
}
export const accionesColores = ({ pintar }) => {
  const sigue_ = () => { NT.va = otraNota(S.ajustes.colores, Math.random, NT.antes); NT.antes.unshift(NT.va); NT.antes.length = Math.min(NT.antes.length, 9); NT.dijo = -1; pintar(); sonarNota(NT.va); };
  return { 'color-oir': () => { if (NT.va < 0) { if (R.sonando) { NT.pausa = true; alternar(); } return sigue_(); } sonarNota(NT.va); }, 'color-sig': sigue_, 'color-es': ({ n }) => { if (NT.dijo >= 0) return sonarNota(+n); NT.dijo = +n; const c = (S.ajustes.colores ||= { n: 3 }); const abre = anotarNota(c, NT.va, +n === NT.va); guardarAjustes().catch(() => {}); if (+n !== NT.va) { sonarNota(+n); sonarNota(NT.va, 1.1); } pintar(); if (abre) $('#color-dice').textContent = `Sí. Se abre una nota nueva: ${COLOR_NOTA[abiertasDe(c).at(-1)].toLowerCase()}.`; $('[data-a=color-sig]')?.focus({ preventScroll: true }); } };
};
export const selloCalma = () => (S.ajustes.ratos?.n ? `<p class="nota sello"><cara-de quien="medialuz"></cara-de>${esc(plural(S.ajustes.ratos.min, 'minuto', 'minutos'))} de calma</p>` : '');
