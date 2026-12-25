// Países y lugares de web/base.json en los otros idiomas, según Wikidata (dominio público). Correr si tools/base.mjs trae lugares nuevos: node tools/nombres.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { IDIOMAS } from './idiomas.mjs';
const raiz = new URL('../', import.meta.url); const b = JSON.parse(readFileSync(new URL('web/base.json', raiz), 'utf8'));
const lista = [...new Set([...b.paises, ...b.artistas.map((a) => a[4]).filter(Boolean)])]; const mejor = new Map();
const pedir = async (grupo) => {
  const q = `SELECT ?n ?s ${IDIOMAS.map((i) => `?${i}`).join(' ')} WHERE { VALUES ?n {${grupo.map((x) => `${JSON.stringify(x)}@es`).join(' ')}} ?p rdfs:label ?n; wdt:P625 []; wikibase:sitelinks ?s. ${IDIOMAS.filter((i) => i !== 'pt').map((i) => `OPTIONAL { ?p rdfs:label ?${i}. FILTER(LANG(?${i}) = "${i}") }`).join(' ')} OPTIONAL { ?p rdfs:label ?br. FILTER(LANG(?br) = "pt-br") } OPTIONAL { ?p rdfs:label ?eu. FILTER(LANG(?eu) = "pt") } BIND(COALESCE(?br, ?eu) AS ?pt) }`;
  for (let v = 0; v < 3; v++) {
    const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'LikeMusicBase/1.0' }, body: new URLSearchParams({ query: q }) });
    if (r.ok) { for (const x of (await r.json()).results.bindings) { const s = +x.s.value; if (s > (mejor.get(x.n.value)?.s || -1)) mejor.set(x.n.value, { s, ...Object.fromEntries(IDIOMAS.map((i) => [i, x[i]?.value])) }); } return; }
    await new Promise((s) => setTimeout(s, 4000 * (v + 1)));
  }
  throw new Error('Wikidata no respondió');
};
for (let i = 0; i < lista.length; i += 60) await pedir(lista.slice(i, i + 60));
const amano = JSON.parse(readFileSync(new URL('web/idiomas/nombres-a-mano.json', raiz), 'utf8')); const r = {};
for (const n of lista.sort()) { const m = amano[n]; const v = { ...mejor.get(n), ...(m && Object.fromEntries(IDIOMAS.map((i) => [i, m[i] || m.en]))) }; const x = {}; for (const i of IDIOMAS) if (v[i] && v[i] !== n) x[i] = v[i]; if (Object.keys(x).length) r[n] = x; }
writeFileSync(new URL('web/idiomas/nombres.json', raiz), `{\n${Object.entries(r).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(r).length} de ${lista.length} cambian; sin encontrar: ${lista.filter((n) => !mejor.has(n) && !amano[n]).join(', ')}`);
