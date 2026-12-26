// El cine: la canción como una película. Créditos de entrada, capítulos donde la canción cambia, la letra puesta en escena y créditos al final. Va encima de las escenas y sirve con cualquier app.
import { $, esc, fechaLarga, huella, num, sinMover } from './base.js';
import { S, guardarAjustes, todasLasObras } from './estado.js';
import { fichaDe } from './cultura.js';
import { laBase } from './trivia.js';
import { letraVigente, lineaEn, msLetra } from './letra.js';
import { partesDe } from './viaje.js';
import { hayLente } from './lente.js';
import { SIGUE, ideas } from './fila.js';
import { R } from './reproductor.js';
import { ruta, soloIcono, boton } from './vistas.js';

/** Maneras de contarla. Cada una cambia letras, planos y ritmo de los textos. */
export const DIRECCIONES = {
  clasica: { e: 'fogata', n: 'Clásica', d: 'Letras finas y sin prisa, como el cine de los cincuenta.' }, noche: { e: 'viaje', n: 'Nocturna', d: 'Neón, asfalto mojado y la letra encendida.' }, cartel: { e: 'concierto', n: 'De cartel', d: 'Palabras enormes que entran con el golpe.' }, cronica: { e: 'carretera', n: 'Crónica', d: 'Subtítulos y datos a máquina, como un documental.' }, sueno: { e: 'orbita', n: 'Sueño', d: 'Todo flota y se deshace despacio.' },
};
const POR_GENERO = [[/rock|metal|punk|hip.?hop|rap|trap|industrial/i, 'cartel'], [/reguet|dance|house|electr|techno|disco|synth|funk/i, 'noche'], [/bolero|jazz|soul|balad|vals|tango|swing|cl[aá]sic/i, 'clasica'], [/folk|vallenat|cumbia|salsa|protesta|tradicional|country|reggae|son\b/i, 'cronica'], [/ambient|psicod|indie|alternativ|dream|bossa/i, 'sueno']];
/** La dirección que le queda a una canción: por su género y, si no se sabe, siempre la misma para la misma canción. Pura. */
export const direccionDe = (genero, k) => POR_GENERO.find(([r]) => r.test(genero || ''))?.[1] || Object.keys(DIRECCIONES)[huella(k) % 5];
/** El guion: qué texto va en cada momento. partes viene de partesDe; dur en milisegundos. Pura. */
export function guionDe({ ti, ar, anio, genero, autores = [], veces: n = 0, primera = '', sigue = '' }, partes, dur) {
  const l = [{ de: 600, a: 3600, t: 'antes', x: ar }, { de: 4200, a: 9400, t: 'titulo', x: ti }]; const datos = [anio || '', genero || ''].filter(Boolean).join(' · '); if (datos) l.push({ de: 10000, a: 13600, t: 'dato', x: datos }); const lim = dur > 60000 ? dur - 20000 : Infinity;
  const f = partes.map((p) => p.f); const alto = Math.max(...f); const bajo = Math.min(...f); let c = 1; partes.slice(1).forEach((p, i) => { c++; if (p.de < 16000 || p.de > lim - 6000) return; const s = p.f - partes[i].f; const x = p.f >= alto - 0.02 ? 'El estallido' : p.f <= bajo + 0.02 ? 'La calma' : s > 0.05 ? 'Todo sube' : s < -0.05 ? 'Baja la marea' : 'Sigue el camino'; l.push({ de: p.de, a: p.de + 4200, t: 'capitulo', n: c, x, fuerte: p.f >= alto - 0.02 }); });
  if (dur > 60000) { const fin = [[ti, ar], ...(autores.length ? [['La escribieron', autores.slice(0, 4).join(', ')]] : []), ...(n ? [['En la butaca', n === 1 ? 'Tú, por primera vez' : `Tú, ${num(n)} veces`]] : []), ...(primera ? [['Función de estreno', primera]] : []), ...(sigue ? [['Próximamente', sigue]] : [])]; l.push({ de: dur - 17000, a: dur - 400, t: 'creditos', l: fin }); } return l;
}
const ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

