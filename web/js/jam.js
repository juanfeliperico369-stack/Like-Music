// Las reglas del Jam: quién está, qué sigue, los votos, los turnos y el juego. No toca la red ni la pantalla: recibe un mensaje, cambia la sala y dice qué pasó.
import { llave } from './identidad.js';

export const REACCIONES = ['corazon', 'fuego', 'baile', 'coro', 'risa', 'lagrima'];
export const TOPE_GENTE = 40; const TOPE_COLA = 120; const corto = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const uidJ = () => Math.random().toString(36).slice(2, 9);
/** gente: id → { n, c, ult, puso, pts }. La casa es quien invita; su aparato pone el sonido. */
export const nuevaJam = (nombre, ahora = Date.now()) => ({ id: ahora.toString(36), t0: ahora, gente: { casa: { n: corto(nombre, 24) || '?', c: 0, ult: ahora, puso: 0, pts: 0 } }, cola: [], suena: null, hechas: [], reglas: { turnos: true, manda: 'voto', tope: 5, altavoz: false }, juego: null, saltan: [], gustos: {}, reac: {}, fuera: [] });
const presentes = (j, ahora = Date.now()) => Object.entries(j.gente).filter(([id, g]) => id === 'casa' || ahora - g.ult < 45000);
export const cuantosVan = (j, ahora) => presentes(j, ahora).length;
/** Cuántos votos hacen falta para pasar la canción: más de la mitad, y mínimo dos si hay con quién. */
export const paraSaltar = (j, ahora) => { const n = cuantosVan(j, ahora); return n < 3 ? Math.min(2, n) : Math.floor(n / 2) + 1; };

/** Lo que sigue. Cada quien pone por turnos; los votos adelantan hasta turno y medio. Sin turnos, mandan los votos. Pura. */
export function ordenJam(j) {
  const n = Math.max(2, Object.keys(j.gente).length); const mios = new Map(); const lista = j.cola.map((x) => ({ x, v: x.votos.length })).sort((a, b) => b.v - a.v || a.x.t - b.x.t);
  const con = lista.map((y) => { const k = (mios.get(y.x.de) ?? (j.gente[y.x.de]?.puso || 0) - Math.min(...Object.values(j.gente).map((g) => g.puso))) + 1; mios.set(y.x.de, k); return { ...y, p: (j.reglas.turnos ? k : 0) - Math.min(1.5, (y.v * 3) / n) }; });
  return con.sort((a, b) => a.p - b.p || a.x.t - b.x.t).map((y) => y.x);
}
/** Mete una canción. Devuelve '' o por qué no entró. */
export function pedirEn(j, de, { k, ti, ar, para }, ahora = Date.now()) {
  ti = corto(ti, 120); ar = corto(ar, 90); if (!ti) return 'vacia'; k = corto(k, 200) || `${llave(ar)}|${llave(ti)}`; const ya = j.cola.find((x) => x.k === k); if (ya) { if (ya.de !== de && !ya.votos.includes(de)) ya.votos.push(de); return 'votada'; } if (j.suena?.k === k) return 'suena'; if (j.cola.length >= TOPE_COLA || (de !== 'casa' && j.cola.filter((x) => x.de === de).length >= j.reglas.tope)) return 'tope';
  j.cola.push({ u: uidJ(), k, ti, ar, de, t: ahora, votos: [], ...(corto(para, 60) ? { para: corto(para, 60) } : {}) }); j.cola = ordenJam(j); return '';
}
/** Empieza a sonar una canción: la que era pasa al recuerdo y, si había juego, se destapa. */
export function sonarEn(j, x, ahora = Date.now()) {
  if (j.suena?.k === x.k) return false; cerrarSuena(j, ahora); const i = j.cola.findIndex((y) => y.k === x.k); const y = i >= 0 ? j.cola.splice(i, 1)[0] : { u: uidJ(), k: x.k, ti: x.ti, ar: x.ar, de: '', votos: [] }; if (j.gente[y.de]) j.gente[y.de].puso++; j.cola = ordenJam(j); j.saltan = []; j.suena = { ...y, ini: ahora, reac: 0 };
  if (j.juego) { j.juego.dicen = {}; j.juego.sale = null; j.juego.vale = !!y.de && Object.keys(j.gente).length > 2; } return true;
}
export function cerrarSuena(j, ahora = Date.now()) { const s = j.suena; if (!s) return; if (j.juego?.vale && !j.juego.sale) destapar(j); if (ahora - s.ini > 15000) j.hechas.push({ k: s.k, ti: s.ti, ar: s.ar, de: s.de, v: s.votos.length, r: s.reac, ...(s.para ? { para: s.para } : {}) }); j.suena = null; }
/** ¿Quién la puso? Acertar vale 10; quien la puso gana 5 por cada persona que se equivocó. */
export function destapar(j) { const q = j.juego; if (!q?.vale || q.sale || !j.suena) return null; const de = j.suena.de; const bien = []; let mal = 0; for (const [id, x] of Object.entries(q.dicen)) if (x === de) { bien.push(id); if (j.gente[id]) j.gente[id].pts += 10; } else mal++; if (j.gente[de]) j.gente[de].pts += mal * 5; q.sale = { de, bien, mal }; return q.sale; }

