// Las listas por género: la app reconoce de qué es cada canción y arma las listas sola. Nadie tiene que ir una por una.
import { esc, num, plural } from './base.js';
import { barajar } from './reproductor.js';
import { GENERO_DE, S, guardarAjustes, todasLasObras } from './estado.js';
import { ESTILOS_F, claveArtista, estiloDe } from './retrato.js';
import { APORTA_MAPA, GENEROS, generoDe } from './mapa.js';
import { portada } from './arte.js';
import { arteObra, boton, filaGrupo, gruposBib, ruta, soloIcono } from './vistas.js';
import { fichaDe } from './cultura.js';
import { larga } from './larga.js';
import { laBase } from './trivia.js';

/** El género que manda en cada familia: ahí caen los que tienen muy pocas canciones para una lista propia. */
const MANDA = { rock: 'rock', pop: 'pop', metal: 'metal', reggae: 'reggae', clasica: 'clasica', jazz: 'jazz', soul: 'soul', electronica: 'electronica', ambiental: 'ambient' }; const MIN_LISTA = 3;
/** Los números con que los MP3 viejos guardan el género. */
const NUMERADOS = Object.fromEntries('0=blues|1=classic rock|2=country|3=dance|4=disco|5=funk|6=grunge|7=hip-hop|8=jazz|9=metal|10=new age|13=pop|14=r&b|15=rap|16=reggae|17=rock|18=techno|19=industrial|20=alternative|21=ska|26=ambient|27=trip hop|31=trance|32=classical|35=house|38=gospel|42=soul|43=punk|52=electronic|79=hard rock|80=folk|86=latin|113=tango|114=samba|115=folklore|116=ballad'.split('|').map((x) => x.split('=')));
/** Lo que dice la etiqueta del archivo: «(17)Rock», «17», «Salsa; Son». Puro. */
export function deEtiqueta(t) { const s = String(t || '').replace(/\u0000/g, ';'); const l = s.split(/[;/|,]/).flatMap((x) => { const m = x.trim().match(/^\(?(\d{1,3})\)?(.*)$/); return m ? [m[2].trim(), NUMERADOS[m[1]] || ''] : [x.trim()]; }); return [...new Set(l.filter((x) => x && !/^(other|unknown|desconocido|otro|genre|g[eé]nero|music|m[uú]sica|audio|podcast)$/i.test(x)))]; }
const idDe = (l) => { if (!l?.length) return ''; const g = generoDe({ generos: l }); if (g) return g; const f = estiloDe(l); return f ? `f-${f}` : ''; };
const masUsado = (c) => Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

let deBase_ = null;
/** Qué hace casi siempre cada artista, según nuestra base. */
function artistasDeBase() { const b = laBase(); if (!b) return new Map(); if (deBase_?.b === b) return deBase_.m; const c = new Map(); const memo = new Map(); for (const s of b.canciones) { if (!s.genero) continue; let g = memo.get(s.genero); if (g === undefined) memo.set(s.genero, g = idDe([s.genero])); if (g) for (const a of s.ar) { const k = claveArtista(a.n); let x = c.get(k); if (!x) c.set(k, x = {}); x[g] = (x[g] || 0) + 1; } } const m = new Map(); for (const [k, x] of c) if (k) m.set(k, masUsado(x)); deBase_ = { b, m }; return m; }

