// La base propia: canciones, autores, años y raíces (Wikidata, dominio público), y las preguntas que salen de ella y de tu historia. Cálculo puro.
import { claveDia, enLista, fechaLarga, huella, lugarEn, num, plural, veces } from './base.js';
import { analizar, llave } from './identidad.js';
import { SABER } from './saber.js';

/** Abre la base compacta que arma tools/base.mjs. Cada canción: título, artistas, año, autores, país, género, idioma, fama, código de Wikidata y raíces. */
export function abrirBase(b) { const g = pasosBase(b); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** Lo mismo, de a poquitos: quien la abre decide cuándo sigue. */
export function* pasosBase(b) {
  if (b?.formato !== 1 || !Array.isArray(b.canciones) || !Array.isArray(b.artistas)) return null;
  const arts = b.artistas.map(([n, p, h, a, l, r]) => ({ n, pais: lugarEn(b.paises[p]), persona: !!h, anio: a, lugar: lugarEn(l), real: r, k: llave(n).replace(/^the /, '') }));
  yield; const canciones = b.canciones.map(([t, a, y, au, p, g, i, f, q, r, v]) => ({ t, ar: a.map((x) => arts[x]), anio: y, autores: au.map((x) => b.autores[x]), genero: b.generos[g] || '', idioma: b.idiomas[i] || '', fama: f, q, video: v || '', raices: (r || []).map(([c, n]) => ({ usa: c === 1, n })), kt: llave(t) }));
  const porObra = new Map(); const porTitulo = new Map(); const hijas = new Map(); const porArtista = new Map();
  yield; let van = 0;
  for (const s of canciones) {
    if (++van % 60 === 0) yield; const l = porTitulo.get(s.kt); if (l) l.push(s); else porTitulo.set(s.kt, [s]);
    for (const a of s.ar) { const k = analizar({ ti: s.t, ar: a.n }).obra; if (!porObra.has(k)) porObra.set(k, s); const m = porArtista.get(a.k); if (m) m.push(s); else porArtista.set(a.k, [s]); }
    for (const r of s.raices) { const k = llave(r.n); const m = hijas.get(k); if (m) m.push(s); else hijas.set(k, [s]); }
  }
  return { fecha: b.fecha, canciones, arts, porObra, porTitulo, hijas, porArtista };
}
/** La ficha de una canción de la persona en la base, si está. */
export const fichaDe = (b, k) => b?.porObra.get(k) || null;
const quienes = (s) => (s.ar.length > 2 ? `${s.ar[0].n} y otros` : enLista(s.ar.map((a) => a.n))); const deQuien = (s) => `«${s.t}», de ${quienes(s)}`;
/** Canciones que nacieron de esta. Solo si el título no se repite: la base dice el nombre, no de quién es. */
const nacieron = (b, s) => ((b.porTitulo.get(s.kt)?.length || 0) === 1 && s.kt.length > 5 ? (b.hijas.get(s.kt) || []).filter((x) => x !== s) : []);
/** Lo que la base sabe de una canción, en frases. */
export function datosDe(b, s, sinFirma) {
  const l = []; const cantan = new Set(s.ar.map((a) => llave(a.n))); const ajenos = s.autores.filter((n) => !cantan.has(llave(n)));
  for (const r of s.raices) if (claro(b, s, r)) l.push(r.usa ? `Usa un pedazo de «${r.n}».` : `Se basa en «${r.n}».`);
  const h = nacieron(b, s); if (h.length) l.push(`De ella nació ${enLista(h.slice(0, 3).map(deQuien))}.`);
  if (ajenos.length && !sinFirma) l.push(s.autores.length === 1 ? `La firma ${ajenos[0]}.` : `Como autores figuran ${enLista(s.autores)}.`);
  const a = s.ar[0]; if (a.real && !parecidos(a.real, a.n)) l.push(`El nombre de nacimiento de ${a.n} es ${a.real}.`);
  if (a.lugar) l.push(`${a.n} nació en ${a.lugar}${a.anio ? `, en ${a.anio}` : ''}.`); else if (!a.persona && a.anio > 1900 && a.pais) l.push(`${a.n} se formó en ${a.anio}. País: ${a.pais}.`);
  return l;
}
/** El nombre artístico ya está entero en el de nacimiento: contarlo no dice nada nuevo. */
const parecidos = (real, n) => { const l = llave(real).split(' '); return llave(n).split(' ').every((p) => l.includes(p)); };

// ---- Herramientas del azar: con la misma semilla sale siempre lo mismo ----
export const azarDe = (semilla) => { let h = huella(String(semilla)) || 1; return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^= h >>> 16, h >>> 0) / 4294967296; }; };
const uno = (l, az) => l[Math.floor(az() * l.length)];
const revolver = (l, az) => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
/** Tres respuestas falsas, distintas entre sí y de la buena. Prueba primero con las más parecidas. */
function falsas(buena, grupos, az, no = []) {
  const usadas = new Set([buena, ...no].map(llave)); const r = [];
  for (const g of grupos) for (const x of revolver(g, az)) { const k = llave(x); if (!x || usadas.has(k)) continue; usadas.add(k); r.push(x); if (r.length === 3) return r; }
  return null;
}
/** Arma la pregunta. Con orden = true las opciones van de menor a mayor. */
function hacer(id, q, buena, otras, az, extra = {}, orden = false) {
  if (!otras || otras.length < 3) return null; const ops = orden ? [buena, ...otras].sort((a, b) => a - b) : revolver([buena, ...otras], az);
  return { id, q, ops: ops.map((x) => String(x)), bien: ops.indexOf(buena), ...extra };
}
const contar = (b, s, sinFirma) => { const d = datosDe(b, s, sinFirma); return { sabido: `${deQuien(s)}. La canción es de ${s.anio}.`, raro: d[0] || '', wd: s.q }; };
const PAISES = ['Estados Unidos', 'Reino Unido', 'España', 'México', 'Argentina', 'Colombia', 'Puerto Rico', 'Cuba', 'Brasil', 'Francia', 'Italia', 'Suecia', 'Chile', 'Venezuela', 'Canadá', 'Australia', 'Alemania', 'Jamaica', 'Panamá', 'República Dominicana'];