const RAFAGA = new Map();
/** Nadie puede inundar la sala: 14 mensajes cada 5 segundos. */
const deUna = (de, ahora) => { const l = (RAFAGA.get(de) || []).filter((t) => ahora - t < 5000); l.push(ahora); RAFAGA.set(de, l); return l.length > 14; };
/** Un mensaje de un invitado. Devuelve lo que pasó: { cambia, que, … }. Todo lo que llega se revisa: puede venir de cualquiera. */
export function recibirEn(j, de, m, ahora = Date.now()) {
  if (typeof de !== 'string' || !/^(casa|[A-Z0-9]{4,12})$/.test(de) || !m || typeof m.t !== 'string' || j.fuera.includes(de)) return {}; if (m.t === 'reloj') { if (j.gente[de]) j.gente[de].ult = ahora; return { que: 'reloj', a: +m.a || 0 }; } if (de !== 'casa' && deUna(de, ahora)) return {};
  let g = j.gente[de]; if (m.t === 'hola') { const n = corto(m.n, 24) || '?'; if (!g) { if (Object.keys(j.gente).length >= TOPE_GENTE) return { que: 'llena' }; const usados = Object.values(j.gente).map((x) => x.c); let c = 1; while (usados.includes(c)) c++; g = j.gente[de] = { n, c, ult: ahora, puso: Math.max(0, Math.min(...Object.values(j.gente).map((x) => x.puso))), pts: 0 }; return { cambia: true, que: 'llega', n }; } const volvio = ahora - g.ult > 45000; g.n = n; g.ult = ahora; return { cambia: true, que: volvio ? 'vuelve' : '', n }; }
  if (!g) return { que: 'quien' }; g.ult = ahora; const x = m.u ? j.cola.find((y) => y.u === m.u) : null;
  if (m.t === 'pide') { const p = pedirEn(j, de, m, ahora); return { cambia: p === '' || p === 'votada', que: 'pide', no: p, ti: corto(m.ti, 120), n: g.n }; }
  if (m.t === 'voto' && x && x.de !== de) { const i = x.votos.indexOf(de); if (i < 0) x.votos.push(de); else x.votos.splice(i, 1); j.cola = ordenJam(j); return { cambia: true, que: 'voto' }; }
  if (m.t === 'quita' && x && (x.de === de || de === 'casa')) { j.cola = j.cola.filter((y) => y !== x); return { cambia: true, que: 'quita' }; }
  if (m.t === 'reac' && REACCIONES.includes(m.r)) { j.reac[m.r] = (j.reac[m.r] || 0) + 1; if (j.suena) j.suena.reac++; return { que: 'reac', r: m.r, c: g.c }; }
  if (m.t === 'salta' && de === 'casa') return { que: 'salta' }; if (m.t === 'salta' && j.suena && j.reglas.manda !== 'casa') { if (j.reglas.manda === 'todos') return { que: 'salta' }; if (!j.saltan.includes(de)) j.saltan.push(de); if (j.saltan.length >= paraSaltar(j, ahora)) { j.saltan = []; return { cambia: true, que: 'salta' }; } return { cambia: true, que: '' }; }
  if (m.t === 'pausa' && (de === 'casa' || j.reglas.manda === 'todos')) return { que: 'pausa' };
  if (m.t === 'quien' && j.juego?.vale && !j.juego.sale && de !== j.suena?.de && j.gente[m.id]) { j.juego.dicen[de] = m.id; const faltan = presentes(j, ahora).filter(([id]) => id !== j.suena.de && !j.juego.dicen[id]).length; if (!faltan) destapar(j); return { cambia: true, que: j.juego.sale ? 'destapa' : '' }; }
  if (m.t === 'gusto') { const l = (y, n) => (Array.isArray(y) ? y : []).slice(0, n); const a = l(m.a, 40).map((y) => corto(y, 60)).filter(Boolean); const c = l(m.c, 40).filter(Array.isArray).map(([t, r]) => [corto(t, 80), corto(r, 60)]).filter((y) => y[0]); if (!a.length && !c.length) return {}; j.gustos[de] = { a, c }; return { cambia: true, que: 'gusto' }; }
  if (m.t === 'busca') return { que: 'busca', q: corto(m.q, 60) }; if (m.t === 'letra') return { que: 'letra' }; if (m.t === 'adios') { g.ult = 0; return { cambia: true, que: 'sale', n: g.n }; } return {};
}
/** Lo que ven todos. Con el juego puesto, no se dice de quién es lo que suena. Pura. */
export function vistaJam(j, ahora = Date.now()) {
  const tapada = !!(j.juego?.vale && !j.juego.sale); const s = j.suena; return { t: 'sala', id: j.id, h: ahora, gente: Object.fromEntries(Object.entries(j.gente).map(([id, g]) => [id, [g.n, g.c, id === 'casa' || ahora - g.ult < 45000 ? 1 : 0, g.pts, g.puso]])), cola: j.cola.slice(0, 40).map((x) => [x.u, x.k, x.ti, x.ar, j.juego ? '' : x.de, x.votos.length, x.para || '', x.s || 0]), mas: Math.max(0, j.cola.length - 40),
    suena: s ? { u: s.u, k: s.k, ti: s.ti, ar: s.ar, de: tapada ? '' : s.de, para: tapada ? '' : s.para || '', tapada, ...(s.vivo || {}) } : null, reglas: j.reglas, saltan: [j.saltan.length, paraSaltar(j, ahora)], juego: j.juego ? { vale: j.juego.vale, van: Object.keys(j.juego.dicen || {}).length, sale: j.juego.sale || null } : null, gustos: Object.keys(j.gustos) };
}

