// Otro barrio: la música que la persona no ha oído, como una calle por la que se camina. Cada artista es una casa. Las calles las traza ListenBrainz: dice qué artistas oye la gente en la misma sentada.
import { $, claveDia, esc, espera, haceCuanto, plural } from './base.js';
import { S, guardarAjustes, todasLasObras, vetada } from './estado.js';
import { db } from './almacen.js';
import { analizar, llaveArtista } from './identidad.js';
import { azarDe } from './cultura.js';
import { laBase } from './trivia.js';
import { cargarCanales, losCanales } from './disquera.js';
import { enFoco } from './puentes.js';
import { arteObra, boton, gruposBib, ruta, soloIcono } from './vistas.js';
import { icono, portada } from './arte.js';

const DIA_B = 864e5; const CASAS_B = 7; const LABS = 'https://labs.api.listenbrainz.org'; const MODO_B = 'session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30';
export const LEJANIAS = ['A la vuelta', 'Otro barrio', 'Lejos'];
/** Cuántas casas de cada zona: pegadas a lo tuyo, un poco más allá, y a dos pasos. */
const CUOTAS = [[5, 2, 0], [3, 3, 1], [1, 2, 4]];
/** «Café Tacuba» y «Café Tacvba» son la misma casa. */
export const gemelaB = (ka) => String(ka).replace(/[^\p{L}\p{N}]/gu, '').replace(/v/g, 'u').replace(/z/g, 's');

