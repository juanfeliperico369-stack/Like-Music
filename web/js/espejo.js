// El espejo: lo que tus escuchas dicen de cómo oyes. Las cuentas son puras; la vista explica de dónde sale cada idea y hasta dónde llega.
import { claveDia, enMedio, esc, num, plural, sumar, mayores, veces, huella, porciento } from './base.js';
import { analizar } from './identidad.js';
import { S, obraDe, todasLasObras } from './estado.js';
import { db } from './almacen.js';
import { barras, columnas, portada } from './arte.js';
import { arteObra, boton, soloIcono, ruta } from './vistas.js';

const DIA_E = 86400000;
// ---- Cuentas ----
/** Ratos seguidos de música: una pausa de más de media hora empieza otro. */
export function ratosDe(l) { const r = []; let x = null; for (const e of l) { const fin = e.t + (e.d || 0); if (x && e.t - x.fin < 1800000) { x.fin = Math.max(x.fin, fin); x.n++; } else r.push(x = { ini: e.t, fin, n: 1 }); } return r; }
export function ritmoDe(l) {
  const partes = [0, 0, 0, 0]; let finde = 0; const dias = [new Set(), new Set()]; for (const e of l) { const d = new Date(e.t); partes[Math.floor(d.getHours() / 6)]++; const s = d.getDay() % 6 === 0 ? 1 : 0; finde += s; dias[s].add(claveDia(e.t)); }
  const porDia = [dias[0].size ? (l.length - finde) / dias[0].size : 0, dias[1].size ? finde / dias[1].size : 0]; const ratos = ratosDe(l).map((x) => (x.fin - x.ini) / 60000).sort((a, b) => a - b); return { partes, porDia, dias: [dias[0].size, dias[1].size], rato: ratos[Math.floor(ratos.length / 2)] || 0, largo: ratos.at(-1) || 0 };
}
/** Cuánto se vuelve a lo conocido y cuánto dura una canción antes de gastarse. l: [{t,k}] en orden. */
export function lealtadDe(l) {
  const primera = new Map(); const tiempos = new Map(); const desde = l.length ? l[0].t + 30 * DIA_E : 0; let nuevas = 0; let miradas = 0; const dia = new Map(); let maximo = { n: 0 };
  for (const { t, k } of l) {
    if (!primera.has(k)) primera.set(k, t); if (t >= desde) { miradas++; if (t - primera.get(k) < 30 * DIA_E) nuevas++; }
    let x = tiempos.get(k); if (!x) tiempos.set(k, x = []); x.push(t); const ll = `${claveDia(t)}|${k}`; const n = (dia.get(ll) || 0) + 1; dia.set(ll, n); if (n > maximo.n) maximo = { n, k, t };
  }
  const medias = []; const vuelven = []; const ultima = l.at(-1)?.t || 0;
  for (const [k, ts] of tiempos) { if (ts.length >= 8 && ultima - ts[0] > 60 * DIA_E) medias.push((ts[Math.floor(ts.length / 2)] - ts[0]) / DIA_E); for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 180 * DIA_E && ts.length - i >= 2) { vuelven.push({ k, dias: Math.round((ts[i] - ts[i - 1]) / DIA_E), t: ts[i] }); break; } }
  medias.sort((a, b) => a - b); vuelven.sort((a, b) => b.dias - a.dias);
  return { nuevo: miradas >= 50 ? nuevas / miradas : null, media: medias.length >= 5 ? Math.round(medias[Math.floor(medias.length / 2)]) : null, maximo: maximo.n >= 3 ? maximo : null, vuelven };
}
const coseno = (a, b) => { let p = 0; let x = 0; let y = 0; for (const [k, v] of a) { x += v * v; p += v * (b.get(k) || 0); } for (const v of b.values()) y += v * v; return p / (Math.sqrt(x * y) || 1); };
/** Las etapas: meses vecinos con los mismos artistas se van juntando hasta que las que quedan sí son distintas. l: [{t,ka,nombre}] */
export function etapasDe(l) {
  const meses = new Map(); const nombres = new Map(); for (const e of l) { if (e.ka === '?') continue; const d = new Date(e.t); const m = d.getFullYear() * 12 + d.getMonth(); let x = meses.get(m); if (!x) meses.set(m, x = { a: m, z: m, n: 0, v: new Map() }); x.n++; sumar(x.v, e.ka); nombres.set(e.ka, e.nombre); }
  let r = [...meses.values()].sort((x, y) => x.a - y.a); if (r.length < 4) return [];
  const unir = (x, y) => { const v = new Map(x.v); for (const [k, n] of y.v) sumar(v, k, n); return { a: x.a, z: y.z, n: x.n + y.n, v }; };
  for (;;) { let m = -1; let c = -1; for (let i = 0; i + 1 < r.length; i++) { const corta = Math.min(r[i].n, r[i + 1].n) < 30 ? 1 : 0; const s = coseno(r[i].v, r[i + 1].v) + corta; if (s > c) { c = s; m = i; } } if (m < 0 || (c < 0.55 && r.length <= 8)) break; r.splice(m, 2, unir(r[m], r[m + 1])); }
  if (r.length < 2) return [];
  const total = new Map(); let n = 0; for (const x of r) { n += x.n; for (const [k, v] of x.v) sumar(total, k, v); }
  // El nombre lo pone quien sonó más de lo que suele sonar, no el de siempre.
  return r.map((x) => { const l2 = [...x.v].filter(([, v]) => v >= Math.max(3, x.n * 0.04)).sort((p, q) => q[1] ** 2 / total.get(q[0]) - p[1] ** 2 / total.get(p[0])); return { a: x.a, z: x.z, n: x.n, quienes: (l2.length ? l2 : mayores(x.v, 3)).slice(0, 3).map(([k, v]) => ({ k, nombre: nombres.get(k), n: v })) }; });
}
/** Edad que tenías cuando salió cada canción que oyes, en tramos de cinco años. */
export function edadesDe(obras, catalogo, nacio) { const r = new Map(); let n = 0; let canciones = 0; for (const o of obras.values()) { const a = catalogo[o.k]?.original?.a; if (!a || !o.n) continue; const e = Math.floor((a - nacio) / 5) * 5; sumar(r, e, o.n); n += o.n; canciones++; } return { tramos: [...r].sort((a, b) => a[0] - b[0]), n, canciones }; }
const LUNA0 = Date.UTC(2000, 0, 6, 18, 14); const MES_LUNA = 29.530588853 * DIA_E;
/** 0 es luna nueva y 0,5 es luna llena. */
export const faseDe = (t) => { const x = ((t - LUNA0) % MES_LUNA) / MES_LUNA; return x < 0 ? x + 1 : x; };
export const FASES = ['Nueva', 'Creciente', 'Llena', 'Menguante'];
export const cuartoDe = (t) => Math.floor(((faseDe(t) + 0.125) % 1) * 4);
const SIGNOS = [['Capricornio', 120], ['Acuario', 219], ['Piscis', 321], ['Aries', 420], ['Tauro', 521], ['Géminis', 621], ['Cáncer', 723], ['Leo', 823], ['Virgo', 923], ['Libra', 1023], ['Escorpio', 1122], ['Sagitario', 1222], ['Capricornio', 1300]];
export const signoSol = (t) => { const d = new Date(t); const x = (d.getMonth() + 1) * 100 + d.getDate(); return SIGNOS.find(([, hasta]) => x < hasta)[0]; };
export function astrosDe(l) { const luna = [0, 0, 0, 0]; const dias = [new Set(), new Set(), new Set(), new Set()]; const signos = new Map(); const llena = new Map(); for (const { t, k } of l) { const c = cuartoDe(t); luna[c]++; dias[c].add(claveDia(t)); if (c === 2) sumar(llena, k); const s = signoSol(t); let m = signos.get(s); if (!m) signos.set(s, m = new Map()); sumar(m, k); } return { luna, porDia: luna.map((n, i) => (dias[i].size ? n / dias[i].size : 0)), llena: mayores(llena, 1)[0] || null, signos: [...signos].map(([s, m]) => [s, mayores(m, 1)[0]]) }; }

