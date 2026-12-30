// El puente entre las dos apps hermanas, Like Music y Like Book. Es el mismo archivo en las dos: lo que cambie aquí se copia allá.
// En la web viven en el mismo sitio y se hablan por un canal que no sale del navegador. En Android se abren con un enlace propio.
import { ES_ANDROID, WEB } from './base.js';

const SOY_H = /Like-Music/.test(WEB) ? 'musica' : 'libros'; const OTRA_H = SOY_H === 'musica' ? 'libros' : 'musica';
const CASA_H = { musica: 'https://juanfeliperico369-stack.github.io/Like-Music/', libros: 'https://juanfeliperico369-stack.github.io/Libros/' };
/** Lo que se sabe de la otra. suena: { si, ti, ar } o nulo. viva: contestó hace poco. */
export const HERMANA = { suena: null, viva: 0, alCambiar: () => {}, alPedir: () => {} };
let canalH = null; let bajitoH = false;
const decirH = (que, x = {}) => { try { canalH?.postMessage({ de: SOY_H, que, ...x }); } catch { /* el canal se cerró: no hay con quién hablar */ } };
/** Abre el canal y pregunta si la otra está. Solo se oye a la hermana, nunca a uno mismo. */
export function iniciarHermana({ alCambiar, alPedir }) {
  Object.assign(HERMANA, { alCambiar, alPedir }); if (ES_ANDROID || typeof BroadcastChannel === 'undefined') return; try { canalH = new BroadcastChannel('infinite-tree'); } catch { return; }
  try { if (!window.name) window.name = `like-${SOY_H}`; } catch { /* sin nombre, la otra abre una pestaña nueva */ }
  canalH.onmessage = ({ data: d }) => { if (SOY_H === 'musica' && d?.de === 'viaje') { if (['hola', 'alternar', 'sig'].includes(d.que)) alPedir(d.que); return; } /* el juego A Long Journey: mira y maneja lo que suena, nada más */ if (!d || d.de !== OTRA_H || typeof d.que !== 'string') return; if (d.que === 'adios') { HERMANA.viva = 0; HERMANA.suena = null; alCambiar(); return; } HERMANA.viva = Date.now(); if (d.que === 'suena') { const t = (y) => String(y || '').slice(0, 200); HERMANA.suena = d.ti ? { si: !!d.si, ti: t(d.ti), ar: t(d.ar) } : null; alCambiar(); } else alPedir(d.que, d.v); };
  addEventListener('pagehide', () => decirH('adios')); decirH('hola');
}
/** Like Music cuenta lo que suena. */
export const contarH = (si, ti = '', ar = '') => decirH('suena', { si, ti, ar });
export const pedirH = (que, v) => decirH(que, { v });
/** El narrador habla: la música de la otra pestaña baja un poco. Se avisa solo cuando cambia. */
export const bajarH = (si) => { if (si === bajitoH) return; bajitoH = si; decirH('baja', { v: si }); };
export const vivaH = () => !!canalH && !!HERMANA.viva;
/** Abre la hermana en una pantalla suya. Si ya estaba abierta desde aquí, usa la misma pestaña. */
export function abrirHermana(ruta = '') {
  if (ES_ANDROID) { (window.LMAndroid || window.LBAndroid).orden(JSON.stringify({ o: 'hermana', a: ruta })); return; }
  const v = window.open(`${CASA_H[OTRA_H]}${ruta ? `#/${ruta}` : ''}`, `like-${OTRA_H}`); try { v?.focus(); } catch { /* el navegador decide */ }
}

/** Tres clásicos por sentimiento: llave del catálogo de Like Book y cómo se nombra. */
export const LIBROS_S = {
  alegria: 'lazarillo=Lazarillo de Tormes|entremeses=Los entremeses, de Cervantes|mendo=La venganza de don Mendo, de Muñoz Seca', euforia: 'tesoro=La isla del tesoro, de Stevenson|anacronopete=El anacronópete, de Enrique Gaspar|odisea=La Odisea, de Homero',
  ternura: 'perez=Ratón Pérez, de Luis Coloma|navidad=La Navidad en las montañas, de Altamirano|pepita=Pepita Jiménez, de Juan Valera', deseo: 'primavera=Sonata de primavera, de Valle-Inclán|azul=Azul…, de Rubén Darío|amorpb=Cuentos de amor, de Emilia Pardo Bazán',
  nostalgia: 'maria=María, de Jorge Isaacs|sombra=Don Segundo Sombra, de Güiraldes|castilla=Campos de Castilla, de Machado', tristeza: 'marianela=Marianela, de Galdós|manrique=Coplas por la muerte de su padre, de Manrique|sar=En las orillas del Sar, de Rosalía de Castro',
  rabia: 'matadero=El matadero, de Echeverría|fierro=El gaucho Martín Fierro, de José Hernández|ovejuna=Fuente Ovejuna, de Lope de Vega', miedo: 'poe=Cuentos de Poe|obrasb=Rimas y leyendas, de Bécquer|extranas=Las fuerzas extrañas, de Lugones',
  esperanza: 'edad=La Edad de Oro, de José Martí|cantos=Cantos de vida y esperanza, de Rubén Darío|zarco=El Zarco, de Altamirano', orgullo: 'quijote=Don Quijote de la Mancha, de Cervantes|trafalgar=Trafalgar, de Galdós|cajal=Reglas y consejos, de Ramón y Cajal',
  calma: 'versos=Versos sencillos, de José Martí|alhambra=Cuentos de la Alhambra, de Irving|selva=Cuentos de la selva, de Quiroga', libertad: 'voragine=La vorágine, de José Eustasio Rivera|ranqueles=Una excursión a los indios ranqueles, de Mansilla|gitano=Romancero gitano, de García Lorca',
};
/** Los libros de un sentimiento, [llave, nombre]. Pura. */
export const librosDeS = (s) => (LIBROS_S[s] || '').split('|').filter(Boolean).map((x) => x.split('='));
/** El sentimiento con que está anotado un clásico; si no está, el ánimo que lleva el capítulo. Pura. */
export const sentirDeLibro = (id, animo = '') => Object.keys(LIBROS_S).find((s) => librosDeS(s).some(([k]) => k === id)) || { tenso: 'miedo', tierno: 'ternura' }[animo] || 'calma';
/** La web abre con la copia guardada y la versión nueva llega por detrás. Si llega recién abierta y todavía no se ha tocado nada, se cambia de una; si no, espera a la próxima vez. */
export function alDiaWeb() {
  const sw = navigator.serviceWorker; const habia = !!sw.controller; let toco = false; for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { toco = true; }, { once: true, capture: true });
  sw.oncontrollerchange = () => { if (habia && !toco && performance.now() < 12000) location.reload(); else { const suyo = window.LM_IDIOMA || window.LB_IDIOMA; if (suyo && !habia) fetch(suyo).catch(() => {}); } }; sw.register('sw.js').catch(() => {});
}
