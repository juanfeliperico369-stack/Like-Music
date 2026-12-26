// «¿Qué suena?»: oye unos segundos por el micrófono y busca esa grabación entre tus archivos. El sonido no se guarda ni sale del dispositivo.
import { ES_ANDROID, esc, espera, num, plural, reloj } from './base.js';
import { S, agregarEscuchas, obraDePista } from './estado.js';
import { db } from './almacen.js';
import { describir, analizar } from './identidad.js';
import { decodificar } from './pulso.js';
import { HZ_RASTRO, rastroDe, rastroPasos, reconocer, comparar } from './rastro.js';
import { R, actual, alternar } from './reproductor.js';
import { portada, icono } from './arte.js';
import { arteObra, boton, soloIcono, ruta } from './vistas.js';

const SEGUNDOS = 9; const llaveR = (p) => `rastro:${p.id}`;
/** estado: nada, oyendo, buscando, si, no, error */
const O = { estado: 'nada', p: null, ms: 0, texto: '', contada: false }; let PO = { pintar() {}, avisar() {} }; let cinta = null;
const A = { hechas: null, malas: new Set(), corre: false };
const enOido = () => location.hash.startsWith('#/que-suena'); const refrescar = () => { if (enOido()) PO.pintar(); };

// ---- Aprender las canciones ----
async function listas() { if (!A.hechas) { const l = await Promise.all(S.pistas.map((p) => db.leer('varios', llaveR(p)).then((r) => (r ? p.id : null), () => null))); A.hechas = new Set(l.filter(Boolean)); } return A.hechas; }
const porAprender = () => S.pistas.filter((p) => !A.hechas?.has(p.id) && !A.malas.has(p.id) && !(p.dur > 15 * 60000));
function enUnCanal(b) { const x = b.getChannelData(0); if (b.numberOfChannels > 1) { const y = b.getChannelData(1); for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i]) / 2; } if (b.sampleRate === HZ_RASTRO) return x; const paso = b.sampleRate / HZ_RASTRO; const r = new Float32Array(Math.floor(x.length / paso)); for (let i = 0; i < r.length; i++) { let s = 0; const a = Math.floor(i * paso); const z = Math.max(a + 1, Math.floor((i + 1) * paso)); for (let j = a; j < z; j++) s += x[j]; r[i] = s / (z - a); } return r; }
async function aprender() {
  if (A.corre) { A.corre = false; return refrescar(); } A.corre = true; await listas(); refrescar(); let n = 0;
  for (const p of porAprender()) {
    if (!A.corre) break; if (document.hidden) { await espera(1500); }
    try { const g = rastroPasos(enUnCanal(await decodificar(p, HZ_RASTRO))); let paso = g.next(); while (!paso.done) { await espera(0); paso = g.next(); } const r = paso.value; if (!r.h.length) throw new Error('vacía'); await db.guardar('varios', r, llaveR(p)); A.hechas.add(p.id); } catch (e) { if (e?.name === 'QuotaExceededError') { PO.avisar('No queda espacio para aprender más canciones.'); break; } A.malas.add(p.id); }
    const b = document.querySelector('#aprendidas'); if (b) b.textContent = avanceTexto(); if (++n % 2 === 0) await espera(30);
  }
  A.corre = false; refrescar();
}
const avanceTexto = () => `${num(A.hechas?.size || 0)} de ${plural(S.pistas.length, 'canción aprendida', 'canciones aprendidas')}${A.malas.size ? `; ${plural(A.malas.size, 'no se pudo leer', 'no se pudieron leer')}` : ''}.`;
/** Quien quita un archivo de la biblioteca también quita su rastro. */
export const olvidarRastro = (ps) => { for (const p of ps) A.hechas?.delete(p.id); return db.borrar('varios', ps.map(llaveR)).catch(() => {}); };

