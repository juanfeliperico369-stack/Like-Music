// El cine: la canción como una película. Créditos de entrada, capítulos donde la canción cambia, la letra puesta en escena y créditos al final. Va encima de las escenas y sirve con cualquier app.
import { $, esc, fechaLarga, huella, num, sinMover } from './base.js';
import { S, guardarAjustes, todasLasObras } from './estado.js';
import { fichaDe } from './cultura.js';
import { laBase } from './trivia.js';
import { horarioLetra, lineaDe, msLetra } from './letra.js';
import { partesDe } from './viaje.js';
import { AHORRO, hayLente } from './lente.js';
import { momentoEn } from './escenas3.js';
import { rige } from './acceso.js';
import { SENTIRES } from './sentimiento.js';
import { sentirAhora } from './emocion.js';
import { VIBRAS, otraToma, ponerVibra, vibraAhora } from './director.js';
import { SIGUE, ideas } from './fila.js';
import { R, actual } from './reproductor.js';
import { ruta, soloIcono, boton } from './vistas.js';

/** Maneras de contarla. Cada una cambia letras, planos y ritmo de los textos. */
export const DIRECCIONES = {
  medida: { e: 'viaje', n: 'A la medida', d: 'La app aprende la canción y escoge lugares, bailes, letras y cambios.' },
  copiloto: { e: 'ciudad', n: 'Copiloto', d: 'Una avenida mojada: los postes pasan en el golpe y la letra es un letrero de neón.' }, vertigo: { e: 'tunel', n: 'Vértigo', d: 'Un aro por golpe y las palabras salen del fondo hacia ti.' }, delirio: { e: 'vitral', n: 'Delirio', d: 'Un rosetón de vidrio que cambia de puntas con cada parte.' },
  clasica: { e: 'fogata', n: 'Clásica', d: 'Letras finas y sin prisa, como el cine de los cincuenta.' }, noche: { e: 'viaje', n: 'Nocturna', d: 'Neón, asfalto mojado y la letra encendida.' }, cartel: { e: 'concierto', n: 'De cartel', d: 'Palabras enormes que entran con el golpe.' }, cronica: { e: 'carretera', n: 'Crónica', d: 'Subtítulos y datos a máquina, como un documental.' }, sueno: { e: 'orbita', n: 'Sueño', d: 'Todo flota y se deshace despacio.' },
};
const POR_GENERO = [[/rock|metal|punk|hip.?hop|rap|trap|industrial/i, 'cartel'], [/house|electr|techno|trance|dubstep|edm|drum/i, 'vertigo'], [/reguet|dance|disco|synth|funk/i, 'noche'], [/psicod|progres|experimental/i, 'delirio'], [/bolero|jazz|soul|balad|vals|tango|swing|cl[aá]sic/i, 'clasica'], [/folk|vallenat|cumbia|salsa|protesta|tradicional|country|reggae|son\b/i, 'cronica'], [/ambient|indie|alternativ|dream|bossa/i, 'sueno']];
/** La dirección que le queda a una canción: por su género y, si no se sabe, siempre la misma para la misma canción. Pura. */
const DE_ANTES = Object.keys(DIRECCIONES).slice(1);
export const direccionDe = (genero, k) => POR_GENERO.find(([r]) => r.test(genero || ''))?.[1] || DE_ANTES[huella(k) % 8];
/** El guion: qué texto va en cada momento. partes viene de partesDe; dur en milisegundos. Pura. */
export function guionDe({ ti, ar, anio, genero, autores = [], veces: n = 0, primera = '', sigue = '' }, partes, dur) {
  const l = [{ de: 600, a: 3600, t: 'antes', x: ar }, { de: 4200, a: 9400, t: 'titulo', x: ti }]; const datos = [anio || '', genero || ''].filter(Boolean).join(' · '); if (datos) l.push({ de: 10000, a: 13600, t: 'dato', x: datos }); const lim = dur > 60000 ? dur - 20000 : Infinity;
  const f = partes.map((p) => p.f); const alto = Math.max(...f); const bajo = Math.min(...f); let c = 1; const ya = new Set(); partes.slice(1).forEach((p, i) => { c++; if (p.de < 16000 || p.de > lim - 6000) return; const s = p.f - partes[i].f; const suyo = SENTIRES[p.s]?.caps[p.f >= alto - 0.02 ? 2 : i === partes.length - 2 ? 4 : p.f <= bajo + 0.02 || s < -0.05 ? 3 : s > 0.05 ? 1 : 0]; const x = suyo && !ya.has(suyo) ? suyo : p.f >= alto - 0.02 ? 'El estallido' : p.f <= bajo + 0.02 ? 'La calma' : s > 0.05 ? 'Todo sube' : s < -0.05 ? 'Baja la marea' : 'Sigue el camino'; ya.add(x); l.push({ de: p.de, a: p.de + 4200, t: 'capitulo', n: c, x, fuerte: p.f >= alto - 0.02 }); });
  if (dur > 60000) { const fin = [[ti, ar], ...(autores.length ? [['La escribieron', autores.slice(0, 4).join(', ')]] : []), ...(n ? [['En la butaca', n === 1 ? 'Tú, por primera vez' : `Tú, ${num(n)} veces`]] : []), ...(primera ? [['Función de estreno', primera]] : []), ...(sigue ? [['Próximamente', sigue]] : [])]; l.push({ de: dur - 17000, a: dur - 400, t: 'creditos', l: fin }); } return l;
}
const ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

