// La trivia: rondas, reto del día y preguntas sobre lo que suena. Las preguntas salen de cultura.js; aquí se juega y se guarda.
import { $, ES_ANDROID, esc, espera, num, plural, sinMover, WEB } from './base.js';
import { S, guardarAjustes, todasLasObras, obraDePista, obraDe } from './estado.js';
import { db } from './almacen.js';
import { porEscuchas } from './metricas.js';
import { analizar } from './identidad.js';
import { cifraCapas, icono } from './arte.js';
import { R, alternar, audioDe } from './reproductor.js';
import { SERVICIOS, enFoco } from './puentes.js';
import { ruta, gruposBib, boton, soloIcono } from './vistas.js';
import { hoyClave } from './galeria.js';
import { abrirBase, armarRonda, pasosBase, azarDe, datosDe, fichaDe, gusta, preguntaCultura, preguntaSaber, preguntaTuya, preguntasDe } from './cultura.js';

// ---- La base: viene dentro de la app y, si hay internet, se renueva sola cada semana ----
const CASA = `${WEB}base.json`; const SEMANA = 7 * 864e5;
let base; let nueva = null; let armando = null;
/** La arma al abrir la app sin que se note: trabaja ocho milésimas y suelta la pantalla. */
export async function alistarBase() {
  if (base !== undefined || armando) return armando; let g; try { g = pasosBase(JSON.parse($('#base').textContent)); } catch { base = null; return null; }
  return armando = (async () => { let r = { done: false }; while (!r.done && base === undefined) { const t = performance.now(); while (!r.done && performance.now() - t < 8) r = g.next(); await new Promise((ok) => setTimeout(ok, 12)); } if (base === undefined) base = soltarTexto(r.value); return base; })().catch(() => null);
}
/** Si hay base, sin abrirla: para decidir qué se ofrece no hace falta leer dos mil canciones. */
export const hayBase = () => base !== null && (!!base || !!nueva || !!$('#base'));
/** Una vez abierta, el texto de donde salió sobra en la memoria. */
const soltarTexto = (b) => { const n = $('#base'); if (b && n) n.textContent = ''; return b; };
export function laBase() {
  if (base !== undefined && !nueva) return base; let l = nueva; nueva = null;
  if (!l) try { l = JSON.parse($('#base').textContent); } catch { return base = null; }
  try { return base = soltarTexto(abrirBase(l)); } catch { return base ??= null; }
}
/** Pide la base nueva sin decir nada de la persona: es un archivo igual para todos. */
export async function renovarBase() {
  if (window.LM_ENLACE) return; const mia = $('#base')?.dataset.fecha || ''; const g = await db.leer('varios', 'base').catch(() => null); if (g?.base?.fecha > mia) nueva = g.base;
  const fecha = nueva?.fecha || mia; if (!S.ajustes.enLinea || !navigator.onLine || Date.now() - Date.parse(fecha) < SEMANA || Date.now() - (g?.t || 0) < 864e5) return;
  let b = null; try { const r = await fetch(ES_ANDROID ? CASA : 'base.json', { signal: AbortSignal.timeout(30000) }); if (r.ok) b = await r.json(); } catch { /* se intenta mañana */ }
  const sirve = b?.fecha > fecha && b.canciones?.length > 1500 && abrirBase(b); await db.guardar('varios', { t: Date.now(), base: sirve ? b : g?.base || null }, 'base').catch(() => {}); if (sirve) nueva = b;
}