// ---- La mezcla del grupo ----
/** Canciones que le gustan a la mayor cantidad de gente posible, cuidando que nadie se quede por fuera. candidatas: [{ k, ti, ar, n, fama }]. Pura. */
export function mezclaGrupo(gustos, candidatas, n = 12, az = Math.random) {
  const ps = Object.entries(gustos).map(([id, g]) => ({ id, sat: 0, a: new Map(g.a.map((x, i) => [llave(x), 1 - (i / Math.max(8, g.a.length)) * 0.6])), c: new Set(g.c.map(([t]) => llave(t))) })); if (!ps.length) return [];
  const de = (p, x) => Math.max(0, ...x.arts.map((a) => p.a.get(a) || 0)) + (p.c.has(x.t) && x.arts.some((a) => p.a.has(a)) ? 0.7 : 0); const l = candidatas.map((x) => ({ x, t: llave(x.ti), arts: String(x.ar || '').split(/,|&| y | feat\.? | con /i).map(llave).filter(Boolean) })).map((y) => ({ ...y, g: ps.map((p) => de(p, y)) })).filter((y) => y.g.some((v) => v > 0)); const r = []; const usados = new Map();
  while (r.length < n && l.length) { let m = -1; let nota = -1; l.forEach((y, i) => { const v = y.g.reduce((s, q, j) => s + q / (1 + ps[j].sat), 0) + 0.5 * y.g.filter((q) => q > 0).length - 1.4 * (usados.get(y.arts[0]) || 0) + (y.x.fama || 0) / 400 + az() * 0.25; if (v > nota) { nota = v; m = i; } }); const [y] = l.splice(m, 1); y.g.forEach((q, j) => { ps[j].sat += q; }); usados.set(y.arts[0], (usados.get(y.arts[0]) || 0) + 1); r.push({ ...y.x, para: ps.filter((_, j) => y.g[j] > 0).map((p) => p.id) }); }
  return r;
}

