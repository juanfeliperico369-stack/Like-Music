// Letras: la que trae el archivo, un .lrc, la que la persona pega o, si no hay ninguna, la de LRCLIB. Sirve para lo que suene en cualquier app.
import { $, $$, esc, reloj } from './base.js';
import { S, ENGANCHE } from './estado.js';
import { db } from './almacen.js';
import { analizar } from './identidad.js';
import { leerEtiquetas } from './etiquetas.js';
import { audioDe } from './reproductor.js';
import { enFoco, posFoco } from './puentes.js';
import { letraEnLinea } from './reconocer.js';
import { boton, soloIcono } from './vistas.js';

/** @returns {{conTiempo:boolean, lineas:{t:number,x:string}[]}} */
export function leerLrc(texto) {
  const lineas = []; const sueltas = []; let corrida = 0;
  for (const cruda of String(texto).replace(/^\ufeff/, '').split(/\r\n|\r|\n/)) {
    const of = /^\s*\[offset:\s*([-+]?\d+)\s*\]/i.exec(cruda); if (of) { corrida = +of[1]; continue; }
    if (/^\s*\[(ar|ti|al|au|by|length|re|ve|la|tool|#)\s*:.*\]\s*$/i.test(cruda)) continue;
    const marcas = [...cruda.matchAll(/\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)]; const x = cruda.replace(/\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]|<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '').trim();
    if (!marcas.length) { sueltas.push({ t: 0, x }); continue; }
    for (const [, m, s, d = '0'] of marcas) lineas.push({ t: Math.max(0, m * 60000 + s * 1000 + Math.round(`0.${d}` * 1000) - corrida), x });
  }
  if (lineas.length) return { conTiempo: true, lineas: lineas.sort((a, b) => a.t - b.t) };
  while (sueltas.length && !sueltas[0].x) sueltas.shift(); while (sueltas.length && !sueltas.at(-1).x) sueltas.pop();
  return { conTiempo: false, lineas: sueltas };
}
export const escribirLrc = (lineas) => lineas.map(({ t, x }) => { const c = Math.round(t / 10); return `[${String(Math.floor(c / 6000)).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}]${x}`; }).join('\n');
export function lineaEn(lineas, t) { let a = 0; let b = lineas.length; while (a < b) { const m = (a + b) >> 1; if (lineas[m].t <= t) a = m + 1; else b = m; } return a - 1; }

// Se guardan por versión: en la remasterizada la voz puede entrar en otro segundo.
let guardadas = null; const adentro = new Map(); let marcando = null; let ultima = -2;
const claveLetra = (p) => { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return [`${a.obra}#${a.version}`, `${a.obra}#`]; };
const guardarLetras = () => db.guardar('varios', guardadas, 'letras');
export const cargarLetras = async () => (guardadas ||= (await db.leer('varios', 'letras').catch(() => null)) || {});
export async function ponerLetra(p, x) { await cargarLetras(); const [k] = claveLetra(p); if (x.trim()) guardadas[k] = x.slice(0, 60000); else delete guardadas[k]; ENGANCHE.cambio(); await guardarLetras(); }
export async function sumarLetras(otras) { await cargarLetras(); for (const [k, x] of Object.entries(otras || {})) if (typeof x === 'string' && !Object.hasOwn(guardadas, k)) guardadas[k] = x.slice(0, 60000); await guardarLetras(); }
/** Las letras tal como quedan después de juntar equipos. */
export async function reponerLetras(todas) { guardadas = Object.fromEntries(Object.entries(todas).map(([k, x]) => [k, x.slice(0, 60000)])); await guardarLetras(); }
function buscarLetra(p, pintar) {
  if (!guardadas) { cargarLetras().then(pintar); return { espera: true }; }
  const [k, obra] = claveLetra(p); if (guardadas[k]) return { x: guardadas[k], mia: true };
  if (p.ajena) adentro.set(p.id, ''); else if (!adentro.has(p.id)) { adentro.set(p.id, null); audioDe(p).then(leerEtiquetas).then((e) => { adentro.set(p.id, e.letra || ''); pintar(); }).catch(() => { adentro.set(p.id, ''); pintar(); }); }
  const a = adentro.get(p.id); if (a) return { x: a }; if (a === null) return { espera: true };
  const otra = Object.keys(guardadas).find((y) => y.startsWith(obra)); if (otra) return { x: guardadas[otra], otra: true }; const q = pedirLetra(p, pintar); return q === null ? { espera: true } : q === 'instrumental' ? { instrumental: true } : {};
}

/** La canción de la que se muestra la letra, o null. */
export const pistaLetra = () => { const f = enFoco(); return f && (f.tipo !== 'radio' || f.cancion) ? f.p : null; };
const enRed = new Map(); // por canción: null mientras busca, '' si no hay
function pedirLetra(p, pintar) {
  const [k] = claveLetra(p); if (enRed.has(k)) return enRed.get(k); if (!S.ajustes.enLinea || !S.ajustes.reconocer || S.ajustes.ejemplo) return ''; enRed.set(k, null);
  letraEnLinea(p).then(async (r) => { enRed.set(k, r?.instrumental ? 'instrumental' : r?.x ? 'si' : ''); if (r?.x) await ponerLetra(p, `[by:LRCLIB]\n${r.x}`); pintar(); }).catch(() => { enRed.set(k, ''); setTimeout(() => enRed.delete(k), 60000); pintar(); }); return null;
}
/** Para el karaoke: { lineas } con tiempos, { espera }, o { x } si la letra no los trae. */
let memoVigente = {};
export function letraVigente() { const p = pistaLetra(); if (!p) return {}; const b = buscarLetra(p, () => repintarLetra()); if (b.espera) return { espera: true }; if (!b.x) return {}; if (memoVigente.x !== b.x) { const l = leerLrc(b.x); memoVigente = { x: b.x, id: p.id, ...(l.conTiempo ? { lineas: l.lineas } : {}) }; } return memoVigente; }
let repintarLetra = () => {}; let vigente = null;
export function vLetra() {
  const p = pistaLetra(); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Letra</h1>${p ? '<a class="btn" href="#/karaoke">Karaoke</a>' : ''}</header>`; vigente = null; ultima = -2;
  if (!p) return `${cab}<section class="vacio"><h2>No hay nada sonando</h2><p>Pon una canción aquí o en otra app y su letra sale sola.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>`;
  const b = buscarLetra(p, () => repintarLetra()); const nombre = `<p class="entrada">${esc(analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }).titulo)}${p.ar ? `, ${esc(p.ar)}` : ''}</p>`;
  if (marcando && marcando.p !== p.id) marcando = null;
  if (b.espera) return `${cab}${nombre}<p class="nota" role="status">Buscando la letra…</p>`;
  if (b.instrumental) return `${cab}${nombre}<section class="vacio"><h2>Es instrumental</h2><p>Esta canción no tiene letra.</p></section>`;
  if (!b.x) return `${cab}${nombre}<section class="vacio"><h2>No encontramos la letra</h2><p>Pega una que tengas o elige su archivo .lrc.</p><p class="acciones">${boton('escribir-letra', 'Pegar la letra', { clase: 'principal' })}${boton('elegir-lrc', 'Elegir .lrc')}</p></section>`;
  const l = leerLrc(b.x);
  if (marcando) {
    const { lineas, i } = marcando; const x = lineas[i];
    return `${cab}${nombre}<section class="marcar"><p class="sobre">Línea ${i + 1} de ${lineas.length}</p><p class="ahora">${esc(x.x)}</p><p class="nota">${lineas[i + 1] ? `Sigue: ${esc(lineas[i + 1].x)}` : 'Es la última.'}</p><p class="acciones centro">${boton('marcar-linea', 'Empieza ya', { clase: 'principal' })}</p><p class="acciones centro">${i ? boton('desmarcar-linea', 'Corregir la anterior', { clase: 'leve' }) : ''}${boton('dejar-marcar', 'Cancelar', { clase: 'leve' })}</p></section>`;
  }
  if (l.conTiempo) vigente = l.lineas;
  return `${cab}${nombre}${b.otra ? '<p class="nota">Es la letra que guardaste para otra versión; los tiempos pueden variar.</p>' : ''}
  ${/^\[by:LRCLIB\]/.test(b.x) ? '<p class="nota">Letra de <a href="https://lrclib.net/" target="_blank" rel="noopener">LRCLIB</a>, escrita por voluntarios.</p>' : ''}<ol class="letra${l.conTiempo ? ' viva' : ''}">${l.lineas.map((y) => (l.conTiempo ? `<li><button type="button" data-a="saltar-a" data-t="${y.t}">${esc(y.x) || `<span aria-label="Instrumental, ${reloj(y.t)}">· · ·</span>`}</button></li>` : `<li>${esc(y.x) || '&nbsp;'}</li>`)).join('')}</ol>
  <p class="acciones">${l.conTiempo ? '' : boton('empezar-marcar', 'Ponerle tiempos', {})}${boton('escribir-letra', 'Editar', { clase: 'leve' })}${b.mia ? boton('borrar-letra', 'Borrar', { clase: 'leve' }) : ''}</p>`;
}
export function seguirLetra() {
  if (!vigente) return; const i = lineaEn(vigente, posFoco() + 150); if (i === ultima) return; ultima = i;
  const l = $$('.letra li'); l.forEach((n, j) => { n.classList.toggle('va', j === i); n.classList.toggle('ya', j < i); });
  if (l[i] && !document.hidden) l[i].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
export const textoLetra = () => { const p = pistaLetra(); const b = p ? buscarLetra(p, () => {}) : {}; return (b.x || '').replace(/^\[by:LRCLIB\]\n/, ''); };

export const ACCIONES_LETRA = {
  'empezar-marcar': () => { const p = pistaLetra(); marcando = { p: p.id, i: 0, lineas: leerLrc(textoLetra()).lineas.filter((x) => x.x).map((x) => ({ ...x })) }; repintarLetra(); },
  'marcar-linea': async () => { const m = marcando; m.lineas[m.i].t = Math.max(0, Math.round(posFoco())); m.i++; if (m.i === m.lineas.length) { marcando = null; await ponerLetra(pistaLetra(), escribirLrc(m.lineas)); } repintarLetra(); },
  'desmarcar-linea': () => { marcando.i--; repintarLetra(); },
  'dejar-marcar': () => { marcando = null; repintarLetra(); },
  'borrar-letra': async () => { await ponerLetra(pistaLetra(), ''); repintarLetra(); },
};
export function conectarLetra(pintar) { repintarLetra = pintar; setInterval(() => { if (vigente && $('.letra') && enFoco()?.suena) seguirLetra(); }, 200); }
