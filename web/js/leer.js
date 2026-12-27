// «Música para leer»: la que Like Book pide desde un libro. Tranquila y sin letra: tus canciones si alcanzan, y si no, una emisora que casi no habla.
import { ES_ANDROID, IDIOMA, esc, plural } from './base.js';
import { S } from './estado.js';
import { azarDe } from './cultura.js';
import { SENTIRES } from './sentimiento.js';
import { agachar, R, tocar } from './reproductor.js';
import { enFoco } from './puentes.js';
import { renglonesDe } from './letra.js';
import { generoDe } from './mapa.js';
import { radioDe } from './radio.js';
import { todasS } from './emocion.js';
import { HERMANA, abrirHermana, librosDeS } from './hermana.js';
import { boton, soloIcono } from './vistas.js';

/** Tres luces para leer: nombre, qué suena, y dónde queda entre triste y alegre y entre quieta y encendida. */
export const LUCES_L = { dulce: ['Suave', 'Piano, cuerdas y aire', 0.3, 0.2], sombra: ['A media luz', 'Para el miedo, la pena y la lluvia', -0.45, 0.28], viaje: ['De viaje', 'Orquesta y cine, para aventuras', 0.4, 0.5] };
/** Qué luz le queda a un sentimiento. Pura. */
export const luzLeer = (s) => (['miedo', 'tristeza', 'rabia'].includes(s) ? 'sombra' : ['euforia', 'orgullo', 'libertad', 'alegria'].includes(s) ? 'viaje' : 'dulce');
const SIN_LETRA = /cl[aá]sic|classical|ambient|piano|instrumental|soundtrack|banda sonora|\bscore\b|lo-?fi|new age|bossa|\bjazz\b|chill|orquest|orchest|guitarra|post-rock/i;
/** Las que sirven para leer, de la que más cuadra con la luz a la que menos. l: { v, e, gusto, muda }. Solo entra la que se sabe que no canta. Pura. */
export function paraLeer(l, luz, n = 40) { const [, , v, e] = LUCES_L[luz] || LUCES_L.dulce; return l.filter((x) => x.muda && x.e < 0.72).map((x) => [Math.hypot((x.v - v) * 0.7, (x.e - e) * 1.2) - (x.gusto || 0) * 0.15, x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]); }
const LE = { luz: 'dulce', libro: '', va: false, vuelve: 0, avisar() {}, pintar() {}, nombrar: (k) => ({ ti: k }) };
export const iniciarLeer = (x) => Object.assign(LE, x);
const partirL = (k) => { const [s, id] = String(k || '').split('/'); return { s: SENTIRES[s] ? s : LUCES_L[s] ? s : 'calma', id: /^[\w-]{1,80}$/.test(id || '') ? id : '' }; };
export async function empezarLeer(k, { vuelve = false } = {}) {
  const { s, id } = partirL(k); LE.luz = LUCES_L[s] ? s : luzLeer(s); LE.libro = id || LE.libro; LE.vuelve = vuelve ? Date.now() : 0; if (LE.va) return; LE.va = true; LE.pintar();
  try {
    const l = (await todasS()).map((x) => ({ ...x, muda: !(renglonesDe(x.p)?.length > 4) && (SIN_LETRA.test(generoDe(S.catalogo[x.k]) || '') || SIN_LETRA.test(`${x.p.ti} ${x.p.al}`)) })); const c = paraLeer(l, LE.luz);
    if (c.length > 7) { S.ajustes.azar = false; if (S.ajustes.repetir === 'una') S.ajustes.repetir = 'no'; tocar(c.map((x) => x.p), 0, false); LE.avisar(`${plural(c.length, 'canción tuya', 'canciones tuyas')} sin letra, para leer.`); } else if (S.ajustes.enLinea) await radioDe(`leer-${LE.luz}`, LE.avisar, LE.pintar); else LE.avisar('Para esto necesito la radio. Actívala en Ajustes, en «Reconocer canciones en línea».');
  } finally { LE.va = false; LE.pintar(); }
}
/** En Android, apenas suena se vuelve al libro solo: nadie tuvo que buscar el camino de regreso. */
export function volverAlLibro() { if (!ES_ANDROID || !LE.vuelve || !R.sonando) return; const hace = Date.now() - LE.vuelve; LE.vuelve = 0; if (hace < 15000) setTimeout(() => window.LMAndroid.orden('{"o":"salir"}'), 900); }
export function vLeer(k) {
  const { s, id } = partirL(k); const luz = LE.va || LE.libro === id && LE.toco ? LE.luz : LUCES_L[s] ? s : luzLeer(s); const f = enFoco(); const suena = !!f?.suena;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Música para leer</h1></header><p class="entrada">Tranquila y sin letra, para que no le quite el puesto a las palabras. Son tuyas si alcanzan; si no, una emisora.</p>
  <ul class="luces-l">${Object.entries(LUCES_L).map(([q, [n, d]]) => `<li><button type="button" data-a="leer-pon" data-q="${q}" aria-pressed="${q === luz}"><b>${n}</b><small>${d}</small></button></li>`).join('')}</ul>
  ${suena ? `<p class="suena-l" role="status">Suena <b>${esc(f.tipo === 'local' ? LE.nombrar(f.k).ti : f.p.ti)}</b></p>` : LE.va ? '<p role="status">Buscando algo que no hable…</p>' : ''}
  <p class="acciones">${suena ? boton('foco-alternar', 'Pausar', { ic: 'pausa' }) : boton('leer-pon', 'Que suene', { ic: 'play', clase: 'principal', d: { q: luz } })}${IDIOMA === 'es' || id ? boton('hermana', id ? 'Volver al libro' : 'Abrir Like Book', { ic: 'afuera', clase: suena ? 'principal' : '', d: id ? { r: `leer/${id}` } : {} }) : ''}</p>
  <details class="origen"><summary>De dónde sale esto</summary><p>Lo que generalmente se conoce: leer con canciones que cantan cuesta más. Las palabras que oyes compiten con las que lees.</p><p>Lo poco conocido: da igual si la canción te encanta. En un estudio de Perham y Currie (2014), la letra estorbó lo mismo con la música preferida que con la que no gustaba. Sin letra, se leyó casi tan bien como en silencio.</p></details>`;
}
/** Un clásico que se siente como la canción. El mismo para la misma canción. */
export const vLibroAsi = (s, k) => { const l = librosDeS(s); if (IDIOMA !== 'es' || !l.length) return ''; const [id, n] = l[Math.floor(azarDe(k)() * l.length)]; return `<section class="bloque libro-asi"><h2>Un libro que se siente así</h2><p class="grande-l">${esc(n)}</p><p>Está completo y gratis en Like Book, con narrador.</p><p class="acciones">${boton('hermana', 'Leerlo', { ic: 'afuera', d: { r: `asi/${s}/${id}` } })}</p></section>`; };
export const accionesLeer = { 'leer-pon': (d) => { LE.toco = true; return empezarLeer(d.q); }, hermana: (d) => abrirHermana(d.r || '') };
/** Lo que pide Like Book desde su pestaña. */
export function pidioLibro(que, v) { if (que === 'leer') { empezarLeer(v); return true; } if (que === 'baja') { agachar(!!v); return true; } return false; }
export const seFueLibro = () => { if (!HERMANA.viva) agachar(false); };
