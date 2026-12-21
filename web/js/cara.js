// Cara a cara: dos versiones de la misma canción suenan a la vez y se cambia de una a otra en el mismo segundo.
// Se alinean solas (por sus golpes) y se igualan en volumen, porque lo que suena más fuerte siempre parece mejor.
import { $, ES_ANDROID, esc, num, reloj, sumar } from './base.js';
import { S, guardarAjustes, pistasDe, todasLasObras } from './estado.js';
import { analizar, describir, familiaDe, TIPOS } from './identidad.js';
import { seguirUnion } from './metricas.js';
import { archivoDe, pausar } from './reproductor.js';
import { icono } from './arte.js';
import { boton, soloIcono, ruta } from './vistas.js';

const MUESTRAS = 50; // muestras de la envolvente por segundo
/** Subidas de energía: los golpes de la canción, que son iguales en la original y en su remasterización. */
export function golpes(datos, frecuencia, segundos = 100) {
  const n = Math.floor(frecuencia / MUESTRAS); const m = Math.min(Math.floor(datos.length / n), segundos * MUESTRAS); const r = new Float32Array(m); let antes = 0;
  for (let i = 0; i < m; i++) { let s = 0; for (let j = i * n; j < (i + 1) * n; j++) s += datos[j] * datos[j]; const e = Math.log(1e-6 + s / n); r[i] = i ? Math.max(0, e - antes) : 0; antes = e; }
  let media = 0; for (const x of r) media += x / (m || 1);
  for (let i = 0; i < m; i++) r[i] -= media;
  return r;
}
/** Cuántos segundos va la segunda por delante de la primera, y qué tan seguro es (menos de 0,3: no se parecen). */
export function alinear(a, b, maximo = 20) {
  const tope = maximo * MUESTRAS; let mejor = 0; let valor = -Infinity;
  for (let d = -tope; d <= tope; d++) {
    const ini = Math.max(0, -d); const fin = Math.min(a.length, b.length - d); if (fin - ini < 10 * MUESTRAS) continue;
    let s = 0; let x = 0; let y = 0; for (let i = ini; i < fin; i++) { s += a[i] * b[i + d]; x += a[i] * a[i]; y += b[i + d] * b[i + d]; }
    const c = s / (Math.sqrt(x * y) || 1); if (c > valor) { valor = c; mejor = d; }
  }
  return { desfase: mejor / MUESTRAS, parecido: Number.isFinite(valor) ? valor : 0 };
}
export function fuerza(datos) { let s = 0; for (let i = 0; i < datos.length; i += 4) s += datos[i] * datos[i]; return Math.sqrt(s / Math.max(1, datos.length / 4)); }

const C = { k: '', ids: [], audios: [], urls: [], vol: [1, 1], desfase: 0, seguro: true, lado: 0, orden: [0, 1], suena: false, ciegas: false, voto: null, listo: false, error: '', turno: 0 };
let marcha = 0; let pintarCara = () => {};
const pista = (i) => S.pistas.find((p) => p.id === C.ids[i]);
const versionDe = (p) => analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' });
const nombreDe = (p) => { const v = versionDe(p); return { v, t: TIPOS[v.tipo].nombre, d: p.al || p.ti }; };