// ---- Escoger, sin tocar la pantalla ----
/** De dónde se parte: artistas que la persona oye, no siempre los mismos. Pesa lo reciente, y el número uno no se lo lleva todo. Pura. */
export function semillasB(arts, az, ahora = Date.now(), n = 5) {
  return arts.filter((a) => a.ka && a.ka !== '?' && a.n > 0).map((a) => [a, az() ** (1 / (Math.sqrt(a.n) * (ahora - a.ultima < 45 * DIA_B ? 2 : 1)))]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
}
/** Junta los vecinos de varios artistas. Quien vive cerca de dos sube; el que oye todo el mundo baja, porque ese ya lo conoces. fama(ka): su puesto en la lista de los más conocidos. Pura. */
export function sumarB(listas, fama = () => 1e6) {
  const m = new Map();
  for (const { de, l } of listas) { const tope = l[0]?.[2] || 1; for (const [n, id, p] of l) { const ka = llaveArtista(n); if (!ka || ka === de.ka) continue; let x = m.get(ka); if (!x) m.set(ka, x = { ka, n, id, de: [], s: 0 }); x.de.push(de.n); x.s += p / tope; } }
  const freno = (i) => (i < 60 ? 0.25 : i < 250 ? 0.45 : i < 900 ? 0.75 : 1); for (const x of m.values()) x.s *= freno(fama(x.ka)); return [...m.values()].sort((a, b) => b.s - a.s);
}
/** Una calle: de lo más cerca a lo más lejos, sin repetir ninguna puerta que ya se haya mostrado y sin que una sola persona ponga todos los vecinos. Pura. */
export function calleB({ cerca, lejos = [], mios = new Set(), vistos = {}, d = 1, az, ahora = Date.now(), n = CASAS_B }) {
  const libre = (x) => !mios.has(gemelaB(x.ka)) && (!vistos[x.ka] || (vistos[x.ka][1] === 0 && ahora - vistos[x.ka][0] > 180 * DIA_B)); const l = cerca.filter(libre); const corte = Math.ceil(l.length * 0.3); const ya = new Set(l.map((x) => x.ka));
  const suerte = (z) => z.map((x) => [x, az() ** (1 / (0.05 + x.s ** 1.5))]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); const zonas = [l.slice(0, corte), l.slice(corte), lejos.filter((x) => libre(x) && !ya.has(x.ka))].map((z, q) => suerte(z).map((x) => ({ ...x, q })));
  const r = [[], [], []]; const cuenta = {}; const van = () => r[0].length + r[1].length + r[2].length;
  const sacar = (z, tope) => { const i = zonas[z].findIndex((x) => (cuenta[x.de[0]] || 0) < tope); if (i < 0) return false; const [x] = zonas[z].splice(i, 1); cuenta[x.de[0]] = (cuenta[x.de[0]] || 0) + 1; r[z].push(x); return true; };
  CUOTAS[d].forEach((c, z) => { for (let i = 0; i < c && van() < n; i++) sacar(z, 2) || sacar(z, 9); }); for (const z of [1, 0, 2]) while (van() < n && sacar(z, 9));
  return { casas: r.flat(), reserva: [...zonas[Math.min(d, 1)], ...zonas[1 - Math.min(d, 1)], ...zonas[2]].slice(0, 24) };
}
/** La puerta que merece otra vuelta: se oyó una o dos veces hace una semana o más y nadie dijo que no. Pura. */
export function segundaB(vistos, arts, ahora = Date.now()) {
  return arts.filter((a) => { const v = vistos[a.ka]; const dias = (ahora - a.ultima) / DIA_B; return v && v[1] === 0 && a.n > 0 && a.n < 3 && dias >= 7 && dias < 90; }).sort((a, b) => a.ultima - b.ultima)[0] || null;
}
/** De lo que contesta el catálogo, una canción de estudio y de esa persona; de las primeras tres, para que no salga siempre la misma. Pura. */
export function temaB(l, ka, az) {
  const buenas = []; const ya = new Set();
  for (const x of l || []) { if (llaveArtista(x.artistName) !== ka || !x.trackName) continue; const a = analizar({ ti: x.trackName, ar: x.artistName, al: x.collectionName || '', f: 'ext' }); if (/envivo|karaoke|remix|acustica|cover|instrumental/.test(a.tipo) || ya.has(a.obra)) continue; ya.add(a.obra); buenas.push({ k: a.obra, ti: a.titulo, ar: a.artista || x.artistName, y: +String(x.releaseDate || '').slice(0, 4) || 0, g: x.primaryGenreName || '', im: String(x.artworkUrl100 || '').replace('100x100', '400x400') }); }
  return buenas[Math.floor(az() * Math.min(3, buenas.length))] || null;
}

// ---- Preguntar ----
const BA = { turno: 0, st: '', de: '', casas: [], reserva: [], i: 0, ka: '' }; let BX = { pintar() {}, avisar() {}, tipo: () => '', poner() {}, artista() {} };
export const iniciarBarrio = (x) => { BX = x; };
const mioB = () => { const b = S.ajustes.barrio ||= {}; b.v ||= {}; b.d ??= 1; return b; };
async function pedirB(url, cuerpo) { const r = await fetch(url, { signal: AbortSignal.timeout(12000), ...(cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) } : {}) }); if (!r.ok) throw new Error('red'); return r.json(); }
let vecinos_ = null; const guardados = async () => (vecinos_ ||= (await db.leer('varios', 'vecinos').catch(() => null)) || {});
const guardarV = () => { const l = Object.entries(vecinos_ || {}); if (l.length > 160) vecinos_ = Object.fromEntries(l.sort((a, b) => b[1].t - a[1].t).slice(0, 120)); db.guardar('varios', vecinos_, 'vecinos').catch(() => {}); };
/** Los que viven al lado de un artista. Se pregunta una vez cada tres meses. */
async function vecinosDe(a) {
  const g = await guardados(); const ya = g[a.ka]; if (ya && Date.now() - ya.t < 90 * DIA_B) return ya.l; if (!a.id) return ya?.l || [];
  const l = (await pedirB(`${LABS}/similar-artists/json?artist_mbids=${a.id}&algorithm=${MODO_B}`)).map((x) => [x.name, x.artist_mbid, x.score]); g[a.ka] = { t: Date.now(), l }; guardarV(); return l;
}
/** El código de cada artista en el catálogo, a partir de una canción suya. Una sola pregunta para todos. */
async function codigosB(arts) {
  const g = await guardados(); const faltan = arts.filter((a) => !a.id && !g[a.ka] && a.ti); if (!faltan.length) return;
  for (const x of await pedirB(`${LABS}/acr-lookup/json`, faltan.map((a) => ({ artist_credit_name: a.n, recording_name: a.ti })))) { const a = faltan[x.index]; if (a && llaveArtista(x.artist_credit_name) === a.ka) a.id = x.artist_mbids?.[0] || ''; }
}
/** Un artista del que solo se sabe el nombre: se busca una canción suya. */
async function porNombre(n) {
  const ka = llaveArtista(n); const suya = artistasMios().find((a) => a.ka === ka); const deBase = laBase()?.porArtista.get(ka)?.[0]; const a = { ka, n: suya?.nombre || deBase?.ar.find((x) => x.k === ka)?.n || n, ti: suya?.ti || deBase?.t || '' }; await codigosB([a]).catch(() => {}); if (a.id || (await guardados())[ka]) return a;
  const x = (await pedirB(`${LABS}/recording-search/json?${new URLSearchParams({ query: n })}`)).find((y) => llaveArtista(y.artist_credit_name) === ka); if (!x) return null; Object.assign(a, { n: suya ? a.n : x.artist_credit_name, ti: x.recording_name }); await codigosB([a]); return a.id ? a : null;
}
/** Una canción para probar: de nuestra base si está; si no, del catálogo de Apple Music, que contesta sin cuenta. */
async function cancionB(c) {
  const az = azarDe(`${c.ka}${claveDia(Date.now())}`); const suyas = [...(laBase()?.porArtista.get(c.ka) || [])].sort((a, b) => b.fama - a.fama).slice(0, 3); const s = suyas[Math.floor(az() * suyas.length)]; const pais = laBase()?.arts.find((a) => a.k === c.ka)?.pais || '';
  if (s) return Object.assign(c, { k: analizar({ ti: s.t, ar: c.n }).obra, ti: s.t, ar: s.ar.map((a) => a.n).slice(0, 3).join(', '), y: s.anio || 0, g: s.genero || '', pais });
  const lugar = (navigator.language || '').split('-')[1] || 'US'; const l = await pedirB(`https://itunes.apple.com/search?${new URLSearchParams({ term: c.n, entity: 'song', attribute: 'artistTerm', limit: 25, country: /^[A-Z]{2}$/.test(lugar) ? lugar : 'US' })}`).then((r) => r.results, () => []); const t = temaB(l, c.ka, az); return Object.assign(c, t || { sin: 1 });
}

