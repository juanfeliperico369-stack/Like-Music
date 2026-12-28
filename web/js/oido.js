// «¿Qué suena?»: oye unos segundos por el micrófono y busca esa grabación entre tus archivos. El sonido no se guarda ni sale del dispositivo.
import { ES_ANDROID, esc, espera, num, plural, reloj } from './base.js';
import { S, agregarEscuchas, obraDePista } from './estado.js';
import { db } from './almacen.js';
import { describir, analizar } from './identidad.js';
import { decodificar } from './pulso.js';
import { aRastro, medirAparte } from './medida.js';
import { HZ_RASTRO, rastroDe, reconocer, comparar } from './rastro.js';
import { tarareoPasos, dibujoDe, tonadas } from './tarareo.js';
import { R, actual, alternar } from './reproductor.js';
import { portada, icono } from './arte.js';
import { arteObra, boton, soloIcono, ruta } from './vistas.js';

const SEGUNDOS = 15; /** Cuándo se intenta: si a los tres segundos ya es clara, no hace esperar. */ const INTENTOS = [3, 5, 8, 11, 14.6]; const llaveR = (p) => `rastro:${p.id}`;
/** estado: nada, oyendo, buscando, si, quiza (se tarareó y se parece a…), no, error */
const O = { estado: 'nada', p: null, ms: 0, texto: '', contada: false }; let PO = { pintar() {}, avisar() {} }; let cinta = null;
const A = { hechas: null, malas: new Set(), corre: false, sola: false };
const enOido = () => location.hash.startsWith('#/que-suena'); const refrescar = () => { if (enOido()) PO.pintar(); };

// ---- Aprender las canciones ----
async function listas() { if (!A.hechas) { const l = await Promise.all(S.pistas.map((p) => db.leer('varios', llaveR(p)).then((r) => (r ? p.id : null), () => null))); A.hechas = new Set(l.filter(Boolean)); } return A.hechas; }
const porAprender = () => S.pistas.filter((p) => !A.hechas?.has(p.id) && !A.malas.has(p.id) && !(p.dur > 15 * 60000));
async function aprender() {
  if (A.corre) { A.corre = false; return refrescar(); } A.corre = true; await listas(); refrescar(); let n = 0;
  for (const p of porAprender()) {
    if (!A.corre) break; if (document.hidden) { await espera(1500); }
    try { const r = await medirAparte('rastro', await decodificar(p, HZ_RASTRO)); if (!r.h.length) throw new Error('vacía'); await db.guardar('varios', r, llaveR(p)); A.hechas.add(p.id); } catch (e) { if (e?.name === 'QuotaExceededError') { PO.avisar('No queda espacio para aprender más canciones.'); break; } A.malas.add(p.id); }
    const b = document.querySelector('#aprendidas'); if (b) b.textContent = avanceTexto(); if (++n % 2 === 0) await espera(30);
  }
  A.corre = false; refrescar();
}
const avanceTexto = () => `${num(A.hechas?.size || 0)} de ${plural(S.pistas.length, 'canción aprendida', 'canciones aprendidas')}${A.malas.size ? `; ${plural(A.malas.size, 'no se pudo leer', 'no se pudieron leer')}` : ''}.`;
/** Quien quita un archivo de la biblioteca también quita su rastro. */
export const olvidarRastro = (ps) => { for (const p of ps) { A.hechas?.delete(p.id); AMANO.delete(p.id); } return db.borrar('varios', ps.flatMap((p) => [llaveR(p), `dibujo:${p.id}`, `acordes:${p.id}`])).catch(() => {}); };