// ---- Lo que se guarda ----
const T0 = () => ({ n: 0, bien: 0, nivel: 1, seguidas: 0, mejor: 0, sube: 0, dias: {}, vistas: [], repaso: [], malas: [], reto: null });
export const cuenta1 = () => (S.ajustes.trivia ||= T0());
/** Al abrir una copia: se queda la cuenta más larga y se juntan los días y lo descartado. */
export function unirTrivia(a) {
  if (!a || !Number.isFinite(a.n)) return; const m = cuenta1(); const lista = (l) => (Array.isArray(l) ? l : []).filter((x) => typeof x === 'string'); const peso = (x) => [x.bien, x.nivel, x.mejor].map((v) => String(+v || 0).padStart(6, '0')).join(); if (a.n > m.n || (a.n === m.n && peso(a) > peso(m))) for (const k of ['n', 'bien', 'nivel', 'mejor']) m[k] = Math.max(+a[k] || 0, k === 'nivel' ? 1 : 0);
  m.malas = [...new Set([...m.malas, ...lista(a.malas)])]; m.vistas = [...new Set([...lista(a.vistas), ...m.vistas])].slice(-300); for (const [d, x] of Object.entries(a.dias || {})) if (Array.isArray(x) && x.length === 2 && x.every(Number.isFinite) && (!m.dias[d] || String(x) > String(m.dias[d]))) m.dias[d] = x;
}

// ---- Rondas ----
let J = null; let voz = null;
const LARGO = 7; const mias = () => porEscuchas(todasLasObras()); const conArchivo = () => gruposBib().lista.filter((g) => g.titulo);
export const MODOS_TRIVIA = {
  cultura: ['Cultura', 'Quién la escribió, de dónde es, de qué año, qué canción nació de otra.'],
  tuya: ['Tu música', 'Preguntas sobre tu propia historia. Nadie más las puede contestar.'],
  oido: ['De oído', 'Suena un pedazo de una canción tuya. ¿Cuál es?'],
};
/** Lo que está sonando, aquí o en otra app. */
export function loQueSuena() { if (R.cola[R.i]) return obraDePista(R.cola[R.i]); const e = S.externa; return e?.ti ? obraDe({ ti: e.ti, ar: e.ar, al: e.al, f: e.app === SERVICIOS.youtube.pkg ? 'youtube' : 'ext' }) : ''; }
function preguntas(modo, semilla) {
  const az = azarDe(semilla); const c = cuenta1(); const b = laBase(); const obras = mias(); const evitar = new Set([...c.vistas, ...c.malas]); const malas = new Set(c.malas); const suyas = b ? gusta(b, todasLasObras()) : [];
  const cul = () => (b ? preguntaCultura(b, az, { nivel: c.nivel, suyas }) : preguntaSaber(az)); const sab = () => preguntaSaber(az); const tuya = () => preguntaTuya(obras, az); let l;
  if (modo === 'suena') { const k = loQueSuena(); l = k ? preguntasDe(k, obras, b, az) : []; }
  else if (modo === 'oido') { const g = conArchivo(); l = armarRonda([() => { const x = g[Math.floor(az() * g.length)]; const o = [x]; for (let i = 0; o.length < 4 && i < 80; i++) { const z = g[Math.floor(az() * g.length)]; if (o.every((w) => w.titulo !== z.titulo)) o.push(z); } if (o.length < 4) return null; const n = (w) => `${w.titulo}, de ${w.artista}`; const giro = Math.floor(az() * 4); const ops = [...o.slice(1, 1 + giro), x, ...o.slice(1 + giro)]; return { id: `oido:${x.k}`, q: '¿Cuál es?', ops: ops.map(n), bien: giro, sabido: `Es ${n(x)}.`, raro: '', k: x.k, oir: x.k, punto: 0.2 + az() * 0.5 }; }], Math.min(LARGO, g.length)); }
  else if (modo === 'tuya') l = armarRonda([tuya], LARGO, evitar);
  else if (modo === 'reto') l = armarRonda(obras.length > 7 ? [cul, tuya, sab, cul, tuya, cul, cul] : [cul, sab, cul, cul, sab, cul, cul], LARGO, evitar);
  else { const vuelven = c.repaso.slice(0, 2); l = [...armarRonda([cul, cul, sab], LARGO - vuelven.length, new Set([...evitar, ...vuelven.map((p) => p.id)])), ...vuelven.map((p) => ({ ...p, vuelve: 1 }))]; }
  return l.filter((p) => !malas.has(p.id));
}
/** Empieza o retoma. El reto queda guardado: cerrar la app no lo cambia. */
export function empezarRonda(modo) {
  callarVoz(); const c = cuenta1(); const dia = hoyClave();
  if (modo === 'reto') { if (c.reto?.dia !== dia) c.reto = { dia, lista: preguntas('reto', `reto${dia}`), resp: [] }; J = { modo, lista: c.reto.lista, resp: c.reto.resp, i: 0 }; J.i = J.resp.length; guardarAjustes().catch(() => {}); }
  else J = { modo, lista: preguntas(modo, `${Date.now()}${Math.random()}`), resp: [], i: 0, de: modo === 'suena' ? loQueSuena() : '' };
}
export const salirRonda = () => { callarVoz(); J = null; };
function responder(i) {
  const p = J?.lista[J.i]; if (!p || J.resp.length > J.i) return; const bien = i === p.bien; const c = cuenta1(); J.resp.push(i); callarVoz(); c.n++; navigator.vibrate?.(bien ? 20 : [30, 60, 30]);
  if (bien) { c.bien++; c.seguidas++; c.mejor = Math.max(c.mejor, c.seguidas); } else c.seguidas = 0;
  if (!p.oir) { c.vistas = [...c.vistas.filter((x) => x !== p.id), p.id].slice(-300); c.repaso = c.repaso.filter((x) => x.id !== p.id); }
  // Vuelven las de cultura: las de tu historia cambian con cada escucha y su respuesta puede quedar vieja.
  if (!p.oir && !p.k) { c.sube = bien ? Math.max(0, c.sube) + 1 : Math.min(0, c.sube) - 1; if (c.sube >= 4) { c.nivel = Math.min(20, c.nivel + 1); c.sube = 0; } if (c.sube <= -3) { c.nivel = Math.max(1, c.nivel - 1); c.sube = 0; } if (!bien) { const { vuelve, ...limpia } = p; c.repaso = [...c.repaso, limpia].slice(-30); } }
  if (J.modo === 'reto' && J.resp.length === J.lista.length) c.dias[J.dia || hoyClave()] = [aciertos(), J.lista.length];
  guardarAjustes().catch(() => {});
}
const aciertos = () => J.resp.filter((r, i) => r === J.lista[i].bien).length;
function racha() { const d = cuenta1().dias; let n = 0; const f = new Date(); const clave = () => f.getFullYear() * 10000 + (f.getMonth() + 1) * 100 + f.getDate(); if (!d[clave()]) f.setDate(f.getDate() - 1); while (d[clave()]) { n++; f.setDate(f.getDate() - 1); } return n; }

