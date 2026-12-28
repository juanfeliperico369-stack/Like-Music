// Cantar lo tuyo: una letra que escribiste se acomoda sobre un ritmo del estudio, una canción tuya o un golpe suave, y pasa al karaoke con sus tiempos.
import { $, ES_ANDROID, esc, espera } from './base.js';
import { S, guardarAjustes, invalidar } from './estado.js';
import { db } from './almacen.js';
import { llave } from './identidad.js';
import { agregarPistas, tocar } from './reproductor.js';
import { silabas } from './boca.js';
import { decodificar } from './pulso.js';
import { golpeEn, rejillaDe } from './golpe.js';
import { armarM4a, codificarSonido, pasarArchivo } from './cinta.js';
import { RITMOS, duraParte, enWav, rendir, temaNuevo } from './taller.js';
import { ponerLetra, escribirLrc } from './letra.js';
import { boton, soloIcono } from './vistas.js';

const TITULO_C = /^[[(]?\s*(coro|estribillo|estrofa|verso|puente|intro|final|precoro|chorus|verse|bridge|hook|refrain|refrão|couplet|pont|strophe|strofa|ritornello)\b[^\p{L}]*\d*\s*[\])]?\s*:?$/iu; const CORO_C = /coro|estribillo|chorus|hook|refr|ritornello/i;
/** Las estrofas de una letra: [{ c: es coro, l: [versos] }]. Los rótulos se quitan; lo que se repite entero es coro. Pura. */
export function estrofasC(t) {
  const r = []; let hoy = null; let coro = false; for (const y of t.replace(/\r/g, '').split('\n')) { const x = y.trim(); if (!x) { hoy = null; continue; } if (TITULO_C.test(x)) { coro = CORO_C.test(x); hoy = null; continue; } if (!hoy) { hoy = { c: coro, l: [] }; coro = false; r.push(hoy); } hoy.l.push(x); }
  const m = new Map(); for (const e of r) { const k = llave(e.l.join(' ')); m.set(k, (m.get(k) || 0) + 1); } for (const e of r) if (m.get(llave(e.l.join(' '))) > 1) e.c = true; return r;
}
const silC = (x) => x.split(/\s+/).filter(Boolean).reduce((a, w) => a + silabas(w), 0);
/** Cuántos compases le caben a un verso para cantarlo sin correr: la mayoría de la gente canta entre dos y cinco sílabas por segundo. Pura. */
export function compasesC(l, seg) { const s = l.map(silC).sort((a, b) => a - b); const m = s[Math.floor(s.length * 0.6)] || 8; return [1, 2, 4].find((n) => m / (n * seg) <= 4.4) || 4; }
/** Reparte la letra en compases. Devuelve { lineas: [{ c, x }], partes: [{ p, n }] }: en qué compás entra cada verso y qué parte del ritmo va debajo. Las estrofas se completan a cuatro compases, para que el ritmo dé la vuelta entero. Pura. */
export function repartirC(estrofas, seg, entrada = 4) {
  const b = compasesC(estrofas.flatMap((e) => e.l), seg); const medio = estrofas.flatMap((e) => e.l).map(silC).sort((x, y) => x - y); const m = medio[medio.length >> 1] || 8; const lineas = []; const partes = [{ p: 'A', n: entrada / 4, solo: 1 }]; let c = entrada;
  for (const e of estrofas) { const desde = c; for (const x of e.l) { lineas.push({ c, x }); c += silC(x) > m * 1.7 ? b * 2 : b; } lineas.push({ c, x: '' }); const n = Math.ceil((c - desde) / 4); c = desde + n * 4; partes.push({ p: e.c ? 'B' : 'A', n, solo: 0 }); }
  partes.push({ p: 'A', n: 1, solo: 1 }); return { lineas, partes };
}
/** El ritmo que va debajo: la melodía inventada solo suena donde nadie canta, para que no pelee con la voz. Pura. */
export function temaC(ritmo, partes, bpm = 0) {
  const t = temaNuevo('canta', ritmo || 'cumbia', 'canta', 5); if (bpm) t.bpm = bpm; const filas = Object.keys(t.partes); if (!ritmo) { t.filas = ['aro']; t.giro = 0; t.vol.bat = 60; for (const p of filas) t.partes[p] = { ...t.partes[p], bat: { aro: [2, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0] }, remate: false }; }
  t.orden = partes.flatMap(({ p, n, solo }) => Array.from({ length: n }, () => ({ p, con: !ritmo ? ['bat'] : solo ? ['bat', 'bajo', 'ac', 'mel'] : ['bat', 'bajo', 'ac'] }))); return t;
}
/** Lo que llegó de Like Book: { t: título, x: letra }. Un texto apretado y en letras de enlace. */
export async function deLibroC(k) {
  const s = atob(k.replace(/-/g, '+').replace(/_/g, '/')); const u = Uint8Array.from(s, (c) => c.charCodeAt(0)); const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(); const l = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 200000) { r.cancel(); throw new Error('grande'); } l.push(value); }
  const o = JSON.parse(await new Blob(l).text()); return { t: String(o?.t || '').slice(0, 100), x: String(o?.x || '').slice(0, 20000) };
}