/** La fecha es de la canción, no de cada grabación: si es anterior a quien la canta, no se pregunta por ella. */
const cuadra = (s) => s.ar.every((a) => !a.anio || s.anio >= a.anio + (a.persona ? 10 : 0));
/** Raíces que se pueden preguntar: fuera los títulos de trabajo, que la base anota como si fueran otra obra y se reconocen porque un mismo grupo trae muchos. */
const claro = (b, s, r) => r.n.length > 5 && /^[\p{Lu}¿¡]/u.test(r.n) && (r.usa || b.porArtista.get(s.ar[0].k).filter((x) => x.raices.some((z) => !z.usa)).length < 4);
/** Preguntas posibles sobre una canción de la base. Cada una devuelve null si no hay con qué hacerla bien. */
const DE_BASE = {
  canta(b, s, az) {
    if (s.ar.length > 2 || /sin contenido/.test(s.idioma)) return null; const suyo = (x) => x.ar.some((a) => s.ar.includes(a)); const buena = quienes(s); const tocayas = b.porTitulo.get(s.kt).flatMap((x) => x.ar.map((a) => a.n)); const cerca = b.canciones.filter((x) => x.idioma === s.idioma && Math.abs(x.anio - s.anio) < 12 && x.fama > 3 && x.ar.length < 3 && !suyo(x));
    if (b.porTitulo.get(s.kt).length > 1 || s.ar.some((a) => llave(s.t).includes(a.k))) return null;
    return hacer(`canta:${s.q}`, `¿Quién canta «${s.t}»?`, buena, falsas(buena, [cerca.map(quienes), b.canciones.slice(0, 200).filter((x) => !suyo(x)).map(quienes)], az, tocayas), az, contar(b, s));
  },
  anio(b, s, az) {
    if (!cuadra(s)) return null; const tope = new Date().getFullYear(); const l = new Set([s.anio]); for (let i = 0; l.size < 4 && i < 60; i++) { const d = 3 + Math.floor(az() * 14); const a = s.anio + (az() < 0.5 ? -d : d); if (a <= tope && [...l].every((x) => Math.abs(x - a) >= 3)) l.add(a); }
    return hacer(`anio:${s.q}`, `¿De qué año es ${deQuien(s)}?`, s.anio, [...l].slice(1), az, contar(b, s), true);
  },
  firma(b, s, az) {
    const cantan = s.ar.map((a) => a.n); const l = s.autores.filter((n) => !cantan.some((c) => parecidos(c, n) || parecidos(n, c))); if (!l.length || s.autores.length > 4) return null; const buena = uno(l, az);
    const cerca = b.canciones.filter((x) => x.idioma === s.idioma && Math.abs(x.anio - s.anio) < 15).flatMap((x) => x.autores); return hacer(`firma:${s.q}`, `¿Quién figura como ${s.autores.length > 1 ? 'uno de los autores' : 'autor o autora'} de ${deQuien(s)}?`, buena, falsas(buena, [cerca, b.canciones.slice(0, 300).flatMap((x) => x.autores)], az, [...s.autores, ...cantan]), az, contar(b, s, true));
  },
  pais(b, s, az) {
    const a = uno(s.ar, az); if (!PAISES.includes(a.pais)) return null; return hacer(`pais:${a.k}`, `¿De qué país es ${a.n}?`, a.pais, falsas(a.pais, [PAISES], az), az, { sabido: `${a.n}: ${a.pais}.${a.anio ? ` ${a.persona ? 'Nació' : 'El grupo se formó'} en ${a.anio}.` : ''}`, raro: a.lugar ? `Nació en ${a.lugar}.` : datosDe(b, s).find((x) => !x.startsWith(a.n)) || '', wd: s.q });
  },
  nacio(b, s, az) {
    const a = uno(s.ar, az); const vale = (x) => x.persona && x.lugar && !/condado|provincia|departamento|county|province|department|parish/i.test(x.lugar); if (!vale(a) || a.lugar === a.pais) return null; const pais = b.arts.filter((x) => vale(x) && x.pais && x.pais === a.pais);
    return hacer(`nacio:${a.k}`, `¿Dónde nació ${a.n}?`, a.lugar, falsas(a.lugar, [pais.map((x) => x.lugar)], az), az, { sabido: `${a.n} canta «${s.t}», de ${s.anio}.`, raro: `Nació en ${a.lugar}${a.anio ? `, en ${a.anio}` : ''}.`, wd: s.q });
  },
  real(b, s, az) {
    const a = uno(s.ar, az); if (!a.real || !a.persona) return null; const suyos = llave(a.n).split(' '); if (llave(a.real).split(' ').some((p) => p.length > 2 && suyos.includes(p))) return null; const otros = b.arts.filter((x) => x.real && x.pais === a.pais && x !== a);
    return hacer(`real:${a.k}`, `¿Con qué nombre nació ${a.n}?`, a.real, falsas(a.real, [otros.map((x) => x.real), b.arts.filter((x) => x.real).map((x) => x.real)], az), az, { sabido: `${a.n} canta «${s.t}».`, raro: `Nació como ${a.real}${a.lugar ? ` en ${a.lugar}` : ''}.`, wd: s.q });
  },
  raiz(b, s, az) {
    const r = s.raices[0]; if (!r || !claro(b, s, r) || llave(r.n).includes(s.kt) || s.kt.includes(llave(r.n))) return null; const otras = b.canciones.filter((x) => x !== s && x.raices[0]?.usa === r.usa && claro(b, x, x.raices[0])).map((x) => x.raices[0].n);
    return hacer(`raiz:${s.q}`, r.usa ? `${deQuien(s)}, usa un pedazo de otra grabación. ¿De cuál?` : `¿En qué se basa ${deQuien(s)}?`, r.n, falsas(r.n, [otras], az, s.raices.map((x) => x.n)), az, { sabido: `${deQuien(s)}. La canción es de ${s.anio}.`, raro: r.usa ? `Lleva adentro «${r.n}».` : `Viene de «${r.n}».`, wd: s.q });
  },
  primero(b, s, az, lista) {
    if (!cuadra(s)) return null; const l = [s]; for (const x of revolver(lista, az)) { if (l.length === 4) break; if (cuadra(x) && l.every((z) => Math.abs(z.anio - x.anio) >= 4 && z.kt !== x.kt)) l.push(x); } if (l.length < 4) return null; l.sort((a, c) => a.anio - c.anio); const nom = (x) => `${x.t}, de ${quienes(x)}`;
    return hacer(`primero:${l[0].q}:${l[1].q}`, '¿Cuál de estas canciones salió primero?', nom(l[0]), l.slice(1).map(nom), az, { sabido: `En orden: ${l.map((x) => `«${x.t}» (${x.anio})`).join(', ')}.`, raro: datosDe(b, l[0])[0] || '', wd: l[0].q });
  },
};
const PESO = ['canta', 'canta', 'anio', 'primero', 'firma', 'firma', 'pais', 'nacio', 'real', 'raiz', 'raiz'];
export const gusta = (b, obras) => { const l = new Map(); for (const o of obras.values()) { const s = b.porObra.get(o.k); if (s) l.set(s, 3); for (const x of b.porArtista.get(o.k.split('|')[0]) || []) if (!l.has(x)) l.set(x, 1); } return [...l].flatMap(([s, n]) => Array(n).fill(s)); };
const ganas = (s) => s.fama * (s.idioma === 'español' ? 3 : 1);
/** Cultura: la mitad sobre lo que oyes y la mitad sobre lo más conocido. El nivel abre canciones menos famosas. */
export function preguntaCultura(b, az, { nivel = 1, suyas = [] } = {}) {
  const l = (b.ordenadas ||= b.canciones.slice().sort((p, q) => ganas(q) - ganas(p))).slice(0, 120 + nivel * 130); const bolsa = suyas.length > 5 && az() < 0.5 ? suyas : l; const tipo = uno(PESO, az); const s = tipo === 'raiz' ? uno(b.conRaiz ||= b.canciones.filter((x) => x.raices.length && x.fama > 5), az) : uno(bolsa, az);
  return DE_BASE[tipo](b, s, az, l);
}
export const preguntaSaber = (az, x = uno(SABER, az)) => hacer(`saber:${x[0]}`, x[1], x[2][0], x[2].slice(1), az, { sabido: x[3], raro: x[4] });