// ---- Trazar ----
/** Los artistas de la persona: cuánto los oye, cuándo fue la última vez y su canción más oída. */
function artistasMios() {
  const m = new Map(); const nombreA = (x) => String(x || '').split(/, | feat/)[0];
  for (const o of todasLasObras().values()) { const ka = o.k.split('|')[0]; if (!ka || ka === '?' || vetada(o.k)) continue; let a = m.get(ka); if (!a) m.set(ka, a = { ka, nombre: nombreA(o.artista), ti: '', k: '', ultima: 0, n: 0, tope: -1 }); a.n += o.n; a.ultima = Math.max(a.ultima, o.ultima || 0); if (o.n > a.tope) { a.tope = o.n; a.ti = o.titulo; a.k = o.k; } }
  if (m.size < 3) for (const g of gruposBib().lista) { const ka = g.k.split('|')[0]; if (ka && ka !== '?' && !m.has(ka)) m.set(ka, { ka, nombre: nombreA(g.artista), ti: g.titulo, k: g.k, ultima: 0, n: 1 }); }
  return [...m.values()];
}
const conocidosB = () => new Set([...[...todasLasObras().keys()], ...gruposBib().mapa.keys(), ...Object.keys(S.ajustes.gustan)].map((k) => gemelaB(k.split('|')[0])));
const noQuiere = (x) => !!S.ajustes.vetos?.[x.ka];
const famaB = () => { const c = losCanales(); return (ka) => c?.get(ka)?.i ?? 1e6; };
const deTres = async (l, f) => { const r = []; let i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < l.length) { const j = i++; r[j] = await f(l[j]).catch(() => null); } })); return r; };
const listasDe = async (arts) => (await deTres(arts, async (a) => ({ de: { ka: a.ka, n: a.n }, l: await vecinosDe(a) }))).filter((x) => x?.l.length);
function marcarB(casas, e = 0) { const { v } = mioB(); for (const c of casas) if (!v[c.ka] || e) v[c.ka] = [Date.now(), e || v[c.ka]?.[1] || 0]; const l = Object.entries(v); if (l.length > 1500) for (const [k] of l.filter((x) => x[1][1] === 0).sort((a, b) => a[1][0] - b[1][0]).slice(0, l.length - 1400)) delete v[k]; }
const desnuda = ({ ka, n, id, de, q, k, ti, ar, y, g, im, pais, por, sin, otra }) => JSON.parse(JSON.stringify({ ka, n, id, de: de?.slice(0, 2), q, k, ti, ar, y, g, im, pais, por, sin, otra }));
const guardarHoy = () => { mioB().hoy = { f: claveDia(Date.now()), d: mioB().d, l: BA.casas.map(desnuda), r: BA.reserva.map(desnuda) }; return guardarAjustes().catch(() => {}); };
/** Busca qué canción tiene cada casa, sin afán, y va contando. Donde no hay nada que poner, se cambia la casa sola. */
async function amoblar(turno, casas) { await deTres(casas.filter((c) => !c.ti && !c.sin), async (c) => { await cancionB(c); for (let i = 0; i < 3 && c.sin && losCanales() && !losCanales().has(c.ka) && BA.reserva.length && BA.turno === turno; i++) { const j = BA.casas.indexOf(c); if (j < 0) break; c = { ...BA.reserva.shift() }; BA.casas[j] = c; marcarB([c]); await cancionB(c); } if (BA.turno === turno && BX.tipo() === 'barrio') BX.pintar(); }); if (BA.turno === turno && !BA.de) guardarHoy(); }
async function trazarHoy() {
  const turno = ++BA.turno; Object.assign(BA, { st: 'trae', de: '', ka: '', casas: [], reserva: [], i: 0 }); BX.pintar(); const yo = mioB(); const ahora = Date.now(); const az = azarDe(`barrio${ahora}`); const arts = artistasMios(); const semillas = semillasB(arts, az, ahora);
  if (!semillas.length) { BA.st = 'pregunta'; return BX.pintar(); }
  try {
    await Promise.race([cargarCanales(), espera(6000)]); const de = semillas.map((a) => ({ ...a, n: a.nombre })); await codigosB(de); const listas = await listasDe(de); if (BA.turno !== turno) return undefined; if (!listas.length) throw new Error('nadie');
    const fama = famaB(); const cerca = sumarB(listas, fama).filter((x) => !noQuiere(x)); const mios = conocidosB(); let lejos = [];
    if (yo.d > 0) { const paso = cerca.slice(Math.ceil(cerca.length * 0.25)).map((x) => [x, az()]).sort((a, b) => a[1] - b[1]).slice(0, yo.d + 1).map((x) => x[0]); const l2 = await listasDe(paso); const aqui = new Set(cerca.map((x) => x.ka)); lejos = sumarB(l2, fama).filter((x) => !aqui.has(x.ka) && !noQuiere(x)).map((x) => ({ ...x, por: x.de[0], de: paso.find((p) => p.n === x.de[0])?.de.slice(0, 1) || [] })); }
    if (BA.turno !== turno) return undefined; const r = calleB({ cerca, lejos, mios, vistos: yo.v, d: yo.d, az, ahora }); if (!r.casas.length) throw new Error('nadie');
    const s = segundaB(yo.v, arts, ahora); if (s) { r.casas.splice(3, r.casas.length > 6 ? 1 : 0, { ka: s.ka, n: s.nombre, de: [], q: 0, k: s.k, ti: s.ti, ar: s.nombre, otra: s.ultima }); yo.v[s.ka] = [ahora, 2]; }
    Object.assign(BA, r, { st: 'lista' }); marcarB(r.casas); await guardarHoy(); BX.pintar(); return amoblar(turno, BA.casas);
  } catch { if (BA.turno === turno) { BA.st = 'sin'; BX.pintar(); } return undefined; }
}
/** La calle de un artista: sus vecinos, conocidos o no. Los que ya oíste salen con la luz prendida. */
async function trazarDe(n) {
  const turno = ++BA.turno; const ka = llaveArtista(n); Object.assign(BA, { st: 'trae', de: n, ka, casas: [], reserva: [], i: 0 }); BX.pintar();
  try {
    const a = await porNombre(n); if (BA.turno !== turno) return undefined; if (!a) { BA.st = 'nadie'; return BX.pintar(); } BA.de = a.n; await Promise.race([cargarCanales(), espera(6000)]);
    const l = sumarB([{ de: { ka, n: a.n }, l: await vecinosDe(a) }], famaB()).filter((x) => !noQuiere(x)); if (BA.turno !== turno) return undefined; if (!l.length) { BA.st = 'nadie'; return BX.pintar(); }
    Object.assign(BA, { casas: l.slice(0, CASAS_B).map((x) => ({ ...x, q: 0 })), reserva: l.slice(CASAS_B, 60), st: 'lista' }); BX.pintar(); return amoblar(turno, BA.casas);
  } catch { if (BA.turno === turno) { BA.st = 'sin'; BX.pintar(); } return undefined; }
}
/** app.js avisa cada vez que se pinta esta pantalla. */
export function alAbrirBarrio(k) {
  if (!hayBarrio()) return; const de = k ? llaveArtista(k) : ''; const h = mioB().hoy; centrarCasa(); if (BA.st && BA.ka === de && (de || h?.f === claveDia(Date.now()) || BA.st !== 'lista')) return;
  if (de) return void trazarDe(k); if (h?.l?.length && h.f === claveDia(Date.now()) && h.d === mioB().d) { Object.assign(BA, { turno: BA.turno + 1, st: 'lista', de: '', ka: '', casas: h.l.map((x) => ({ ...x })), reserva: h.r || [], i: 0 }); BX.pintar(); return void amoblar(BA.turno, BA.casas); } trazarHoy();
}
function centrarCasa() { const n = $('.calle-b [aria-pressed=true]'); const c = n?.closest('.calle-b'); if (c && c.scrollWidth > c.clientWidth) c.scrollTo({ left: n.parentElement.offsetLeft - c.clientWidth / 2 + n.offsetWidth / 2, behavior: 'auto' }); }

