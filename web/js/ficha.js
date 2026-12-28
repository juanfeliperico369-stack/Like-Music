// Tu perfil. Es el mismo archivo en Like Music y Like Book: lo que cambie aquí se copia allá.
// Nada es obligatorio, se guarda mientras se escribe y vive en este equipo. En la web, una app puede traer el que llenaste en la otra.
import { $, ES_ANDROID, ES_TV, WEB, esc } from './base.js';

const SOY_Y = /Like-Music/.test(WEB) ? 'musica' : 'libros'; const COPIA_Y = (q) => `it-perfil-${q}`; const FOTO_Y = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
/** [llave, cómo se llama, tipo, cuánto cabe, ejemplo, lo que el teclado puede llenar solo]. */
const CAMPOS_Y = [
  ['Quién eres', [['nombre', 'Nombre completo', 'text', 120, '', 'name'], ['dicen', 'Cómo te dicen', 'text', 40, '', 'nickname'], ['firma', 'Con qué nombre firmas', 'text', 120, 'Si es distinto al tuyo', ''], ['nacio', 'Fecha de nacimiento', 'date', 10, '', 'bday'], ['oficio', 'Qué haces', 'text', 120, 'Estudio, oficio o las dos', 'organization-title']]],
  ['Dónde encontrarte', [['correo', 'Correo', 'email', 160, '', 'email'], ['telefono', 'Teléfono', 'tel', 40, '', 'tel'], ['ciudad', 'Ciudad', 'text', 80, '', 'address-level2'], ['pais', 'País', 'text', 80, '', 'country-name'], ['enlaces', 'Tus páginas y redes', 'area', 600, 'Una por renglón', '']]],
  ['Lo tuyo', [['idiomas', 'Lenguas que hablas', 'text', 160, '', ''], ['gustos', 'Lo que te gusta', 'area', 600, 'Géneros, temas, artistas, lo que sea', ''], ['sobre', 'Sobre ti', 'area', 1200, 'Como te presentarías en la solapa de un libro', '']]],
];
/** Deja solo lo que un perfil puede tener. Pura. */
export function fichaLimpia(y) { const r = {}; if (!y || typeof y !== 'object') return r; for (const [, l] of CAMPOS_Y) for (const [k, , , n] of l) if (typeof y[k] === 'string' && y[k].trim()) r[k] = y[k].slice(0, n); if (typeof y.foto === 'string' && y.foto.length < 160000 && FOTO_Y.test(y.foto)) r.foto = y.foto; return r; }
export const nombreY = (y) => (y?.dicen || (y?.nombre || '').split(' ')[0] || '').trim();
export const firmaY = (y) => (y?.firma || y?.nombre || '').trim();
const deHermanaY = () => { if (ES_ANDROID) return null; try { const y = fichaLimpia(JSON.parse(localStorage.getItem(COPIA_Y(SOY_Y === 'musica' ? 'libros' : 'musica')) || 'null')); return Object.keys(y).length ? y : null; } catch { return null; } };
const caraY = (y) => (y.foto ? `<img src="${y.foto}" alt="">` : `<b aria-hidden="true">${esc((nombreY(y)[0] || '·').toUpperCase())}</b>`);
/** La tarjeta chica que lleva al perfil. */
export const vTarjetaY = (y = {}) => `<a class="tarjeta-y" href="#/perfil"><span class="cara-y">${caraY(y)}</span><span><b>${esc(nombreY(y)) || 'Tu perfil'}</b><small>${nombreY(y) ? 'Ver y cambiar tus datos' : 'Tu nombre, tu foto y lo que quieras contar'}</small></span></a>`;
export function vPerfilY(y = {}) {
  const de = !Object.keys(y).length && deHermanaY(); const campo = ([k, n, t, m, p, a]) => `<label>${n}${t === 'area' ? `<textarea data-y="${k}" rows="${k === 'sobre' ? 4 : 2}" maxlength="${m}"${p ? ` placeholder="${p}"` : ''}>${esc(y[k] || '')}</textarea>` : `<input data-y="${k}" type="${t}" value="${esc(y[k] || '')}" maxlength="${m}"${p ? ` placeholder="${p}"` : ''} autocomplete="${a || 'off'}">`}</label>`;
  return `<h1>Tu perfil</h1><p class="nota">Todo es opcional y se guarda mientras escribes. Queda en este equipo.</p>${de ? `<p class="acciones"><button type="button" class="fuerte-b" data-a="y-traer"><span>${SOY_Y === 'musica' ? 'Traer el que llené en Like Book' : 'Traer el que llené en Like Music'}</span></button></p>` : ''}<div class="foto-y"><span class="cara-y" id="cara-y">${caraY(y)}</span>${ES_TV ? '' : `<span class="acciones"><button type="button" data-a="y-foto"><span>${y.foto ? 'Cambiar la foto' : 'Poner una foto'}</span></button>${y.foto ? '<button type="button" class="peligro" data-a="y-foto-no"><span>Quitarla</span></button>' : ''}</span>`}</div>
  ${CAMPOS_Y.map(([t, l]) => `<section class="datos-y"><h2>${t}</h2>${l.map(campo).join('')}</section>`).join('')}${Object.keys(y).length ? '<p class="acciones"><button type="button" class="peligro" data-a="y-borrar"><span>Borrar mi perfil</span></button></p>' : ''}`;
}
/** Una foto cuadrada y chica: 256 por lado. */
async function fotoY(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); const n = Math.min(b.width, b.height); const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.drawImage(b, (b.width - n) / 2, (b.height - n) / 2.6, n, n, 0, 0, 256, 256); b.close(); return c.toDataURL('image/jpeg', 0.86); }
let KY = {}; let relojY = 0;
function guardaY(y, ya) { const l = fichaLimpia(y); clearTimeout(relojY); const va = () => { KY.guardar(l); if (ES_ANDROID) return; try { if (Object.keys(l).length) localStorage.setItem(COPIA_Y(SOY_Y), JSON.stringify(l)); else localStorage.removeItem(COPIA_Y(SOY_Y)); } catch { /* sin espacio: la otra app no lo verá, y aquí queda igual */ } }; KY.poner(l); if (ya) va(); else relojY = setTimeout(va, 500); }
export const HACE_Y = {
  'y-foto': () => { const n = document.createElement('input'); n.type = 'file'; n.accept = 'image/*'; n.addEventListener('change', async () => { if (!n.files[0]) return; try { guardaY({ ...KY.leer(), foto: await fotoY(n.files[0]) }, true); await KY.pintar(); } catch { KY.avisar('No pude abrir esa imagen.'); } }); n.click(); },
  'y-foto-no': async () => { const antes = KY.leer(); const { foto, ...y } = antes; void foto; guardaY(y, true); await KY.pintar(); KY.conVuelta('Foto quitada.', () => { guardaY(antes, true); KY.pintar(); }); },
  'y-traer': async () => { const y = deHermanaY(); if (y) guardaY(y, true); await KY.pintar(); }, 'y-borrar': async () => { const antes = KY.leer(); guardaY({}, true); await KY.pintar(); KY.conVuelta('Perfil borrado.', () => { guardaY(antes, true); KY.pintar(); }); },
};
/** k: leer(), poner(y), guardar(y), pintar(), avisar(t), conVuelta(t, volver). */
export function iniciarFicha(k) { KY = k; document.addEventListener('input', (e) => { const q = e.target.dataset?.y; if (!q) return; guardaY({ ...KY.leer(), [q]: e.target.value }); const c = $('#cara-y'); if (c) c.innerHTML = caraY(KY.leer()); }); }