// ---- Tu música ----
const FRANJAS = ['De madrugada', 'Por la mañana', 'Por la tarde', 'Por la noche']; const franjas = (o) => [0, 1, 2, 3].map((i) => o.horas.slice(i * 6, i * 6 + 6).reduce((a, c) => a + c, 0));
const nombreO = (o) => `${o.titulo}${o.artista ? `, de ${o.artista}` : ''}`; const mitad = (o) => `La versión que más escuchaste fue ${o.versiones[0].n} de las ${o.n} veces.`;
/** Cuatro canciones con el dato bien separado, para que la respuesta no dependa de una escucha. */
function separadas(l, az, dato, hay) { const r = []; for (const o of revolver(l, az)) { if (r.length === 4) break; if (r.every((x) => llave(x.titulo) !== llave(o.titulo) && hay(dato(x), dato(o)))) r.push(o); } return r.length === 4 ? r.sort((a, c) => dato(a) - dato(c)) : null; }
const DE_TUYA = {
  mas(l, az) { const r = separadas(l, az, (o) => o.n, (a, c) => Math.max(a, c) >= Math.min(a, c) * 1.25 + 1); if (!r) return null; const o = r[3]; return hacer(`mas:${o.k}:${r[2].k}`, '¿Cuál has escuchado más?', nombreO(o), r.slice(0, 3).map(nombreO), az, { sabido: r.slice().reverse().map((x) => `${x.titulo}: ${num(x.n)}`).join(' · '), raro: o.versiones.length > 1 ? mitad(o) : '', k: o.k }); },
  antes(l, az) { const r = separadas(l, az, (o) => o.primera, (a, c) => Math.abs(a - c) > 3 * 864e5); if (!r) return null; const o = r[0]; return hacer(`antes:${o.k}:${r[1].k}`, '¿Cuál llegó primero a tu vida, según tus escuchas?', nombreO(o), r.slice(1).map(nombreO), az, { sabido: `La primera vez fue el ${fechaLarga(o.primera)}.`, raro: `La que llegó de última fue ${r[3].titulo}, el ${fechaLarga(r[3].primera)}.`, k: o.k }); },
  olvido(l, az) { const r = separadas(l, az, (o) => o.ultima, (a, c) => Math.abs(a - c) > 5 * 864e5); if (!r || Date.now() - r[0].ultima < 14 * 864e5) return null; const o = r[0]; return hacer(`olvido:${o.k}:${claveDia(o.ultima)}`, '¿Cuál llevas más tiempo sin poner?', nombreO(o), r.slice(1).map(nombreO), az, { sabido: `La última vez fue el ${fechaLarga(o.ultima)}.`, raro: `La habías puesto ${veces(o.n)}. ¿Volverá?`, k: o.k }); },
  veces(l, az, o = uno(l.filter((x) => x.n >= 8), az)) { if (!o || o.n < 4) return null; const n = o.n; const f = revolver([0.35, 0.6, 1.6, 2.3, 3.2], az).map((x) => Math.max(1, Math.round(n * x))).filter((x, i, m) => x !== n && m.indexOf(x) === i).slice(0, 3); return hacer(`veces:${o.k}:${n}`, `¿Cuántas veces has escuchado ${nombreO(o)}?`, n, f, az, { sabido: `Van ${veces(n)}, contando todas sus versiones.`, raro: o.versiones.length > 1 ? mitad(o) : `La primera fue el ${fechaLarga(o.primera)}.`, k: o.k }, true); },
  caras(l, az, o = uno(l.filter((x) => x.versiones.length > 1), az)) { if (!o || o.versiones.length < 2) return null; const n = o.versiones.length; const desde = Math.max(1, n - Math.floor(az() * 4)); return hacer(`caras:${o.k}:${n}`, `¿En cuántas versiones distintas has oído ${nombreO(o)}?`, n, [0, 1, 2, 3].map((i) => desde + i).filter((x) => x !== n).slice(0, 3), az, { sabido: `Son ${plural(n, 'versión', 'versiones')}, y todas suman en una sola canción.`, raro: mitad(o), k: o.k }, true); },
  hora(l, az, o = uno(l.filter((x) => x.n >= 10), az)) { if (!o || o.n < 6) return null; const f = franjas(o); const m = f.indexOf(Math.max(...f)); const s = f.slice().sort((a, c) => c - a); if (s[0] < o.n * 0.42 || s[0] < s[1] * 1.25) return null; return hacer(`hora:${o.k}:${m}`, `¿A qué hora suele sonar ${nombreO(o)}?`, FRANJAS[m], FRANJAS.filter((_, i) => i !== m), az, { sabido: `${FRANJAS[m]}: ${num(f[m])} de ${num(o.n)} escuchas.`, raro: `En su hora más rara, ${FRANJAS[f.indexOf(Math.min(...f))].toLowerCase()}, sonó ${veces(Math.min(...f))}.`, k: o.k }); },
  quien(l, az) { const o = uno(l.slice(-Math.ceil(l.length / 2)).filter((x) => x.artista), az); if (!o) return null; return hacer(`quien:${o.k}`, `¿De quién es «${o.titulo}», que has escuchado ${veces(o.n)}?`, o.artista, falsas(o.artista, [l.map((x) => x.artista)], az), az, { sabido: `Es de ${o.artista}.`, raro: `La oíste por primera vez el ${fechaLarga(o.primera)}.`, k: o.k }); },
};
/** obras: las de la persona, de más a menos escuchada y con al menos una escucha completa. */
export const preguntaTuya = (obras, az) => { const l = obras.filter((o) => o.n >= 2 && o.titulo); return l.length < 4 ? null : DE_TUYA[uno(Object.keys(DE_TUYA), az)](l, az); };
/** Todo lo que se puede preguntar de una canción: primero su historia y después la tuya con ella. */
export function preguntasDe(k, obras, b, az) {
  const s = fichaDe(b, k); const l = s ? ['raiz', 'firma', 'anio', 'nacio', 'real', 'pais'].map((t) => DE_BASE[t](b, s, az, b.canciones)) : []; const o = obras.find((x) => x.k === k); if (o) for (const t of ['veces', 'caras', 'hora']) l.push(DE_TUYA[t](obras, az, o)); return l.filter(Boolean);
}
/** Saca n preguntas sin repetir. fuentes: funciones que devuelven una pregunta o null. */
export function armarRonda(fuentes, n, evitar = new Set()) { const l = []; const ids = new Set(); for (let v = 0; l.length < n && v < n * 60; v++) { const p = fuentes[(l.length + (v % 30 > 20 ? v : 0)) % fuentes.length](); if (!p || ids.has(p.id) || (evitar.has(p.id) && v < n * 30)) continue; ids.add(p.id); l.push(p); } return l; }
