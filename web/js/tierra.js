// Artistas por país: los que casi todos conocen y los que casi nadie. La lista se arma con Wikidata, se baja una vez por país y queda guardada.
import { $, IDIOMA, esc } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { db } from './almacen.js';
import { boton, ruta, soloIcono } from './vistas.js';

const SITIO_P = 'https://juanfeliperico369-stack.github.io/Like-Music/artistas/';
export const PAISES_P = 'AD AE AF AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BJ BO BR BS BW BY BZ CA CD CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GE GH GL GM GN GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KM KP KR KW KZ LB LI LK LS LT LU LV LY MA MC MD ME MG MK ML MM MN MR MT MU MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PR PS PT PY RO RS RU RW SA SC SD SE SG SI SK SL SM SN SO SR SV SY SZ TD TG TH TJ TM TN TR TT TW TZ UA UG US UY UZ VE VN XK YE ZA ZM ZW'.split(' ');
const nombrePais = (c) => { try { return new Intl.DisplayNames([IDIOMA], { type: 'region' }).of(c); } catch { return c; } };
/** Un país viene en dos renglones: los conocidos y los que no. Cada artista, su nombre y su género en español y en inglés. Pura. */
export const leerPais = (t) => t.split('\n').slice(0, 2).map((r) => r.split('|').filter(Boolean).map((x) => { const [n, g = '', h = ''] = x.split('~'); return { n, g: g || h, h: h || g }; }));
const TP = { c: '', d: null, mal: false, todos: false }; let pintaP = () => {};
async function traerPais(c) { const k = `tierra:${c}`; try { let t = await db.leer('varios', k).catch(() => null); if (!t) { const r = await fetch(`${SITIO_P}${c}.txt`, { signal: AbortSignal.timeout?.(15000) }); if (!r.ok) throw new Error(r.status); t = await r.text(); db.guardar('varios', t, k).catch(() => {}); } if (TP.c !== c) return; TP.d = leerPais(t); } catch { if (TP.c === c) TP.mal = true; } pintaP(); }
const miTierra = () => { const l = [S.ajustes.tierra, ...(navigator.languages || []).map((x) => (x.match(/-([A-Z]{2})\b/) || [])[1]), 'CO']; return l.find((x) => PAISES_P.includes(x)); };
const filaP = (x) => `<li><a href="${ruta('arbol', x.n)}"><b>${esc(x.n)}</b>${x.g ? `<small>${esc(IDIOMA === 'es' ? x.g : x.h)}</small>` : ''}</a></li>`;
export function vTierra(k) {
  const c = PAISES_P.includes(k) ? k : miTierra(); if (TP.c !== c) { Object.assign(TP, { c, d: null, mal: false }); traerPais(c); } const orden = PAISES_P.map((x) => [x, nombrePais(x)]).sort((a, b) => a[1].localeCompare(b[1], IDIOMA)); const [a = [], b = []] = TP.d || [];
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Artistas por país</h1></header><p class="elige-p"><label><span class="oculto">País</span><select id="tierra-p">${orden.map(([x, n]) => `<option value="${x}"${x === c ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>${boton('tierra-azar', 'Llévame a cualquiera', { ic: 'azar' })}</p>
  ${TP.mal ? `<p role="alert">No se pudo traer la lista de ${esc(nombrePais(c))}.</p><p class="acciones">${boton('tierra-otra', 'Intentar otra vez')}</p>` : !TP.d ? '<p class="nota" role="status">Buscando…</p>' : `<div class="dos tierra-l"><section><h2>Lo que casi todos conocen</h2>${a.length ? `<ol>${a.map(filaP).join('')}</ol>` : '<p class="nota">Nadie de este país tiene página en muchas lenguas. Todavía.</p>'}</section><section><h2>Lo poco conocido</h2>${b.length ? `<ol>${b.map(filaP).join('')}</ol>` : '<p class="nota">Wikidata no tiene más nombres de aquí.</p>'}</section></div><p class="nota">Conocido quiere decir que tiene página de Wikipedia en muchas lenguas; poco conocido, que solo en dos, tres o cuatro. No mide si es bueno. Los datos son de <a href="https://www.wikidata.org/" target="_blank" rel="noopener">Wikidata</a>, y le falta gente: cualquiera puede agregarla.</p>`}`;
}
export async function cambioTierra(t) { if (t.id !== 'tierra-p') return false; S.ajustes.tierra = t.value; await guardarAjustes(); location.hash = `#/tierra/${t.value}`; return true; }
export const alAbrirTierra = () => { const n = $('#tierra-p'); if (n && n.value !== TP.c) n.value = TP.c; };
export function iniciarTierra(pintar) { pintaP = pintar; return { 'tierra-azar': () => { const l = PAISES_P.filter((x) => x !== TP.c); location.hash = `#/tierra/${l[Math.floor(Math.random() * l.length)]}`; }, 'tierra-otra': () => { TP.c = ''; pintar(); } }; }
