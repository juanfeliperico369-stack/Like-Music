// Arma la base propia de Like Music (web/base.json) con Wikidata, cuyos datos son de dominio público (CC0).
// Uso: node tools/base.mjs. Tarda unos minutos. El flujo de GitHub la corre cada semana; si algo falla, queda la anterior.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const RUTA = new URL('../web/base.json', import.meta.url); const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function pedir(q) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'LikeMusic/3.0 (base de datos musical libre)' }, body: new URLSearchParams({ query: q }), signal: AbortSignal.timeout(65000) });
      if (r.ok) return (await r.json()).results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value.replace('http://www.wikidata.org/entity/', '')])));
      if (i >= 3) throw new Error(`Wikidata respondió ${r.status}`); await espera(1000 * (+r.headers.get('retry-after') || 4 * (i + 1)));
    } catch (e) { if (i >= 3) throw e; await espera(4000 * (i + 1)); }
  }
}
/** Tres consultas a la vez, que es lo que Wikidata acepta sin molestarse. */
async function enTandas(l, fn, n = 3) { const s = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < l.length) { const j = i++; s[j] = await fn(l[j]); } })); return s; }
const partes = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));

// 1. Qué canciones entran: conocidas en varios idiomas. Con las de habla hispana y portuguesa se pide menos, para que no gane solo lo anglo.
const CLASES = 'wd:Q7366 wd:Q134556 wd:Q105543609 wd:Q7302866 wd:Q55850593 wd:Q108352648';
const entran = (await enTandas([`FILTER(?l>=11)`, `?s wdt:P407 wd:Q1321. FILTER(?l>=1)`, `?s wdt:P407 wd:Q5146. FILTER(?l>=2)`, `?s wdt:P495/wdt:P30 wd:Q18. FILTER(?l>=2)`, `?s wdt:P5707 []. FILTER(?l>=6)`, `?s wdt:P144 []. FILTER(?l>=6)`],
  (f) => pedir(`SELECT DISTINCT ?s ?l WHERE { VALUES ?c {${CLASES}} ?s wdt:P31 ?c; wdt:P175 []; wikibase:sitelinks ?l. ${f} }`))).flat();
const fama = new Map(); for (const x of entran) fama.set(x.s, +x.l); const ids = [...fama.keys()]; console.log(`${ids.length} canciones candidatas`);

// 2. Sus datos: primero solo los códigos y al final los nombres de todos, una sola vez.
const lista = (p) => p.map((x) => `wd:${x}`).join(' '); const tandas = async (l, n, q) => (await enTandas(partes(l, n), (p) => pedir(q(lista(p))))).flat();
const de = async (l, props) => (await tandas(l, 350, (v) => `SELECT ?s ?p ?v WHERE { VALUES ?s {${v}} VALUES ?p {${props.map((x) => `wdt:${x}`).join(' ')}} ?s ?p ?v. FILTER(ISIRI(?v)) }`)).filter((x) => /^Q\d+$/.test(x.v)); // sin los «valor desconocido»
const solo = (l, p) => l.filter((x) => x.p.endsWith(`/${p}`)); const hechos = await de(ids, ['P175', 'P86', 'P676', 'P136', 'P495', 'P407', 'P144', 'P5707']); console.log(`${hechos.length} datos de canciones`);
const fechas = await tandas(ids, 400, (v) => `SELECT ?s (MIN(YEAR(?d)) AS ?a) WHERE { VALUES ?s {${v}} ?s wdt:P577 ?d. } GROUP BY ?s`);
const videos = new Map((await tandas(ids, 400, (v) => `SELECT ?s ?v WHERE { VALUES ?s {${v}} ?s wdt:P1651 ?v. }`)).filter((x) => /^[\w-]{11}$/.test(x.v)).reverse().map((x) => [x.s, x.v]));
// 3. Quiénes son los artistas.
const artistas = [...new Set(solo(hechos, 'P175').map((x) => x.v))]; const vidas = await de(artistas, ['P27', 'P495', 'P19']); console.log(`${artistas.length} artistas`);
const anios = await tandas(artistas, 300, (v) => `SELECT ?s (MIN(YEAR(?n)) AS ?nace) (MIN(YEAR(?f)) AS ?forma) (SAMPLE(?h) AS ?humano) WHERE { VALUES ?s {${v}} OPTIONAL{?s wdt:P569 ?n} OPTIONAL{?s wdt:P571 ?f} OPTIONAL{?s wdt:P31 wd:Q5. BIND(1 AS ?h)} } GROUP BY ?s`);
const real = await tandas(artistas, 300, (v) => `SELECT ?s ?v WHERE { VALUES ?s {${v}} ?s wdt:P1477 ?v. }`);
const N = new Map(); const todos = [...new Set([...ids, ...hechos.map((x) => x.v), ...vidas.map((x) => x.v)])].filter((x) => /^Q\d+$/.test(x));
for (const x of await tandas(todos, 500, (v) => `SELECT ?s ?n (LANG(?n) AS ?l) WHERE { VALUES ?s {${v}} ?s rdfs:label ?n. FILTER(LANG(?n) IN ("es","mul","en")) }`)) { const g = N.get(x.s) || {}; g[x.l] = x.n; N.set(x.s, g); }
const nombre = (q) => { const g = N.get(q); return g ? g.es || g.mul || g.en : ''; }; console.log(`${N.size} nombres`);