// ---- Oír ----
async function oirAqui() {
  if (cinta) return parar();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { O.estado = 'error'; O.texto = 'Este navegador no presta el micrófono a las páginas.'; return refrescar(); }
  await listas(); if (R.sonando) alternar(); O.estado = 'oyendo'; O.p = null; O.contada = false; refrescar(); let via;
  try { via = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { O.estado = 'error'; O.texto = e.name === 'NotFoundError' ? 'No hay micrófono en este equipo.' : `Falta el permiso del micrófono. Actívalo en los ajustes ${ES_ANDROID ? 'de la app' : 'del navegador'} y vuelve a intentar.`; return refrescar(); }
  if (!enOido()) { via.getTracks().forEach((t) => t.stop()); O.estado = 'nada'; return; }
  const trozos = []; const g = new MediaRecorder(via); cinta = { g, via, viva: true }; const yo = cinta; g.ondataavailable = (e) => trozos.push(e.data); medidor(yo);
  g.onstop = async () => { via.getTracks().forEach((t) => t.stop()); yo.ctx?.close().catch(() => {}); if (cinta === yo) cinta = null; if (!yo.viva) { O.estado = 'nada'; return refrescar(); } O.estado = 'buscando'; refrescar(); try { await buscarla(new Blob(trozos, { type: g.mimeType })); } catch { O.estado = 'error'; O.texto = 'No se pudo entender lo que oyó el micrófono. Intenta otra vez.'; } refrescar(); };
  g.start(); O.ini = Date.now(); setTimeout(() => { if (g.state === 'recording') g.stop(); }, SEGUNDOS * 1000);
}
function parar() { if (!cinta) return; cinta.viva = false; if (cinta.g.state === 'recording') cinta.g.stop(); }
export const callarOido = () => { parar(); if (O.estado === 'error' || O.estado === 'no') O.estado = 'nada'; };
/** Las barras se mueven con lo que de verdad entra: si están quietas, el micrófono no oye. */
function medidor(yo) {
  try { const C = window.AudioContext || window.webkitAudioContext; yo.ctx = new C(); const n = yo.ctx.createAnalyser(); n.fftSize = 256; n.smoothingTimeConstant = 0.6; yo.ctx.createMediaStreamSource(yo.via).connect(n); const d = new Uint8Array(n.frequencyBinCount); const inicio = performance.now();
    const paso = () => { if (cinta !== yo) return; n.getByteFrequencyData(d); const l = document.querySelectorAll('#oreja i'); l.forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.06, d[2 + i * 5] / 255)})`; }); const f = document.querySelector('#falta'); if (f) f.textContent = `${Math.max(1, Math.ceil(SEGUNDOS - (performance.now() - inicio) / 1000))}`; requestAnimationFrame(paso); }; paso();
  } catch { /* sin medidor también oye */ }
}
/** Con la radio de la app no hace falta el micrófono: se comparan los últimos doce segundos que ya sonaron. */
const enEmisora = () => ES_ANDROID && !!actual()?.url && R.sonando;
async function oirEmisoraAqui() {
  await listas(); O.p = null; O.contada = false; O.estado = 'buscando'; refrescar();
  try { const r = await fetch(`/radio-oido?${Date.now()}`); if (!r.ok) throw new Error('corto'); const b = await r.arrayBuffer(); const hz = new DataView(b).getInt32(0, true); const m = new Int16Array(b.slice(4)); const n = Math.floor((m.length * HZ_RASTRO) / hz); const x = new Float32Array(n); for (let i = 0; i < n; i++) { const q = (i * hz) / HZ_RASTRO; const a = Math.floor(q); const f = q - a; x[i] = (m[a] * (1 - f) + (m[a + 1] ?? m[a]) * f) / 32768; } O.ini = Date.now() - (n / HZ_RASTRO) * 1000; await comparada(x); } catch { O.estado = 'error'; O.texto = 'La emisora apenas empieza. Espera unos segundos y vuelve a intentar.'; } refrescar();
}
async function buscarla(blob) {
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new Fuera(1, 1, HZ_RASTRO); } catch { c = new Fuera(1, 1, 44100); }
  const x = enUnCanal(await c.decodeAudioData(await blob.arrayBuffer())); return comparada(x);
}
async function comparada(x) {
  let alto = 0; for (const v of x) alto = Math.max(alto, Math.abs(v)); if (alto < 0.003) { O.estado = 'error'; O.texto = 'El micrófono no oyó nada. Acércalo al parlante.'; return; }
  // Un susurro y un parlante a todo volumen quedan al mismo nivel antes de comparar.
  for (let i = 0; i < x.length; i++) x[i] *= 0.5 / alto;
  const q = rastroDe(x); let mejor = null; const ps = S.pistas.filter((p) => A.hechas.has(p.id)); const finalistas = [];
  for (let i = 0; i < ps.length; i += 24) { const l = (await Promise.all(ps.slice(i, i + 24).map(async (p) => { const r = await db.leer('varios', llaveR(p)); return r && { id: p.id, grupo: obraDePista(p), h: r.h, t: r.t }; }))).filter(Boolean); if (mejor) l.push(mejor); const s = segundoYPrimero(q, l); mejor = s.mejor; finalistas.push(...s.otros); }
  const r = mejor && reconocer(q, [mejor]); const otro = Math.max(0, ...finalistas.filter((f) => f.grupo !== mejor?.grupo).map((f) => f.puntos));
  if (r && r.puntos >= otro * 1.9) { O.estado = 'si'; O.p = S.pistas.find((p) => p.id === r.id); O.ms = r.ms; O.t = Date.now(); } else O.estado = 'no';
}
/** De cada tanda se queda la más parecida; de las demás solo se guarda el puntaje. */
function segundoYPrimero(q, l) { let mejor = null; let mp = -1; const otros = []; for (const r of l) { const { puntos } = r.puntos === undefined ? comparar(q, r) : r; r.puntos = puntos; if (puntos > mp) { if (mejor) otros.push({ grupo: mejor.grupo, puntos: mp }); mejor = r; mp = puntos; } else otros.push({ grupo: r.grupo, puntos }); } return { mejor, otros }; }

export function vOido() {
  if (!A.hechas) listas().then(refrescar); const oyendo = O.estado === 'oyendo'; const busca = O.estado === 'buscando'; const k = O.p && obraDePista(O.p); const faltan = A.hechas ? porAprender().length : 0;
  const otraVia = `<ul class="opciones"><li><button type="button" data-a="abrir-shazam">Preguntarle a Shazam</button></li><li><button type="button" data-a="buscar-frase">Recuerdo un pedazo de la letra</button></li><li><a class="btn" href="#/deseos">Anotarla en Por oír</a></li></ul>`;
  const cuerpo = O.estado === 'si' ? `<section class="hallada" role="status">${portada(k, arteObra(k, 500), 'grande')}<div><h2><a href="${ruta('cancion', k)}">${esc(analizar({ ti: O.p.ti, ar: O.p.ar, al: O.p.al, f: 'local' }).titulo)}</a></h2><p>${esc(O.p.ar || '')}</p><p>${esc(describir(analizar({ ti: O.p.ti, ar: O.p.ar, al: O.p.al, f: 'local' })))}, por el ${reloj(O.ms)}.</p></div></section><p class="acciones">${O.contada ? '<b>Contada.</b>' : boton('oido-contar', 'Contar esta escucha', { clase: 'principal' })}${boton('oido-seguir', 'Seguirla desde ahí')}${boton('oido-oir', 'Oír otra')}</p>`
    : `<section class="oreja"><div id="oreja" aria-hidden="true">${'<i></i>'.repeat(15)}</div><button type="button" class="principal" data-a="oido-oir" ${busca ? 'disabled' : ''}>${icono('oido')}${oyendo ? 'Parar' : busca ? 'Buscando…' : 'Escuchar'}</button><p role="status">${oyendo ? 'Oyendo. Faltan <b id="falta">9</b> segundos.' : busca ? 'Comparando con tus canciones.' : O.estado === 'no' ? `<b>No está entre tus canciones aprendidas.</b> ${faltan ? 'Todavía faltan por aprender.' : 'Puede ser otra grabación.'}` : O.estado === 'error' ? esc(O.texto) : enEmisora() ? 'Compara lo que acaba de sonar en la emisora, sin usar el micrófono.' : 'Acerca el micrófono a la música.'}</p></section>${O.estado === 'no' ? otraVia : ''}`;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>¿Qué suena?</h1></header>${cuerpo}
  <section class="bloque"><h2>Lo que conoce</h2>${S.pistas.length ? `<p id="aprendidas">${A.hechas ? avanceTexto() : 'Contando…'}</p>${faltan ? `<p>${A.corre ? 'Aprendiendo. Puedes seguir usando la app.' : 'Aprende el sonido de cada archivo una sola vez. Con muchas canciones tarda varios minutos y gasta batería.'}</p>${boton('oido-aprender', A.corre ? 'Pausar' : 'Aprender mis canciones')}` : ''}` : `<p>Reconoce los archivos de tu biblioteca, sin internet. Todavía no hay ninguno.</p><a class="btn" href="#/biblioteca">Agregar música</a>`}</section>
  ${O.estado === 'no' ? '' : `<section class="bloque"><h2>Si no la tienes</h2><p>Ninguna app gratuita conoce toda la música sin un servicio pago detrás. Por eso Like Music te pasa a quien sí la conoce y guarda la respuesta cuando la compartes de vuelta.</p>${otraVia}</section>`}
  <details><summary>Cómo la reconoce</summary><p><b>Lo conocido:</b> compara lo que oye con una lista de canciones.</p><p><b>Lo poco conocido:</b> no compara el sonido entero. Marca los puntos más fuertes, como estrellas en el cielo, y busca la misma constelación. Avery Wang lo publicó en 2003, cuando Shazam se usaba marcando el 2580 desde un teléfono y la respuesta llegaba por mensaje de texto. Por eso distingue una versión de estudio de la misma canción en vivo, pero no reconoce si la tarareas.</p></details>`;
}

