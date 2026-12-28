// El locutor: una voz que presenta lo que suene, venga de tus archivos, de otra página, de otra app o de la radio. Habla en los huecos y termina antes de que entre quien canta.
import { $, ES_ANDROID, IDIOMA, esc, espera, num } from './base.js';
import { GA, RECETAS, estadoG, hablaG, pesoG, adelantarG, alcanzaG, animada, bajarGarganta, borrarGarganta, iniciarGarganta, recetaDe, codigoVoz, leerCodigoVoz } from './garganta.js';
import { S, guardarAjustes, pistasDe, todasLasObras } from './estado.js';
import { analizar } from './identidad.js';
import { azarDe, datosDe, fichaDe } from './cultura.js';
import { actual, agachar } from './reproductor.js';
import { ajusteFusion, sabeDe } from './fusion.js';
import { enFoco, mandoExterno, posFoco } from './puentes.js';
import { sentidoDe } from './sentimiento.js';
import { horarioLetra, letraVigente, msLetra } from './letra.js';
import { laBase } from './trivia.js';
import { parecidasA } from './fila.js';
import { hayToca, mezclaDe } from './toca.js';
import { decirVoz, noVoz } from './voz.js';
import { boton, soloIcono } from './vistas.js';

/** Quién habla: nombre, cómo es, velocidad y tono de la voz del equipo, cuántos datos cuenta como mucho y su voz propia, si ya se bajó. */
export const LOCUTORES = {
  roble: { n: 'Roble', d: 'Voz gruesa y tranquila. Dice poco, y lo que dice pesa.', vel: 0.9, tono: 0.6, datos: 1, receta: RECETAS.roble, muestra: 'Soy Roble. Tranquilo, que la noche es larga y la música es buena.' },
  noche: { n: 'Media Luz', d: 'Voz de mujer, cercana y sin afán.', vel: 0.88, tono: 0.95, datos: 2, receta: RECETAS.medialuz, muestra: 'Soy Media Luz. Baja la lámpara, respira. Yo te acompaño.' },
  mr: { n: 'Mr Music', d: 'Alegre. Cuenta de dónde salió cada canción.', vel: 1.04, tono: 1.08, datos: 2, receta: { ti: [0, 0, 0.85, 0.15], me: [0, 0.28, 0.12, 0.6], g: 1.06, r: 1.08, b: 1, p: 1.5, t: 0.5, s: 0.9 }, muestra: 'Hola, soy Mr Music. Tú pones las canciones y yo las presento.' },
  cabina: { n: 'Cabina', d: 'Al grano: qué suena y de quién.', vel: 1.12, tono: 0.95, datos: 0, receta: { ...RECETAS.faro, ti: [0, 0, 0.45, 0.55], me: [0, 0.05, 0.4, 0.55], r: 1.12, s: 0.75 }, muestra: 'Cabina al aire. Título, artista y sigue la música.' },
  mia: { n: 'A tu medida', d: 'La armas tú con cinco perillas.', vel: 1, tono: 1, datos: 2, muestra: 'Así sueno. Mueve las perillas hasta que me reconozcas.' },
};
/** Cada cuántas canciones habla. */
export const CADA_L = { poco: 4, normal: 2, siempre: 1 };
/** Voces propias: en los idiomas que las tienen, y no en la vista previa, que no puede bajar nada. */
const PUEDE_G = () => hablaG(IDIOMA) && !window.LM_ENLACE; const conG = () => PUEDE_G() && estadoG(IDIOMA) === 'lista';
export const ajusteLocutor = () => ({ si: false, quien: 'mr', cuanto: 'normal', ritmo: 72, ...(S.ajustes.locutor || {}) });
const vocesMias = () => ajusteLocutor().mias || []; const vozMia = (q) => (String(q).startsWith('mia:') ? vocesMias().find((x) => `mia:${x.id}` === q) : null);
/** Quien habla: uno de la casa o una voz que la persona guardó. */
const quienEs_ = (q) => { const g = vozMia(q); return g ? { ...LOCUTORES.mia, n: g.n, d: 'Voz tuya', medida: g.medida } : LOCUTORES[q] || LOCUTORES.mr; }; const personaje = () => quienEs_(ajusteLocutor().quien);
export const HAY_LOCUTOR = ES_ANDROID || (typeof window !== 'undefined' && !!window.speechSynthesis);