// 4. Se compacta: tablas de nombres y números. Los campos están explicados en web/js/cultura.js.
const agrupar = (l) => { const m = new Map(); for (const x of l) { const n = nombre(x.v); if (!n) continue; let g = m.get(x.s); if (!g) m.set(x.s, g = new Map()); g.set(x.v, n); } return m; };
const tabla = () => { const m = new Map(); const l = []; return { l, de: (n) => { if (!n) return -1; if (!m.has(n)) { m.set(n, l.length); l.push(n); } return m.get(n); } }; };
const limpio = (t) => t.replace(/\s*\((canci[oó]n|sencillo|song|single|tema|composition|[^)]*(?:canci[oó]n|song|single|sencillo) ?(?:de |by )?[^)]*)\)$/i, '').trim(); const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const G = Object.fromEntries(Object.entries({ i: 'P175', c: 'P86', l: 'P676', g: 'P136', p: 'P495', id: 'P407', b: 'P144', m: 'P5707' }).map(([k, p]) => [k, agrupar(solo(hechos, p))])); const titulo = new Map(ids.map((x) => [x, limpio(nombre(x))])); // Años que en Wikidata son de una reedición, revisados a mano.
const ANIO_BIEN = { Q6119804: 1981 }; const anio = new Map(fechas.map((x) => [x.s, ANIO_BIEN[x.s] || +x.a]));
const P = tabla(); const GE = tabla(); const ID = tabla(); const AU = tabla(); const AR = new Map(); const arts = [];
const An = new Map(anios.map((x) => [x.s, x])); const GA = { p: agrupar(solo(vidas, 'P27')), o: agrupar(solo(vidas, 'P495')), n: agrupar(solo(vidas, 'P19')) }; const Re = new Map(real.map((x) => [x.s, x.v])); const primero = (g) => (g ? g.values().next().value : '');
const NO_PAIS = /imperio|república socialista|unión soviética|alemania occidental/i; const paisDe = (g) => { const l = [...(g?.values() || [])].filter((x) => !NO_PAIS.test(x)); return l.length === 1 ? l[0] : ''; };
function artista(id, n) { if (AR.has(id)) return AR.get(id); const a = An.get(id) || {}; const p = paisDe(GA.o.get(id)) || paisDe(GA.p.get(id)); const r = Re.get(id); const lugar = primero(GA.n.get(id)); const lug = /hospital|m[eé]dic|cl[ií]nica|medical|distrito|infirmary|maternity/i.test(lugar) ? '' : lugar; AR.set(id, arts.length); arts.push([n, P.de(p), a.humano ? 1 : 0, +(a.humano ? a.nace : a.forma) || 0, lug || '', r && r !== n && r.length < 60 ? r : '']); return arts.length - 1; }
const canciones = [];
for (const id of ids) {
  const t = titulo.get(id); const quien = G.i.get(id); const a = anio.get(id); if (!t || !quien || !a || a < 1880 || quien.size > 6) continue;
  const autores = [...new Map([...(G.c.get(id) || []), ...(G.l.get(id) || [])]).values()].filter((x) => !/dominio p|tradicional|an[oó]nimo|public domain|desconocid/i.test(x)).slice(0, 5).map(AU.de); const raiz = [...(G.b.get(id) || [])].map(([, n]) => [0, limpio(n)]).concat([...(G.m.get(id) || [])].map(([, n]) => [1, limpio(n)])).filter(([, n]) => n && n.toLowerCase() !== t.toLowerCase()).slice(0, 2);
  canciones.push([mayus(t), [...quien].slice(0, 4).map(([i, n]) => artista(i, n)), a, autores, P.de(paisDe(G.p.get(id))), GE.de(primero(G.g.get(id))), ID.de(G.id.get(id)?.size === 1 ? primero(G.id.get(id)) : ''), fama.get(id), +id.slice(1), ...(videos.has(id) ? [raiz.length ? raiz : 0, videos.get(id)] : raiz.length ? [raiz] : [])]);
}
canciones.sort((x, y) => y[7] - x[7] || x[8] - y[8]);
if (canciones.length < 1500) throw new Error(`Solo llegaron ${canciones.length} canciones: se deja la base anterior.`);
const antes = existsSync(RUTA) ? JSON.parse(readFileSync(RUTA, 'utf8')) : null; const fecha = new Date().toISOString().slice(0, 10);
const s = JSON.stringify({ formato: 1, fecha, paises: P.l, generos: GE.l, idiomas: ID.l, autores: AU.l, artistas: arts, canciones }); writeFileSync(RUTA, s);
console.log(`web/base.json: ${canciones.length} canciones, ${arts.length} artistas, ${AU.l.length} autores, ${(s.length / 1024).toFixed(0)} KB${antes ? ` (antes ${antes.canciones.length})` : ''}`);
await import('./canales.mjs').catch((e) => console.log(`Canales: ${e.message}`)); // si falla, queda la lista anterior
