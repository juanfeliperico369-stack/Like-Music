// Llevarse los nombres: solo el título y el artista de tus canciones, en el formato que lea la otra app.
import { esc, plural } from './base.js';
import { boton } from './vistas.js';

const xmlN = (s) => esc(s).replace(/'/g, '&apos;'); const csvN = (s) => { const x = String(s ?? ''); const y = /^[=+\-@\t]/.test(x) ? `'${x}` : x; return /[",\n;]/.test(y) ? `"${y.replace(/"/g, '""')}"` : y; };
export const FORMAS_N = { csv: ['CSV', 'Para Excel, Soundiiz o TuneMyMusic', 'text/csv'], txt: ['Texto', 'Artista, guion y título', 'text/plain'], xspf: ['XSPF', 'Lista abierta, para VLC y otros reproductores', 'application/xspf+xml'], json: ['JSON', 'Para programar', 'application/json'] };
/** l: [{ ti, ar, al, n: veces }]. Pura. */
export function escribirNombres(l, como) {
  const u = (x) => String(x || '').replace(/\s+/g, ' ').trim(); const v = l.map((x) => ({ ti: u(x.ti), ar: u(x.ar), al: u(x.al), n: x.n || 0 })).filter((x) => x.ti);
if (como === 'csv') return String.fromCharCode(65279) + [['Title', 'Artist', 'Album', 'Plays'], ...v.map((x) => [x.ti, x.ar, x.al, x.n])].map((x) => x.map(csvN).join(',') + String.fromCharCode(13, 10)).join('');
  if (como === 'json') return `${JSON.stringify(v.map((x) => ({ title: x.ti, artist: x.ar, album: x.al, plays: x.n })), null, 1)}\n`;
  if (como === 'xspf') return `<?xml version="1.0" encoding="UTF-8"?>\n<playlist version="1" xmlns="http://xspf.org/ns/0/"><trackList>\n${v.map((x) => `<track><title>${xmlN(x.ti)}</title>${x.ar ? `<creator>${xmlN(x.ar)}</creator>` : ''}${x.al ? `<album>${xmlN(x.al)}</album>` : ''}</track>`).join('\n')}\n</trackList></playlist>\n`;
  return `${v.map((x) => (x.ar ? `${x.ar} - ${x.ti}` : x.ti)).join('\n')}\n`;
}
/** cuales: [[llave, nombre, cuántas]]. */
export const vNombres = (cuales) => `<p>Salen los nombres, no los archivos: título, artista, disco y cuántas veces la oíste.</p><label class="campo-t"><span>Cuáles</span><select id="nom-de">${cuales.map(([k, n, c]) => `<option value="${esc(k)}">${esc(n)} · ${plural(c, 'canción', 'canciones')}</option>`).join('')}</select></label><ul class="opciones">${Object.entries(FORMAS_N).map(([k, [n, d]]) => `<li><button type="button" data-a="nombres-ya" data-k="${k}"><span>${n}</span><small>${d}</small></button></li>`).join('')}</ul><p class="acciones">${boton('nombres-ya', 'Copiarlos', { d: { k: 'copia' } })}</p>`;
