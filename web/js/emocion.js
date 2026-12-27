// «Qué siente»: la búsqueda especial del sentimiento de una canción, buscar tu música por lo que siente y el puente para pasar de como estás a como quieres estar.
import { esc, espera, num, plural } from './base.js';
import { S, obraDePista, todasLasObras, vetada } from './estado.js';
import { db } from './almacen.js';
import { LISTA_S, SENTIRES, anotarSentido, arcoDe, leerLetraS, ponerSentir, puenteS, seguirPuente, sentidoDe, sentirDe, sentirMio } from './sentimiento.js';
import { hiloDibujo } from './velo.js';
import { esteticaDe } from './esteticas.js';
import { cargarLetras, letraVigente, pistaLetra, renglonesDe } from './letra.js';
import { medidasDe } from './catalogo.js';
import { fichaDe } from './cultura.js';
import { laBase } from './trivia.js';
import { generoDe } from './mapa.js';
import { sabeDe } from './fusion.js';
import { tocar } from './reproductor.js';
import { arteObra, boton, soloIcono } from './vistas.js';
import { portada } from './arte.js';
import { perfilVivo } from './vivo.js';

const EMO = { k: '', x: null, partes: null, afuera: new Map(), memo: null, avisar() {}, pintar() {}, foco: () => null, de: 'acelere', a: 'calma', min: 40, reloj: 0, vigia: 0 };
export const iniciarEmocion = (x) => { Object.assign(EMO, x); db.leer('varios', 'sentidos').then((l) => { for (const [k, [a, b, v, e, seguro]] of Object.entries(l || {})) if (SENTIRES[a] && !sentidoDe(k)?.por?.length) anotarSentido(k, { a, b, v: v / 100, e: e / 100, seguro: seguro / 100, por: [], choca: '', m: { [a]: 1 } }); }).catch(() => {}); };
const generoE = (k) => (k.startsWith('radio|') && EMO.foco()?.emisora?.tags) || fichaDe(laBase(), k)?.genero || S.catalogo[k]?.generos?.[0] || generoDe(S.catalogo[k]) || '';
let relojS = 0; const SALVA = {};
/** Se guarda poquito por canción: cuál, cuál más, y dónde queda entre triste y alegre, entre quieta y encendida. */
const salvar = (k, s) => { SALVA[k] = [s.a, s.b, Math.round(s.v * 100), Math.round(s.e * 100), Math.round(s.seguro * 100)]; clearTimeout(relojS); relojS = setTimeout(async () => { const l = (await db.leer('varios', 'sentidos').catch(() => null)) || {}; Object.assign(l, SALVA); db.guardar('varios', l, 'sentidos').catch(() => {}); }, 4000); };
/** Lo que siente la canción que suena: { s, arco, lineas } o null. Devuelve siempre el mismo objeto mientras no cambie nada, para que las escenas sepan cuándo rehacer el camino. */
export function sentirAhora(k, x, partes, ti = '', ar = '') {
  if (EMO.k !== k) { EMO.k = k; EMO.x = null; EMO.partes = null; EMO.memo = null; if (ti && !EMO.afuera.has(k)) { EMO.afuera.set(k, null); medidasDe(k, ti, ar).then((an) => { EMO.afuera.set(k, an); }); } } if (partes?.length && partes !== EMO.partes) { EMO.partes = partes; EMO.memo = null; } if (x) EMO.x = x; else if (EMO.foco()?.tipo === 'radio') EMO.x = perfilVivo();
  const ahora = performance.now(); if (EMO.memo && ahora - EMO.reloj < 700 && EMO.memo.x === EMO.x && EMO.memo.mio === sentirMio(k)) return EMO.memo.r; EMO.reloj = ahora; const p = pistaLetra(); const l = p && EMO.foco()?.k === k ? letraVigente() : {}; const f = EMO.afuera.get(k) || null; const m = EMO.memo; const mio = sentirMio(k); if (m && m.x === EMO.x && m.l === l.x && m.f === f && m.mio === mio) return m.r;
  const lineas = l.lineas || null; const texto = lineas ? lineas.map((y) => y.x) : l.x ? l.x.split('\n').filter((y) => !/^\s*\[/.test(y)) : null; const s0 = sentirDe({ x: EMO.x, l: texto && leerLetraS(texto), f, genero: generoE(k) }); if (s0) { anotarSentido(k, s0); if ((EMO.x || texto) && !k.startsWith('radio|')) salvar(k, s0); } const s = sentidoDe(k); const r = s ? { s, arco: arcoDe(s, EMO.partes || [], lineas), partes: EMO.partes } : null; EMO.memo = { x: EMO.x, l: l.x, f, mio, r }; return r;
}
/** Lo que siente una canción que no está sonando, con lo que haya a la mano: su letra guardada, el estudio de la mezcla y el género. */
function estimarS(p, k) {
  const ya = sentidoDe(k); if (ya) return ya; const y = sabeDe(p.id); const l = renglonesDe(p); const s = sentirDe({ x: y ? { menor: !!y.tono?.menor, bpm: y.bpm, energia: Math.max(0, Math.min(1, y.e / 100)) } : null, l: l && leerLetraS(l), f: S.catalogo[k]?.an || null, genero: generoE(k) }); if (s) { s.letra = !!l; anotarSentido(k, s); if (y || l) salvar(k, s); } return s;
}
/** Tus canciones sin repetir, cada una con lo que siente. Va por tandas para no trabar la pantalla. */
async function todasS() { await cargarLetras(); const ya = new Set(); const r = []; let t = performance.now(); for (const p of S.pistas) { const k = obraDePista(p); if (ya.has(k) || vetada(k)) continue; ya.add(k); const s = estimarS(p, k); if (s) r.push({ id: p.id, ar: p.ar, k, p, s, v: s.v, e: s.e, gusto: Math.min(1, (todasLasObras().get(k)?.n || 0) / 20) }); if (performance.now() - t > 24) { await espera(0); t = performance.now(); } } return r; }

// ---- La pantalla ----
const sello_ = (k, l = 72) => { try { return `<img class="hilo-s" src="${hiloDibujo(k, esteticaDe(''), 144).toDataURL()}" width="${l}" height="${l}" alt="">`; } catch { return ''; } };
/** Por qué la app cree eso, en frases cortas. */
export function porqueS(s) {
  return s.por.map((x) => x.t === 'sonido' ? `<b>El sonido</b> ${x.menor === undefined ? x.bpm ? `va a ${num(x.bpm)} golpes por minuto` : 'no marca un paso' : `${x.menor ? 'está en tono menor' : 'está en tono mayor'}${x.bpm ? `, a ${num(x.bpm)} golpes por minuto` : ''}`} y ${x.e > 0.62 ? 'va con toda' : x.e < 0.35 ? 'casi no levanta la voz' : 'va a media marcha'}.` : x.t === 'letra' ? `<b>La letra</b> ${x.w.length ? `insiste en ${x.w.map((w) => `«${esc(w)}»`).join(', ')}` : 'va por ahí'}.` : x.t === 'afuera' ? `<b>Otros oídos</b> la midieron como ${x.v > 0.15 ? 'más alegre que triste' : x.v < -0.15 ? 'más triste que alegre' : 'ni alegre ni triste'}.` : `<b>Su género</b>, ${esc(x.g)}, suele ir por ahí.`);
}
const CHOCA = { baila: 'Suena alegre y dice algo triste. Pasa mucho en la salsa y el vallenato: el cuerpo baila lo que la voz llora.', rie: 'Suena triste y dice algo bueno. El sonido le pone duda a lo que promete la letra.' };
/** El arco de la canción: qué tan fuerte va y qué siente cada parte. */
function arcoSvg(r, dur) { const l = r.arco; if (l.length < 2 || !dur) return ''; const X = (ms) => (ms / dur) * 600; const Y = (e) => 118 - e * 92; let c = ''; let pts = ''; l.forEach((p, i) => { const a = X(p.de); const b = X(l[i + 1]?.de ?? dur); const col = SENTIRES[p.k].luz; c += `<rect x="${a.toFixed(1)}" y="${Y(p.e).toFixed(1)}" width="${Math.max(2, b - a - 3).toFixed(1)}" height="${(130 - Y(p.e)).toFixed(1)}" rx="3" fill="${col[1]}" stroke="${col[0]}"/>`; pts += `${((a + b) / 2).toFixed(1)},${(Y(p.e) - 9).toFixed(1)} `; }); return `<svg class="arco-s" viewBox="0 0 600 132" role="img" aria-label="${esc(l.map((p) => SENTIRES[p.k].n).join(', '))}">${c}<polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 5"/></svg><ol class="arco-l">${l.filter((p, i) => p.k !== l[i - 1]?.k).map((p) => `<li><i style="--c:${SENTIRES[p.k].luz[1]};--d:${SENTIRES[p.k].luz[0]}"></i>${SENTIRES[p.k].n}</li>`).join('')}</ol>`; }
const muestrario = (va, a) => `<div class="sentires" role="group" aria-label="Sentimientos">${LISTA_S.map((k) => `<button type="button" data-a="${a}" data-s="${k}" style="--c:${SENTIRES[k].luz[1]};--d:${SENTIRES[k].luz[0]}"${va === null ? '' : ` aria-pressed="${k === va}"`}><i></i>${SENTIRES[k].n}</button>`).join('')}</div>`;
/** Mientras se mira la pantalla, la letra y las medidas pueden llegar tarde: si algo cambió, se vuelve a pintar. */
function vigilar(k, r) { clearTimeout(EMO.vigia); if (!k) return; let n = 0; const ver = () => { if (++n > 8 || !EMO.aqui?.() || EMO.foco()?.k !== k) return; if (sentirAhora(k) !== r) return EMO.pintar(); EMO.vigia = setTimeout(ver, 1500); }; EMO.vigia = setTimeout(ver, 900); }
export function vSiente(cual) {
  if (SENTIRES[cual]) return listaDeQ(cual); const f = EMO.foco(); const k = f?.k; const r = k && f.p?.ti ? sentirAhora(k, null, null, f.p.ti, f.p.ar) : null; const s = r?.s;
  if (k && !EMO.x) EMO.medir?.(f, k); vigilar(k, r);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Qué siente</h1></header>${s ? `<section class="siente" style="--c:${SENTIRES[s.a].luz[1]};--d:${SENTIRES[s.a].luz[0]}">${sello_(s.a, 112)}<div><p class="nota">${esc(todasLasObras().get(k)?.titulo || EMO.nombrar?.(k)?.ti || f.p.ti)}</p><h2>${SENTIRES[s.a].n}${s.b ? ` <small>con ${SENTIRES[s.b].n.toLowerCase()}</small>` : ''}</h2><p>${SENTIRES[s.a].d}</p></div></section>
  ${arcoSvg(r, f.dur || EMO.dur?.() || 0)}<section class="bloque"><h2>${s.mio ? 'Lo dijiste tú' : s.seguro > 0.55 ? 'Por qué lo creo' : 'Por qué lo creo, sin estar seguro'}</h2><ul class="porque">${porqueS(s).map((x) => `<li>${x}</li>`).join('') || '<li>Todavía la estoy oyendo.</li>'}</ul>${s.choca ? `<p>${CHOCA[s.choca]}</p>` : ''}<p class="acciones"><a class="btn principal" href="#/cine">Verla así en el Cine</a>${s.mio ? boton('siente-mio', 'Volver a lo que oye la app', { clase: 'leve' }) : ''}</p></section>
  <details class="bloque"${s.seguro < 0.35 && !s.mio ? ' open' : ''}><summary>¿Tú sientes otra cosa?</summary><p>Tú mandas. La luz, el camino y las escenas cambian contigo.</p>${muestrario(s.mio ? s.a : '', 'siente-mio')}</details>` : `<p class="entrada">${f ? 'La estoy oyendo. Dame unos segundos.' : 'Pon una canción y te digo qué siente, parte por parte.'}</p>`}
  <section class="bloque"><h2>Buscar por sentimiento</h2><p>Tu música, por lo que hace sentir.</p>${muestrario(null, 'siente-ir')}</section>
  <section class="bloque"><h2>De como estás a como quieres estar</h2><p>Una fila de canciones que empieza donde estás tú y te lleva despacio.</p><p class="acciones"><a class="btn" href="#/calma">Armar el puente</a></p></section>
  <details class="origen"><summary>De dónde sale esto</summary><p>Lo que generalmente se conoce: lo rápido y en tono mayor suena alegre; lo lento y en tono menor, triste.</p><p>Lo poco conocido: lo que más despierta la música triste no es tristeza. En una encuesta a 772 personas (Taruffi y Koelsch, 2014) era nostalgia. Y una misma canción cambia de sentimiento varias veces, por eso aquí se lee por partes. Las medidas de afuera son de AcousticBrainz, un archivo libre hecho por voluntarios. Nadie puede saber lo que sientes tú: si no acierto, corrígeme.</p></details>`;
}
let listaS = { k: '', l: null }; let hechas = null;
const todasYa = () => { if (hechas?.n !== S.pistas.length) { hechas = { n: S.pistas.length, l: null }; todasS().then((l) => { hechas = { n: S.pistas.length, l }; EMO.pintar(); }); } return hechas.l; };
function listaDeQ(k) {
  const x = SENTIRES[k]; const l = todasYa(); listaS = { k, l: l && l.filter((y) => y.s.a === k || y.s.b === k).sort((a, b) => (b.s.a === k) - (a.s.a === k) || b.s.seguro - a.s.seguro || b.gusto - a.gusto).slice(0, 200) }; const c = listaS.l;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${x.n}</h1></header><section class="siente" style="--c:${x.luz[1]};--d:${x.luz[0]}">${sello_(k, 112)}<div><p>${x.d}</p>${c?.length ? `<p class="acciones">${boton('siente-toca', 'Reproducir', { ic: 'play', clase: 'principal' })}</p>` : ''}</div></section>${!c ? '<p role="status">Leyendo tu música…</p>' : c.length ? `<ul class="lista">${c.map((y, i) => { const o = todasLasObras().get(y.k); return `<li class="fila"><button type="button" class="toca" data-a="siente-toca" data-i="${i}">${portada(y.k, arteObra(y.k))}<span class="txt"><strong>${esc(o?.titulo || y.p.ti)}</strong><small>${esc(o?.artista || y.p.ar || '')}</small></span></button></li>`; }).join('')}</ul>` : `<p>${S.pistas.length ? 'Todavía no reconozco ninguna tuya así. Mientras más oyes con la app, más aprendo.' : 'Agrega tu música y aquí sale la que se siente así.'}</p>`}`;
}

// ---- El puente ----
/** Dónde queda cada estado: de triste a alegre, y de quieto a encendido. */
export const ESTOY = { acelere: ['Acelerado', 0, 0.85], rabia: ['Con rabia', -0.55, 0.88], ansia: ['Inquieto', -0.45, 0.6], triste: ['Triste', -0.7, 0.25], apagado: ['Sin ganas', -0.2, 0.14], bien: ['Bien', 0.5, 0.5] };
export const QUIERO = { calma: ['Calma', 0.35, 0.12], foco: ['Concentrarme', 0.15, 0.34], animo: ['Ánimo', 0.75, 0.72], dormir: ['Dormir', 0.2, 0.05] };
const grupoE = (que, l, va) => `<div class="periodo" role="group" aria-label="${que === 'de' ? '¿Cómo estás?' : '¿A dónde vamos?'}">${Object.entries(l).map(([k, [n]]) => `<button type="button" data-a="puente-${que}" data-v="${k}" aria-pressed="${k === va}">${n}</button>`).join('')}</div>`;
/** El dibujo del camino: arriba, encendido; a la derecha, alegre. */
function dibujoPuente() { const l = puenteS(ESTOY[EMO.de].slice(1), QUIERO[EMO.a].slice(1), 9).map(([v, e]) => [(30 + (v + 1) * 120).toFixed(1), (104 - e * 88).toFixed(1)]); return `<svg class="puente-s" viewBox="0 0 300 126" aria-hidden="true"><path d="M30 110H270M30 110V8" class="eje"/><text x="30" y="122">triste</text><text x="270" y="122" text-anchor="end">alegre</text><text x="36" y="15">encendido</text><polyline points="${l.map((p) => p.join()).join(' ')}"/>${l.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 || i === 8 ? 7 : 3}"${i === 8 ? ' class="meta"' : ''}/>`).join('')}</svg>`; }
export const vPuente = () => `<section class="bloque puente"><h2>De como estás a como quieres estar</h2><p>Empiezo con canciones que se parecen a como estás y te voy llevando, sin cambiarte de golpe.</p><h3>¿Cómo estás?</h3>${grupoE('de', ESTOY, EMO.de)}<h3>¿A dónde vamos?</h3>${grupoE('a', QUIERO, EMO.a)}${dibujoPuente()}<div class="periodo" role="group" aria-label="Cuánto dura">${[20, 40, 60].map((m) => `<button type="button" data-a="puente-min" data-v="${m}" aria-pressed="${EMO.min === m}">${m} min</button>`).join('')}</div>${S.pistas.length > 5 ? `<p class="acciones">${boton('puente-ya', 'Armar y sonar', { ic: 'play', clase: 'principal' })}</p>` : '<p class="nota">Con seis o más archivos tuyos te lo armo con tu propia música.</p>'}<details class="origen"><summary>De dónde sale esto</summary><p>Lo que generalmente se conoce: la música tranquila calma. Lo poco conocido: si estás alterado, empezar de una con algo suave puede molestar. En musicoterapia se empieza por lo que la persona ya siente y se avanza desde ahí; lo llaman principio iso. En 2021 lo pusieron a prueba (Starcke y otros): oír primero algo triste y después algo alegre fue, en general, lo que mejor levantó el ánimo, aunque no todas las diferencias fueron claras.</p><p>Para concentrarte escojo primero lo que no tiene letra: juntando decenas de estudios (Vasilev y otros, 2018), la música con letra estorba al leer y la instrumental casi nada.</p></details></section>`;
async function tenderPuente() {
  EMO.avisar('Buscando el camino en tu música…'); const todas = (await todasS()).filter((x) => !(x.p.dur > 900000)); if (todas.length < 4) return EMO.avisar('Todavía no sé qué sienten tus canciones. Oye unas cuantas con la app y vuelve.'); const n = Math.max(4, Math.min(todas.length, Math.round(EMO.min / 3.6))); const calla = EMO.a === 'foco' || EMO.a === 'dormir'; const l = todas.map((x) => (calla && renglonesDe(x.p)?.length > 4 ? { ...x, e: x.e + 0.22 } : x)); const c = seguirPuente(l, puenteS(ESTOY[EMO.de].slice(1), QUIERO[EMO.a].slice(1), n)); S.ajustes.azar = false; if (S.ajustes.repetir === 'una') S.ajustes.repetir = 'no'; tocar(c.map((x) => x.p), 0, false); EMO.avisar(`${plural(c.length, 'canción', 'canciones')}: de ${ESTOY[EMO.de][0].toLowerCase()} a ${QUIERO[EMO.a][0].toLowerCase()}.`); location.hash = '#/sonando';
}
export const accionesEmocion = {
  'siente-mio': async ({ s }) => { const k = EMO.foco()?.k; if (!k) return; await ponerSentir(k, s); EMO.memo = null; EMO.pintar(); if (s) EMO.avisar('Listo: ahora la veo como tú.'); }, 'siente-ir': ({ s }) => { location.hash = `#/siente/${s}`; },
  'siente-toca': ({ i }) => { if (!listaS.l?.length) return; tocar(listaS.l.map((x) => x.p), +(i || 0), false); }, 'puente-de': ({ v }) => { EMO.de = v; EMO.pintar(); }, 'puente-a': ({ v }) => { EMO.a = v; EMO.pintar(); }, 'puente-min': ({ v }) => { EMO.min = +v; EMO.pintar(); }, 'puente-ya': () => tenderPuente(),
};