async function leerAudio(p) {
  if (!ES_ANDROID) return archivoDe(p);
  const r = await fetch(`/sonido/${p.nid}`); if (!r.ok) throw new Error('No se pudo abrir uno de los archivos.'); return r.blob();
}
export function cerrarCara() {
  C.turno++; clearInterval(marcha); C.suena = false; C.listo = false; C.k = '';
  for (const a of C.audios) { a.pause(); a.removeAttribute('src'); } for (const u of C.urls) URL.revokeObjectURL(u);
  C.audios = []; C.urls = [];
}
async function preparar(k, ids) {
  cerrarCara(); const mio = C.turno;
  Object.assign(C, { k, ids, desfase: 0, seguro: true, lado: 0, orden: [0, 1], voto: null, error: '', vol: [1, 1] });
  try {
    const mono = [];
    for (const i of [0, 1]) { // de a una, para no llenar la memoria de un celular modesto
      const f = await leerAudio(pista(i)); if (mio !== C.turno) return;
      const u = URL.createObjectURL(f); const a = new Audio(u); a.preload = 'auto'; C.urls.push(u); C.audios.push(a);
      a.onended = () => { if (i === C.lado) parar(); };
      const d = await new OfflineAudioContext(1, 1, 11025).decodeAudioData(await f.arrayBuffer()); if (mio !== C.turno) return;
      const x = d.getChannelData(0); mono.push({ g: golpes(x, d.sampleRate), f: fuerza(x) });
    }
    const r = alinear(mono[0].g, mono[1].g); C.seguro = r.parecido >= 0.3; C.desfase = C.seguro ? r.desfase : 0;
    const menor = Math.min(mono[0].f, mono[1].f); C.vol = mono.map((m) => (m.f > 0 ? Math.max(0.1, Math.min(1, menor / m.f)) : 1));
    C.audios[1].volume = 0; C.audios[0].volume = C.vol[0]; C.listo = true;
  } catch (e) { if (mio !== C.turno) return; C.error = e.name === 'EncodingError' ? 'Uno de los archivos tiene un formato que no se puede comparar.' : e.message; }
  pintarCara();
}

