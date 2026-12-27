// Accesibilidad: la pantalla de ajustes, «Ver y sentir» para seguir la música sin oírla y el modo fácil de botones enormes.
import { $, ES_ANDROID, esc, reloj } from './base.js';
import { S } from './estado.js';
import { icono, portada } from './arte.js';
import { MANERAS, accesoAlDia, conManera, ponerAcceso, rige } from './acceso.js';
import { APARATO, ahoraSuena, moverTacto, vibrarYa } from './tacto.js';
import { nivelEn, vivoAhora } from './pulso.js';
import { PASO } from './medida.js';
import { enFoco } from './puentes.js';
import { partesDe } from './viaje.js';
import { letraVigente, lineaEn, msLetra } from './letra.js';
import { arteObra, boton, soloIcono } from './vistas.js';
import { guiaVoz } from './voz.js';

const tilde_ = (k, t, d = '', si = rige(k)) => `<label class="casilla"><span><strong>${t}</strong>${d ? `<small>${d}</small>` : ''}</span><input type="checkbox" data-ac="${k}" ${si ? 'checked' : ''}></label>`;
const escogerUno = (k, t, l) => `<label class="casilla"><span><strong>${t}</strong></span><select data-ac="${k}">${l.map(([v, n]) => `<option value="${v}" ${rige(k) === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
export const ATAJOS = [['Espacio', 'Reproducir o pausar'], ['N', 'La que sigue'], ['P', 'La anterior'], ['/', 'Buscar en todo'], ['V', 'Hablarle a la app'], ['U', 'Deshacer lo último que quitaste'], ['?', 'Ver esta lista']];
export const tablaAtajos = () => `<dl class="historia teclas">${ATAJOS.map(([k, t]) => `<div><dt><kbd>${k}</kbd></dt><dd>${t}</dd></div>`).join('')}</dl>`;
export function vAcceso() {
  const letra = rige('letra'); const vibra = S.ajustes.sentir;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Accesibilidad</h1></header><p class="entrada">Cada quien ve, oye y toca distinto. Escoge lo que te sirva: el cambio se ve de una.</p>
  <section class="bloque"><h2>A tu manera</h2><p>Un toque prende varias cosas a la vez. Se pueden sumar.</p><ul class="maneras llano">${Object.entries(MANERAS).map(([k, m]) => `<li><button type="button" data-a="manera" data-k="${k}" aria-pressed="${conManera(k)}"><i aria-hidden="true"></i><b>${m.n}</b><small>${m.d}</small></button></li>`).join('')}</ul>${Object.keys(MANERAS).some(conManera) ? `<p class="acciones">${boton('manera-fuera', 'Dejar todo como venía', { clase: 'leve' })}</p>` : ''}</section>
  <div class="dos"><div><section class="bloque"><h2>Ver y leer</h2><label class="dial"><span>Tamaño del texto</span><input type="range" min="100" max="200" step="10" value="${letra}" data-ac="letra" aria-valuetext="${letra} %"><output>${letra} %</output></label>
  ${tilde_('contraste', 'Más contraste', 'Fondo y texto en los extremos, con bordes marcados.')}${tilde_('sencilla', 'Letra sencilla', 'La del sistema, sin las letras dibujadas de cada estética.')}${tilde_('aire', 'Más espacio', 'Entre letras, palabras y renglones.')}${tilde_('grandes', 'Botones más grandes')}
  <p class="nota">Lo poco conocido: para la dislexia, separar letras y palabras tiene mejores pruebas a favor que las letras especiales. Aun así, no le sirve a todo el mundo.</p></section>
  <section class="bloque"><h2>Movimiento y luz</h2>${tilde_('quieto', 'Menos movimiento', 'Las pantallas cambian sin deslizarse y las escenas se quedan casi quietas.')}${tilde_('liso', 'Escenas sin golpes de luz', 'La luz sube y baja despacio en vez de saltar con cada golpe. Si te afectan los destellos, déjalo puesto.')}${tilde_('intensas', 'Luces intermitentes', 'Destellos fuertes en las escenas psicodélicas, hasta tres por segundo. Vienen apagados: pueden causar convulsiones en personas con epilepsia fotosensible.')}</section>
  <section class="bloque"><h2>Tocar</h2>${escogerUno('mano', 'Con qué mano', [['', 'Con las dos'], ['der', 'La derecha'], ['izq', 'La izquierda']])}<p class="nota">En el celular, lo que está arriba baja hasta el pulgar.</p>${tilde_('pulso', 'Toques firmes', 'Un toque repetido sin querer no cuenta, nada se mueve al deslizar una canción y los avisos esperan más.')}</section>
  <section class="bloque"><h2>Modo fácil</h2><p>Una sola pantalla con lo necesario y botones enormes.</p><p class="acciones"><a class="btn" href="#/facil">Abrir el modo fácil</a></p>${tilde_('facil', 'Empezar siempre ahí')}</section></div>
  <div><section class="bloque"><h2>Oír y sentir</h2><p>Para seguir la música con los ojos y con la mano: lo que viene, la letra y la canción contada en palabras.</p><p class="acciones"><a class="btn" href="#/sentir">Ver y sentir</a></p>
  ${tilde_('sentir', 'Vibrar con la música', APARATO.vibra ? 'El grave es un golpe largo; el agudo, un toque corto. Gasta algo más de batería.' : 'Este equipo no vibra. En un celular con Android, sí.', vibra)}
  ${vibra ? `${tilde_('siempre', 'En todas las pantallas', 'No solo en las escenas.')}${escogerUno('fuerza', 'Qué tan fuerte', [['suave', 'Suave'], ['media', 'Media'], ['fuerte', 'Fuerte']])}` : ''}
  ${ES_ANDROID ? `<h3>Un solo oído</h3><p>Android junta los dos lados para todas las apps: en sus ajustes se llama «Audio mono».</p>${boton('acceso-android', 'Abrir los ajustes de Android')}` : tilde_('mono', 'Los dos lados en cada oído', 'Para que con un solo audífono no se pierda nada. Vale para la música de esta app.')}
  <p class="nota">Para darle más volumen a un oído que al otro, abre <a href="#/sonido">Sonido</a>.</p></section>
  <section class="bloque"><h2>Hablar</h2><p>Pide música con la voz, sin tocar los botones.</p><p class="acciones">${boton('hablar', 'Hablarle a la app', { ic: 'voz', clase: 'principal' })}</p><details><summary>Qué puedes decir</summary>${guiaVoz()}</details>${tilde_('habla', 'Que conteste en voz alta')}${escogerUno('anuncia', 'Decir cada canción al empezar', [['no', 'No'], ['lector', 'Con mi lector de pantalla'], ['voz', 'Con la voz de la app']])}</section>
  <section class="bloque"><h2>Teclado</h2>${tilde_('atajos', 'Atajos de una tecla', 'Apágalos si usas un programa de dictado o las teclas se te van sin querer.')}${tablaAtajos()}</section></div></div>
  <p class="nota">¿Algo te estorba o no te deja usar la app? Cuéntalo en <a href="https://github.com/juanfeliperico369-stack/Like-Music/issues" target="_blank" rel="noopener">la página del proyecto</a>. Es pública: no pongas ahí datos personales ni de salud.</p>`;
}

// ---- La canción contada ----
/** Golpes por minuto, o 0 si no hay un pulso claro. Se busca el ritmo más lento en el que casi todos los golpes caen a tiempo, por tramos de 30 segundos. Pura. */
export function tempoDe(golpes) {
  if (golpes.length < 12) return 0; const tramos = new Map(); for (const i of golpes) { const t = i * PASO; const k = Math.floor(t / 30000); if (!tramos.has(k)) tramos.set(k, []); tramos.get(k).push(t); } const l = [...tramos.values()].filter((x) => x.length >= 6); if (!l.length) return 0;
  const nota = (bpm) => { const w = (2 * Math.PI * bpm) / 60000; let s = 0; let n = 0; for (const x of l) { let c = 0; let d = 0; for (const t of x) { c += Math.cos(w * t); d += Math.sin(w * t); } s += Math.hypot(c, d); n += x.length; } return s / n; };
  const todos = []; for (let b = 50; b <= 190; b += 0.5) todos.push([b, nota(b)]); const mejor = Math.max(...todos.map((x) => x[1])); if (mejor < 0.45) return 0;
  const i = todos.findIndex((x) => x[1] >= mejor * 0.86); let j = i; while (todos[j + 1] && todos[j + 1][1] >= todos[j][1]) j++; let b = todos[j][0]; while (b < 70) b *= 2; return Math.round(b);
}
const NIVELES = ['Muy suave', 'Suave', 'A media fuerza', 'Fuerte', 'Lo más fuerte'];
/** Las partes de una canción en palabras: [{ de, a, nivel, sube, dice }]. Dos partes iguales seguidas se cuentan como una. Pura. */
export function relatoDe(p) {
  const partes = partesDe(p); const fin = p.n * PASO; const fs = partes.map((x) => x.f); const min = Math.min(...fs); const ancho = Math.max(...fs) - min;
  const l = partes.map((x, i) => {
    const a = partes[i + 1]?.de ?? fin; const [d, h] = [Math.floor(x.de / PASO), Math.floor(a / PASO)]; let g = 0; let ag = 0; for (let j = d; j < h; j++) { g += p.g[j]; ag += p.a[j]; } const n = Math.max(1, h - d) * 255; g /= n; ag /= n; const seg = Math.max(1, (a - x.de) / 1000); const golpes = p.golpes.filter((j) => j >= d && j < h).length / seg;
    return { de: x.de, a, nivel: ancho < 0.04 ? 2 : Math.min(4, Math.floor(((x.f - min) / ancho) * 5)), dice: [g > ag * 1.35 ? 'g' : ag > g * 1.35 ? 'a' : '', golpes < 0.35 ? 'pocos' : golpes > 1.7 ? 'muchos' : ''].filter(Boolean) };
  });
  const r = []; for (const x of l) { const u = r.at(-1); if (u && u.nivel === x.nivel && u.dice.join() === x.dice.join()) u.a = x.a; else r.push({ ...x, sube: u ? Math.sign(x.nivel - u.nivel) : 0 }); } return r;
}
const DICEN = { g: 'mucho grave', a: 'mucho agudo', pocos: 'casi sin golpes', muchos: 'golpes seguidos' };
const andar = (bpm) => (bpm < 90 ? 'con calma' : bpm < 116 ? 'como al caminar' : bpm < 140 ? 'como al trotar' : 'muy rápido');
const filaParte = (x) => `<li data-de="${x.de}"><b>${reloj(x.de)}</b><span><strong>${NIVELES[x.nivel]}</strong>${x.dice.length ? `<small>${x.dice.map((y) => DICEN[y]).join(' · ')}</small>` : ''}</span></li>`;
export function vSentir() {
  const f = enFoco(); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Ver y sentir</h1></header>`; if (!f) return `${cab}<div class="vacio"><cara-de quien="medialuz"></cara-de><h2>Falta la música</h2><p>${ES_ANDROID ? 'Pon una canción aquí o en cualquier app y vuelve.' : 'Pon una canción y vuelve.'}</p></div>`;
  return `${cab}<div class="versentir"><p class="quien-suena"><strong>${esc(f.p.ti)}</strong> ${esc(f.p.ar || '')}</p><p id="linea-viva" class="linea-viva"></p>
  <canvas id="cinta-viva" role="img" aria-label="${f.tipo === 'local' ? 'Graves abajo y agudos arriba; la raya es el momento de ahora y a la derecha está lo que viene' : 'Graves abajo y agudos arriba, según van sonando'}"></canvas><p id="parte-viva" class="parte-viva"></p>
  <div class="mandos grandes">${soloIcono('foco-ant', 'ant', 'Anterior')}${soloIcono('foco-alternar', f.suena ? 'pausa' : 'play', f.suena ? 'Pausar' : 'Reproducir', {}, 'central')}${soloIcono('foco-sig', 'sig', 'Siguiente')}</div>
  <p class="acciones centro">${APARATO.vibra ? `<button type="button" data-a="sentir" aria-pressed="${!!S.ajustes.sentir}">${icono('sentir')}<span>Vibrar con la música</span></button>` : ''}<a class="btn" href="#/escena/${S.ajustes.escena || 'viaje'}">Escenas</a><a class="btn" href="#/letra">Letra</a></p></div>
  <section id="contada"><h2>La canción contada</h2><p class="nota">Midiendo el sonido…</p></section>
  <p class="nota">Lo poco conocido: en 2001 un estudio encontró que, en personas sordas, una vibración en la mano también activa la zona del cerebro que oye. Y la piel siente mejor las vibraciones cerca de los 250 por segundo. Por eso, para sentir más, apoya el celular en la palma o en una mesa.</p>`;
}
let relojV = 0; let contada = null; let llaveV = ''; const huellaV = [];
/** Lo que se dice de la canción cuando su archivo se dejó medir. */
function pintarContada(t) {
  const n = $('#contada'); if (!n) return; const p = t.pulso; const llaveNueva = `${t.f.p.id}|${!!p}|${t.midiendo}`; if (llaveV === llaveNueva && n.dataset.ya) return; llaveV = llaveNueva; n.dataset.ya = 1; contada = p ? relatoDe(p) : null;
  if (!p) { n.innerHTML = `<h2>La canción contada</h2><p class="nota">${t.midiendo ? 'Midiendo el sonido…' : t.f.tipo === 'local' ? 'Este archivo no se pudo medir.' : ES_ANDROID ? 'De otras apps y de la radio solo se ve lo que va sonando: para contar la canción entera hace falta el archivo.' : 'En la web solo se pueden medir tus archivos.'}</p>`; return; }
  const bpm = tempoDe(p.golpes); const alta = contada.reduce((a, x) => (x.nivel > a.nivel ? x : a), contada[0]);
  n.innerHTML = `<h2>La canción contada</h2><p class="entrada">${bpm ? `Dura ${reloj(t.dur)} y va a ${bpm} golpes por minuto, ${andar(bpm)}.` : `Dura ${reloj(t.dur)} y no lleva un golpe parejo.`}${contada.length > 1 ? ` Su momento más fuerte empieza en ${reloj(alta.de)}.` : ''}</p><ol class="contada">${contada.map(filaParte).join('')}</ol>`;
}
function pintarCinta(t) {
  const c = $('#cinta-viva'); if (!c) return; const z = Math.min(2, devicePixelRatio || 1); const w = c.clientWidth; const h = c.clientHeight; if (!w) return; if (c.width !== Math.round(w * z) || c.height !== Math.round(h * z)) { c.width = Math.round(w * z); c.height = Math.round(h * z); } const x = c.getContext('2d'); x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, w, h);
  const e = getComputedStyle(document.documentElement); const [tinta, grave, agudo, linea] = ['--tinta', '--accion', '--contra', '--suave'].map((k) => e.getPropertyValue(k).trim()); const medio = h * 0.4; const ANCHO = 9000; const ahoraX = t.pulso ? w * 0.28 : w * 0.96; const paso = 5; const atras = ahoraX / w;
  for (let px = 0; px < w; px += paso) {
    const dt = (px / w - atras) * ANCHO; let g = 0; let a = 0; if (t.pulso) { const ms = Math.floor((t.ms + dt) / 60) * 60; if (ms < 0 || ms > t.dur) continue; ({ g, a } = nivelEn(t.pulso, ms)); } else { const q = huellaV[Math.round(huellaV.length - 1 + dt / 80)]; if (!q) continue; [g, a] = q; }
    x.globalAlpha = dt <= 0 ? 1 : 0.55; x.fillStyle = grave; x.fillRect(px, medio + 3, paso - 1.5, Math.max(2, g * (h - medio - 6))); x.fillStyle = agudo; const y = Math.max(2, a * (medio - 6)); x.fillRect(px, medio - 3 - y, paso - 1.5, y);
  }
  x.globalAlpha = 1; x.fillStyle = linea; x.fillRect(0, medio - 0.5, w, 1); if (t.pulso) { x.fillStyle = tinta; x.fillRect(ahoraX - 1.5, 0, 3, h); }
}
let guardaHuella = 0; let lineaDicha = '';
function pasoSentir() {
  if (document.hidden) return; const t = ahoraSuena(); if (!t || !$('#cinta-viva')) return; if (!t.pulso && performance.now() - guardaHuella >= 80) { guardaHuella = performance.now(); huellaV.push([t.g, t.a]); if (huellaV.length > 130) huellaV.shift(); } pintarContada(t); pintarCinta(t);
  const L = letraVigente(); const i = L.lineas ? lineaEn(L.lineas, msLetra(t.ms)) : -1; const dice = L.lineas ? L.lineas[i]?.x || '♪' : ''; if (dice !== lineaDicha || !$('#linea-viva').textContent) { lineaDicha = dice; $('#linea-viva').textContent = dice; }
  const n = $('#parte-viva'); let que = ''; if (contada) { const j = contada.findLastIndex((y) => y.de <= t.ms); const y = contada[j]; const s = contada[j + 1]; const faltan = s ? Math.ceil((s.de - t.ms) / 1000) : 99; que = s && faltan <= 10 ? `${s.sube > 0 ? 'Sube' : s.sube < 0 ? 'Baja' : 'Cambia'} en ${faltan}…` : y ? NIVELES[y.nivel] : ''; const li = $('#contada li[aria-current]'); const va = j >= 0 && $(`#contada li:nth-child(${j + 1})`); if (va && li !== va) { li?.removeAttribute('aria-current'); va.setAttribute('aria-current', 'true'); } } else if (!t.pulso && ES_ANDROID && t.f.tipo !== 'local' && t.suena && !vivoAhora()) que = 'Con el permiso de micrófono se ve el sonido de las otras apps; no se graba nada.'; if (n.textContent !== que) n.textContent = que;
}
export function entrarSentir() { llaveV = ''; lineaDicha = ''; huellaV.length = 0; clearInterval(relojV); relojV = setInterval(pasoSentir, rige('quieto') ? 500 : 50); pasoSentir(); }
export function salirSentir() { clearInterval(relojV); relojV = 0; contada = null; }