let K = null;
export const enCine = () => !!K;
const direccionAhora = (k) => S.ajustes.direcciones?.[k] || direccionDe(fichaDe(laBase(), k)?.genero, k);
/** Cada dirección filma en su lugar. Sin lente (aparatos viejos), se queda en el picó. */
export const escenaCine = (k) => (hayLente() ? DIRECCIONES[direccionAhora(k)].e : 'pico');
/** Lo que se pone encima del lienzo de la escena. */
export function vCine(k) { const d = direccionAhora(k); return `<div class="peli d-${d}" aria-hidden="true"><i class="franja"></i><div class="cuadro-t"></div><p class="sub"></p><i class="franja"></i></div><header class="de-cine">${soloIcono('volver', 'atras', 'Volver')}<span class="aire"></span>${boton('cine-direccion', DIRECCIONES[d].n, { clase: 'leve' })}${soloIcono('cine-fila', 'cola', 'Lo que sigue')}${document.fullscreenEnabled ? soloIcono('cine-pantalla', 'caras', 'Pantalla completa') : ''}</header>`; }
/** Arranca la película para lo que suena. leer() devuelve { ms, dur, suena }. */
export function empezarCine({ k, ti, ar, leer, escena }) { salirCine(); K = { k, ti, ar, leer, escena, raf: 0, va: '', linea: -2, guion: null, dur: -1, pulso: undefined }; const paso = () => { if (!K) return; K.raf = requestAnimationFrame(paso); if (!document.hidden) cuadroCine(); }; paso(); }
export function salirCine() { if (!K) return; cancelAnimationFrame(K.raf); K = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
function rehacer(dur, pulso) {
  const o = todasLasObras().get(K.k); const g = fichaDe(laBase(), K.k); const p = R.cola[R.i + 1]; const sig = SIGUE.l[0] || (p && !S.externa?.sonando ? p : ideas(1, false, K.k)[0]); K.dur = dur; K.pulso = pulso; const partes = pulso ? partesDe(pulso) : dur > 60000 ? [0, 0.22, 0.44, 0.63, 0.82].map((q, i) => ({ de: Math.round(dur * q), f: [0.3, 0.6, 0.45, 0.8, 0.5][i] })) : [{ de: 0, f: 0.5 }];
  K.guion = guionDe({ ti: K.ti, ar: K.ar, anio: g?.anio, genero: g?.genero, autores: g?.autores, veces: o?.n || 0, primera: o?.primera > 0 && o.primera < Infinity ? fechaLarga(o.primera) : '', sigue: sig ? `${sig.ti}${sig.ar ? `, ${sig.ar}` : ''}` : '' }, partes, dur); K.partes = partes;
}
const porPalabras = (x, clase = '') => x.split(/\s+/).map((w, i) => `<span class="${clase}" style="--i:${i}">${esc(w)}</span>`).join(' ');
function cuadroCine() {
  const n = $('.peli'); if (!n) return salirCine(); const { ms, dur } = K.leer(); const pulso = K.escena()?.pulso || null; if (!K.guion || Math.abs(dur - K.dur) > 1500 || pulso !== K.pulso) rehacer(dur, pulso); const g = K.guion.find((x) => ms >= x.de && ms < x.a); const clave = g ? `${g.t}${g.de}` : ''; const caja_ = n.children[1];
  if (clave !== K.va) {
    K.va = clave; const h = !g ? '' : g.t === 'antes' ? `<p class="antes">${esc(g.x)}</p><p class="antes chica">presenta</p>` : g.t === 'titulo' ? `<h2 class="${g.x.length > 18 ? 'largo' : ''}">${porPalabras(g.x)}</h2>` : g.t === 'dato' ? `<p class="dato">${esc(g.x)}</p>` : g.t === 'capitulo' ? `<p class="cap">${ROMANOS[g.n] || g.n}</p><p class="cap-t">${g.x}</p>` : `<div class="rodillo">${g.l.map(([a, b]) => `<p><small>${esc(a)}</small><strong>${esc(b)}</strong></p>`).join('')}<p class="fin">Fin</p></div>`; caja_.innerHTML = h; caja_.className = `cuadro-t ${g ? `t-${g.t}${g.fuerte ? ' fuerte' : ''}` : ''}`; if (g?.t === 'creditos') { const r = caja_.firstChild; r.style.animationDuration = `${(g.a - g.de) / 1000}s`; r.style.animationDelay = `${-(ms - g.de) / 1000}s`; }
  }
  const l = letraVigente(); const sub = n.children[2]; if (!l.lineas || g?.t === 'creditos' || g?.t === 'titulo') { if (K.linea !== -1) { K.linea = -1; sub.textContent = ''; } } else { const i = lineaEn(l.lineas, msLetra(ms) + 60); if (i !== K.linea) { K.linea = i; const x = l.lineas[i]?.x || ''; const parte = K.partes.reduce((a, p) => (p.de <= ms ? p : a), K.partes[0]); const grande = parte.f >= 0.55 && x.split(/\s+/).length <= 7 && !g; sub.className = `sub${grande ? ' grande' : ''}`; const falta = (l.lineas[i + 1]?.t ?? ms + 4000) - ms; sub.style.setProperty('--cada', `${Math.min(0.32, Math.max(0.05, falta / 1000 / (x.split(/\s+/).length + 1)))}s`); sub.innerHTML = x ? porPalabras(x) : ''; } else if (l.lineas[i] && ms - l.lineas[i].t > 9000) sub.textContent = ''; }
  const barra = dur ? Math.min(1, ms / dur) : 0; if (Math.abs(barra - (K.barra || 0)) > 0.002) { K.barra = barra; n.style.setProperty('--va', barra); } if (sinMover()) n.classList.add('quieta-p');
}
export const accionesCine = ({ pintar, avisar, abrirHoja, vFila, otraEscena }) => ({
  'cine-direccion': () => { if (!K) return; const l = Object.keys(DIRECCIONES); const n = $('.peli'); const va = l.find((x) => n.classList.contains(`d-${x}`)); const d = l[(l.indexOf(va) + 1) % l.length]; (S.ajustes.direcciones ||= {})[K.k] = d; guardarAjustes(); avisar(DIRECCIONES[d].d); otraEscena(); $('[data-a=cine-direccion]')?.focus({ preventScroll: true }); },
  'cine-fila': () => abrirHoja('Lo que sigue', vFila()), 'cine-pantalla': () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); }, 'ir-cine': () => { if (K) return pintar(); location.hash = '#/cine'; },
});