// ---- De oído ----
function callarVoz() { if (!voz) return; voz.a.pause(); clearTimeout(voz.reloj); URL.revokeObjectURL(voz.u); voz = null; $('#oir')?.classList.remove('activo'); }
async function oir() {
  const p = J?.lista[J.i]; if (!p?.oir) return; if (voz) return callarVoz(); if (R.sonando) alternar(); const pista = gruposBib().mapa.get(p.oir)?.pistas[0]; if (!pista) return; const yo = voz = { a: new Audio(), u: '', reloj: 0 };
  try {
    yo.u = URL.createObjectURL(await audioDe(pista)); if (voz !== yo) return URL.revokeObjectURL(yo.u); yo.a.src = yo.u; await new Promise((ok, mal) => { yo.a.onloadedmetadata = ok; yo.a.onerror = mal; }); if (voz !== yo) return;
    const largo = Number.isFinite(yo.a.duration) ? yo.a.duration : (pista.dur || 0) / 1000; yo.a.currentTime = Math.max(0, Math.min(largo * p.punto, largo - 9)); await yo.a.play(); $('#oir')?.classList.add('activo'); yo.reloj = setTimeout(() => { if (voz === yo) callarVoz(); }, 8000);
  } catch { if (voz === yo) { callarVoz(); const n = $('#fallo-oir'); if (n) n.textContent = 'No se pudo abrir este archivo. Pasa a la siguiente.'; } }
}