export function accionesOido({ pintar, avisar, abrirHoja, tocar, buscar }) {
  PO = { pintar, avisar };
  return {
    'oido-oir': () => (enEmisora() ? oirEmisoraAqui() : oirAqui()), 'oido-aprender': aprender,
    'oido-contar': async () => { if (O.contada || !O.p) return; O.contada = true; const p = O.p; await agregarEscuchas([{ id: `aire:${O.t}`, t: O.t, d: 0, dur: p.dur || 0, ti: p.ti, ar: p.ar || '', al: p.al || '', f: 'aire', via: 'aire' }]); pintar(); avisar('Contada como oída en el ambiente.'); },
    'oido-seguir': async () => { const p = O.p; const donde = O.ms + Date.now() - O.ini; await tocar([p]); if (donde < (p.dur || Infinity) - 3000) setTimeout(() => buscar(donde), 400); location.hash = '#/sonando'; },
    'abrir-shazam': () => { avisar('Cuando la encuentre, toca Compartir y escoge Like Music.'); if (ES_ANDROID) window.LMAndroid.abrirEn('com.shazam.android', '', 'https://www.shazam.com/', '', ''); else window.open('https://www.shazam.com/', '_blank', 'noopener'); },
    'buscar-frase': () => abrirHoja('Un pedazo de la letra', '<form data-f="frase" class="apilado"><label>Lo que recuerdas<input name="x" required maxlength="160" autocomplete="off"></label><p>Se busca en Google, entre comillas.</p><button class="principal">Buscar</button></form>'),
  };
}
export function buscarFrase(x) { const u = `https://www.google.com/search?q=${encodeURIComponent(`"${x.trim().replace(/"/g, '')}" letra canción`)}`; if (ES_ANDROID) location.href = u; else window.open(u, '_blank', 'noopener'); }
