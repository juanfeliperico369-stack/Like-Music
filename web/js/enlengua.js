// La letra en tu lengua: la traduce este equipo, verso por verso, y cada palabra se abre en el diccionario. La letra no sale de aquí.
import { $, UI, esc, plural } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { LENGUAS_T, TR, alMoverT, bajarT, faltaT, traducirT } from './traductor.js';
import { boton } from './vistas.js';

/** A qué lengua se traduce: la de la app o, si el traductor no la tiene, el inglés. */
export const MIA_L = LENGUAS_T.includes(UI) ? UI : 'en';
export const NOMBRE_L = { es: 'español', en: 'inglés', pt: 'portugués', fr: 'francés', it: 'italiano', de: 'alemán', ca: 'catalán', nl: 'neerlandés' };
const SENAS_L = { es: 'el los las una y que de en por para con mi tu yo te me lo se no es como pero cuando más muy está soy voy quiero amor corazón', en: 'the and you i of to in my is it on me we for with that your don\'t i\'m all be this are was love oh', pt: 'o os as uma e que de em por para com meu minha você eu te me não é como mas quando mais muito está sou vou quero coração do da no na', fr: 'le les des une et que de en pour avec mon ma tu je te me ne pas est comme mais quand plus très suis veux coeur dans du au c\'est j\'ai', it: 'il gli le una e che di in per con mio mia tu io ti mi non è come ma quando più molto sono voglio cuore del della nel sei', de: 'der die das und ich du nicht ist ein eine mit mein dein auf für wir sie es wie aber wenn so nur mich dich zu im', ca: 'el els les una i que de en per amb meu meva tu jo et em no és com però quan més molt sóc vull cor del al és', nl: 'de het een en ik je niet is met mijn jouw op voor wij zij het als maar zo mij van dat te in' };
const JUEGO_L = Object.fromEntries(Object.entries(SENAS_L).map(([k, x]) => [k, new Set(x.split(' '))]));
/** En qué lengua está una letra, por sus palabras más comunes. Vacío si no se sabe: con pocas palabras o en otra escritura no se adivina. Pura. */
export function lenguaL(t) {
  const w = (t.toLowerCase().replace(/’/g, "'").match(/[\p{L}']+/gu) || []).slice(0, 600); if (w.length < 8) return ''; const n = Object.entries(JUEGO_L).map(([k, s]) => [k, w.reduce((a, x) => a + (s.has(x) ? 1 : 0), 0)]);
  const sena = (r) => w.filter((x) => r.test(x)).length * 1.5; for (const x of n) x[1] += sena({ es: /ñ|ción$|^¿/, pt: /ã|õ|ção$|lh/, fr: /ê|œ|eux$|^j'|^l'|^qu'/, it: /zione$|gli|cch/, de: /ß|ä|sch/, ca: /l·l|ç|ny$/, nl: /ij|aa|oo[^dkrt]/, en: /ing$|n't$|'ll$|th/ }[x[0]]); n.sort((a, b) => b[1] - a[1]);
  return n[0][1] >= w.length * 0.14 && n[0][1] > n[1][1] * 1.08 ? n[0][0] : '';
}
/** Los versos distintos de una letra: el coro se traduce una sola vez. Pura. */
export const versosL = (l) => [...new Set(l.map((y) => y.x.trim()).filter((x) => /\p{L}/u.test(x)))];

const EL = { m: new Map(), k: '', va: false, mal: '', palabras: false, falta: null, pinta: () => {} };
const sirveL = (l) => { const de = lenguaL(l.map((y) => y.x).join(' ')); return TR.estado !== 'no' && de && de !== MIA_L ? de : ''; };
const llaveL = (de, x) => `${de}|${x}`;
/** Debajo de cada verso, lo que dice. Vacío mientras no se haya traducido. */
export const traduccionL = (x) => (S.ajustes.letraT && EL.de ? EL.m.get(llaveL(EL.de, x.trim())) || '' : '');
export const conToque = () => EL.palabras;
async function traducirLetra(l, de) {
  const faltan = versosL(l).filter((x) => !EL.m.has(llaveL(de, x))); if (!faltan.length || EL.va) return; EL.va = true; EL.mal = '';
  try { const f = await faltaT(de, MIA_L); if (f?.l.length) { EL.falta = { de, mb: f.mb }; return; } EL.falta = null; for (let i = 0; i < faltan.length; i += 12) { const p = faltan.slice(i, i + 12); const r = await traducirT(p, de, MIA_L); p.forEach((x, j) => EL.m.set(llaveL(de, x), r[j].x)); if (EL.m.size > 900) EL.m.delete(EL.m.keys().next().value); if (i + 12 < faltan.length) EL.pinta(); } } catch (e) { console.error(e); EL.mal = 'No se pudo traducir. Cierra otras apps y vuelve a intentar.'; } finally { EL.va = false; EL.pinta(); }
}
/** Los botones de la letra. l: los renglones. */
export function vEnLengua(l) {
  const de = sirveL(l); EL.de = de; EL.texto = l.map((y) => y.x).join(' '); const hay = l.some((y) => /\p{L}/u.test(y.x)); if (!hay) return ''; const si = !!S.ajustes.letraT && !!de; if (si && !EL.mal && !EL.falta) traducirLetra(l, de);
  const caja = !si ? '' : TR.estado === 'bajando' ? `<div class="baja-l" style="--v:${TR.va}"><i></i><span role="status">Bajando, ${Math.round(TR.va * 100)} %</span></div>` : EL.falta?.de === de ? `<p class="nota">Para traducir del ${NOMBRE_L[de]} se bajan ${EL.falta.mb} MB, una sola vez. Después funciona sin internet y la letra no sale de aquí.</p><p class="acciones">${boton('letra-bajar', 'Bajar y traducir', { ic: 'bajar', clase: 'principal', d: { de } })}</p>` : EL.mal || TR.falla ? `<p class="nota" role="alert">${EL.mal || 'La descarga se cortó. Al volver a intentar sigue desde ahí.'}</p>` : EL.va ? '<p class="nota" role="status">Traduciendo…</p>' : '<p class="nota">La tradujo este equipo. El sentido se entiende; la rima y los juegos de palabras se pierden.</p>';
  return `<p class="acciones chicas" id="en-lengua">${de ? `<button type="button" data-a="letra-traduce" aria-pressed="${si}">En ${NOMBRE_L[MIA_L]}</button>` : ''}<button type="button" data-a="letra-palabras" aria-pressed="${EL.palabras}">Qué quiere decir</button></p>${EL.palabras ? '<p class="nota">Toca una palabra.</p>' : ''}${caja}`;
}
/** Un verso con cada palabra tocable. */
export const conPalabras = (x) => x.split(/(\p{L}[\p{L}’'-]*)/u).map((w, i) => (i % 2 ? `<button type="button" class="pal-l" data-a="letra-palabra" data-w="${esc(w)}">${esc(w)}</button>` : esc(w))).join('');

// ---- El diccionario ----
const LENGUA_W = { es: 'Español', en: 'Inglés', pt: 'Portugués', fr: 'Francés', it: 'Italiano', de: 'Alemán', ca: 'Catalán', nl: 'Neerlandés' };
const FORMA_L = /^(?:Forma|Primera|Segunda|Tercera|Gerundio|Participio|Infinitivo|Plural|Pasado|Presente|Femenino|Masculino|Pretérito|Comparativo|Superlativo)[^.]*? de (?:la |el )?[«"']?([\p{L}-]+)[»"']?(?:\s*\([^)]*\))?\.?$/u;
/** Lo que dice Wikcionario en español de una palabra: { de, l: [{ c, d, donde, feo }] }. Prefiere la lengua de la letra. Pura. */
export function fichaL(t, lengua) {
  const partes = `\n${t}`.split(/\n== (?=[^=])/).slice(1).map((s) => ({ n: s.slice(0, s.indexOf(' ==')), s })).filter((p) => !/^Referencias/.test(p.n)); const p = partes.find((x) => x.n === LENGUA_W[lengua]) || partes.find((x) => x.n === 'Español') || partes[0]; if (!p) return null;
  const l = []; let c = ''; let en = false; let s = null; for (const x of p.s.split('\n').map((y) => y.trim()).filter(Boolean).slice(1)) {
    const h = x.match(/^=+ ?(.+?) ?=+$/); if (h) { s = null; en = !/^Etimolog|traducc|conjug|véase|locuc|referen|declin|informaci|pronunci/i.test(h[1]); c = en ? h[1] : ''; continue; } if (!en) continue;
    const n = x.match(/^\d+(?:\.\d+)?(?:\s+(.*))?$/); if (n) { s = { c, d: n[1]?.length >= 24 ? n[1] : '', donde: '', feo: 0 }; l.push(s); continue; } if (!s) continue; const k = x.match(/^([\p{L}ó]+):\s*(.*)$/u); if (!k) { if (!s.d) s.d = x; } else if (k[1] === 'Ámbito') s.donde = k[2].replace(/\.$/, ''); else if (k[1] === 'Uso' && /malsonante|vulgar|ofensiv|despectiv/i.test(k[2])) s.feo = 1;
  }
  const r = l.filter((x) => x.d); const f = r.length && r.every((x) => FORMA_L.test(x.d)) ? r[0].d.match(FORMA_L)[1] : ''; return r.length ? { de: f, l: r } : null;
}
const limpiaL = (h) => h.replace(/<(style|sup)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' })[e]).replace(/\s+/g, ' ').trim();
/** Lo mismo, sacado del Wikcionario en inglés, que explica palabras de todas las lenguas. Pura. */
export function fichaLI(j, l) { const r = []; for (const g of j?.[l] || []) for (const x of g.definitions || []) { const d = limpiaL(x.definition || ''); if (d) r.push({ c: g.partOfSpeech || '', d, donde: '', feo: /\((?:[^)]*\b)?(?:vulgar|offensive|derogatory|slur)\b/i.test(d) ? 1 : 0 }); } return r.length ? { de: '', l: r } : null; }
async function pedirL(w, l) {
  const q = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout?.(12000) }); if (r.status === 404) return null; if (!r.ok) throw new Error(r.status); return r.json(); };
  if (UI !== 'es') return fichaLI(await q(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(w)}`), l || UI); const j = await q(`https://es.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(w)}`); return fichaL(Object.values(j?.query?.pages || {})[0]?.extract || '', l || 'es');
}
const unoL = (s) => `<li><small>${esc(s.c)}</small>${esc(s.d)}${s.donde ? `<span class="nota">Se dice en ${esc(s.donde)}</span>` : ''}</li>`;
const vFichaL = (r) => { const bien = r.l.filter((x) => !x.feo).slice(0, 6); const feos = r.l.filter((x) => x.feo); return `${bien.length ? `<ol class="sentidos-l">${bien.map(unoL).join('')}</ol>` : ''}${feos.length ? `<details class="nota-v"><summary>${plural(feos.length, 'sentido vulgar u ofensivo', 'sentidos vulgares u ofensivos')}</summary><ol class="sentidos-l">${feos.map(unoL).join('')}</ol></details>` : ''}`; };
let turnoL = 0;
async function abrirPalabra(w, casa) {
  const yo = ++turnoL; const de = EL.de || lenguaL(EL.texto || '') || UI; const fuera = `<p class="nota"><a href="https://${UI === 'es' ? 'es' : 'en'}.wiktionary.org/wiki/${encodeURIComponent(w.toLowerCase())}" target="_blank" rel="noopener">Wikcionario</a></p>`; casa.abrirHoja(esc(w), '<div id="palabra-l"><p class="nota" role="status">Buscando…</p></div>'); const pon = (h) => { const n = $('#palabra-l'); if (n && yo === turnoL) n.innerHTML = h; };
  if (!S.ajustes.enLinea) return pon('<p>Para buscarla hace falta internet, y lo tienes apagado en Ajustes.</p>');
  try { const b = w.toLowerCase().replace(/’/g, "'"); let r = await pedirL(b, de); const base = r?.de; if (base && base.toLowerCase() !== b) { const z = await pedirL(base, de).catch(() => null); if (z) r = z; } if (!r && b.includes("'")) r = await pedirL(b.split("'").sort((x, y) => y.length - x.length)[0], de); pon(r ? `${base ? `<p class="nota">Viene de «${esc(base)}».</p>` : ''}${vFichaL(r)}${fuera}` : `<p>No está en el diccionario. Puede ser un nombre, jerga o una palabra que inventó quien la escribió.</p>${fuera}`); } catch { pon(`<p>El diccionario no contestó.</p>${fuera}`); } return undefined;
}
export function iniciarEnLengua(casa) {
  EL.pinta = casa.pintar; let dijo = 0; alMoverT(() => { if (TR.estado === 'bajando' && performance.now() - dijo < 700) return; dijo = performance.now(); casa.pintar(); });
  return { 'letra-traduce': async () => { S.ajustes.letraT = !S.ajustes.letraT; EL.mal = ''; EL.falta = null; TR.falla = ''; await guardarAjustes(); casa.pintar(); }, 'letra-palabras': () => { EL.palabras = !EL.palabras; casa.pintar(); }, 'letra-palabra': (d) => abrirPalabra(d.w, casa), 'letra-bajar': async (d) => { TR.falla = ''; if (await bajarT(d.de, MIA_L)) EL.falta = null; casa.pintar(); } };
}