// ---- Dibujar ----
const PINTURA = ['#F7EBD3', '#FBF7EF', '#F0B23A', '#2A9D97', '#D4543A', '#2F68B0', '#E58A9E', '#6AA04B', '#8E70B5', '#EB8038']; const TRAZO = [
  (c, d) => `<circle cx="7" cy="7" r="3.4" fill="${c}"/><path d="M7 0v2.4M7 11.6V14M0 7h2.4M11.6 7H14M2 2l1.8 1.8M10.2 10.2 12 12M12 2l-1.8 1.8M3.8 10.2 2 12" stroke="${d}" stroke-width="1.5"/>`,
  (c, d) => `<path d="M7 .5 13.5 7 7 13.5.5 7z" fill="${c}"/><path d="M7 4 10 7l-3 3-3-3z" fill="${d}"/>`,
  (c, d) => `<g fill="${c}"><circle cx="7" cy="3.4" r="2.6"/><circle cx="7" cy="10.6" r="2.6"/><circle cx="3.4" cy="7" r="2.6"/><circle cx="10.6" cy="7" r="2.6"/></g><circle cx="7" cy="7" r="2.1" fill="${d}"/>`,
  (c, d) => `<path d="M0 9q3.5-7 7 0t7 0v5H0z" fill="${c}"/><circle cx="7" cy="3.2" r="1.7" fill="${d}"/>`,
  (c, d) => `<path d="M0 14 7 1l7 13z" fill="${c}"/><path d="M4 14 7 8.4 10 14z" fill="${d}"/>`,
  (c, d) => `<path d="M7 1q5.5 6 0 12Q1.5 7 7 1z" fill="${c}"/><path d="M7 1v12" stroke="${d}" stroke-width="1.4"/>`,
  (c, d) => `<path d="M9 1v8.6" stroke="${c}" stroke-width="1.8"/><ellipse cx="6.6" cy="10.4" rx="3" ry="2.3" fill="${c}"/><path d="M9 1q4 1 3.5 5" stroke="${d}" stroke-width="1.7" fill="none"/>`,
];
/** Una casa sacada del nombre: siempre la misma para el mismo artista. Pura. */
export function casaB(ka) {
  const az = azarDe(`casa${ka}`); const uno = (l) => l[Math.floor(az() * l.length)]; const pared = uno(PINTURA); const resto = PINTURA.filter((c) => c !== pared && !(/^#F[7B]/.test(c) && /^#F[7B]/.test(pared))); const base = uno(resto.slice(2).length ? resto.filter((c) => !/^#F[7B]/.test(c)) : resto); const a = uno(resto.filter((c) => c !== base)); const b = uno(PINTURA.filter((c) => c !== base && c !== a));
  const dos = az() < 0.6; const alto = (dos ? 116 : 74) + Math.floor(az() * 12); const y = 170 - alto; const puerta = az() < 0.5 ? 14 : 58; const v2 = puerta === 14 ? 56 : 18; const techo = Math.floor(az() * 4); const t = uno(TRAZO); let s = '';
  if (techo === 0) s += `<path d="M2 ${y + 2} 12 ${y - 13}h76L98 ${y + 2}z" fill="#B5552F"/><path d="${Array.from({ length: 9 }, (_, i) => `M${14 + i * 9} ${y - 12}L${7 + i * 10.7} ${y + 1}`).join('')}" stroke="#8C3D20" stroke-width="1.5"/>`; else if (techo === 1) s += `<path d="M4 ${y - 7}h92v9H4z" fill="${base}"/><path d="M68 ${y - 20}h15v13H68zM66 ${y - 22}h19v3H66z" fill="#5A6472"/><path d="M22 ${y - 7}v-17M15 ${y - 22}h14M17 ${y - 17}h10" stroke="#5A6472" stroke-width="1.6"/>`; else if (techo === 2) s += `<path d="M5 ${y + 1} 50 ${y - 22} 95 ${y + 1}z" fill="${pared}"/><path d="M2 ${y + 2} 50 ${y - 24} 98 ${y + 2}" stroke="#8C3D20" stroke-width="5" fill="none"/><circle cx="50" cy="${y - 7}" r="4.5" class="luz-b"/>`; else s += `<path d="M5 ${y + 1}v-7h16v-7h16v-6h26v6h16v7h16v7z" fill="${pared}"/><path d="M37 ${y - 13}h26" stroke="${base}" stroke-width="3"/>`;
  s += `<path d="M5 ${y}h90v${alto}H5z" fill="${pared}"/>`;
  const ventana = (x, vy, w, h) => `<path d="M${x - 2.5} ${vy - 2.5}h${w + 5}v${h + 5}h-${w + 5}z" fill="${a}"/><path class="luz-b" d="M${x} ${vy}h${w}v${h}H${x}z"/><path d="M${x + w / 2} ${vy}v${h}M${x} ${vy + h / 2}h${w}" stroke="${a}" stroke-width="1.8"/>`;
  if (dos) { const vy = y + 12; s += ventana(18, vy, 19, 25) + ventana(63, vy, 19, 25); if (az() < 0.7) s += `<path d="M11 ${vy + 29}h78v3H11z" fill="${base}"/><path d="${Array.from({ length: 14 }, (_, i) => `M${13 + i * 5.7} ${vy + 18}v12`).join('')}M11 ${vy + 18}h78" stroke="${base}" stroke-width="1.7"/><g fill="#5F9145"><circle cx="20" cy="${vy + 28}" r="3.5"/><circle cx="50" cy="${vy + 28}" r="4"/><circle cx="79" cy="${vy + 28}" r="3.5"/></g><g fill="${a}"><circle cx="19" cy="${vy + 26}" r="1.5"/><circle cx="51" cy="${vy + 25}" r="1.6"/><circle cx="80" cy="${vy + 26}" r="1.5"/></g>`; }
  s += `<path d="M5 142h90v28H5z" fill="${base}"/><path d="M5 142h90" stroke="${a}" stroke-width="2.5"/>`; for (let i = 0; i < 5; i++) s += `<g transform="translate(${8.5 + i * 17.2} 149)">${t(a, b)}</g>`;
  s += ventana(v2, 110, 24, 23); s += `<path d="M${puerta - 3} 107h34v63H${puerta - 3}z" fill="${a}"/><path class="luz-b" d="M${puerta} 110h28v60H${puerta}z"/><g class="hoja-b" style="transform-origin:${puerta}px 0"><path d="M${puerta} 110h28v60H${puerta}z" fill="${b}"/><path d="M${puerta + 14} 110v60M${puerta + 4} 117h6v18h-6zM${puerta + 18} 117h6v18h-6z" stroke="${a}" stroke-width="1.4" fill="none"/><circle cx="${puerta + 17}" cy="144" r="1.5" fill="${a}"/></g>`;
  return `<svg viewBox="0 0 100 172" aria-hidden="true">${s}</svg>`;
}
const LOMAS = '<svg class="lomas-b" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74 70 40l60 22 90-52 84 48 66-30 92 44 78-58 94 50 70-26 96 40v42H0z" opacity=".5"/><path d="M0 96 90 66l110 24 96-34 120 36 104-30 112 28 90-24 78 20v34H0z"/></svg>';
const oidasDe = (ka) => { let n = 0; for (const o of todasLasObras().values()) if (o.n && o.k.startsWith(`${ka}|`)) n += o.n; return n; };
const prendida = (c) => { const f = enFoco(); return (c.k && f?.k === c.k) || oidasDe(c.ka) > 0; };
const razonB = (c) => {
  const [a, b] = (c.de || []).map(esc); const n = esc(c.n); if (c.otra) return `Ya la oíste una vez, ${haceCuanto(c.otra)}. Hay canciones que entran a la segunda.`; if (BA.de && !c.por) return prendida(c) ? `Vive en la calle de ${esc(BA.de)}, y ya la conoces.` : `Quien oye a ${esc(BA.de)} suele oír también a ${n} en la misma sentada.`;
  if (c.por) return a ? `Queda a dos pasos: de ${a} se llega a ${esc(c.por)}, y de ahí a esta puerta.` : `Queda a dos pasos, pasando por ${esc(c.por)}.`; if (b) return `Vive entre ${a} y ${b}: quienes los oyen a los dos también oyen a ${n}.`; return `Quien oye a ${a} suele oír también a ${n} en la misma sentada.`;
};
export const hayBarrio = () => !!S.ajustes.enLinea && !S.ajustes.ejemplo && !(typeof window !== 'undefined' && window.LM_ENLACE);
const fila_ = (casas, i, tocar = true) => `<div class="cuadra-b">${LOMAS}<ul class="calle-b">${casas.map((c, j) => { const on = prendida(c); const dentro = `${casaB(c.ka)}<b>${esc(c.n)}</b>`; return `<li${on ? ' data-on' : ''}>${tocar ? `<button type="button" class="llano-b" data-a="ba-casa" data-i="${j}" aria-pressed="${j === i}">${dentro}${on ? '<span class="oculto">Ya la oíste</span>' : ''}</button>` : dentro}</li>`; }).join('')}</ul></div>`;
function fichaB(c, i) {
  if (!c) return ''; const datos = [c.pais, c.y || '', c.g].filter(Boolean).map((x) => esc(x)).join(' · '); const listo = c.ti || c.sin;
  return `<section class="puerta-b" aria-live="polite">${portada(c.k || c.ka, (c.k && arteObra(c.k)) || c.im || '')}<div><h2>${c.ti ? esc(c.ti) : esc(c.n)}</h2><p class="quien">${c.ti ? `<a href="${ruta('artista', c.ka)}">${esc(c.n)}</a>` : listo ? 'Lo más visto de su canal' : 'Buscando qué suena ahí…'}</p>${datos ? `<p class="nota">${datos}</p>` : ''}<p>${razonB(c)}</p>
  <p class="acciones">${boton('ba-oir', 'Oír', { ic: 'play', clase: 'principal', d: { i } })}${c.k ? soloIcono('ba-gusta', S.ajustes.gustan[c.k] ? 'gustado' : 'gusta', S.ajustes.gustan[c.k] ? 'Quitar de Me gusta' : 'Me gusta', { i }, S.ajustes.gustan[c.k] ? 'activo' : '') : ''}${boton('ba-otra', 'Cambiar esta puerta', { clase: 'leve', d: { i } })}<a class="btn leve" href="${ruta('barrio', c.n)}">Seguir por su calle</a></p></div></section>`;
}
const buscaB = (t) => `<form data-f="ba-busca" class="enlinea busca-b"><label for="ba-q">${t}</label><input id="ba-q" name="x" placeholder="Un artista que te guste" maxlength="80" required autocomplete="off"><button>Ir</button></form>`;
const COMO = `<details class="como-b"><summary>Cómo se escogen</summary><p>Lo que casi todos conocen: las apps recomiendan lo que oye gente parecida a ti.</p><p>Lo poco conocido: eso empuja siempre hacia los mismos famosos, y a quien tiene gustos raros le recomienda peor. Aquí al muy famoso se le baja el puntaje, y una puerta que ya viste no vuelve a salir. Si alguna la oíste una sola vez, puede volver a la semana, porque la música nueva suele gustar más cuando ya se ha oído antes.</p><p>Quién vive al lado de quién lo cuenta <a href="https://listenbrainz.org" rel="noopener" target="_blank">ListenBrainz</a>, un proyecto abierto. Viaja el nombre de algunos artistas que oyes y una canción de cada uno; nada dice que eres tú.</p><p>Las casas están pintadas como en Guatapé, Antioquia, donde el zócalo de cada fachada lleva un relieve con la historia de quien vive ahí. Aquí cada zócalo sale del nombre del artista.</p></details>`;
export function vBarrio(k) {
  const de = k ? BA.de && BA.ka === llaveArtista(k) ? BA.de : k : ''; const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${de ? `La calle de ${esc(de)}` : 'Otro barrio'}</h1></header>`; if (!hayBarrio()) return `${cab}<p class="nota">Para salir a caminar hace falta internet y el catálogo en línea, que se prende en Ajustes.</p>`;
  const { v } = mioB(); const ya = Object.keys(v).filter((x) => v[x][1] !== -1 && oidasDe(x)).length; const suya = BA.ka === (k ? llaveArtista(k) : ''); const st = suya ? BA.st : 'trae'; const d = mioB().d;
  return `${cab}<p class="entrada">${de ? 'Quiénes viven al lado. Con la luz prendida, los que ya has oído.' : 'Música que no has oído, a unos pasos de la que ya quieres.'}</p>${de ? '' : `<div class="pestanas" role="group" aria-label="Qué tan lejos ir">${LEJANIAS.map((n, i) => `<button type="button" data-a="ba-lejos" data-d="${i}" aria-pressed="${d === i}">${n}</button>`).join('')}</div>`}
  ${st === 'lista' ? `${fila_(BA.casas, BA.i)}${fichaB(BA.casas[BA.i], BA.i)}<p class="acciones">${boton('ba-todas', 'Oír la calle entera', { ic: 'play' })}${BA.de && !BA.reserva.length ? '' : boton('ba-nueva', BA.de ? 'Caminar más' : 'Otra calle', { ic: 'azar' })}${de ? '<a class="btn leve" href="#/barrio">Volver a tu barrio</a>' : ''}</p>` : st === 'pregunta' ? `<p class="nota">Todavía no sé qué oyes. Dime un artista y salimos de ahí.</p>` : st === 'sin' ? `<p class="nota">No hubo respuesta. Puede ser la conexión.</p><p class="acciones">${boton('ba-nueva', 'Probar otra vez', { clase: 'principal' })}</p>` : st === 'nadie' ? `<p class="nota">No encontré esa calle. Revisa cómo se escribe el nombre.</p>` : `<div class="cuadra-b espera-b" role="status">${LOMAS}<p>Trazando la calle…</p></div>`}
  ${buscaB(st === 'pregunta' ? 'De quién es la primera calle' : 'O camina por la calle de otro artista')}${ya && !de ? `<p class="nota">${plural(ya, 'casa donde ya entraste', 'casas donde ya entraste')}.</p>` : ''}${COMO}`;
}
/** La puerta en el inicio: la calle de hoy, si ya se trazó; si no, la de tus artistas. */
export function tarjetaBarrio() {
  if (!hayBarrio() || S.escuchas.length < 5) return ''; const h = mioB().hoy; const casas = (h?.l?.length ? h.l : artistasMios().sort((a, b) => b.n - a.n).map((a) => ({ ...a, n: a.nombre }))).slice(0, 6); if (casas.length < 3) return '';
  return `<a class="al-barrio" href="#/barrio">${fila_(casas, -1, false)}<span class="txt"><strong>Otro barrio</strong><small>Música que no has oído, a unos pasos de la tuya</small></span></a>`;
}
/** Lo nuevo de hoy que todavía no suena: el programa lo usa para presentar cosas. */
export const frescasB = () => (hayBarrio() ? (mioB().hoy?.l || []).filter((c) => c.k && c.ti && !c.otra && mioB().v[c.ka]?.[1] !== -1 && !todasLasObras().has(c.k)).map((c) => ({ k: c.k, ti: c.ti, ar: c.ar || c.n, anio: c.y || 0 })) : []);
/** Al traer una copia: lo que ya se mostró en el otro equipo tampoco vuelve a salir en este. */
export function unirBarrio(a) { if (!a?.v || typeof a.v !== 'object') return; const { v } = mioB(); for (const [k, x] of Object.entries(a.v)) if (Array.isArray(x) && Number.isFinite(x[0]) && !(v[k]?.[0] >= x[0])) v[k] = [x[0], [-1, 0, 1, 2].includes(x[1]) ? x[1] : 0]; }

const enFila_ = (i) => [...BA.casas.slice(i), ...BA.casas.slice(0, i)].filter((c) => c.k && c.ti).map((c) => ({ k: c.k, ti: c.ti, ar: c.ar || c.n }));
export const accionesBarrio = {
  'ba-casa': (d) => { BA.i = +d.i; const f = $('.puerta-b'); if (!f) return BX.pintar(); for (const n of document.querySelectorAll('[data-a=ba-casa]')) n.setAttribute('aria-pressed', n.dataset.i === d.i); f.outerHTML = fichaB(BA.casas[BA.i], BA.i); return undefined; }, 'ba-oir': (d) => { const c = BA.casas[+d.i]; if (!c) return undefined; if (!c.k) return BX.artista(c.n); return BX.poner(enFila_(+d.i)); }, 'ba-todas': () => { const l = enFila_(0); return l.length ? BX.poner(l) : BX.avisar('Todavía estoy buscando qué suena en cada casa.'); },
  'ba-gusta': (d) => { const c = BA.casas[+d.i]; if (!c?.k) return; if (S.ajustes.gustan[c.k]) delete S.ajustes.gustan[c.k]; else { S.ajustes.gustan[c.k] = Date.now(); S.ajustes.nombresL[c.k] ||= [c.ti, c.ar || c.n]; } marcarB([c], S.ajustes.gustan[c.k] ? 1 : 0); guardarAjustes().catch(() => {}); BX.pintar(); },
  'ba-otra': async (d) => { const i = +d.i; const sale = BA.casas[i]; if (!sale) return; const entra = BA.reserva.shift(); marcarB([sale], -1); if (entra) { BA.casas.splice(i, 1, { ...entra }); marcarB([entra]); } else BA.casas.splice(i, 1); BA.i = Math.min(i, BA.casas.length - 1); BX.pintar(); BX.avisar(`${sale.n} no vuelve a salir aquí.`, () => { if (entra) { BA.casas.splice(i, 1, sale); BA.reserva.unshift(entra); delete mioB().v[entra.ka]; } else BA.casas.splice(i, 0, sale); mioB().v[sale.ka] = [Date.now(), 0]; if (!BA.de) guardarHoy(); BX.pintar(); }); await amoblar(BA.turno, BA.casas); },
  'ba-lejos': (d) => { mioB().d = +d.d; return trazarHoy(); },
  'ba-nueva': () => { if (!BA.de) return trazarHoy(); if (BA.st !== 'lista') return trazarDe(BA.de); BA.casas = BA.reserva.splice(0, CASAS_B).map((x) => ({ ...x, q: 0 })); BA.i = 0; BX.pintar(); return amoblar(BA.turno, BA.casas); },
};