// ---- Modo fácil ----
export function vFacil() {
  const f = enFoco(); const s = S.salida; const tecla = (a, ic, t, d = {}) => `<button type="button" class="tecla" data-a="${a}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${icono(ic)}<span>${t}</span></button>`; const fav = S.ajustes.radio?.favs?.[0] || S.ajustes.radio?.recientes?.[0];
  return `<div class="facil"><header class="cab"><h1>${f ? esc(f.p.ti) : 'No suena nada'}</h1>${boton('volver', 'Salir')}</header>${f ? `<div class="suena-f">${portada(f.k, arteObra(f.k, 500), 'media')}<p>${esc(f.p.ar || f.nombre || '')}</p></div>` : ''}
  <button type="button" class="tecla enorme principal" data-a="${f ? 'foco-alternar' : 'facil-poner'}" data-que="azar">${icono(f?.suena ? 'pausa' : 'play')}<span>${f?.suena ? 'Pausar' : f ? 'Reproducir' : 'Poner música'}</span></button>
  <div class="teclas-f">${f ? tecla('foco-ant', 'ant', 'Anterior') + tecla('foco-sig', 'sig', 'Siguiente') : ''}${s?.max ? tecla('facil-volumen', 'menos', 'Menos volumen', { n: -1 }) + tecla('facil-volumen', 'mas', 'Más volumen', { n: 1 }) : ''}
  ${tecla('facil-poner', 'gusta', 'Mis favoritas', { que: 'favoritas' })}${tecla('facil-poner', 'radio', fav ? esc(fav.ti) : 'Radio', { que: 'radio' })}${tecla('facil-poner', 'azar', 'Sorpréndeme', { que: 'azar' })}${tecla('hablar', 'voz', 'Hablar')}</div></div>`;
}
/** Un cambio en la pantalla de Accesibilidad. */
export async function cambioAcceso(t, listo) {
  const k = t.dataset.ac; if (!k) return false; const foco = `[data-ac="${k}"]`; if (k === 'sentir') { S.ajustes.sentir = t.checked; await ponerAcceso('fuerza', rige('fuerza')); if (t.checked) vibrarYa({ ms: 60, f: 1 }); } else { await ponerAcceso(k, t.type === 'checkbox' ? t.checked : k === 'letra' ? +t.value : t.value); if (k === 'fuerza') vibrarYa({ ms: 60, f: 1 }); }
  moverTacto(false); listo(k); $(foco)?.focus({ preventScroll: true }); return true;
}
export const moverLetraAcceso = (t) => { if (t.dataset.ac !== 'letra') return false; t.nextElementSibling.textContent = `${t.value} %`; t.setAttribute('aria-valuetext', `${t.value} %`); return true; };
export const accesoCargado = () => { S.ajustes.acceso = accesoAlDia(S.ajustes.acceso); };