/** Reparte las canciones. Cada una se decide por lo más seguro que haya: lo que dijo la persona, el catálogo, la etiqueta del archivo, nuestra base y, al final, lo que suele hacer ese artista. Puro. */
export function repartir(grupos, { mias = {}, catalogo = {}, base = null, artistas = new Map() } = {}) {
  const de = new Map(); const sin = []; const cuentas = new Map(); const pon = (g, id, por) => { de.set(g.k, { id, por }); if (por === 'artista') return; const a = claveArtista(g.artista); if (!a) return; let x = cuentas.get(a); if (!x) cuentas.set(a, x = {}); x[id] = (x[id] || 0) + (por === 'tuya' ? 5 : 1); };
  for (const g of grupos) { let id = mias[g.k]; if (id && (GENEROS[id] || id.startsWith('f-'))) { pon(g, id, 'tuya'); continue; } if ((id = idDe(catalogo[g.k]?.generos))) { pon(g, id, 'catalogo'); continue; } if ((id = idDe(g.pistas.flatMap((p) => deEtiqueta(p.ge))))) { pon(g, id, 'archivo'); continue; } const s = fichaDe(base, g.k); if (s?.genero && (id = idDe([s.genero]))) { pon(g, id, 'base'); continue; } sin.push(g); }
  const quedan = []; for (const g of sin) { const a = claveArtista(g.artista); const id = a && (masUsado(cuentas.get(a) || {}) || artistas.get(a)); if (id) pon(g, id, 'artista'); else quedan.push(g); }
  const listas = new Map(); for (const g of grupos) { const x = de.get(g.k); if (!x) continue; if (!listas.has(x.id)) listas.set(x.id, []); listas.get(x.id).push(g); }
  // Dos canciones no hacen una lista: se juntan con su familia.
  const propias = [...listas]; for (const [id, l] of propias) { if (l.length >= MIN_LISTA && !id.startsWith('f-')) continue; const f = id.startsWith('f-') ? id.slice(2) : estiloDe([GENEROS[id][0], ...GENEROS[id][6]]); const m = MANDA[f]; if (m === id) continue; const a = m && listas.has(m) ? m : f ? `f-${f}` : id; if (a === id) continue; listas.delete(id); listas.set(a, [...(listas.get(a) || []), ...l]); }
  return { de, listas, quedan };
}
let memoG = {};
export const nombreGenero = (id) => (id.startsWith('f-') ? ESTILOS_F[id.slice(2)]?.[0] : GENEROS[id]?.[0]) || '';
/** Las listas al día, de la más grande a la más chica. Solo se vuelve a repartir si algo cambió. */
export function listasGenero() {
  const { lista } = gruposBib(); const n = Object.keys(S.catalogo).length; const base = laBase(); const mias = S.ajustes.generos ||= {}; const m = Object.entries(mias).join(); if (memoG.lista === lista && memoG.n === n && memoG.m === m && memoG.base === base) return memoG.r;
  const x = repartir(lista, { mias, catalogo: S.catalogo, base, artistas: artistasDeBase() }); const obras = todasLasObras(); const r = { ...x, total: lista.length, listas: [...x.listas].map(([id, l]) => ({ id, n: nombreGenero(id), l: l.sort((a, b) => (obras.get(b.k)?.n || 0) - (obras.get(a.k)?.n || 0) || a.titulo.localeCompare(b.titulo, 'es')) })).filter((y) => y.n).sort((a, b) => b.l.length - a.l.length) }; memoG = { lista, n, m, base, r }; return r;
}
GENERO_DE.de = (k) => { const g = listasGenero(); let id = g.de.get(k)?.id; if (!id) { const s = fichaDe(laBase(), k); id = s?.genero ? idDe([s.genero]) : ''; } return id || ''; };
export const gruposGenero = (id) => listasGenero().listas.find((x) => x.id === id)?.l || [];
const tarjetaG = ({ id, n, l }) => `<li><a href="${ruta('genero', id)}"><span class="abanico">${l.slice(0, 4).map((g) => portada(g.k, arteObra(g.k))).join('')}</span><strong>${esc(n)}</strong><small>${plural(l.length, 'canción', 'canciones')}</small></a></li>`;
const avance = ({ total, quedan }) => (quedan.length ? `<div class="reconoce"><p><b>${num(total - quedan.length)}</b> de ${num(total)} canciones ya tienen género. ${S.ajustes.enLinea ? 'Las demás se reconocen solas mientras la app está abierta.' : 'Las demás necesitan el catálogo en línea, que tienes apagado en Ajustes.'}</p><progress max="${total}" value="${total - quedan.length}"></progress>${S.ajustes.enLinea ? boton('reconocer-ya', S.prisa ? 'Reconociendo…' : 'Reconocer más rápido', { clase: 'leve' }) : ''}</div>` : '');
/** Lo que sale en Biblioteca, en la pestaña Listas. */
export function tarjetasGenero() { const x = listasGenero(); if (!x.total) return ''; return `<h2>Por género</h2>${avance(x)}<ul class="mezclas por-genero">${x.listas.slice(0, 8).map(tarjetaG).join('') || '<li class="nota">Todavía no reconocemos el género de tus canciones.</li>'}</ul>${x.listas.length > 8 ? `<p class="acciones"><a class="btn" href="#/generos">Ver los ${x.listas.length} géneros</a></p>` : ''}`; }
export function vGeneros() { const x = listasGenero(); return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Tus géneros</h1></header><p class="entrada">Estas listas se arman y se actualizan solas. Cuando entra una canción nueva, cae en la suya.</p>${avance(x)}<ul class="mezclas por-genero">${x.listas.map(tarjetaG).join('') || '<li class="nota">Agrega música y aquí se reparte sola.</li>'}</ul>${x.quedan.length ? `<h2>Por reconocer</h2>${larga(x.quedan, (g) => filaGrupo(g, 'genero', 'sin', soloIcono('genero-de', 'lapiz', `Decir el género de ${g.titulo}`, { k: g.k })))}` : ''}<p class="acciones"><a class="btn" href="#/mapa">Ver de dónde viene cada uno</a></p>`; }
const PORQUE = { tuya: ['la dijiste tú', 'las dijiste tú'], catalogo: ['por el catálogo mundial', 'por el catálogo mundial'], archivo: ['por la etiqueta del archivo', 'por la etiqueta del archivo'], base: ['por nuestra base', 'por nuestra base'], artista: ['por lo que suele hacer su artista', 'por lo que suelen hacer sus artistas'] };
export function vGenero(id) {
  const x = listasGenero(); const l = gruposGenero(id); const g = GENEROS[id]; if (!l.length) return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(nombreGenero(id) || 'Género')}</h1></header><p class="nota">No tienes canciones de este género por ahora.</p><p class="acciones"><a class="btn" href="#/generos">Tus géneros</a></p>`;
  const por = {}; for (const y of l) { const q = x.de.get(y.k)?.por; por[q] = (por[q] || 0) + 1; }
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(nombreGenero(id))}</h1></header><p class="acciones">${boton('tocar-grupo', 'Reproducir', { ic: 'play', clase: 'principal', d: { tipo: 'genero', k: id } })}${boton('azar-genero', 'Al azar', { ic: 'azar', d: { id } })}${boton('guardar-genero', 'Guardar como lista', { clase: 'leve', d: { id } })}${boton('vetar', S.ajustes.vetos?.[`g:${id}`] ? 'Que vuelva a sonar' : 'No poner este género', { clase: 'leve', d: { k: `g:${id}` } })}<small>${plural(l.length, 'canción', 'canciones')}</small></p>
  ${g ? `<div class="raro"><h3>Lo poco conocido</h3><p>${g[5]}</p><p><a href="${ruta('mapa', id)}">Ver de dónde viene</a></p></div>` : ''}${larga(l, (y) => filaGrupo(y, 'genero', id, soloIcono('genero-de', 'lapiz', `Cambiar el género de ${y.titulo}`, { k: y.k })))}
  <p class="nota">Cómo lo supimos: ${Object.entries(por).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${num(n)} ${PORQUE[k][n > 1 ? 1 : 0]}`).join(', ')}. Si una está mal, toca el lápiz y la app aprende.</p>`;
}
/** Al mapa van también las canciones que tienes y no has oído. */
APORTA_MAPA.mias = () => { const r = listasGenero(); return { r, de: r.de, grupos: gruposBib().mapa }; };
/** Lo que se puede hacer desde los botones. */
export const accionesGenero = ({ abrirHoja, cerrarHoja, avisar, pintar, tocarGrupos }) => ({
  'azar-genero': ({ id }) => tocarGrupos(barajar(gruposGenero(id)), '', false),
  'guardar-genero': async ({ id }) => { const l = gruposGenero(id); S.ajustes.listas.push({ id: Date.now().toString(36), n: nombreGenero(id), ks: l.map((g) => g.k) }); await guardarAjustes(); avisar(`Guardada como «${nombreGenero(id)}».`); },
  'reconocer-ya': () => { S.prisa = !S.prisa; pintar(); avisar(S.prisa ? 'Reconociendo más rápido. Puedes seguir usando la app.' : 'De vuelta al paso tranquilo.'); },
  'genero-de': ({ k }) => { const mio = listasGenero().de.get(k)?.id; const usados = listasGenero().listas.map((x) => x.id); const orden = [...usados, ...Object.keys(GENEROS).filter((x) => !usados.includes(x)).sort((a, b) => GENEROS[a][0].localeCompare(GENEROS[b][0], 'es'))]; abrirHoja('¿De qué género es?', `<ul class="opciones generos">${orden.map((id) => `<li><button type="button" data-a="poner-genero" data-k="${esc(k)}" data-id="${id}" aria-pressed="${id === mio}">${esc(nombreGenero(id))}</button></li>`).join('')}</ul>`); },
  'poner-genero': async ({ k, id }) => { for (const x of k.split('\n')) (S.ajustes.generos ||= {})[x] = id; await guardarAjustes(); cerrarHoja(); pintar(); avisar(`Quedó en ${nombreGenero(id)}.`); },
});