// ---- Cantar a dos voces ----
/** Quién canta cada línea: 0, 1 o 2 (los dos). Cambia en cada estrofa y el final es de ambos. Pura. */
export function repartirVoces(lineas) {
  const g = []; let v = -1; lineas.forEach((x, i) => { const antes = lineas[i - 1]; if (!i || !antes.x || x.t - antes.t > 9000 || g.at(-1).n >= 4) { v = (v + 1) % 2; g.push({ v, n: 0, de: i }); } if (x.x) g.at(-1).n++; }); if (g.length > 2) g.at(-1).v = 2; const veces_ = new Map(); for (const x of lineas) if (x.x) veces_.set(llave(x.x), (veces_.get(llave(x.x)) || 0) + 1);
  const r = []; g.forEach((q, i) => { for (let k = q.de; k < (g[i + 1]?.de ?? lineas.length); k++) r.push(veces_.get(llave(lineas[k].x)) > 2 ? 2 : q.v); }); return r; // lo que se repite tres veces es el coro: lo cantan todos
}

// ---- El recuerdo ----
/** Lo que queda de la noche. Pura. */
export function recuerdoDe(j, ahora = Date.now()) {
  const g = Object.entries(j.gente); const n = (id) => j.gente[id]?.n || ''; const max = (l, f) => l.reduce((m, x) => (f(x) > (m ? f(m) : 0) ? x : m), null); const mejor = max(j.hechas, (x) => x.v * 2 + x.r); const puso = max(g, ([, x]) => x.puso); const gana = max(g, ([, x]) => x.pts);
  return { id: j.id, t: j.t0, ms: ahora - j.t0, gente: g.map(([, x]) => x.n), canciones: j.hechas.map((x) => ({ k: x.k, ti: x.ti, ar: x.ar, de: n(x.de), v: x.v, r: x.r, ...(x.para ? { para: x.para } : {}) })), reac: Object.values(j.reac).reduce((a, b) => a + b, 0), mejor: mejor ? { ti: mejor.ti, ar: mejor.ar, de: n(mejor.de) } : null, dj: puso && g.length > 1 ? { n: puso[1].n, c: puso[1].puso } : null, gana: gana && g.length > 2 ? { n: gana[1].n, pts: gana[1].pts } : null };
}

// ---- El reloj ----
/** Cuánto va adelantado el reloj de la casa, con las idas y vueltas más rápidas. muestras: [{ a, h, b }]. Pura. */
export function desfaseReloj(muestras) { if (!muestras.length) return 0; const l = muestras.slice().sort((x, y) => x.b - x.a - (y.b - y.a)).slice(0, 3).map((m) => m.h - (m.a + m.b) / 2).sort((a, b) => a - b); return l[l.length >> 1]; }
/** En qué punto va la canción de la casa ahora mismo. */
export const posCasa = (s, h) => (!s ? 0 : s.va ? Math.min(s.dur || Infinity, s.pos + (h - s.h) * (s.vel || 1)) : s.pos);