// El reloj común es el de la primera versión; la segunda va corrida por el desfase.
const ahora = () => (C.audios.length < 2 ? 0 : C.lado ? C.audios[1].currentTime - C.desfase : C.audios[0].currentTime);
const suyo = (i, t) => (i ? t + C.desfase : t);
function poner(i, t, margen) {
  const a = C.audios[i]; const x = suyo(i, t); const fin = a.duration || Infinity;
  if (x < 0 || x >= fin) { a.pause(); if (i === C.lado) a.currentTime = x < 0 ? 0 : fin; return; }
  if (Math.abs(a.currentTime - x) > margen) a.currentTime = x;
  if (C.suena && a.paused) a.play().catch(() => {});
}
function latir() {
  if (!C.suena) return; const t = ahora(); poner(1 - C.lado, t, 0.08);
  const n = $('#cara-avance'); if (n && !n.matches(':active')) { n.value = t; n.style.setProperty('--v', `${(t / n.max) * 100}%`); $('#cara-t').textContent = reloj(t * 1000); }
}
function parar() { C.suena = false; clearInterval(marcha); for (const a of C.audios) a.pause(); pintarCara(); }
function cambiar(i) {
  if (i === C.lado || !C.listo) return; const t = ahora(); poner(i, t, 0.03); C.lado = i;
  if (C.suena && C.audios[i].paused) C.audios[i].play().catch(() => {});
  const ini = performance.now(); const turno = C.turno;
  const paso = (x) => { if (turno !== C.turno) return; const f = Math.min(1, (x - ini) / 90); C.audios[C.lado].volume = C.vol[C.lado] * f; C.audios[1 - C.lado].volume = C.vol[1 - C.lado] * (1 - f); if (f < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso); pintarCara();
}

export const ACCIONES_CARA = {
  'cara-sonar': () => { if (!C.listo) return; if (C.suena) return parar(); pausar(); C.suena = true; if (C.audios[C.lado].ended) C.audios[C.lado].currentTime = 0; const t = ahora(); poner(C.lado, t, 0.03); poner(1 - C.lado, t, 0.03); marcha = setInterval(latir, 400); pintarCara(); },
  'cara-lado': (d) => cambiar(+d.i),
  'cara-ciegas': () => { C.ciegas = !C.ciegas; C.voto = null; C.orden = C.ciegas && Math.random() < 0.5 ? [1, 0] : [0, 1]; if (C.ciegas) cambiar(C.orden[0]); pintarCara(); },
  'cara-ajuste': (d) => { C.desfase = Math.round((C.desfase + +d.n) * 100) / 100; C.seguro = true; if (C.suena) poner(1 - C.lado, ahora(), 0); pintarCara(); },
  'cara-voto': async () => {
    const g = versionDe(pista(C.lado)); const p = versionDe(pista(1 - C.lado)); C.voto = C.lado; const l = S.ajustes.duelos[C.k] ||= [];
    l.push({ t: Date.now(), gana: describir(g), tipo: g.tipo, version: g.version, pierde: describir(p), ciegas: C.ciegas }); l.splice(0, l.length - 30);
    await guardarAjustes(); pintarCara();
  },
  'cara-otra': () => { C.voto = null; C.orden = C.ciegas && Math.random() < 0.5 ? [1, 0] : [0, 1]; pintarCara(); },
};
export function conectarCara(pintar) {
  pintarCara = () => { if (C.k) pintar(); };
  document.addEventListener('input', (e) => { if (e.target.id !== 'cara-avance' || !C.listo) return; const t = +e.target.value; for (const i of [C.lado, 1 - C.lado]) poner(i, t, 0); e.target.style.setProperty('--v', `${(t / e.target.max) * 100}%`); $('#cara-t').textContent = reloj(t * 1000); });
  document.addEventListener('change', (e) => { const i = e.target.dataset?.cara; if (i === undefined) return; const ids = C.ids.slice(); if (ids[1 - i] === e.target.value) ids[1 - i] = ids[i]; ids[i] = e.target.value; e.target.blur(); preparar(C.k, ids); pintar(); });
  window.addEventListener('lm-toca-local', () => { if (C.suena) parar(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && C.suena) parar(); });
}

/** Veredictos de una obra, sumando los de las canciones que se le unieron. */
export const duelosDe = (k) => Object.entries(S.ajustes.duelos).filter(([x]) => seguirUnion(x, S.ajustes.uniones) === k).flatMap(([, l]) => l).sort((a, b) => a.t - b.t);
/** La que gana más veces; los votos a ciegas valen más porque ahí no influye el nombre. */
export function favorita(votos) {
  if (!votos.length) return null; const m = new Map(); const u = new Map();
  for (const v of votos) { sumar(m, v.version, v.ciegas ? 2 : 1); u.set(v.version, v); }
  const [k, n] = [...m].sort((a, b) => b[1] - a[1])[0]; return { ...u.get(k), puntos: n, ciegas: votos.some((v) => v.version === k && v.ciegas) };
}

export function vCara(k) {
  const p = pistasDe(k); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Cara a cara</h1></header>`;
  if (p.length < 2) return `${cab}<section class="vacio"><h2>Faltan versiones para comparar</h2><p>Necesitas al menos dos archivos de esta canción en tu biblioteca.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>`;
  if (C.k !== k) { const otra = p.find((x) => versionDe(x).version !== versionDe(p[0]).version) || p[1]; preparar(k, [p[0].id, otra.id]); }
  const titulo = versionDe(p[0]).titulo; const oculto = C.ciegas && C.voto === null; const o = todasLasObras().get(k);
  const lado = (i, puesto) => {
    const x = nombreDe(pista(i)); const activo = C.lado === i;
    return `<button type="button" class="cara ${oculto ? '' : `c-${familiaDe(x.v.tipo)}`}" data-a="cara-lado" data-i="${i}" aria-pressed="${activo}" ${C.listo ? '' : 'disabled'}><b>${puesto + 1}</b><span><strong>${oculto ? `Versión ${puesto + 1}` : esc(x.t)}</strong><small>${oculto ? 'Todavía es secreto' : esc(x.d)}</small></span><em>${activo ? (C.suena ? 'Suena esta' : 'Elegida') : 'Toca para cambiar'}</em></button>`;
  };
  const dur = C.listo ? Math.max(1, Math.min(C.audios[0].duration || 1, (C.audios[1].duration || 1) - C.desfase)) : 1; const t = Math.max(0, ahora());
  const fav = favorita(duelosDe(k)); const mas = o?.versiones[0];
  const veredicto = C.voto === null ? '' : `<section class="veredicto" aria-live="polite"><h2>Prefieres esta</h2><p class="mejor">${esc(describir(versionDe(pista(C.voto))))}</p>${mas && mas.tipo !== versionDe(pista(C.voto)).tipo ? `<p>Pero la que más escuchas es otra: ${esc(describir(mas).replace(/^La/, 'la').replace(/^El/, 'el'))}, con ${num(mas.n)}.</p>` : mas ? '<p>Coincide con la que más escuchas.</p>' : ''}<p class="acciones">${boton('cara-otra', 'Votar otra vez')}</p></section>`;
  return `${cab}<p class="entrada"><a href="${ruta('cancion', k)}">${esc(titulo)}</a>. Cambia de versión sin que la canción se detenga.</p>
  ${C.error ? `<section class="vacio"><h2>No se pudo comparar</h2><p>${esc(C.error)}</p></section>` : ''}
  <div class="caras" role="group" aria-label="Versiones">${C.orden.map(lado).join('')}</div>
  ${C.error ? '' : C.listo ? `<input id="cara-avance" type="range" min="0" max="${dur.toFixed(1)}" step="0.1" value="${t.toFixed(1)}" style="--v:${((t / dur) * 100).toFixed(1)}%" aria-label="Avance"><div class="tiempos"><span id="cara-t">${reloj(t * 1000)}</span><span>${reloj(dur * 1000)}</span></div>
  <div class="mandos cara-mandos"><button type="button" class="ic central" data-a="cara-sonar" aria-label="${C.suena ? 'Pausar' : 'Reproducir'}">${icono(C.suena ? 'pausa' : 'play')}</button></div>` : '<p class="nota" role="status">Alineando las dos versiones y emparejando el volumen…</p>'}
  ${C.listo && C.voto === null ? `<p class="acciones centro">${boton('cara-voto', 'Prefiero la que suena', { ic: 'ok' })}${boton('cara-ciegas', C.ciegas ? 'Mostrar los nombres' : 'Escuchar a ciegas', { clase: 'leve' })}</p>` : ''}${veredicto}
  <div class="dos"><section><h2>Ajustes</h2>${p.length > 2 && !C.ciegas ? C.orden.map((i) => `<label class="casilla"><strong>Versión ${i + 1}</strong><select data-cara="${i}">${p.map((x) => { const n = nombreDe(x); return `<option value="${esc(x.id)}" ${x.id === C.ids[i] ? 'selected' : ''}>${esc(`${n.t}: ${n.d}`)}</option>`; }).join('')}</select></label>`).join('') : ''}
  <div class="casilla"><span><strong>Sincronía</strong><small>${C.listo ? (C.seguro ? `La versión 2 va corrida ${C.desfase.toLocaleString('es-CO')} s` : 'No se parecen lo suficiente para alinearlas solas; suele pasar con las grabaciones en vivo. Ajústala a oído.') : 'Calculando…'}</small></span><span class="mandos">${boton('cara-ajuste', '−', { d: { n: -0.1 } })}${boton('cara-ajuste', '+', { d: { n: 0.1 } })}</span></div>
  <p class="nota">Las dos suenan al mismo volumen: sin eso, la más fuerte casi siempre gana aunque no sea mejor. Este rato no suma escuchas.</p></section>
  ${fav ? `<section><h2>Tus veredictos</h2><p class="mejor"><span>Tu favorita${fav.ciegas ? ', también a ciegas' : ''}:</span> ${esc(fav.gana)}</p><p class="nota">${num(duelosDe(k).length)} ${duelosDe(k).length === 1 ? 'voto' : 'votos'} en esta canción.</p></section>` : ''}</div>`;
}
