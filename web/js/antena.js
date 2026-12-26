// Qué canción pone la emisora. Lo que ella escribe viene con avisos, con el orden cambiado o en mayúsculas: aquí se limpia y se comprueba contra canciones de verdad.
import { ES_ANDROID, esc } from './base.js';
import { S, agregarEscuchas, guardarAjustes, obraDe, todasLasObras } from './estado.js';
import { db } from './almacen.js';
import { llave } from './identidad.js';
import { R, actual, avisarRadio } from './reproductor.js';
import { elegirNombre, pedirLibre } from './reconocer.js';
import { boton } from './vistas.js';

const NADA = /^(unknown|desconocido|untitled|sin t[ií]tulo|no title|n\/?a|null|undefined|track ?\d*|pista ?\d*|autodj|auto dj|airtime|live|en vivo|ao vivo|on ?air|al aire|publicidad|comerciales?|spot|ad|ads|advert\w*|commercial\w*|jingle|promo|id|noticias|news|\d+|-)$/i;
const AVISO = /\b(publicidad|commercial break|advertis\w*|ad ?break|comercial(es)?|jingle|sweeper|station id|promo(cional)?|whats ?app|s[ií]guenos|follow us|call us|ll[aá]manos|visita(nos)?|www\.|https?:|\.com\b|\.fm\b|\.co\b|adw_ad|insertiontype)/i;
const PREFIJO = /^\s*(?:now playing|on air|playing now|current(?:ly)?(?: playing)?|est[aá] sonando|ahora suena|sonando|al aire|tocando agora|en ce moment|jetzt l[aä]uft|title|titulo|título)\s*[:\-–]\s*/i;
const entidades = (s) => s.replace(/&(?:amp|#0?38);/gi, '&').replace(/&(?:quot|#0?34);/gi, '"').replace(/&(?:apos|#0?39|#x27);/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&nbsp;/gi, ' ');
/** Texto en UTF‑8 leído como si fuera otro: «CanciÃ³n». */
const sinDobles = (s) => { if (!/[ÃÂ][\u0080-\u00bf]/.test(s)) return s; try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, (c) => { const n = c.charCodeAt(0); if (n > 255) throw new Error('no'); return n; })); } catch { return s; } };
const PEQUES = /^(de|del|la|las|el|los|y|e|o|a|en|con|sin|por|para|que|un|una|al|the|of|and|to|in|on|for|my|me|da|do|dos|das)$/i;
/** De GRITOS A Título, sin tocar lo que ya venía bien escrito. */
export const calmar = (t) => { const l = t.replace(/[^\p{L}]/gu, ''); if (l.length < 4 || l !== l.toUpperCase() || l === l.toLowerCase()) return t; return t.toLowerCase().split(/(\s+|(?<=[(\-/.]))/).map((w, i) => (i && PEQUES.test(w) ? w : w.replace(/\p{L}/u, (c) => c.toUpperCase()))).join(''); };
/** Lo que dijo la emisora, en limpio: { texto, partes } o null si no es una canción. Pura. */
export function leerDicho(dice, emisora = '') {
  let s = sinDobles(entidades(String(dice || ''))).replace(/\s+/g, ' ').trim(); s = s.replace(PREFIJO, '').replace(/\s*[[(](?:\d{1,2}:)?\d{1,2}:\d{2}[\])]\s*$/, '').replace(/\s*[[(](?:19|20)\d\d[\])]\s*$/, '').replace(/^\d{1,3}\s*[.)]\s+/, '').replace(/\.(mp3|wav|flac|m4a|aac)$/i, '').replace(/_/g, ' ').replace(/^["'\s-]+|["'\s-]+$/g, '').trim();
  if (s.length < 3 || NADA.test(s) || AVISO.test(s)) return null; const e = llave(emisora); let p = s.split(/\s+[-–—~|•]\s+|\s+\/\s+|\s+::?\s+/).map((x) => x.trim()).filter(Boolean); if (p.length < 2) { const by = /^(.{2,}?)\s+(?:by|von)\s+(.{2,})$/i.exec(s); if (by) return { texto: s, partes: [calmar(by[2]), calmar(by[1])] }; }
  p = p.filter((x) => { const k = llave(x); return k && !NADA.test(x) && !(e.length > 3 && (k === e || (k.length > 5 && e.includes(k)) || k.includes(e))); }); if (!p.length || (p.length < 2 && s.split(/\s+[-–—~|•]\s+/).length > 1)) return null; return { texto: p.join(' '), partes: p.slice(0, 3).map(calmar) };
}
/** Prueba los dos órdenes contra una función que sabe si la canción existe. Devuelve { ti, ar } o null. Pura. */
export function enOrden(partes, existe) { const l = [[0, 1], [1, 0], [0, 2], [1, 2], [2, 1], [2, 0]]; for (const [a, t] of l) if (partes[a] && partes[t] && existe(partes[t], partes[a])) return { ar: partes[a], ti: partes[t], reves: a > t }; return null; }

const AN = { memo: null, dicho: '', id: '' }; let PN = { base: () => null, avisar() {}, abrirHoja() {}, cerrarHoja() {} };
const memoAntena = async () => (AN.memo ||= (await db.leer('varios', 'antena').catch(() => null)) || {}); const recordar = (k, v) => { AN.memo[k] = v; const l = Object.keys(AN.memo); if (l.length > 500) for (const x of l.slice(0, 100)) delete AN.memo[x]; db.guardar('varios', AN.memo, 'antena').catch(() => {}); };
const existe = (ti, ar) => { const k = obraDe({ ti, ar, al: '', f: 'radio' }); return !!PN.base()?.porObra.get(k) || todasLasObras().has(k); };
function ponerDicho(dice, x) {
  if (R.radio?.dice !== dice) return; if (ES_ANDROID) window.LMAndroid.orden(JSON.stringify({ o: 'radio-nombre', dice, ti: x?.ti || '', ar: x?.ar || '', dur: Math.round(x?.dur || 0) })); if (R.radio.ti === (x?.ti || '') && R.radio.ar === (x?.ar || '') && R.radio.dur === (x?.dur || 0)) return; Object.assign(R.radio, { ti: x?.ti || '', ar: x?.ar || '', dur: x?.dur || 0 }); avisarRadio();
}
/** Se llama cada vez que cambia lo que suena: solo trabaja cuando la emisora dice algo nuevo. */
export async function oirAntena() {
  const e = actual(); const dice = R.radio?.dice; if (!e?.url || !dice) { AN.dicho = ''; return; } if (AN.dicho === dice && AN.id === e.id) return; AN.dicho = dice; AN.id = e.id; const d = leerDicho(dice, e.ti); const m = await memoAntena(); const k = `${e.id}|${dice}`.slice(0, 220); if (m[k]) return ponerDicho(dice, m[k].no ? null : m[k]); if (!d) return ponerDicho(dice, null);
  const r = S.ajustes.radio; const reves = !!r.reves?.[e.id]; const deUna = enOrden(d.partes, existe); const como = deUna || (d.partes.length > 1 ? { ar: d.partes[reves ? 1 : 0], ti: d.partes[reves ? 0 : 1] } : null); if (como) ponerDicho(dice, como);
  if (!S.ajustes.enLinea || !S.ajustes.reconocer || S.ajustes.ejemplo) return;
  try { const n = elegirNombre(await pedirLibre({ q: d.texto.replace(/[([][^)\]]*[)\]]/g, ' ').replace(/["|]/g, ' ').trim() }), d.texto); if (n) { recordar(k, { ti: n.ti, ar: n.ar, dur: n.dur || 0 }); ponerDicho(dice, { ...n, dur: n.dur || 0 }); if (d.partes.length === 2 && !deUna) { const al = llave(d.partes[0]) === llave(n.ti); r.vistos ||= {}; const v = (r.vistos[e.id] ||= [0, 0]); v[al ? 1 : 0]++; if (v[1] > v[0] + 1 && !reves) { (r.reves ||= {})[e.id] = 1; } guardarAjustes(); } } } catch { /* sin red queda como lo dijo la emisora */ }
}
/** Lo que se puede decir cuando la emisora se equivoca. */
export const accionesAntena = {
  'antena-corrige': () => { const c = R.radio; if (!c?.dice) return; const p = leerDicho(c.dice)?.partes || [c.dice]; PN.abrirHoja('¿No es esa?', `<p class="nota">La emisora escribió: «${esc(c.dice)}»</p><p class="acciones">${boton('antena-voltea', 'Cambiar título y artista de lugar')}${boton('antena-no', 'No es una canción')}</p><form data-f="antena" class="apilado"><label>Título<input name="ti" required maxlength="120" value="${esc(c.ti || p.at(-1) || '')}"></label><label>Artista<input name="ar" required maxlength="120" value="${esc(c.ar || p[0] || '')}"></label><button class="principal">Guardar</button></form>`); },
  'antena-voltea': async () => { const c = R.radio; const e = actual(); if (!c || !e) return; PN.cerrarHoja(); if (!c.ti) return; await memoAntena(); const x = { ti: c.ar, ar: c.ti, dur: 0 }; recordar(`${e.id}|${c.dice}`.slice(0, 220), x); const r = S.ajustes.radio; (r.reves ||= {})[e.id] = r.reves?.[e.id] ? 0 : 1; guardarAjustes(); ponerDicho(c.dice, x); PN.avisar('Listo. Con esta emisora se tendrá en cuenta.'); },
  'antena-no': async () => { const c = R.radio; const e = actual(); if (!c || !e) return; PN.cerrarHoja(); await memoAntena(); recordar(`${e.id}|${c.dice}`.slice(0, 220), { no: 1 }); ponerDicho(c.dice, null); },
};
export async function escribirAntena(f) { const c = R.radio; const e = actual(); if (!c || !e) return; const x = { ti: f.ti.value.trim(), ar: f.ar.value.trim(), dur: 0 }; if (!x.ti) return; await memoAntena(); recordar(`${e.id}|${c.dice}`.slice(0, 220), x); PN.cerrarHoja(); ponerDicho(c.dice, x); }

// ---- En la web: la página que muchos servidores de radio tienen con lo que suena ----
let relojWeb = 0; let cuentaWeb = null;
function cerrarWeb() { const c = cuentaWeb; cuentaWeb = null; if (!c?.ti) return; const d = Date.now() - c.t; if (d > 30000) agregarEscuchas([{ id: `radio:${c.t}`, t: c.t, d, dur: 0, ti: c.ti, ar: c.ar, al: '', f: 'radio', em: c.em, via: 'escucha' }]).catch(() => {}); }
/** De la lista de un servidor Icecast, lo que pone esta emisora. Pura. */
export function leerServidor(j, camino) { const l = [].concat(j?.icestats?.source || []); const de = (x) => { try { return new URL(x.listenurl).pathname; } catch { return ''; } }; const x = l.find((y) => de(y) === camino) || (l.length === 1 ? l[0] : null); if (!x) return ''; const t = String(x.title || x.yp_currently_playing || ''); return x.artist && t && !t.includes(' - ') ? `${x.artist} - ${t}` : t; }
export function seguirAntenaWeb() {
  if (ES_ANDROID) return; const e = actual(); if (!e?.url || !R.sonando) { if (cuentaWeb && (!e?.url || cuentaWeb.id !== e.id || !R.sonando)) cerrarWeb(); clearInterval(relojWeb); relojWeb = 0; return; } if (relojWeb && AN.web === e.id) return; clearInterval(relojWeb); AN.web = e.id; let u; try { u = new URL(e.url); } catch { return; } let fallas = 0;
  const mirar = async () => { if (actual()?.id !== e.id) return; let t = ''; try { const r = await fetch(`${u.origin}/status-json.xsl`, { signal: AbortSignal.timeout(8000) }); t = leerServidor(JSON.parse((await r.text()).replace(/"title":\s*-\s*,/g, '"title":"",')), u.pathname); } catch { if (++fallas > 1) clearInterval(relojWeb); return; } if (!t || actual()?.id !== e.id || R.radio?.dice === t) return; const antes = R.radio?.dice; cerrarWeb(); R.radio = { dice: t, ti: '', ar: '', dur: 0, vio: !!antes, t0: performance.now() }; cuentaWeb = { id: e.id, em: e.ti, t: Date.now(), ti: '', ar: '' }; await oirAntena(); if (cuentaWeb && R.radio) Object.assign(cuentaWeb, { ti: R.radio.ti, ar: R.radio.ar }); };
  relojWeb = setInterval(mirar, 15000); mirar();
}
export const iniciarAntena = (x) => Object.assign(PN, x);