// ---- Preguntas ----
export const EJES = { sentir: ['Para sentir', 'Vas a la música por lo que te mueve: acompaña un ánimo o lo cambia.'], pensar: ['Para oír de cerca', 'Te fijas en cómo está hecha: la voz, la producción, la letra, la mezcla.'], fondo: ['Para acompañar', 'La música hace mejor lo demás: estudiar, moverte, limpiar, estar con gente.'] };
export const PREGUNTAS_E = [['sentir', 'Pongo una canción para cambiar cómo me siento.'], ['pensar', 'Oigo una canción varias veces para fijarme en un instrumento.'], ['fondo', 'Hago casi todo con música puesta.'], ['sentir', 'Hay canciones que guardo para un momento preciso.'], ['pensar', 'Me interesa quién la produjo o de dónde salió.'], ['fondo', 'Me da igual cuál suene, si sirve para lo que estoy haciendo.'], ['sentir', 'Una canción me ha hecho llorar o erizar la piel.'], ['pensar', 'Noto cuándo una versión está mezclada distinto.'], ['fondo', 'Si hay gente, prefiero que haya música.']];
const RESP = ['Nunca', 'Poco', 'A veces', 'Mucho', 'Siempre'];
export const puntajeE = (r) => { const m = { sentir: 0, pensar: 0, fondo: 0 }; PREGUNTAS_E.forEach(([e], i) => { m[e] += r[i] || 0; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
let Y = null; // { nacio, r:[], i } vive solo aquí y en este dispositivo
export const cargarEspejo = async () => { Y ??= (await db.leer('varios', 'espejo').catch(() => null)) || { nacio: 0, r: [], i: -1 }; return Y; };
const guardarE = () => db.guardar('varios', { nacio: Y.nacio, r: Y.r, i: -1 }, 'espejo').catch(() => {});

// ---- Ideas ----
export const IDEAS = [
  ['¿Puede una canción cambiar un país?', 'Platón, en la República, quería vigilar la música de la ciudad ideal.', 'No era por gusto. Cita a Damón: no se cambian los modos de la música sin que cambien las leyes más grandes. Le tenía miedo porque la creía poderosa.'],
  ['Sin música, la vida sería un error', 'La frase es de Nietzsche, en El ocaso de los ídolos.', 'También componía. En 1872 le mandó una pieza al director Hans von Bülow, que le contestó con una de las críticas más crueles que se conservan.'],
  ['La música no copia el mundo', 'Schopenhauer la puso por encima de las demás artes.', 'Para él, un cuadro muestra las cosas; la música suena como lo que empuja las cosas por dentro. Wagner lo leyó en 1854 y le cambió la manera de componer.'],
  ['Tres meses sin sentir el sabor', 'Confucio pensaba que la música educa.', 'Las Analectas cuentan que oyó la música Shao y durante tres meses no notó el sabor de la carne. Hubo un Clásico de la Música; se perdió hace unos dos mil años.'],
  ['La música que no se oye', 'Boecio, hacia el año 500, escribió el libro con el que Europa estudió música durante siglos.', 'La que suena era la menos importante de sus tres músicas. Antes iban la de los astros y la del cuerpo en equilibrio.'],
  ['La misma canción, otra persona', 'Heráclito decía que no se entra dos veces al mismo río.', 'Con un disco el río sí es igual: la grabación no cambia ni un punto. Lo que cambió entre una escucha y otra eres tú.'],
];

const mesE = (m) => new Date(Math.floor(m / 12), m % 12, 1).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' }).replace(/\./g, '').replace(' de ', ' ');
const NOMBRE_PARTE = ['Madrugada', 'Mañana', 'Tarde', 'Noche']; 
const sabias = (a, b) => `<details><summary>De dónde sale</summary><p><b>Lo conocido:</b> ${a}</p><p><b>Lo poco conocido:</b> ${b}</p></details>`;
let memoE = null;
function cuentas() {
  const sello = `${S.escuchas.length}|${S.escuchas.at(-1)?.t}|${Object.keys(S.ajustes.uniones).length}`; if (memoE?.sello === sello) return memoE; const obras = todasLasObras();
  const l = S.escuchas.filter((e) => !e.s).map((e) => { const k = obraDe(e); const ka = k.split('|')[0]; return { t: e.t, d: e.d, k, ka, nombre: obras.get(k)?.artista || analizar(e).artista }; });
  return memoE = { sello, l, ritmo: ritmoDe(l), leal: lealtadDe(l), etapas: etapasDe(l), astros: astrosDe(l) };
}
const enlaceE = (k) => { const o = todasLasObras().get(k); return o ? `<a href="${ruta('cancion', k)}">${esc(o.titulo)}</a>` : ''; };
function vPreguntasE() {
  if (Y.i >= 0) { const [, t] = PREGUNTAS_E[Y.i]; return `<section class="bloque pregunta-e"><small>${Y.i + 1} de ${PREGUNTAS_E.length}</small><h2>${t}</h2><div class="escala" role="group" aria-label="Tu respuesta">${RESP.map((x, i) => `<button type="button" data-a="e-responde" data-i="${i + 1}" aria-pressed="${Y.r[Y.i] === i + 1}">${x}</button>`).join('')}</div>${boton('e-atras', Y.i ? 'Anterior' : 'Dejarlo para después', { clase: 'leve' })}</section>`; }
  if (Y.r.filter(Boolean).length === PREGUNTAS_E.length) { const p = puntajeE(Y.r); const [e] = p[0]; const empate = p[0][1] - p[1][1] <= 1; const c = cuentas(); const oye = e === 'pensar' ? `Tus datos: ${plural([...todasLasObras().values()].filter((o) => o.versiones.length > 1).length, 'canción oída en más de una versión', 'canciones oídas en más de una versión')}.` : e === 'fondo' ? `Tus datos: la mitad de tus ratos de música pasa de ${plural(Math.max(1, Math.round(c.ritmo.rato)), 'minuto', 'minutos')}, y el más largo duró ${num(Math.round(c.ritmo.largo / 6) / 10)} horas.` : c.leal.maximo ? `Tus datos: un día pusiste ${enlaceE(c.leal.maximo.k)} ${veces(c.leal.maximo.n)}.` : '';
    return `<section class="bloque"><h2>Para qué usas la música</h2>${barras(p.map(([k, n]) => ({ t: EJES[k][0], n })), { titulo: 'De 3 a 15 puntos' })}<p>${empate ? `Entre dos: ${enMedio(EJES[p[0][0]][0])} y ${enMedio(EJES[p[1][0]][0])}.` : EJES[e][1]}</p><p>${oye}</p>${boton('e-empezar', 'Responder otra vez', { clase: 'leve' })}${sabias('la gente usa la música para regular lo que siente, para pensar en ella y como compañía. Lo describieron Tomas Chamorro-Premuzic y Adrian Furnham en 2007.', 'el mismo tema puede servir a los tres usos en un solo día. Por eso esto dice para qué la usas, no cómo eres. No es un examen ni un diagnóstico.')}</section>`; }
  return `<section class="bloque"><h2>Para qué usas la música</h2><p>Nueve frases y una respuesta corta para cada una. Lo que marques no sale de este dispositivo.</p>${boton('e-empezar', 'Empezar', { clase: 'principal' })}</section>`;
}
export function vEspejo() {
  const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>El espejo</h1></header>`; if (!Y) { cargarEspejo().then(() => { if (location.hash.startsWith('#/espejo')) P_E.pintar(); }); return `${cab}<p class="nota">Abriendo…</p>`; }
  if (S.escuchas.length < 60) return `${cab}<section class="vacio"><cara-de quien="compas"></cara-de><h2>Falta un poco</h2><p>Con ${plural(60 - S.escuchas.length, 'escucha más', 'escuchas más')} ya hay algo que mostrar.</p><a class="btn" href="#/puentes">Traer mi historial</a></section>${vPreguntasE()}`;
  const { l, ritmo: r, leal: q, etapas, astros: a } = cuentas(); const pico = r.partes.indexOf(Math.max(...r.partes)); const mas = r.porDia[1] > r.porDia[0]; const razon = Math.max(...r.porDia) / (Math.min(...r.porDia) || 1);
  const idea = IDEAS[huella(String(claveDia(Date.now()))) % IDEAS.length]; const ed = Y.nacio ? edadesDe(todasLasObras(), S.catalogo, Y.nacio) : null; const joven = ed && ed.tramos.filter(([e]) => e >= 10 && e < 25).reduce((s, [, n]) => s + n, 0); const antes = ed && ed.tramos.filter(([e]) => e < 0).reduce((s, [, n]) => s + n, 0);
  const lunaMax = a.porDia.indexOf(Math.max(...a.porDia)); const media = a.porDia.reduce((s, x) => s + x, 0) / 4 || 1; const difiere = Math.round((a.porDia[lunaMax] / media - 1) * 100);
  return `${cab}<p class="entrada">Esto muestra tus costumbres al oír. No dice quién eres.</p>
  <section class="bloque"><h2>Tu hora es la ${enMedio(NOMBRE_PARTE[pico])}</h2><p>Ahí pasa el ${porciento(r.partes[pico] / l.length)} de lo que oyes. ${r.dias[0] > 9 && r.dias[1] > 3 ? (razon > 1.15 ? `${mas ? 'El fin de semana' : 'Entre semana'} pones ${porciento(razon - 1)} más canciones por día.` : 'El fin de semana oyes casi igual que entre semana.') : ''}</p>${barras(NOMBRE_PARTE.map((t, i) => ({ t, n: r.partes[i] })), { titulo: 'Escuchas por momento del día', color: (x) => (x.t === NOMBRE_PARTE[pico] ? 'f-original' : 'neutra') })}</section>
  <section class="bloque"><h2>${q.nuevo === null ? 'Lo nuevo y lo de siempre' : q.nuevo > 0.5 ? 'Buscas más de lo que repites' : q.nuevo > 0.25 ? 'Repites, pero dejas entrar' : 'Vuelves a lo tuyo'}</h2><p>${q.nuevo === null ? 'Hace falta más de un mes de historia para saberlo.' : `${porciento(q.nuevo)} de lo que oyes son canciones que conociste hace menos de un mes.`}${q.media ? ` Una canción que te atrapa da la mitad de sus escuchas en ${plural(q.media, 'día', 'días')}.` : ''}${q.maximo ? ` Tu mayor antojo: ${enlaceE(q.maximo.k)}, ${veces(q.maximo.n)} en un día.` : ''}</p>${q.vuelven.length ? `<h3>Se fueron y volvieron</h3><ul class="lista">${q.vuelven.slice(0, 3).map((x) => { const o = todasLasObras().get(x.k); return o ? `<li class="fila"><a href="${ruta('cancion', x.k)}">${portada(x.k, arteObra(x.k))}<span class="txt"><strong>${esc(o.titulo)}</strong><small>Volvió después de ${x.dias > 730 ? `${Math.floor(x.dias / 365)} años` : `${Math.round(x.dias / 30)} meses`}</small></span></a></li>` : ''; }).join('')}</ul>` : ''}${sabias('algo gusta más cuando ya se ha oído. Robert Zajonc lo midió en 1968.', 'el gusto sube y luego baja, como una loma: Daniel Berlyne lo describió en 1971. Una canción sencilla se gasta antes que una con más capas.')}</section>
  ${etapas.length ? `<section class="bloque"><h2>${plural(etapas.length, 'etapa', 'etapas')}</h2><p>Los cortes salen de tus artistas: donde cambian casi todos, empieza otra.</p><ol class="etapas">${etapas.map((e, i) => `<li style="--w:${Math.max(6, (e.n / l.length) * 100).toFixed(1)}%" class="et${i % 4}"><b>${e.quienes.map((x) => `<a href="${ruta('artista', x.k)}">${esc(x.nombre)}</a>`).join(', ')}</b><small>${mesE(e.a)}${e.z > e.a ? ` a ${mesE(e.z)}` : ''}, ${plural(e.n, 'escucha', 'escuchas')}</small></li>`).join('')}</ol></section>` : ''}
  <section class="bloque"><h2>La música de tus años</h2>${ed ? (ed.canciones >= 15 ? `<p>${porciento(joven / ed.n)} de lo que oyes salió cuando tenías entre 10 y 24 años${antes ? `, y ${porciento(antes / ed.n)} salió antes de que nacieras` : ''}.</p>${barras(ed.tramos.map(([e, n]) => ({ t: e < 0 ? `${-e - 5 || 0} a ${-e} antes` : `${e} a ${e + 4} años`, n, e })), { titulo: 'Qué edad tenías cuando salió', color: (x) => (x.e >= 10 && x.e < 25 ? 'f-original' : 'neutra') })}` : `<p>Todavía hay ${plural(ed.canciones, 'canción con año conocido', 'canciones con año conocido')}. Con 15 aparece la cuenta.</p>`) : '<p>Con el año en que naciste se puede ver si oyes la música de tu juventud, la de ahora o la de tus papás.</p>'}<form data-f="nacio" class="enlinea"><label class="oculto" for="nacio">Año en que naciste (opcional)</label><input id="nacio" name="x" type="number" inputmode="numeric" min="1915" max="${new Date().getFullYear() - 13}" placeholder="Año en que naciste" value="${Y.nacio || ''}" required><button>${Y.nacio ? 'Cambiar' : 'Ver'}</button></form><p class="nota">Queda solo en este dispositivo. No entra a tus copias.</p>${Y.nacio ? boton('e-sin-anio', 'Quitar el año', { clase: 'leve' }) : ''}${sabias('la música de la adolescencia se queda pegada toda la vida.', 'también se pega la que oían tus papás de jóvenes, aunque no habías nacido. Carol Krumhansl y Justin Zupnick lo encontraron en 2013.')}</section>
  ${vPreguntasE()}
  <section class="bloque"><h2>Los astros, por jugar</h2><p>${difiere >= 5 ? `Con luna ${enMedio(FASES[lunaMax])} pones ${difiere} % más canciones que tu promedio. ` : 'La luna no te mueve el dial: oyes parecido en todas sus fases. '}${a.llena?.[1] >= 3 && enlaceE(a.llena[0]) ? `Tu canción de luna llena es ${enlaceE(a.llena[0])}.` : ''}</p>${columnas(a.porDia.map((x) => Math.round(x * 10) / 10), FASES.map((f) => `Luna ${enMedio(f)}`), { titulo: 'Escuchas por día de cada fase', unidad: 'al día', cortas: FASES })}<ul class="signos">${a.signos.filter(([, m]) => m[1] >= 2 && enlaceE(m[0])).map(([s, m]) => `<li><small>Sol en ${s}</small>${enlaceE(m[0])}</li>`).join('')}</ul>${sabias('la luna llena tiene fama de alterar a la gente.', 'cuando se mide, no aparece. Y Shawn Carlson publicó en Nature, en 1985, una prueba a ciegas en la que los astrólogos no acertaron más que el azar. Aquí las diferencias son casualidades tuyas, y por eso divierten.')}</section>
  <section class="bloque"><h2>${idea[0]}</h2><p><b>Lo conocido:</b> ${idea[1]}</p><p><b>Lo poco conocido:</b> ${idea[2]}</p></section>`;
}
let P_E = { pintar() {} };
export function accionesEspejo({ pintar }) {
  P_E = { pintar }; const ir = () => { pintar(); document.querySelector('.pregunta-e')?.scrollIntoView({ block: 'center' }); };
  return { 'e-empezar': () => { Y.r = []; Y.i = 0; ir(); }, 'e-atras': () => { Y.i--; ir(); }, 'e-responde': (d) => { Y.r[Y.i] = +d.i; if (++Y.i >= PREGUNTAS_E.length) { Y.i = -1; guardarE(); pintar(); } else ir(); }, 'e-sin-anio': () => { Y.nacio = 0; guardarE(); pintar(); } };
}
export const ponerNacio = (x) => { const a = Math.round(+x); if (a >= 1900 && a <= new Date().getFullYear() - 13) { Y.nacio = a; guardarE(); return true; } return false; };