let K = null;
export const enCine = () => !!K;
const direccionAhora = (k) => (DIRECCIONES[S.ajustes.direcciones?.[k]] ? S.ajustes.direcciones[k] : 'medida');
export const generoCine = (k) => (k.startsWith('radio|') && actual()?.tags) || fichaDe(laBase(), k)?.genero || '';
/** Los textos se visten como la vibra de la canción. */
const letraCine = (k, x) => { const d = direccionAhora(k); return d === 'medida' ? VIBRAS[vibraAhora(k, x, generoCine(k))].letra : d; };
/** Cuando la app termina de aprender la canción, los textos cambian con ella. */
export function vestirCine(k, x) { const n = $('.peli'); if (!n || !K || K.k !== k) return; n.className = n.className.replace(/\bd-\w+/, `d-${letraCine(k, x)}`); }
/** Cada dirección filma en su lugar. Sin lente (aparatos viejos), se queda en el picó. */
export const escenaCine = (k) => (hayLente() ? DIRECCIONES[direccionAhora(k)].e : 'pico');
/** Lo que se pone encima del lienzo de la escena. */
export function vCine(k) { const d = direccionAhora(k); return `<div class="peli d-${letraCine(k)}" aria-hidden="true" style="--fr:1"><i class="franja"></i><div class="cuadro-t"></div><p class="sub"></p><i class="franja"></i></div><h1 class="oculto">${esc(todasLasObras().get(k)?.titulo || 'Cine')}</h1><header class="de-cine">${soloIcono('volver', 'atras', 'Volver')}<span class="aire"></span>${soloIcono('jugar', 'jugar', 'Jugar con esta canción')}${soloIcono('alcance', 'lupa', 'Buscar en tu música')}${boton('cine-direccion', DIRECCIONES[d].n, { clase: 'leve' })}${d === 'medida' ? soloIcono('cine-toma', 'repetir', 'Otra toma') : ''}${soloIcono('a-tiempo', 'sentir', 'Cuadrar luces y letra')}${soloIcono('cine-fila', 'cola', 'Lo que sigue')}${document.fullscreenEnabled ? soloIcono('cine-pantalla', 'caras', 'Pantalla completa') : ''}</header>`; }
/** Arranca la película para lo que suena. leer() devuelve { ms, dur, suena }. */
export function empezarCine({ k, ti, ar, leer, escena }) { salirCine(); K = { k, ti, ar, leer, escena, raf: 0, t: 0, va: '', linea: -2, guion: null, dur: -1, pulso: undefined, fr: -1, panel: null }; const paso = (t = 0) => { if (!K) return; K.raf = requestAnimationFrame(paso); if (document.hidden || (AHORRO.si && t - K.t < 28)) return; K.t = t; cuadroCine(); }; paso(); }
export function salirCine() { if (!K) return; cancelAnimationFrame(K.raf); K = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
function rehacer(dur, pulso) {
  const o = todasLasObras().get(K.k); const g = fichaDe(laBase(), K.k); const p = R.cola[R.i + 1]; const sig = SIGUE.l[0] || (p && !S.externa?.sonando ? p : ideas(1, false, K.k)[0]); K.dur = dur; K.pulso = pulso; const partes = pulso ? partesDe(pulso) : dur > 60000 ? [0, 0.22, 0.44, 0.63, 0.82].map((q, i) => ({ de: Math.round(dur * q), f: [0.3, 0.6, 0.45, 0.8, 0.5][i] })) : [{ de: 0, f: 0.5 }]; const arco = sentirAhora(K.k)?.arco; if (arco?.length) partes.forEach((p, i) => { if (arco[i]) p.s = arco[i].k; }); K.arco = arco;
  K.guion = guionDe({ ti: K.ti, ar: K.ar, anio: g?.anio, genero: g?.genero, autores: g?.autores, veces: o?.n || 0, primera: o?.primera > 0 && o.primera < Infinity ? fechaLarga(o.primera) : '', sigue: sig ? `${sig.ti}${sig.ar ? `, ${sig.ar}` : ''}` : '' }, partes, dur); K.partes = partes;
}
const porPalabras = (x, clase = '') => x.split(/\s+/).map((w, i) => `<span class="${clase}" style="--i:${i}">${esc(w)}</span>`).join(' ');
const PANTALLA_C = 34; // lo que tarda un cuadro en verse
/** Cuánto se cierran las franjas negras: abiertas mientras suena, cerradas en los títulos, y apretando antes del estallido. Pura. */
export const franjaEn = (tipo, K_) => (tipo === 'antes' || tipo === 'titulo' || tipo === 'creditos' ? 1 : Math.round(K_ * 90) / 100);
function cuadroCine() {
  const n = $('.peli'); if (!n) return salirCine(); const { ms, dur, crudo = ms, suena } = K.leer(); const e = K.escena(); const pulso = e?.pulso || null; if (!K.guion || Math.abs(dur - K.dur) > 1500 || pulso !== K.pulso || (pulso && !K.va && sentirAhora(K.k)?.arco !== K.arco)) rehacer(dur, pulso); const g = K.guion.find((x) => ms >= x.de && ms < x.a); const clave = g ? `${g.t}${g.de}` : ''; const caja_ = n.children[1];
  const enPanel = e?.id === 'concierto'; if (K.panel !== enPanel) { K.panel = enPanel; n.classList.toggle('con-panel', enPanel); }
  if (clave !== K.va) {
    K.va = clave; const h = !g ? '' : g.t === 'antes' ? `<p class="antes">${esc(g.x)}</p><p class="antes chica">presenta</p>` : g.t === 'titulo' ? `<h2 class="${g.x.length > 18 ? 'largo' : ''}">${porPalabras(g.x)}</h2>` : g.t === 'dato' ? `<p class="dato">${esc(g.x)}</p>` : g.t === 'capitulo' ? `<p class="cap">${ROMANOS[g.n] || g.n}</p><p class="cap-t">${g.x}</p>` : `<div class="rodillo">${g.l.map(([a, b]) => `<p><small>${esc(a)}</small><strong>${esc(b)}</strong></p>`).join('')}<p class="fin">Fin</p></div>`; caja_.innerHTML = h; caja_.className = `cuadro-t ${g ? `t-${g.t}${g.fuerte ? ' fuerte' : ''}` : ''}`; if (g?.t === 'creditos') { const r = caja_.firstChild; r.style.animationDuration = `${(g.a - g.de) / 1000}s`; r.style.animationDelay = `${-(ms - g.de) / 1000}s`; }
  }
  const mo = momentoEn(pulso?.momentos, ms); const fr = franjaEn(g?.t, mo.K); if (fr !== K.fr) { K.fr = fr; n.style.setProperty('--fr', fr); }
  // La cámara empuja con cada golpe y retrocede cuando la canción toma aire.
  if (!sinMover() && e && !rige('liso')) { const z = 1 + (suena ? (e.e.golpe || 0) * 0.014 + mo.E * 0.03 + mo.K * 0.07 : 0); if (Math.abs(z - (K.z || 1)) > 0.001) { K.z = z; e.lienzo.style.transform = `scale(${z.toFixed(4)})`; } }
  // La letra, palabra por palabra, cada una cuando la cantan.
  const sub = n.children[2]; const hs = horarioLetra(); const ml = msLetra(crudo) + (suena ? PANTALLA_C : 0); const tapa = !hs || g?.t === 'creditos' || g?.t === 'titulo'; const i = tapa ? -1 : lineaDe(hs, ml); const h = hs?.[i]; const vive = h?.p.length && ml < h.fin + 1700; const id = vive ? i : -1;
  if (id !== K.linea) {
    K.linea = id; K.ya = 0; if (!vive) { sub.classList.add('sale'); K.w = []; } else { const parte = K.partes.reduce((a, p) => (p.de <= ms ? p : a), K.partes[0]); K.grande = parte.f >= 0.55 && h.px.length <= 7 && !(g?.t === 'capitulo' && g.fuerte); sub.className = `sub${K.grande ? ' grande' : ''}`; sub.innerHTML = h.px.map((w) => `<span>${esc(w)}</span>`).join(' '); K.w = [...sub.children]; }
  }
  if (vive) { let ya = 0; while (ya < h.p.length && h.p[ya] <= ml) ya++; if (ya !== K.ya) { K.w.forEach((w, j) => { w.className = j < ya - 1 ? 'ya' : j === ya - 1 ? 'ya va' : ''; if (j === ya - 1) w.style.setProperty('--dura', `${Math.max(120, Math.min(1400, (h.p[ya] ?? h.fin) - h.p[ya - 1]))}ms`); }); K.ya = ya; } }
  // En el concierto, lo que se lee va en la pantalla de la tarima y no encima de quien canta.
  if (e) { const pt = g?.t === 'titulo' ? g.x.split(/\s+/) : g?.t === 'capitulo' && g.fuerte ? g.x.split(/\s+/) : null; const cabe = vive && h.px.length <= 9; e.o.letrero = !enPanel ? null : pt ? { w: pt, ya: Math.min(pt.length, Math.floor((ms - g.de) / 260) + 1) } : cabe ? { w: h.px, ya: K.ya } : null; sub.classList.toggle('en-panel', enPanel && cabe); }
  const barra = dur ? Math.min(1, ms / dur) : 0; if (Math.abs(barra - (K.barra || 0)) > 0.002) { K.barra = barra; n.style.setProperty('--va', barra); } if (sinMover()) n.classList.add('quieta-p');
}
export const accionesCine = ({ pintar, abrirHoja, vFila, otraEscena, avisar }) => ({
  'cine-direccion': () => { if (!K) return; const va = direccionAhora(K.k); const s = sentirAhora(K.k)?.s; abrirHoja('¿Cómo la filmamos?', `${s ? `<p class="nota">Siente <strong>${SENTIRES[s.a].n.toLowerCase()}</strong>. <a href="#/siente">Ver por qué o cambiarlo</a></p>` : ''}${va === 'medida' ? `<h3>La vibra</h3><p class="nota">La app escogió ${VIBRAS[vibraAhora(K.k, K.perfil, generoCine(K.k))].n}. Si escoges otra, aprende tu gusto.</p><ul class="vibras">${Object.entries(VIBRAS).map(([x, y]) => `<li><button type="button" data-a="cine-vibra" data-v="${x}"${x === vibraAhora(K.k, K.perfil, generoCine(K.k)) ? ' aria-pressed="true"' : ''}><strong>${y.n}</strong><small>${y.d}</small></button></li>`).join('')}</ul><h3>O una sola idea</h3>` : ''}<ul class="opciones filmes">${Object.entries(DIRECCIONES).map(([x, y]) => `<li><button type="button" data-a="cine-con" data-d="${x}"${x === va ? ' aria-pressed="true"' : ''}><strong>${y.n}</strong><small>${y.d}</small></button></li>`).join('')}</ul>`); },
  'cine-toma': () => { if (!K) return; otraToma(K.k); otraEscena(); avisar('Otra toma: la misma canción por otro camino.'); }, 'cine-vibra': ({ v }) => { $('#hoja').close(); if (!K) return; ponerVibra(K.k, v, generoCine(K.k)); otraEscena(); },
  'cine-con': ({ d }) => { $('#hoja').close(); if (!K || !DIRECCIONES[d]) return; (S.ajustes.direcciones ||= {})[K.k] = d; guardarAjustes(); otraEscena(); $('[data-a=cine-direccion]')?.focus({ preventScroll: true }); },
  'cine-fila': () => abrirHoja('Lo que sigue', vFila()), 'cine-pantalla': () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); }, 'ir-cine': () => { if (K) return pintar(); location.hash = '#/cine'; },
});