const CC = { t: '', x: '', b: 'cumbia', p: '', l: null, id: '', va: '', mal: '' }; let KC = {}; let guardaC = 0; let vinoC = '';
const guardarC = () => { clearTimeout(guardaC); guardaC = setTimeout(async () => { CC.l ||= []; const y = CC.l.find((z) => z.id === CC.id); if (!CC.x.trim()) return; if (y) Object.assign(y, { t: CC.t, x: CC.x, f: Date.now() }); else { CC.id ||= Date.now().toString(36); CC.l.unshift({ id: CC.id, t: CC.t, x: CC.x, f: Date.now() }); } await db.guardar('varios', CC.l, 'cantables').catch(() => KC.avisar('No queda espacio para guardar tu letra.')); }, 600); };
const cuentaC = () => { const l = estrofasC(CC.x); const v = l.flatMap((e) => e.l); return v.length ? `${v.length === 1 ? '1 verso' : `${v.length} versos`} · ${Math.round(v.reduce((a, x) => a + silC(x), 0) / v.length)} sílabas por verso` : 'Una línea en blanco separa las estrofas. La que se repite es el coro.'; };
export function vCantar(k) {
  if (!CC.l) db.leer('varios', 'cantables').catch(() => null).then((l) => { CC.l = Array.isArray(l) ? l : []; KC.pintar(); }); if (k && k !== vinoC) { vinoC = k; deLibroC(k).then((o) => { Object.assign(CC, o, { id: '' }); guardarC(); location.replace('#/cantar'); }).catch(() => { location.replace('#/cantar'); KC.avisar('Ese enlace no trae una letra.'); }); }
  const uno = (v, n, d) => `<button type="button" role="radio" aria-checked="${CC.b === v}" data-a="canta-base" data-k="${v}"><strong>${n}</strong><small>${d}</small></button>`; const p = CC.p && S.pistas.find((x) => x.id === CC.p);
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Cantar lo tuyo</h1></header><p class="entrada">Escribe o pega tu letra. La acomodo sobre un ritmo y te la paso por el karaoke para que la grabes.</p>
  <div class="canta-c"><label>Título<input id="canta-t" maxlength="100" value="${esc(CC.t)}" placeholder="Sin título"></label><label>Letra<textarea id="canta-x" rows="10" maxlength="20000">${esc(CC.x)}</textarea></label><p class="nota" id="canta-n" aria-live="polite">${cuentaC()}</p><p class="acciones">${boton('canta-libro', 'Escribirla en Like Book', { ic: 'afuera' })}</p>
  <h2>¿Sobre qué la cantas?</h2><div class="bases-c" role="radiogroup" aria-label="Sobre qué la cantas">${uno('capela', 'A capela', 'Un golpe suave que marca el tiempo')}${S.pistas.length ? uno('mia', 'Una canción tuya', p ? `${esc(p.ti)}` : 'Le bajo la voz y cantas encima') : ''}${Object.entries(RITMOS).map(([q, r]) => uno(q, r.n, r.d)).join('')}</div>
  <p class="acciones">${boton('canta-ya', CC.va || 'Cantarla', { ic: 'oido', clase: 'principal' })}</p><p class="nota" id="canta-va" role="status">${CC.mal}</p></div>
  ${CC.l?.length ? `<section class="bloque"><h2>Tus letras</h2><ul class="lista">${CC.l.map((y) => `<li class="fila"><button type="button" class="abre-c" data-a="canta-abre" data-k="${y.id}"><strong>${esc(y.t || y.x.trim().split('\n')[0].slice(0, 50))}</strong><small>${new Date(y.f).toLocaleDateString()}</small></button>${soloIcono('canta-borra', 'cerrar', 'Borrar', { k: y.id })}</li>`).join('')}</ul></section>` : ''}
  <section class="raro"><h2>Lo poco conocido</h2><p>Casi todo el mundo cree que primero va la letra. Muchas canciones nacen al revés: con sílabas sin sentido que solo cuidan el ritmo. «Yesterday» se cantó un tiempo como «Scrambled eggs», huevos revueltos, hasta que le llegó su letra.</p></section>`;
}
export function escribirC(t) { if (t.id === 'canta-t') CC.t = t.value; else if (t.id === 'canta-x') { CC.x = t.value; const n = $('#canta-n'); if (n) n.textContent = cuentaC(); } else return false; guardarC(); return true; }
const libreC = (t) => { const l = new Set(S.pistas.map((p) => llave(p.ti))); let n = t; for (let i = 2; l.has(llave(n)); i++) n = `${t} ${i}`; return n; };
const canalesC = (b) => [0, 1].map((k) => b.getChannelData(Math.min(k, b.numberOfChannels - 1)));
async function hacerC() {
  const es = estrofasC(CC.x); if (!es.length) return KC.avisar('Escribe la letra primero.'); if (CC.va) return undefined; if (CC.b === 'mia' && !S.pistas.some((x) => x.id === CC.p)) return escogerC(); CC.va = 'Armándola…'; CC.mal = ''; KC.pintar(); await espera(60);
  try {
    let s; let lineas; if (CC.b === 'mia') {
      const b = await decodificar(S.pistas.find((x) => x.id === CC.p), 44100); const c = canalesC(b); const x = new Float32Array(b.length); for (let i = 0; i < x.length; i++) x[i] = (c[0][i] + c[1][i]) / 2; await espera(20); const r = rejillaDe(x, b.sampleRate); const seg = r.bpm ? 240 / r.bpm : 2; const en = (q) => (r.bpm ? golpeEn(r, (r.uno || 0) + q * 4) : q * seg) * 1000; lineas = repartirC(es, seg, 8).lineas.map((y) => ({ t: Math.round(en(y.c)), x: y.x })).filter((y) => y.t < b.duration * 1000); s = { hz: b.sampleRate, canales: c };
    } else {
      const ritmo = CC.b === 'capela' ? '' : CC.b; const seg = duraParte(temaC(ritmo, [], ritmo ? 0 : 96)) / 4; const { lineas: l, partes } = repartirC(es, seg); if (partes.reduce((a, y) => a + y.n, 0) * seg * 4 > 720) { CC.va = ''; CC.mal = 'Pasa de doce minutos. Prueba con menos estrofas o un ritmo más rápido.'; return KC.pintar(); }
      const b = await rendir(temaC(ritmo, partes, ritmo ? 0 : 96)); const c = canalesC(b).map((y) => Float32Array.from(y)); let alto = 0.01; for (const y of c) for (const v of y) alto = Math.max(alto, Math.abs(v)); for (const y of c) for (let i = 0; i < y.length; i++) y[i] *= 0.85 / alto; s = { hz: b.sampleRate, canales: c }; lineas = l.map((y) => ({ t: Math.round(y.c * seg * 1000), x: y.x }));
    }
    const ti = libreC(CC.t.trim() || es[0].l[0].slice(0, 50)); const ar = S.ajustes.nombre || 'Hecha por mí'; const a = await codificarSonido(s); const blob = a ? new Blob(armarM4a(a, ti, ar), { type: 'audio/mp4' }) : enWav(s.canales, s.hz); const n = `${ti.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 60) || 'Like Music'}.${a ? 'm4a' : 'wav'}`; const antes = new Set(S.pistas.map((p) => p.id));
    if (ES_ANDROID) { await pasarArchivo(blob, n); if (!window.LMAndroid.guardarMusica(n, ti)) throw new Error('guardar'); } else { await agregarPistas([{ f: new File([blob], n, { type: blob.type }) }], async () => ({ ti, ar, al: 'Like Music' })); invalidar(); }
    let p; for (let i = 0; i < 60 && !p; i++) { p = S.pistas.find((x) => !antes.has(x.id) && llave(x.ti) === llave(ti)); if (!p) await espera(250); } if (!p) throw new Error('no llegó'); await ponerLetra(p, escribirLrc(lineas)); if (CC.b !== 'mia') { (S.ajustes.bases ||= {})[p.id] = 1; await guardarAjustes(); }
    CC.va = ''; tocar([p], 0); location.hash = '#/karaoke';
  } catch (e) { console.error(e); CC.va = ''; CC.mal = e.message === 'guardar' ? 'Este celular no dejó guardar la canción. Hace falta Android 10 o más nuevo.' : e?.message?.startsWith('Esta versión') ? e.message : 'No se pudo armar. Prueba con otro ritmo.'; KC.pintar(); } return undefined;
}
const filasC = (q = '') => { const k = llave(q); return S.pistas.filter((p) => !p.url && (!k || llave(`${p.ti} ${p.ar}`).includes(k))).slice(0, 60).map((p) => `<li><button type="button" data-a="canta-pista" data-k="${esc(p.id)}"><span>${esc(p.ti)}</span><small>${esc(p.ar || '')}</small></button></li>`).join('') || '<li class="nota">Nada con ese nombre.</li>'; };
const escogerC = () => KC.abrirHoja('¿Sobre cuál?', `<label class="buscar"><input type="search" id="canta-q" placeholder="Buscar" aria-label="Buscar"></label><ul class="opciones" id="canta-l">${filasC()}</ul><p class="nota">Para cantar en tu casa sirve cualquiera. Para publicar tu versión hace falta el permiso de quien hizo la música.</p>`);
export function buscarC(t) { if (t.id !== 'canta-q') return false; $('#canta-l').innerHTML = filasC(t.value); return true; }
export function iniciarCantar(casa) {
  KC = casa; return { 'canta-base': (d) => { CC.b = d.k; if (d.k === 'mia') escogerC(); KC.pintar(); }, 'canta-pista': (d) => { CC.p = d.k; CC.b = 'mia'; KC.cerrarHoja(); KC.pintar(); }, 'canta-ya': hacerC, 'canta-libro': () => KC.aLibro(), 'canta-abre': (d) => { const y = CC.l.find((z) => z.id === d.k); if (y) { Object.assign(CC, { id: y.id, t: y.t, x: y.x }); KC.pintar(); scrollTo(0, 0); } }, 'canta-borra': (d) => { const antes = CC.l; CC.l = antes.filter((z) => z.id !== d.k); if (CC.id === d.k) CC.id = ''; db.guardar('varios', CC.l, 'cantables'); KC.pintar(); KC.avisar('Letra borrada.', () => { CC.l = antes; db.guardar('varios', antes, 'cantables'); KC.pintar(); }); } };
}
