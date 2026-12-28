// Arma las listas de «Artistas por país» con lo que se consultó en Wikidata (CC0). Uso: node tools/artistas.mjs <carpeta con XX.json>
// Cada JSON trae { a: conocidos, b: poco conocidos }, y cada artista es [nombre, género en español, género en inglés, páginas de Wikipedia].
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const de = process.argv[2]; const web = new URL('../web/', import.meta.url); mkdirSync(new URL('artistas/', web), { recursive: true });
const limpio = (x) => x.replace(/[|~\n]/g, ' ').trim(); const corto = (g) => (/^(música|music) (de|of)\b/i.test(g) ? '' : g.replace(/^(.)/, (c) => c.toLocaleLowerCase('es')));
// Quien canta y también actúa suele traer el género de sus películas: esos no van entre los conocidos.
const AJENO = /\b(film|cine|comed|drama|fiction|ficción|novel|televis|portrait|retrato|poetry|poesía|theat|teatro|erot|porno|telenov|horror|western|documental|sketch|stand-up|satir|sátira|autobiogra|essay|ensayo|variety)/i;
const uno = ([n, g, h]) => { const x = [limpio(n), corto(limpio(g)), corto(limpio(h))]; if (x[1] === x[2]) x[2] = ''; return x.join('~').replace(/~+$/, ''); };
const hay = []; let peso = 0;
for (const f of readdirSync(de).filter((x) => /^[A-Z]{2}\.json$/.test(x)).sort()) {
  const { a, b } = JSON.parse(readFileSync(`${de}/${f}`)); const c = f.slice(0, 2); const conocidos = a.filter((x) => x[3] > 4 && !/^Q\d+$/.test(x[0])); const suena = conocidos.filter((x) => (x[1] || x[2]) && !AJENO.test(`${x[1]} ${x[2]}`)); const sabidos = (suena.length > 11 ? suena : conocidos.filter((x) => !AJENO.test(`${x[1]} ${x[2]}`))).slice(0, 30); const ya = new Set(sabidos.map((x) => x[0]));
  // De los poco conocidos se reparten géneros distintos: si no, salen treinta del mismo.
  const m = new Map(); for (const x of b) if (!ya.has(x[0]) && !/^Q\d+$/.test(x[0])) { const g = x[1] || x[2] || ''; m.set(g, [...(m.get(g) || []), x]); } const otros = []; const filas = [...m].sort((x, y) => !x[0] - !y[0]).map((x) => x[1]); while (otros.length < 30 && filas.some((x) => x.length)) for (const x of filas) if (x.length && otros.length < 30) otros.push(x.shift());
  if (sabidos.length + otros.length < 3) continue; const t = `${sabidos.map(uno).join('|')}\n${otros.map(uno).join('|')}\n`; writeFileSync(new URL(`artistas/${c}.txt`, web), t); hay.push(c); peso += Buffer.byteLength(t);
}
const js = new URL('js/tierra.js', web); writeFileSync(js, readFileSync(js, 'utf8').replace(/(PAISES_P = ')[^']*/, `$1${hay.join(' ')}`)); console.log(`${hay.length} países, ${Math.round(peso / 1024)} KB`);