// ---- Oír ----
async function oirAqui() {
  if (cinta) return parar();
  if (!navigator.mediaDevices?.getUserMedia ) { O.estado = 'error'; O.texto = 'Este navegador no presta el micrófono a las páginas.'; return refrescar(); }
  await listas(); if (R.sonando) alternar(); O.estado = 'oyendo'; O.p = null; O.quiza = null; O.contada = false; refrescar(); let via;
  try { via = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { O.estado = 'error'; O.texto = e.name === 'NotFoundError' ? 'No hay micrófono en este equipo.' : `Falta el permiso del micrófono. Actívalo en los ajustes ${ES_ANDROID ? 'de la app' : 'del navegador'} y vuelve a intentar.`; return refrescar(); }
  if (!enOido()) { via.getTracks().forEach((t) => t.stop()); O.estado = 'nada'; return; }
  const C = window.AudioContext || window.webkitAudioContext; const yo = cinta = { via, viva: true, ctx: new C(), ini: performance.now(), l: [], n: 0 }; await yo.ctx.resume().catch(() => {}); O.ini = Date.now(); medidor(yo);
  const toma = yo.ctx.createScriptProcessor(4096, 1, 1); const mudo = yo.ctx.createGain(); mudo.gain.value = 0; yo.fuente.connect(toma).connect(mudo).connect(yo.ctx.destination); toma.onaudioprocess = (e) => { yo.l.push(e.inputBuffer.getChannelData(0).slice()); yo.n += 4096; };
  const oido = () => { const hz = yo.ctx.sampleRate; const x = new Float32Array(yo.n); let k = 0; for (const t of yo.l) { x.set(t, k); k += t.length; } return aRastro(x, hz); };
  for (const [i, s] of INTENTOS.entries()) { const ultimo = i === INTENTOS.length - 1; while (yo.viva && yo.n / yo.ctx.sampleRate < s && performance.now() - yo.ini < (s + 2) * 1000) await espera(80); if (!yo.viva) break; if (ultimo) { O.estado = 'buscando'; refrescar(); } try { await comparada(oido(), ultimo, i > 1); } catch { O.estado = 'error'; O.texto = 'No se pudo entender lo que oyó el micrófono. Intenta otra vez.'; } if (O.estado !== 'oyendo') break; }
  via.getTracks().forEach((t) => t.stop()); yo.ctx.close().catch(() => {}); if (cinta === yo) cinta = null; if (!yo.viva) O.estado = 'nada'; if (O.estado === 'si' && S.ajustes.sentir !== false) navigator.vibrate?.(40); refrescar();
}
function parar() { if (!cinta) return; cinta.viva = false; }
export const callarOido = () => { parar(); if (O.estado === 'error' || O.estado === 'no') O.estado = 'nada'; };
/** Las barras se mueven con lo que de verdad entra: si están quietas, el micrófono no oye. */
function medidor(yo) {
  yo.fuente = yo.ctx.createMediaStreamSource(yo.via); try { const n = yo.ctx.createAnalyser(); n.fftSize = 256; n.smoothingTimeConstant = 0.6; yo.fuente.connect(n); const d = new Uint8Array(n.frequencyBinCount); 
    const paso = () => { if (cinta !== yo) return; n.getByteFrequencyData(d); const l = document.querySelectorAll('#oreja i'); l.forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.06, d[2 + i * 5] / 255)})`; }); requestAnimationFrame(paso); }; paso();
  } catch { /* sin medidor también oye */ }
}
/** Con la radio de la app no hace falta el micrófono: se comparan los últimos doce segundos que ya sonaron. */
const enEmisora = () => ES_ANDROID && !!actual()?.url && R.sonando;
async function oirEmisoraAqui() {
  await listas(); O.p = null; O.contada = false; O.estado = 'buscando'; refrescar();
  try { const r = await fetch(`/radio-oido?${Date.now()}`); if (!r.ok) throw new Error('corto'); const b = await r.arrayBuffer(); const hz = new DataView(b).getInt32(0, true); const m = new Int16Array(b.slice(4)); const n = Math.floor((m.length * HZ_RASTRO) / hz); const x = new Float32Array(n); for (let i = 0; i < n; i++) { const q = (i * hz) / HZ_RASTRO; const a = Math.floor(q); const f = q - a; x[i] = (m[a] * (1 - f) + (m[a + 1] ?? m[a]) * f) / 32768; } O.ini = Date.now() - (n / HZ_RASTRO) * 1000; await comparada(x); } catch { O.estado = 'error'; O.texto = 'La emisora apenas empieza. Espera unos segundos y vuelve a intentar.'; } refrescar();
}
/** Los rastros se dejan a mano mientras quepan: la segunda vez la respuesta es casi inmediata. Cada par pesa seis bytes. */
const AMANO = new Map(); let pesoA = 0; async function rastroDePista(p) { let r = AMANO.get(p.id); if (r) return r; const x = await db.leer('varios', llaveR(p)); if (!x) return null; r = { id: p.id, grupo: obraDePista(p), h: x.h, t: x.t }; if (pesoA < 9e6) { pesoA += x.h.length; AMANO.set(p.id, r); } return r; }
/** Emisoras y tocadiscos a veces van un poco más rápido o más despacio: se estira lo oído y se vuelve a comparar. Pura. */
export function aVelocidad(x, v) { const n = Math.floor(x.length / v); const r = new Float32Array(n); for (let i = 0; i < n; i++) { const q = i * v; const a = Math.floor(q); const f = q - a; r[i] = x[a] * (1 - f) + (x[a + 1] ?? x[a]) * f; } return r; }
async function comparada(x, ultimo = true, canta = ultimo) {
  let alto = 0; for (const v of x) alto = Math.max(alto, Math.abs(v)); if (alto < 0.003) { if (!ultimo) return; O.estado = 'error'; O.texto = 'El micrófono no oyó nada. Acércalo al parlante.'; return; }
  // Un susurro y un parlante a todo volumen quedan al mismo nivel antes de comparar.
  for (let i = 0; i < x.length; i++) x[i] *= 0.5 / alto;
  const ps = S.pistas.filter((p) => A.hechas.has(p.id)); if (!ps.length) { if (canta) await tarareada(x, !ultimo); return; }
  for (const v of ultimo ? [1, 0.98, 1.02, 0.96, 1.04] : [1]) {
    const q = rastroDe(v === 1 ? x : aVelocidad(x, v), 10); let mejor = null; const finalistas = [];
    for (let i = 0; i < ps.length; i += 24) { const l = (await Promise.all(ps.slice(i, i + 24).map(rastroDePista))).filter(Boolean).map((r) => ({ id: r.id, grupo: r.grupo, h: r.h, t: r.t })); if (mejor) l.push(mejor); const s = segundoYPrimero(q, l); mejor = s.mejor; finalistas.push(...s.otros); }
    const r = mejor && reconocer(q, [mejor]); const otro = Math.max(0, ...finalistas.filter((f) => f.grupo !== mejor?.grupo).map((f) => f.puntos));
    if (r && r.puntos >= otro * 1.9 && (ultimo || r.puntos >= 22)) { O.estado = 'si'; O.p = S.pistas.find((p) => p.id === r.id); O.ms = r.ms; O.t = Date.now(); return; } if (ultimo) await espera(0);
  }
  if (canta) await tarareada(x, !ultimo);
}
// ---- Tarareada ----
const llaveD = (p) => `dibujo:${p.id}`; const bytesDibujo = (d) => Uint8Array.from(d, (v) => Math.round((v - 24) * 3)); const dibujoBytes = (d) => Float32Array.from(d, (v) => v / 3 + 24);
/** Guarda el dibujo de la melodía de una canción, que pesa dos o tres KB, para encontrarla tarareando. tonos: la melodía que ya se sacó para el karaoke o el atril. */
export const guardarDibujo = (p, tonos, salto) => { const d = dibujoDe(tonos, salto); return db.guardar('varios', d.length > 60 ? bytesDibujo(d) : 'no', llaveD(p)).catch(() => {}); };
/** Con lo que ya se sabe de cada canción cuesta poco: las treinta que más oyes, una por una y solo mientras miras esta pantalla. */
async function dibujarMelodias() { if (A.dibuja) return; A.dibuja = true; const l = [...S.pistas].filter((p) => !p.url && p.dur > 40000 && p.dur < 9 * 60000).sort((a, b) => (b.n || 0) - (a.n || 0)).slice(0, 30); for (const p of l) { if (!enOido() || cinta || document.hidden) break; if (await db.leer('varios', llaveD(p)).catch(() => 1)) continue; try { await guardarDibujo(p, await PO.melodiaDe(p), PO.saltoMel); } catch { /* sin melodía */ } } A.dibuja = false; }
/** No sonó una grabación conocida: quizá alguien la cantó o la silbó. */
async function tarareada(x, siSegura) {
  const paso = Math.round(HZ_RASTRO * 0.025); const tonos = []; for (let i = 0; i + 700 < x.length; i += paso) tonos.push(PO.tonoEn(x, i, HZ_RASTRO, { n: 360, min: 75, max: 1000, limite: 0.17 })); if (!siSegura) O.estado = 'no'; if (tonos.filter(Boolean).length < tonos.length * 0.4) return;
  if (!siSegura) { O.estado = 'buscando'; refrescar(); } const mias = []; for (const p of S.pistas) { const d = await db.leer('varios', llaveD(p)).catch(() => null); if (d && d !== 'no') mias.push({ id: p.id, l: [dibujoBytes(d)] }); } for (const t of await PO.temas()) mias.push({ id: t.id, l: [t.d] });
  const g = tarareoPasos(tonos, paso / HZ_RASTRO, mias); let va = performance.now(); let r = g.next(); while (!r.done) { if (performance.now() - va > 10) { await espera(0); va = performance.now(); } r = g.next(); } if (siSegura && !(r.value[0]?.segura)) return; O.quiza = r.value; O.estado = r.value.length ? 'quiza' : 'no';
}
const enEspanol = () => (document.documentElement.lang || 'es').startsWith('es');
async function fichaQ(id) { const t = tonadas().find((y) => y.id === id); if (t) { const n = enEspanol() ? t.s : t.n; return { n, d: t.de, h: `#/arbol/${encodeURIComponent(`${t.n} ${t.de.split(',')[0]}`)}` }; } const p = S.pistas.find((y) => y.id === id); if (p) return { n: p.ti, d: p.ar || '', h: ruta('cancion', obraDePista(p)), p }; const m = (await PO.temas()).find((y) => y.id === id); return { n: m?.n || '', d: 'Del estudio', h: `#/estudio/${id}` }; }
/** De cada tanda se queda la más parecida; de las demás solo se guarda el puntaje. */
function segundoYPrimero(q, l) { let mejor = null; let mp = -1; const otros = []; for (const r of l) { const { puntos } = r.puntos === undefined ? comparar(q, r) : r; r.puntos = puntos; if (puntos > mp) { if (mejor) otros.push({ grupo: mejor.grupo, puntos: mp }); mejor = r; mp = puntos; } else otros.push({ grupo: r.grupo, puntos }); } return { mejor, otros }; }

export function vOido() {
  if (!A.hechas) listas().then(() => { refrescar(); if (!A.sola && porAprender().length && porAprender().length <= 400) { A.sola = true; aprender().then(dibujarMelodias); } else if (!A.corre) dibujarMelodias(); }); const oyendo = O.estado === 'oyendo'; const busca = O.estado === 'buscando'; const k = O.p && obraDePista(O.p); if (O.estado === 'quiza' && !O.quiza[0].f) Promise.all(O.quiza.map(async (y) => { y.f = await fichaQ(y.id); })).then(refrescar); const faltan = A.hechas ? porAprender().length : 0;
  const otraVia = `<ul class="opciones"><li><button type="button" data-a="abrir-shazam">Preguntarle a Shazam</button></li><li><button type="button" data-a="buscar-frase">Recuerdo un pedazo de la letra</button></li><li><a class="btn" href="#/deseos">Anotarla en Por oír</a></li></ul>`;
  const cuerpo = O.estado === 'quiza' ? `<section class="quiza-o" role="status"><h2>${O.quiza[0].segura ? 'Eso es' : '¿Será una de estas?'}</h2><ul class="ideas-r">${(O.quiza[0].segura ? O.quiza.slice(0, 1) : O.quiza).filter((y) => y.f).map(({ f }) => `<li><a href="${esc(f.h)}"><strong>${esc(f.n)}</strong><small>${esc(f.d)}</small></a></li>`).join('')}</ul><p class="acciones">${boton('oido-oir', 'Oír otra', { ic: 'oido', clase: 'principal' })}</p></section>${O.quiza[0].segura ? '' : otraVia}` : O.estado === 'si' ? `<section class="hallada" role="status">${portada(k, arteObra(k, 500), 'grande')}<div><h2><a href="${ruta('cancion', k)}">${esc(analizar({ ti: O.p.ti, ar: O.p.ar, al: O.p.al, f: 'local' }).titulo)}</a></h2><p>${esc(O.p.ar || '')}</p><p>${esc(describir(analizar({ ti: O.p.ti, ar: O.p.ar, al: O.p.al, f: 'local' })))}, por el ${reloj(O.ms)}.</p></div></section><p class="acciones">${O.contada ? '<b>Contada.</b>' : boton('oido-contar', 'Contar esta escucha', { clase: 'principal' })}${boton('oido-seguir', 'Seguirla desde ahí')}${boton('oido-oir', 'Oír otra')}</p>`
    : `<section class="oreja"><div id="oreja" aria-hidden="true">${'<i></i>'.repeat(15)}</div><button type="button" class="principal" data-a="oido-oir" ${busca ? 'disabled' : ''}>${icono('oido')}${oyendo ? 'Parar' : busca ? 'Buscando…' : 'Escuchar'}</button><p role="status">${oyendo ? 'Oyendo. En cuanto la reconozca, te digo.' : busca ? 'Comparando con tus canciones.' : O.estado === 'no' ? `<b>No está entre tus canciones aprendidas.</b> ${faltan ? 'Todavía faltan por aprender.' : 'Puede ser otra grabación.'}` : O.estado === 'error' ? esc(O.texto) : enEmisora() ? 'Compara lo que acaba de sonar en la emisora, sin usar el micrófono.' : 'Acerca el micrófono a la música, o tararéala tú.'}</p></section>${O.estado === 'no' ? otraVia : ''}`;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>¿Qué suena?</h1></header>${cuerpo}
  <section class="bloque"><h2>Lo que conoce</h2>${S.pistas.length ? `<p id="aprendidas">${A.hechas ? avanceTexto() : 'Contando…'}</p>${faltan ? `<p>${A.corre ? 'Aprendiendo. Puedes seguir usando la app.' : 'Aprende el sonido de cada archivo una sola vez. Con muchas canciones tarda varios minutos y gasta batería.'}</p>${boton('oido-aprender', A.corre ? 'Pausar' : 'Aprender mis canciones')}` : ''}` : `<p>Reconoce los archivos de tu biblioteca, sin internet. Todavía no hay ninguno.</p><a class="btn" href="#/biblioteca">Agregar música</a>`}</section>
  ${O.estado === 'no' ? '' : `<section class="bloque"><h2>Si no la tienes</h2><p>Ninguna app gratuita conoce toda la música sin un servicio pago detrás. Por eso Like Music te pasa a quien sí la conoce y guarda la respuesta cuando la compartes de vuelta.</p>${otraVia}</section>`}
  <details><summary>Cómo la reconoce</summary><p><b>Lo conocido:</b> compara lo que oye con una lista de canciones.</p><p><b>Lo poco conocido:</b> no compara el sonido entero. Marca los puntos más fuertes, como estrellas en el cielo, y busca la misma constelación. Avery Wang lo publicó en 2003, cuando Shazam se usaba marcando el 2580 desde un teléfono y la respuesta llegaba por mensaje de texto. Por eso distingue una versión de estudio de la misma canción en vivo, y la reconoce aunque una emisora la acelere un poco.</p><p>Al tararear no hay estrellas que comparar. Ahí se mira el dibujo de la melodía, si sube o baja y cuánto, así que no importan el tono, la velocidad ni que cantes bien. Encuentra las canciones tuyas que ya tienen su melodía dibujada y más de cincuenta melodías que son de todos.</p></details>`;
}

export function accionesOido({ pintar, avisar, abrirHoja, tocar, buscar, ...mas }) {
  PO = { pintar, avisar, ...mas };
  return {
    'oido-oir': () => (enEmisora() ? oirEmisoraAqui() : oirAqui()), 'oido-aprender': aprender,
    'oido-contar': async () => { if (O.contada || !O.p) return; O.contada = true; const p = O.p; await agregarEscuchas([{ id: `aire:${O.t}`, t: O.t, d: 0, dur: p.dur || 0, ti: p.ti, ar: p.ar || '', al: p.al || '', f: 'aire', via: 'aire' }]); pintar(); avisar('Contada como oída en el ambiente.'); },
    'oido-seguir': async () => { const p = O.p; const donde = O.ms + Date.now() - O.ini; await tocar([p]); if (donde < (p.dur || Infinity) - 3000) setTimeout(() => buscar(donde), 400); location.hash = '#/sonando'; },
    'abrir-shazam': () => { avisar('Cuando la encuentre, toca Compartir y escoge Like Music.'); if (ES_ANDROID) window.LMAndroid.abrirEn('com.shazam.android', '', 'https://www.shazam.com/', '', ''); else window.open('https://www.shazam.com/', '_blank', 'noopener'); },
    'buscar-frase': () => abrirHoja('Un pedazo de la letra', '<form data-f="frase" class="apilado"><label>Lo que recuerdas<input name="x" required maxlength="160" autocomplete="off"></label><p>Se busca en Google, entre comillas.</p><button class="principal">Buscar</button></form>'),
  };
}
/** Primero entre las letras que ya están guardadas; si no aparece, en internet. Pura. */
export function fraseEn(letras, x) { const ll = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '').replace(/\[[^\]]*\]/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); const q = ll(x); const w = q.split(' ').filter((y) => y.length > 2); if (!w.length) return []; return Object.entries(letras).map(([k, l]) => { const t = ` ${ll(l)} `; return { k, v: t.includes(` ${q} `) ? 2 : w.filter((y) => t.includes(` ${y} `)).length / w.length }; }).filter((y) => y.v > 1 || (w.length > 3 && y.v > 0.74)).sort((a, b) => b.v - a.v).slice(0, 5).map((y) => y.k); }
export function buscarFrase(x) { const u = `https://www.google.com/search?q=${encodeURIComponent(`"${x.trim().replace(/"/g, '')}" letra canción`)}`; if (ES_ANDROID) location.href = u; else window.open(u, '_blank', 'noopener'); }