// ---- Pantallas ----
const FAMILIA = ['original', 'video', 'reedicion', 'envivo', 'colaboracion', 'recopilatorio', 'original'];
/** La ronda como capas: cada acierto deposita una; lo que falta o falló queda en hueco. */
const capas = () => `<ol class="capas-t" aria-label="Pregunta ${Math.min(J.i + 1, J.lista.length)} de ${J.lista.length}">${J.lista.map((p, i) => `<li class="${i < J.resp.length ? (J.resp[i] === p.bien ? `f-${FAMILIA[i % 7]}` : 'no') : i === J.i ? 'va' : ''}"></li>`).join('')}</ol>`;
export function tarjetaReto() {
  const hecho = cuenta1().dias[hoyClave()]; const empezado = cuenta1().reto?.dia === hoyClave() && cuenta1().reto.resp.length; const n = racha();
  return `<section class="acto reto"><p class="sobre">Trivia${n > 1 ? ` · ${num(n)} días seguidos` : ''}</p><h2>${hecho ? `Hoy acertaste ${hecho[0]} de ${hecho[1]}` : 'Siete preguntas para hoy'}</h2><p>${hecho ? 'Mañana hay otras siete.' : mias().length > 7 ? 'Unas de cultura y otras sobre tu propia historia.' : 'De dónde viene la música, quién la escribe y qué nació de qué.'}</p><p class="acciones"><a class="btn" href="#/trivia/reto">${hecho ? 'Ver mis respuestas' : empezado ? 'Seguir' : 'Jugar'}</a><a class="btn" href="#/trivia">Más trivia</a></p></section>`;
}
function vPortada() {
  const c = cuenta1(); const b = laBase(); const n = conArchivo().length; const k = loQueSuena(); const falta = { tuya: mias().filter((o) => o.n >= 2).length < 6 && 'Se abre cuando tengas seis canciones con dos escuchas o más.', oido: n < 4 && `Se abre con cuatro canciones en tu biblioteca. ${n ? `Van ${n}.` : ''}` };
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Trivia</h1></header>${tarjetaReto()}
  ${k ? `<section><a class="al-corte" href="#/trivia/suena"><span aria-hidden="true">${FAMILIA.slice(0, 5).map((f) => `<i class="f-${f}"></i>`).join('')}</span><b>Lo que suena</b><small>${esc(todasLasObras().get(k)?.titulo || enFoco()?.p.ti || k.split('|')[1])}</small></a></section>` : ''}
  <section><h2>Rondas de siete</h2><ul class="modos-t">${Object.entries(MODOS_TRIVIA).map(([m, [t, d]]) => `<li>${falta[m] ? `<div><strong>${t}</strong><small>${falta[m]}</small></div>` : `<a href="#/trivia/${m}"><strong>${t}</strong><small>${d}</small></a>`}</li>`).join('')}</ul></section>
  ${c.n ? `<section><h2>Cómo vas</h2><dl class="cifras"><div><dt>Aciertos</dt><dd>${num((c.bien / c.n) * 100)} %</dd></div><div><dt>Respondidas</dt><dd>${num(c.n)}</dd></div><div><dt>Mejor racha</dt><dd>${num(c.mejor)}</dd></div><div><dt>Nivel de cultura</dt><dd>${num(c.nivel)}</dd></div></dl>${c.repaso.length ? `<p class="nota">${plural(c.repaso.length, 'pregunta que fallaste vuelve', 'preguntas que fallaste vuelven')} en las rondas de Cultura hasta que ${c.repaso.length === 1 ? 'la aciertes' : 'las aciertes'}.</p>` : ''}</section>` : ''}
  <p class="nota">${b ? `La base tiene ${num(b.canciones.length)} canciones y ${num(b.arts.length)} artistas, al ${new Date(`${b.fecha}T12:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}. Sale de <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a>, que es de dominio público.` : 'La base no se pudo abrir: por ahora salen solo las preguntas escritas a mano.'}</p>`;
}
const barra = () => `<header class="cab">${soloIcono('volver', 'cerrar', 'Salir de la ronda')}<h1 class="oculto">${J.modo === 'reto' ? 'Reto de hoy' : MODOS_TRIVIA[J.modo]?.[0] || 'Lo que suena'}</h1>${capas()}</header>`;
function vPregunta() {
  const p = J.lista[J.i]; const r = J.resp[J.i]; const ya = r !== undefined; const bien = r === p.bien;
  return `<div class="trivia">${barra()}<section>${p.vuelve ? '<p class="sobre">Esta ya la fallaste una vez</p>' : ''}<h2 class="pregunta" id="pregunta" tabindex="-1">${esc(p.q)}</h2>${p.oir && !ya ? `<p class="acciones"><button type="button" id="oir" class="principal" data-a="t-oir">${icono('play')}Oír ocho segundos</button></p><p class="error" id="fallo-oir" role="status"></p>` : ''}
  <ul class="respuestas">${p.ops.map((o, i) => `<li><button type="button" data-a="t-responder" data-i="${i}" ${ya ? 'disabled' : ''} class="${ya ? (i === p.bien ? 'si' : i === r ? 'no' : 'resto') : ''}"><span>${esc(o)}</span>${ya && i === p.bien ? icono('ok') : ya && i === r ? icono('cerrar') : ''}</button></li>`).join('')}</ul></section>
  ${ya ? `<section class="revela"><p class="fallo-t" role="status">${bien ? ['Eso es.', 'Exacto.', 'Correcto.'][J.i % 3] : `Era: ${esc(p.ops[p.bien])}.`}</p><h3>Lo que se sabe</h3><p>${esc(p.sabido)}</p>${p.raro ? `<h3>Lo poco conocido</h3><p>${esc(p.raro)}</p>` : ''}<p class="acciones"><button type="button" class="principal" data-a="t-seguir">${J.i + 1 < J.lista.length ? 'Siguiente' : 'Ver cómo me fue'}</button>${p.k && todasLasObras().has(p.k) ? `<a class="btn" href="${ruta('cancion', p.k)}">Ver la canción</a>` : ''}${oirla(p)}${p.k ? '' : boton('t-mala', '¿Algo está mal?', { clase: 'leve' })}</p></section>` : ''}</div>`;
}
function vFinal() {
  const n = aciertos(); const t = J.lista.length; const pares = J.lista.map((p, i) => [FAMILIA[i % 6], J.resp[i] === p.bien ? 1 : 0]).filter((x) => x[1]); const junto = [...pares.reduce((m, [f, x]) => m.set(f, (m.get(f) || 0) + x), new Map())]; const reto = J.modo === 'reto';
  return `<div class="trivia">${barra()}<section class="heroe"><div class="dicho"><span>${reto ? 'El reto de hoy' : 'Tu ronda'}</span><p>${cifraCapas(n, junto.length ? junto : [['otra', 1]])}<em>de ${t}</em></p></div><p class="mejor">${n === t ? 'Ni una se te escapó.' : n >= t * 0.7 ? 'Se nota que escuchas con atención.' : n >= t * 0.4 ? 'Vas bien, y ya sabes algo nuevo.' : 'Hoy aprendiste más de lo que sabías.'}</p></section>
  <p class="acciones">${reto || J.modo === 'suena' ? '<a class="btn principal" href="#/trivia">Más trivia</a>' : boton('t-otra', 'Otra ronda', { clase: 'principal' })}${boton('t-compartir', 'Compartir', { ic: 'compartir' })}</p>
  <section><h2>Repaso</h2><ol class="repaso-t">${J.lista.map((p, i) => `<li class="${J.resp[i] === p.bien ? 'si' : 'no'}">${icono(J.resp[i] === p.bien ? 'ok' : 'cerrar')}<div><p>${esc(p.q)}</p><strong>${esc(p.ops[p.bien])}</strong><small>${esc(p.raro || p.sabido)}</small></div></li>`).join('')}</ol></section></div>`;
}
export function vTrivia(k) {
  if (!k) return vPortada();
  if (J?.modo !== k) empezarRonda(k);
  if (!J.lista.length) return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Trivia</h1></header><section class="vacio"><cara-de quien="mr"></cara-de><h2>${k === 'suena' ? 'Todavía no hay preguntas de esta canción' : 'Todavía no hay preguntas para esta ronda'}</h2><p>${k === 'suena' ? 'Aparecen cuando la base la conoce o cuando la hayas oído unas cuantas veces.' : 'Escucha un poco más y vuelve.'}</p><a class="btn" href="#/trivia/cultura">Jugar Cultura</a></section>`;
  return J.i < J.lista.length ? vPregunta() : vFinal();
}
/** Lo que la base sabe de una canción, para su ficha. */
export function fichaCultura(k) {
  const b = laBase(); const s = fichaDe(b, k); if (!s) return ''; const l = datosDe(b, s); return l.length ? `<section class="raro"><h2>En nuestra base</h2><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="nota">Datos de <a href="https://www.wikidata.org/wiki/Q${s.q}" target="_blank" rel="noopener">Wikidata</a>, de dominio público.</p></section>` : '';
}
/** Si hay una canción nueva sonando, la ronda de «Lo que suena» deja de servir. */
export const rondaVieja = () => J?.modo === 'suena' && J.i >= J.lista.length && J.de !== loQueSuena();

/** Una respuesta que no has oído se puede guardar para después. */
const oirla = (p) => { const s = p.wd && laBase()?.canciones.find((x) => x.q === p.wd); if (!s) return ''; const k = analizar({ ti: s.t, ar: s.ar[0].n }).obra; return todasLasObras().has(k) || S.ajustes.deseos[k] ? '' : boton('deseo-de', 'Guardar para oír', { d: { ti: s.t, ar: s.ar[0].n, de: 'Trivia' } }); };
export const accionesTrivia = ({ pintar, abrirHoja, cerrarHoja, entregar, tarjeta, avisar }) => {
  const alInicio = async (id) => { pintar(); scrollTo(0, 0); await espera(0); $(id)?.focus({ preventScroll: true }); };
  return {
    't-responder': (d) => { responder(+d.i); pintar(); const s = $('.revela .principal'); s?.focus({ preventScroll: true }); $('.revela')?.scrollIntoView({ block: 'nearest', behavior: sinMover() ? 'auto' : 'smooth' }); },
    't-seguir': () => { J.i++; return alInicio('#pregunta'); }, 't-oir': oir, 't-otra': () => { empezarRonda(J.modo); return alInicio('#pregunta'); },
    't-mala': () => { const p = J.lista[J.i]; abrirHoja('¿Algo está mal?', `<p>${p.wd ? 'La base viene de Wikidata, que cualquiera puede corregir. Lo que arregles allá llega aquí con la siguiente actualización.' : 'Esta la escribimos nosotros. Cuéntanos qué está mal y la corregimos.'}</p><p class="acciones"><a class="btn" target="_blank" rel="noopener" href="${p.wd ? `https://www.wikidata.org/wiki/Q${p.wd}` : 'https://github.com/juanfeliperico369-stack/Like-Music/issues'}">${p.wd ? 'Ver el dato en Wikidata' : 'Contar el error'}</a><button type="button" data-a="t-quitar">No me la preguntes más</button></p>`); },
    't-quitar': async () => { const p = J.lista[J.i]; const c = cuenta1(); c.malas = [...new Set([...c.malas, p.id])]; c.repaso = c.repaso.filter((x) => x.id !== p.id); await guardarAjustes(); cerrarHoja(); avisar('Listo: no vuelve a salir.'); },
    't-compartir': async () => { const n = aciertos(); const f = n ? J.lista.map((p, i) => ({ tipo: 'original', n: J.resp[i] === p.bien ? 1 : 0 })) : [{ tipo: 'original', n: 1 }]; entregar(await tarjeta({ antes: 'Trivia de Like Music', grande: J.modo === 'reto' ? 'El reto de hoy' : MODOS_TRIVIA[J.modo]?.[0] || 'Lo que suena', n, tras: `de ${J.lista.length}`, despues: `Para que lo pienses: ${J.lista[J.lista.length - 1].q}`, versiones: f, semilla: `trivia${hoyClave()}` }), 'like-music-trivia.png', `Acerté ${n} de ${J.lista.length} en la trivia de Like Music`); },
  };
};
