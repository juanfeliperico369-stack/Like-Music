// Arma web/emisoras.json: en qué lugares del mundo hay emisoras y cuántas hay por país. Las emisoras se piden al directorio al tocar un lugar.
// Los datos son de Radio Browser, de dominio público. Uso: node tools/emisoras.mjs. El flujo de GitHub la corre cada semana; si falla, queda la anterior.
import { writeFileSync } from 'node:fs';
async function pedir(camino) { let error; for (const s of ['de1', 'de2', 'fi1', 'at1']) try { const r = await fetch(`https://${s}.api.radio-browser.info/json/${camino}`, { headers: { 'User-Agent': 'LikeMusic/2 (datos)' }, signal: AbortSignal.timeout(120000) }); if (r.ok) return await r.json(); error = new Error(`respondió ${r.status}`); } catch (e) { error = e; } throw error; }
const paises = (await pedir('countries?hidebroken=true')).filter((x) => /^[A-Z]{2}$/.test(x.iso_3166_1) && x.stationcount > 0).map((x) => [x.iso_3166_1, x.stationcount]);
const sitios = new Map(); let con = 0;
for (let de = 0; ; de += 5000) {
  const l = await pedir(`stations/search?hidebroken=true&has_geo_info=true&order=name&limit=5000&offset=${de}`);
  for (const x of l) { const [a, b] = [x.geo_lat, x.geo_long]; if (!Number.isFinite(a) || !Number.isFinite(b) || (Math.abs(a) < 0.3 && Math.abs(b) < 0.3) || Math.abs(a) > 90 || Math.abs(b) > 180) continue; con++; const k = (Math.round(a * 4) + 360) * 1441 + Math.round(b * 4) + 720; sitios.set(k, (sitios.get(k) || 0) + 1); }
  if (l.length < 5000) break;
}
if (sitios.size < 2000 || paises.length < 150) throw new Error(`Muy pocos lugares (${sitios.size}) o países (${paises.length}): se deja la lista anterior`);
let antes = 0; const lugares = [...sitios].sort((a, b) => a[0] - b[0]).map(([k, n]) => { const d = k - antes; antes = k; return `${d.toString(36)}${n > 1 ? `.${n.toString(36)}` : ''}`; }).join(' ');
writeFileSync(new URL('../web/emisoras.json', import.meta.url), `${JSON.stringify({ fecha: new Date().toISOString().slice(0, 10), total: paises.reduce((s, x) => s + x[1], 0), paises: Object.fromEntries(paises), lugares })}\n`);
console.log(`${sitios.size} lugares con ${con} emisoras, ${paises.length} países`);