// ---- Las cuentas ----
/** Cuánto demora en decirse un texto. ritmo: milisegundos por letra, medidos en este equipo. Pura. */
export const tardanza = (t, ritmo = 72, vel = 1) => Math.round(350 + (t.length * ritmo) / vel);
/** Desde qué momento caben `dura` milisegundos sin pisar un verso. h: los versos con su hora. Devuelve null si no hay dónde. Pura. */
export function huecoPara(h, desde, dura) {
  const cantado = (h || []).filter((x) => x.p?.length); let t = desde;
  for (const x of cantado) { if (x.t - 300 >= t + dura) return t; t = Math.max(t, (x.fin ?? x.t + 3000) + 250); } return cantado.length && t > desde ? null : t;
}
/** Junta frases, en orden, mientras quepan. La primera va siempre que quepa sola. Pura. */
export function caben(frases, cabe, dura = tardanza) { const r = []; for (const f of frases) if (f && dura([...r, f].join(' ')) <= cabe) r.push(f); else if (!r.length) return ''; return r.join(' '); }
const una = (l, az) => l[Math.floor(az() * l.length)];
const saludo = (h) => (h >= 5 && h < 12 ? 'Buenos días.' : h >= 12 && h < 19 ? 'Buenas tardes.' : 'Buenas noches.');
const nombraL = (x, quien, az) => (!x.ar ? `Suena ${x.ti}.` : quien === 'cabina' ? `${x.ti}. ${x.ar}.` : quien === 'roble' ? una([`Con respeto: ${x.ti}, de ${x.ar}.`, `Oído a esta. ${x.ti}, de ${x.ar}.`, `Esto es ${x.ti}. ${x.ar}.`, `Tranquilo. ${x.ti}, de ${x.ar}.`], az) : una(quien === 'noche' ? [`Quédate con ${x.ti}, de ${x.ar}.`, `Esta es ${x.ti}, de ${x.ar}.`, `Sin afán, ${x.ti}, de ${x.ar}.`] : [`Ahora, ${x.ti}, de ${x.ar}.`, `Con ustedes, ${x.ti}, de ${x.ar}.`, `Llegó ${x.ti}, de ${x.ar}.`, `Súbele: ${x.ti}, de ${x.ar}.`], az));
const RAZONES_L = { abre: 'Abrimos con una de las tuyas.', tuya: 'A esta hora la pones seguido.', olvidada: 'Esta la tenías olvidada.', nueva: 'Esta no la has oído aquí, y se parece a lo tuyo.', raiz: 'Vamos unos años para atrás.', cierre: 'Y para cerrar, la que más has oído.' };
/** Lo que se puede decir de una canción, de lo más propio a lo más general. x: lo que se sabe. Pura. */
export function datosLocutor(x, az) {
  const DIA_L = 864e5; const dias = x.ultima ? (x.ahora - x.ultima) / DIA_L : 0; const tuyo = [];
  if (dias > 365) tuyo.push('Hacía más de un año que no la ponías.'); else if (dias > 60) tuyo.push(`Hacía ${Math.floor(dias / 30)} meses que no la ponías.`);
  if (x.n === 0 && !x.porque) tuyo.push('Es la primera vez que suena aquí.'); if (x.n >= 5) tuyo.push(`La has escuchado ${num(x.n)} veces.`); if (x.gusta) tuyo.push('Está entre tus favoritas.');
  const dj = []; if (x.bpm && x.bpmA && Math.abs(x.bpm - x.bpmA) >= 12) dj.push(x.bpm > x.bpmA ? `Sube el paso: ${num(x.bpm)} golpes por minuto.` : `Baja el paso: ${num(x.bpm)} golpes por minuto.`); else if (x.bpm && x.bpmA && Math.abs(x.bpm - x.bpmA) <= 3) dj.push('Va al mismo paso que la anterior.');
  const epoca = []; if (x.anio) { const d = x.anioA ? x.anio - x.anioA : 0; if (x.anioA && !d) epoca.push(`Las dos son de ${x.anio}.`); else if (Math.abs(d) >= 15) epoca.push(d < 0 ? `Retrocedemos ${Math.abs(d)} años: es de ${x.anio}.` : `Saltamos ${d} años: es de ${x.anio}.`); else epoca.push(`Es de ${x.anio}.`); }
  const resto = [tuyo, x.datos || [], epoca, dj].map((l) => l.length ? una(l, az) : ''); const i = Math.floor(az() * 2); return [...(i ? [resto[1], resto[0]] : [resto[0], resto[1]]), resto[2], resto[3]].filter(Boolean);
}
/** Todo lo que diría, en orden de importancia: { abre, frases }. Pura. */
export function guionLocutor(x, quien, az) {
  const p = LOCUTORES[quien] || LOCUTORES.mr; const van = x.van && x.van % 10 === 0 ? `Van ${num(x.van)} canciones seguidas.` : '';
  return [nombraL(x, quien, az), ...(p.datos ? [RAZONES_L[x.porque] || '', van, ...datosLocutor(x, az)].filter(Boolean).slice(0, p.datos) : [])];
}
/** El programa: tus canciones de esta hora, las olvidadas, unas que no conoces y un cierre. Pura. mias: lo escuchado; otras: de dónde salen las nuevas. */
export function armarPrograma({ mias, otras = [], frescas = [], ficha = () => null, az, hora = 12, ahora = Date.now(), n = 14 }) {
  const DIA_L = 864e5; const buenas = mias.filter((o) => o.ti && o.ar && o.n > 0); const porN = [...buenas].sort((a, b) => b.n - a.n); const reina = porN[0]; if (!reina && !otras.length) return [];
  const barajar = (l) => l.map((o, i) => [o, i + az() * 6]).sort((a, b) => a[1] - b[1]).map((x) => x[0]); const oidas = new Set(buenas.map((o) => o.k));
  const tuya = barajar([...buenas].sort((a, b) => (b.horas?.[hora] || 0) * 3 + b.n - (a.horas?.[hora] || 0) * 3 - a.n).slice(0, 30)); const olvidada = barajar(porN.filter((o) => o.n >= 3 && o.ultima && ahora - o.ultima > 60 * DIA_L).slice(0, 24));
  const f = reina && ficha(reina.k); const sin = otras.filter((c) => !oidas.has(c.k)); const nueva = parecidasA(f, reina?.ar || '', sin, az).slice(0, 60); nueva.unshift(...frescas.filter((c) => !oidas.has(c.k))); if (nueva.length < n) nueva.push(...barajar(sin.filter((c) => !nueva.includes(c))).slice(0, n)); const medio = f?.anio || 2005; const raiz = nueva.filter((c) => c.anio && c.anio <= medio - 12); const cajas = { abre: tuya, tuya, olvidada, nueva, raiz, cierre: [reina].filter(Boolean) };
  const PLAN = ['abre', 'tuya', 'nueva', 'olvidada', 'tuya', 'raiz', 'nueva', 'olvidada', 'tuya', 'nueva', 'raiz', 'tuya', 'nueva']; const ya = new Set(reina ? [reina.k] : []); const r = [];
  const sacar = (b) => { const antes = r.at(-1)?.ar; const l = cajas[b].filter((o) => !ya.has(o.k)); const o = l.find((y) => y.ar !== antes) || l[0]; if (o) { ya.add(o.k); r.push({ k: o.k, ti: o.ti, ar: o.ar, b: reina || !['nueva', 'raiz'].includes(b) ? b : '' }); } return !!o; };
  for (const b of PLAN) if (r.length < n - 1 && !sacar(b)) sacar(b === 'abre' ? 'nueva' : 'tuya') || sacar('nueva'); if (reina) r.push({ k: reina.k, ti: reina.ti, ar: reina.ar, b: r.length > 2 ? 'cierre' : 'tuya' }); return r;
}
// ---- En vivo ----
const LO = { key: '', van: 0, previa: null, porque: new Map(), local: false, hablando: 0, ult: 0, dichas: new Set() }; let LX = { avisar() {}, pintar() {}, tipo: () => '', video() {} };
export const iniciarLocutor = (x) => { Object.assign(LX, x); iniciarGarganta(alMoverG, IDIOMA); if (S.ajustes.funde?.voz) { S.ajustes.locutor = { ...ajusteLocutor(), si: true }; S.ajustes.funde.voz = false; guardarAjustes().catch(() => {}); } if (typeof window !== 'undefined') window.speechSynthesis?.getVoices(); };
const recetaMia = () => recetaDe(ajusteLocutor().medida); const vozL = (quien) => { const p = quienEs_(quien); const base = conG() ? (quien === 'mia' ? recetaMia() : p.medida ? recetaDe(p.medida) : p.receta) : null; const sen = base && enFoco() ? sentidoDe(enFoco().k) : null; const receta = sen ? animada(base, sen) : base; return { vel: receta ? 1 : p.vel, tono: p.tono, otra: quien === 'noche', receta }; };
const CALLADO = ['calma', 'trivia', 'karaoke', 'dj', 'estudio', 'que-suena', 'colores', 'versus']; const estorba = () => CALLADO.includes(LX.tipo()) || !!$('#oye');
const DIBUJO = { mia: '<path class="lo-l" d="M12 6v36M24 6v36M36 6v36"/><circle class="lo-a" cx="12" cy="30" r="5"/><circle class="lo-b" cx="24" cy="15" r="5"/><circle class="lo-a" cx="36" cy="26" r="5"/>', cabina: '<rect class="lo-b" x="15" y="4" width="18" height="26" rx="9"/><path class="lo-c" d="M15 13h18v3H15zM15 20h18v3H15z"/><path class="lo-l" d="M9 22v2a15 15 0 0 0 30 0v-2M24 39v6M16 45h16"/>' }; const ROSTRO = { roble: 'roble', noche: 'medialuz', mr: 'mr' };
export const caraLocutor = (x) => { const q = String(x).split(':')[0]; return !DIBUJO[q] ? `<cara-de class="lo-cara" quien="${ROSTRO[q] || 'mr'}"></cara-de>` : `<svg class="lo-cara" viewBox="0 0 48 48" aria-hidden="true">${DIBUJO[q]}</svg>`; };
function mostrar(t, quien) { let n = $('#locutor'); if (!t) return n?.remove(); if (!n) { n = document.createElement('aside'); n.id = 'locutor'; n.setAttribute('aria-label', 'Locutor'); document.body.append(n); } n.innerHTML = `${caraLocutor(quien)}<i class="lo-ondas" aria-hidden="true"><b></b><b></b><b></b><b></b></i><p>${esc(t)}</p>${soloIcono('locutor-calla', 'cerrar', 'Callar')}`; }
/** Baja lo que suene, venga de donde venga, y devuelve cómo dejarlo como estaba. */
function bajarMusica(f) {
  if (f?.tipo !== 'ext') { agachar(true); return () => agachar(false); } if (ES_ANDROID) return () => {}; const e = S.externas.find((x) => x.app === f.app && x.sonando) || S.externa; if (!e) return () => {};
  if (e.baja === 'espera') { mandoExterno('pausar', f.app); return () => { if (S.externa?.app === f.app && !S.externa.sonando) mandoExterno('seguir', f.app); }; }
  mandoExterno('volumen', f.app, { v: 0.25 }); return () => mandoExterno('volumen', f.app, { v: 1 });
}
/** Dice una frase sobre la música. Aprende qué tan rápido habla este equipo. */
async function hablarL(t, quien, f) {
  const mio = ++LO.hablando; const sube = bajarMusica(f); mostrar(t, quien); await espera(260); const t0 = performance.now(); await decirVoz(t, vozL(quien)); const real = performance.now() - t0;
  sube(); if (LO.hablando !== mio) return; mostrar(''); LO.ult = Date.now(); const m = ((real - 350) * vozL(quien).vel) / t.length; if (LO.van > 1 && m > 35 && m < 140) { const a = ajusteLocutor(); S.ajustes.locutor = { ...a, ritmo: Math.round(a.ritmo * 0.6 + m * 0.4) }; guardarAjustes().catch(() => {}); }
}
/** Mr Music dice qué suena, cuando el DJ se lo pide. La música la baja quien llama. */
export async function presentarYa({ ti, ar }) { const az = azarDe(`${ti}${Date.now()}`); const t = nombraL({ ti, ar: corto_(ar) }, 'mr', az); const mio = ++LO.hablando; mostrar(t, 'mr'); await decirVoz(t, vozL('mr')); if (LO.hablando === mio) mostrar(''); }
export function callarLocutor() { if (!$('#locutor')) return; noVoz(); mostrar(''); }
/** Con tres o más artistas se dice solo el primero. */
const corto_ = (ar) => { const l = String(ar || '').split(', '); return l.length > 2 ? l[0] : l.join(', '); };
function loQueSabe(f) {
  const o = todasLasObras().get(f.k); const b = laBase(); const s = f.tipo === 'radio' && !f.cancion ? null : fichaDe(b, f.k); const p = f.tipo === 'local' ? actual() : null; const a = LO.previa || {};
  const l = f.tipo === 'radio' && !f.cancion ? { titulo: f.p.ti, artista: f.p.ar } : analizar({ ti: f.p.ti, ar: f.p.ar, al: f.p.al, f: f.app?.includes('youtube') ? 'youtube' : f.tipo }); return { ti: l.titulo || f.p.ti, ar: corto_(l.artista || f.p.ar), n: o?.n || 0, ultima: o?.ultima || 0, ahora: Date.now(), gusta: !!S.ajustes.gustan[f.k], anio: s?.anio || 0, anioA: a.anio || 0, bpm: p ? Math.round(sabeDe(p.id)?.bpm || 0) : 0, bpmA: a.bpm || 0, datos: s ? datosDe(b, s).filter((d) => !LO.dichas.has(d)) : [], van: LO.van, porque: LO.porque.get(f.k) || '' };
}
/** app.js avisa con cada cambio; aquí se decide si es otra canción y si toca hablar. */
export function pasoLocutor() {
  const c = ajusteLocutor(); const f = enFoco(); if (!c.si || !HAY_LOCUTOR || !f?.suena || !f.p.ti) return; const key = `${f.tipo}|${f.tipo === 'radio' ? `${f.emisora.id}|${f.cancion ? f.k : ''}` : f.k}`; if (key === LO.key) return;
  // La emisora se quedó sin decir qué pone: no es otra canción.
  if (f.tipo === 'radio' && !f.cancion && LO.key.startsWith(`radio|${f.emisora.id}|`)) return; const entra = f.tipo === 'radio' && !LO.key.startsWith(`radio|${f.emisora.id}|`); callarLocutor(); LO.key = key; if (Date.now() - LO.ult > 30 * 60000) { LO.van = 0; LO.dichas.clear(); }
  const cada = LO.porque.has(f.k) && c.cuanto !== 'poco' ? 1 : CADA_L[c.cuanto] || 2; const toca = LO.van % cada === 0 || entra; LO.van++; presentar(f, key, toca, entra).catch(() => {});
}
async function presentar(f, key, toca, entra) {
  const c = ajusteLocutor(); const x = loQueSabe(f); const az = azarDe(`${key}${LO.van}${Date.now()}`); const primera = !LO.ult || Date.now() - LO.ult > 30 * 60000; LO.previa = { anio: x.anio, bpm: x.bpm }; if (!toca) return;
  let frases = guionLocutor(x, c.quien, az); if (entra) { const e = f.emisora; frases = [`Estás en ${e.ti}.`, e.ar ? `Suena desde ${e.ar}.` : '', ...(f.cancion ? frases.slice(0, 1) : [])].filter(Boolean); } if (primera && c.quien !== 'cabina') frases.unshift( saludo(new Date().getHours()));
  // Con voz propia, las frases se generan ya: cuando llegue el momento entran sin demora.
  const receta = vozL(c.quien).receta; if (receta) adelantarG(frases.join(' '), receta);
  // Si el DJ está uniendo dos canciones, habla cuando termine la unión.
  const dura = (t) => tardanza(t, c.ritmo, vozL(c.quien).vel); const corta = primera ? frases[1] : frases[0]; const desde = f.tipo === 'local' && ajusteFusion().si && LO.van > 1 ? ajusteFusion().s * 1000 + 600 : entra ? 1500 : 900; const t0 = performance.now();
  for (;;) {
    await espera(250); if (LO.key !== key || !ajusteLocutor().si) return; const y = enFoco(); if (!y || performance.now() - t0 > 240000) return; if (!y.suena || estorba()) { if (performance.now() - t0 > 60000) return; continue; }
    const ms = y.tipo === 'radio' ? performance.now() - t0 : posFoco(); if (ms < desde) continue; const conLetra = y.tipo !== 'radio' || y.cancion && y.desde; const h = conLetra ? horarioLetra() : null; if (conLetra && !h && letraVigente().espera && ms < desde + 2500) continue;
    const va = conLetra ? msLetra(y.tipo === 'radio' ? undefined : ms) : ms; if (!h && ms > desde + 9000) return; let a = huecoPara(h, va, dura(corta)); if (primera && (a === null || a > va + 12000)) a = va; if (a === null || y.dur && a > y.dur * 0.7) return; if (a > va + 300) continue;
    const sigue = (h || []).find((z) => z.p?.length && z.t > va)?.t ?? (h ? Infinity : va + 9000); const t = caben(frases, Math.min(sigue - va - 300, 14000), dura) || corta; for (const d of x.datos) if (t.includes(d)) LO.dichas.add(d); return hablarL(t, c.quien, y);
  }
}

