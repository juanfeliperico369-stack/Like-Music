// El canal oficial de YouTube de cada artista (web/canales.json), según Wikidata, de dominio público (CC0). Con él la app halla cualquier canción sin llaves ni extensiones. Se renueva con la base, cada semana.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const RUTA_C = new URL('../web/canales.json', import.meta.url); const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const OFICIOS = ['P106 wd:Q177220', 'P106 wd:Q639669', 'P106 wd:Q488205', 'P106 wd:Q2252262', 'P106 wd:Q753110', 'P106 wd:Q130857', 'P31 wd:Q215380', 'P31 wd:Q5741069', 'P31 wd:Q2088357', 'P31 wd:Q9212979', 'P31 wd:Q641066', 'P31 wd:Q216337'];
async function pedir(q) {
  for (let i = 0; i < 4; i++) { try { const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'LikeMusic/3.4 (base de datos musical libre)' }, body: new URLSearchParams({ query: q }), signal: AbortSignal.timeout(65000) }); if (r.ok) return (await r.json()).results.bindings; if (r.status === 429) await espera(1000 * (+r.headers.get('retry-after') || 20)); } catch { /* se repite */ } await espera(4000 * (i + 1)); }
  throw new Error('Wikidata no respondió');
}
const de = new Map();
for (const o of OFICIOS) {
  const f = await pedir(`SELECT ?s ?c ?l ?n WHERE { ?s wdt:P2397 ?c; wdt:${o}; wikibase:sitelinks ?l. FILTER(?l > 2) OPTIONAL{?s rdfs:label ?e FILTER(LANG(?e)="es")} OPTIONAL{?s rdfs:label ?m FILTER(LANG(?m)="mul")} OPTIONAL{?s rdfs:label ?i FILTER(LANG(?i)="en")} BIND(COALESCE(?e,?m,?i) AS ?n) }`);
  for (const x of f) { const n = x.n?.value.replace(/\s*\([^)]*\)$/, '').trim(); const c = x.c.value; if (!n || !/^UC[\w-]{22}$/.test(c)) continue; const k = x.s.value; const y = de.get(k) || { n, l: +x.l.value, c: new Set() }; y.c.add(c.slice(2)); de.set(k, y); }
}
const l = [...de.values()].sort((a, b) => b.l - a.l).map((x) => [x.n, ...[...x.c].slice(0, 3)]); if (l.length < 5000) throw new Error(`Solo llegaron ${l.length} canales: se deja la lista anterior.`);
const antes = existsSync(RUTA_C) ? JSON.parse(readFileSync(RUTA_C, 'utf8')).l.length : 0; const s = JSON.stringify({ fecha: new Date().toISOString().slice(0, 10), l }); writeFileSync(RUTA_C, s); console.log(`web/canales.json: ${l.length} artistas, ${(s.length / 1024).toFixed(0)} KB (antes ${antes})`);