// ---- El programa ----
const propiasL = () => { const l = []; const ya = new Set(); for (const o of todasLasObras().values()) if (pistasDe(o.k).length && !ya.has(o.k)) { ya.add(o.k); l.push(o.k); } return l; };
const aFicha = (o) => ({ k: o.k, ti: o.titulo, ar: o.artista, n: o.n, ultima: o.ultima, horas: o.horas });
export const hayPrograma = () => HAY_LOCUTOR && !S.ajustes.ejemplo && (S.pistas.length >= 6 || hayToca());
/** Con archivos tuyos suena sin internet y el DJ los une; si no hay, sale de lo que oyes y de nuestra base. */
export function miPrograma(hora = new Date().getHours()) {
  const b = laBase(); const az = azarDe(`programa${Date.now()}`); const ficha = (k) => fichaDe(b, k); const obras = [...todasLasObras().values()]; LO.local = S.pistas.length >= 6;
  if (LO.local) { const con = new Set(propiasL()); const sueltas = [...new Map(S.pistas.map((p) => [`${p.ti}|${p.ar}`, p])).values()]; const mias = obras.filter((o) => con.has(o.k)).map(aFicha); const l = armarPrograma({ mias, otras: LX.sinOir(sueltas).map((o) => ({ ...o, anio: ficha(o.k)?.anio, genero: ficha(o.k)?.genero })), ficha, az, hora }); return l.filter((x) => pistasDe(x.k).length); }
  if (!hayToca()) return []; const mias = obras.map(aFicha); const otras = mezclaDe(b?.canciones || [], () => true, `p${Date.now()}`, 300).map((x) => { const s = ficha(x.k); return { ...x, anio: s?.anio, genero: s?.genero, idioma: s?.idioma, fama: s?.fama }; }); return armarPrograma({ mias, otras, frescas: LX.frescas?.() || [], ficha, az, hora });
}
export const esLocalPrograma = () => LO.local;
/** Deja listo por qué va cada una y enciende la voz. */
export async function anunciarPrograma(l) { LO.porque = new Map(l.map((x) => [x.k, x.b])); LO.van = 0; LO.ult = 0; LO.key = ''; LO.dichas.clear(); S.ajustes.locutor = { ...ajusteLocutor(), si: true }; await guardarAjustes(); }
export const tarjetaPrograma = () => (hayPrograma() ? `<section class="programa"><span class="lo-foto">${caraLocutor(ajusteLocutor().quien)}</span><div><h2>Tu programa</h2><p>Tus canciones, unas olvidadas y otras nuevas, con una voz que las presenta.</p></div>${boton('programa', 'Escuchar', { ic: 'play', clase: 'principal' })}</section>` : '');
let estabaG = ''; function alMoverG() { const n = $('#baja-voces'); if (GA.estado === 'bajando' && estabaG === 'bajando' && n) { n.style.setProperty('--v', GA.va); $('#baja-dice').textContent = `Bajando, ${num(Math.round(GA.va * 100))} %`; return; } if (estabaG === 'bajando' && GA.estado === 'nada') LX.avisar(navigator.onLine ? 'No se pudieron bajar las voces. Prueba otra vez.' : 'Sin conexión no se pueden bajar las voces.'); if (estabaG === 'bajando' && GA.estado === 'lista') { LX.avisar('Listo: ya puedes oírlas.'); hablarL(LOCUTORES.roble.muestra, 'roble', enFoco()); cambiarL({ quien: 'roble' }); } estabaG = GA.estado; if (LX.tipo() === 'locutor') LX.pintar(); }
const PERILLAS = [['quien', 'De hombre', 'De mujer'], ['grave', 'Aguda', 'Gruesa'], ['calma', 'Con afán', 'Sin afán'], ['cerca', 'Lejos', 'Al oído'], ['viva', 'Serena', 'Muy viva']];
/** Las voces: las propias, si se bajaron, y las que trae el equipo. */
function vVoces(c) {
  if (!PUEDE_G()) return '<p class="nota">Al tocarlo lo oyes. La voz es la que trae tu equipo.</p>'; if (GA.estado !== 'lista') return `<div class="voces-g"><h3>Voces hechas para Like Music</h3><p>Roble, gruesa y tranquila; Media Luz, cercana y sin afán; y una que armas tú. Se bajan una vez, unos ${pesoG(IDIOMA)} MB, y después funcionan sin internet.</p>${GA.estado === 'bajando' ? `<div id="baja-voces" class="baja-g" style="--v:${GA.va}"><i></i><span id="baja-dice" role="status">Bajando, ${num(Math.round(GA.va * 100))} %</span></div>` : boton('voces-bajar', 'Bajar las voces', { clase: 'principal' })}</div>`;
  const m = { quien: 50, grave: 50, calma: 50, cerca: 50, viva: 50, ...c.medida }; return `${c.quien === 'mia' ? `<div class="perillas">${PERILLAS.map(([k, a, b]) => `<label><span>${a}</span><input type="range" min="0" max="100" step="5" value="${m[k]}" data-lo="${k}" aria-label="${a} o ${b}"><span>${b}</span></label>`).join('')}</div><p class="acciones">${boton('voz-azar', 'Sorpréndeme', { ic: 'azar' })}</p><p class="enlinea"><input id="voz-nombre" maxlength="24" placeholder="Ponle nombre" aria-label="Nombre de la voz" autocomplete="off">${boton('voz-guardar', 'Guardar esta voz')}</p>` : ''}${vozMia(c.quien) ? `<p class="codigo-v"><small>Su código, para pasarla a Like Book o a otro equipo</small><b>${codigoVoz(vozMia(c.quien).medida)}</b></p><p class="acciones">${boton('voz-copiar', 'Copiar el código')}${boton('voz-cambiar', 'Cambiarla')}${boton('voz-quitar', 'Borrarla', { clase: 'leve' })}</p>` : ''}<details class="nota-v"><summary>Tengo un código de voz</summary><p class="enlinea"><input id="voz-codigo" maxlength="14" placeholder="VOZ-…" aria-label="Código de voz" autocomplete="off" autocapitalize="characters">${boton('voz-traer', 'Traerla')}</p></details><p class="nota">Estas voces se generan en tu equipo: lo que dicen no sale de él.${alcanzaG() ? '' : ' Este equipo va justo para hacerlas; si se demora, habla la voz del sistema.'} ${boton('voces-borrar', 'Quitarlas', { clase: 'leve' })}</p>`;
}
export function vLocutor() {
  const c = ajusteLocutor(); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Locutor</h1></header>`; if (!HAY_LOCUTOR) return `${cab}<div class="vacio"><cara-de quien="onda"></cara-de><h2>Este navegador no trae voz</h2><p>Prueba en Chrome, Edge o Safari, o en la app de Android.</p></div>`;
  return `${cab}<p class="entrada">Una voz que presenta lo que suena, como en la radio, pero con tus canciones.</p>${tarjetaPrograma()}
  <label class="casilla encender"><span><strong>Que hable mientras suena</strong><small>${c.si ? 'Encendido' : 'Apagado'}</small></span><input type="checkbox" data-lo="si" ${c.si ? 'checked' : ''}></label>
  <div class="dos"><section class="bloque"><h2>Quién habla</h2><div class="lo-quien" role="group" aria-label="Quién habla">${Object.entries(LOCUTORES).filter(([k]) => k !== 'mia' || conG()).map(([k, x]) => `<button type="button" data-a="locutor-quien" data-k="${k}" aria-pressed="${c.quien === k}">${caraLocutor(k)}<span><strong>${x.n}</strong><small>${x.d}</small></span></button>`).join('')}${conG() ? vocesMias().map((x) => `<button type="button" data-a="locutor-quien" data-k="mia:${x.id}" aria-pressed="${c.quien === `mia:${x.id}`}">${caraLocutor('mia')}<span><strong>${esc(x.n)}</strong><small>Voz tuya</small></span></button>`).join('') : ''}</div>${vVoces(c)}</section>
  <section class="bloque"><h2>Cuánto habla</h2><div class="periodo" role="group" aria-label="Cuánto habla">${[['poco', 'Poco'], ['normal', 'Cada dos canciones'], ['siempre', 'En todas']].map(([k, t]) => `<button type="button" data-a="locutor-cuanto" data-k="${k}" aria-pressed="${c.cuanto === k}">${t}</button>`).join('')}</div>
  <h3>Dónde acompaña</h3><p>Tus archivos, las canciones de otras páginas y apps, y la radio. Si una emisora no dice qué pone, solo saluda.</p><p class="nota">Spotify no deja bajarle el volumen desde aquí: en la web se detiene un momento y sigue.</p></section></div>
  <section class="bloque"><h2>Cómo lo hace</h2><p>Mira a qué hora entra la voz en la letra y termina de hablar antes. Si la canción empieza cantando, espera un hueco.</p><p class="nota">Lo que casi todos saben: en la radio se habla encima de la introducción. Lo poco conocido: acabar justo antes del primer verso tiene nombre en inglés, «hitting the post», y muchos discos llegaban a las emisoras con los segundos de introducción escritos en la etiqueta.</p></section>
  ${PUEDE_G() ? '<section class="bloque"><h2>De dónde salen las voces</h2><p>No son de nadie. Partimos de un modelo abierto que ya aprendió cómo suena cada letra y mezclamos cuatro identidades: el timbre de unas y la melodía de otras, hasta que salió una voz nueva. Con una canción encendida hablan más vivas; con una triste, más despacio.</p><p class="nota">Lo que casi todos saben: una voz virtual se entrena con horas de alguien leyendo. Lo poco conocido: lo que hace sonar robótica a una voz no es el timbre, es la melodía. Una voz que no sube ni baja cansa aunque pronuncie perfecto. Base: Kitten TTS 2 Nano, de KittenML (Apache 2.0).</p><p class="nota">Cómo se pronuncia cada idioma lo aprendió del Wikcionario (CC BY-SA 4.0), que reúne kaikki.org. En inglés, también de Misaki (Apache 2.0) y del diccionario CMU.</p></section>' : ''}`;
}
const cambiarL = async (x) => { S.ajustes.locutor = { ...ajusteLocutor(), ...x }; await guardarAjustes(); LX.pintar(); };
export async function prenderLocutor(si = !ajusteLocutor().si) { if (!HAY_LOCUTOR) return LX.avisar('Este navegador no trae voz.'); if (!si) callarLocutor(); LO.key = ''; LO.van = 0; await cambiarL({ si }); LX.avisar(si ? 'El locutor te acompaña.' : 'El locutor se fue.'); if (si) pasoLocutor(); }
export const cambioLocutor = (t) => { if (PERILLAS.some(([k]) => k === t.dataset.lo)) { const c = ajusteLocutor(); S.ajustes.locutor = { ...c, medida: { ...c.medida, [t.dataset.lo]: +t.value } }; guardarAjustes(); hablarL(LOCUTORES.mia.muestra, 'mia', enFoco()); return true; } if (t.dataset.lo !== 'si') return false; prenderLocutor(t.checked); return true; };
const sumarVoz = async (medida, nombre) => { const l = vocesMias(); if (l.length >= 12) return LX.avisar('Ya tienes doce voces. Borra una para guardar otra.'); const id = Date.now().toString(36); const n = String(nombre || '').trim().slice(0, 24) || `Mi voz ${l.length + 1}`; await cambiarL({ mias: [...l, { id, n, medida }], quien: `mia:${id}` }); hablarL(`Hola. Soy ${n}.`, `mia:${id}`, enFoco()); };
export const accionesLocutor = {
  'voz-azar': async () => { const m = {}; for (const [k] of PERILLAS) m[k] = Math.round(Math.random() * 20) * 5; m.quien = Math.random() < 0.5 ? Math.round(Math.random() * 5) * 5 : 100 - Math.round(Math.random() * 5) * 5; await cambiarL({ medida: m }); hablarL(LOCUTORES.mia.muestra, 'mia', enFoco()); },
  'voz-guardar': () => sumarVoz({ ...ajusteLocutor().medida }, $('#voz-nombre')?.value), 'voz-traer': () => { const m = leerCodigoVoz($('#voz-codigo')?.value); if (!m) return LX.avisar('Ese código no está completo. Revísalo letra por letra.'); return sumarVoz(m, ''); },
  'voz-copiar': async () => { const g = vozMia(ajusteLocutor().quien); if (!g) return; try { await navigator.clipboard.writeText(codigoVoz(g.medida)); LX.avisar('Código copiado.'); } catch { LX.avisar(codigoVoz(g.medida)); } }, 'voz-cambiar': () => { const g = vozMia(ajusteLocutor().quien); if (g) cambiarL({ medida: { ...g.medida }, quien: 'mia' }); },
  'voz-quitar': async () => { const q = ajusteLocutor().quien; await cambiarL({ mias: vocesMias().filter((x) => `mia:${x.id}` !== q), quien: 'roble' }); LX.avisar('Voz borrada.'); },
  'voces-bajar': () => bajarGarganta(), 'voces-borrar': async () => { await borrarGarganta(); LX.avisar('Voces quitadas. Puedes bajarlas otra vez cuando quieras.'); },
  locutor: () => prenderLocutor(), 'locutor-calla': callarLocutor, 'locutor-cuanto': (d) => cambiarL({ cuanto: d.k }),
  'locutor-quien': async (d) => { await cambiarL({ quien: d.k }); hablarL(personaje().muestra, d.k, enFoco()); },
};
