// Hablarle a la app y que conteste. En Android oye el reconocedor del celular (sin internet si lo tiene); en la web, el del navegador.
import { $, ES_ANDROID, IDIOMA, esc, espera } from './base.js';
import { GA, callarG, decirG } from './garganta.js';
import { S } from './estado.js';
import { llave } from './identidad.js';
import { rige } from './acceso.js';
import { boton } from './vistas.js';

/** Qué se puede decir. Cada idioma pone sus propias maneras, separadas por comas; la primera es la que se enseña. */
export const DICHOS = {
  pausa: 'pausa, para la música, detente, para, silencio, quita eso', sigue: 'sigue, dale play, continúa, reanuda, reproducir, play', siguiente: 'siguiente, la siguiente, otra canción, cambia la canción, pasa la canción, otra', anterior: 'anterior, la anterior, la de antes, devuélvete, atrás la canción',
  sube: 'más volumen, sube el volumen, súbele, más duro, más alto', baja: 'menos volumen, baja el volumen, bájale, más pasito, más bajo', que: 'qué suena, qué canción es, cómo se llama, quién canta, qué es eso', gusta: 'me gusta, me gusta esta canción, guárdala, ponla en favoritas',
  favoritas: 'pon mis favoritas, mis favoritas, favoritas, lo que me gusta', azar: 'sorpréndeme, pon algo, pon música, cualquier cosa, lo que sea', radio: 'pon la radio, la radio, radio, pon una emisora', letra: 'muéstrame la letra, la letra, letra', escena: 'abre una escena, escenas, escena', facil: 'modo fácil, abre el modo fácil', dormir: 'apágate en media hora, apaga la música en media hora, me voy a dormir', ayuda: 'qué puedo decir, ayuda, ayúdame',
  carro: 'modo carro, voy manejando, voy en el carro',
  barrio: 'algo nuevo, música nueva, algo que no haya oído, recomiéndame algo, otro barrio',
  jam: 'abre un jam, un jam, jam, con mis amigos', corrido: 'mezcla sola, mezcla las canciones, dj automático, mezclar solo',
  dj: 'modo dj, abre el modo dj, quiero mezclar', estudio: 'abre el estudio, el estudio, hacer una canción', cine: 'pon el cine, modo cine, cine', fila: 'lo que sigue, qué sigue, muéstrame la cola', maestro: 'míster music, mister music, guíame', locutor: 'pon el locutor, el locutor, locutor', programa: 'mi programa, pon mi programa, empieza mi programa',
};
const PIDE_EMISORA = 'pon la emisora, la emisora, emisora, sintoniza, pon la radio de, radio de'; const PIDE_CANCION = 'quiero oír, quiero escuchar, pon la canción, pon algo de, pon música de, ponme, pon, toca, reproduce, busca, canción';
const SOBRAN = new Set(llave('de, del, la, el, los, las, por, con, canción').split(' '));
const CORTESIAS = 'por favor, porfa, oye, hola, gracias';
const dichos = (t) => t.split(',').map(llave).filter(Boolean); const porLargo = (l) => l.sort((a, b) => b.length - a.length);
/** De lo que se oyó a lo que hay que hacer: { a, q }. Pura. */
export function entender(texto) {
  let k = llave(texto); for (const c of dichos(CORTESIAS)) k = ` ${k} `.replace(` ${c} `, ' ').trim(); if (!k) return null; const todas = Object.entries(DICHOS).flatMap(([a, t]) => dichos(t).map((d) => [a, d])); const exacta = todas.find(([, d]) => d === k); if (exacta) return { a: exacta[0] };
  const tras = (t) => { const p = porLargo(dichos(t)).find((d) => k.startsWith(`${d} `)); return p && k.slice(p.length + 1).trim(); };
  let q = tras(PIDE_EMISORA); if (q) return { a: 'emisora', q }; q = tras(PIDE_CANCION); if (q) return { a: 'pon', q };
  // «por favor pausa la música»: la frase conocida más larga que venga adentro, si lo dicho es corto.
  if (k.split(' ').length <= 6) { const h = todas.filter(([, d]) => ` ${k} `.includes(` ${d} `)).sort((a, b) => b[1].length - a[1].length)[0]; if (h && h[1].length >= k.length * 0.4) return { a: h[0] }; }
  return { a: 'pon', q: k };
}
/** Las palabras que sirven para buscar: «shape of you de ed sheeran» sin el «de». */
export const sinSobras = (q) => q.split(' ').filter((x) => !SOBRAN.has(x)).join(' ') || q;

const Oidor = typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null;
export const HAY_OIDOR = ES_ANDROID || !!Oidor;
const LENGUA = () => { const mia = navigator.language || ''; return mia.slice(0, 2) === 'es-CO'.slice(0, 2) ? mia : 'es-CO'; };
let boca = null; let alTerminar = null;
const acabo = () => { const f = alTerminar; alTerminar = null; f?.(); };
/** La voz para este idioma. Primero las que hablan en el equipo: las demás mandan el texto a un servidor. Pura. */
export function vozDe(voces, lengua, otra = false) { const l = lengua.slice(0, 2).toLowerCase(); const nota = (v) => (v.localService ? 8 : 0) + (v.lang.replace('_', '-').toLowerCase() === lengua.toLowerCase() ? 4 : 0) + (/natural|premium|enhanced|mejorad/i.test(v.name) ? 3 : 0) + (v.default ? 1 : 0); const b = voces.filter((v) => v.lang.slice(0, 2).toLowerCase() === l).sort((a, z) => nota(z) - nota(a)); return (otra && b[1]?.localService ? b[1] : b[0]) || null; }
/** Dice algo en voz alta. Se resuelve al terminar, para devolver la música. */
export async function decirVoz(t, { vel = 1, tono = 1, otra = false, receta = null } = {}) {
  if (receta && GA.estado === 'lista') {
    acabo(); callarG(); let arranco = false; let seguir = null; const tarde = new Promise((ok) => { setTimeout(() => { if (!arranco) ok('tarde'); }, 6000); }); if (ES_ANDROID) window.LMAndroid.orden('{"o":"voz-foco","si":true}');
    const r = await Promise.race([decirG(t, receta, { vel, alEmpezar: () => { arranco = true; } }).catch(() => 'tarde'), tarde, new Promise((ok) => { seguir = ok; alTerminar = () => ok(false); })]); seguir(); if (ES_ANDROID) window.LMAndroid.orden('{"o":"voz-foco","si":false}'); if (r !== 'tarde') { alTerminar = null; return; } callarG();
  }
  return new Promise((ok) => {
    acabo(); let ya = false; const fin = () => { if (!ya) { ya = true; ok(); } }; alTerminar = fin; setTimeout(fin, 3000 + t.length * 110);
    if (ES_ANDROID) return window.LMAndroid.orden(JSON.stringify({ o: 'di', t, l: LENGUA(), vel, tono })); if (!window.speechSynthesis) return fin();
    speechSynthesis.cancel(); boca = new SpeechSynthesisUtterance(t); boca.lang = LENGUA(); boca.rate = vel; boca.pitch = tono; const v = vozDe(speechSynthesis.getVoices(), LENGUA(), otra); if (v) boca.voice = v; boca.onend = boca.onerror = acabo; speechSynthesis.speak(boca);
  });
}
export const terminoVoz = acabo;
export function noVoz() { callarG(); acabo(); if (ES_ANDROID) window.LMAndroid.orden('{"o":"no-voz"}'); else { window.speechSynthesis?.cancel(); try { oyente?.abort(); } catch { /* ya no oía */ } } oyente = null; }

let oyente = null; let HOGAR = null; let sonaba = false; let turnoVoz = 0;
const PEROS = { permiso: 'Falta el permiso del micrófono.', nada: 'No se oyó nada. Acércate un poco y prueba otra vez.', red: 'El reconocedor de voz necesita internet y no hay conexión.', idioma: 'El reconocedor de este equipo no tiene tu idioma.', falla: 'El reconocedor de voz no respondió.' };
export const guiaVoz = () => `<ul class="dichos">${['pausa', 'siguiente', 'que', 'sube', 'gusta', 'favoritas', 'radio', 'azar', 'dormir'].map((k) => `<li>«${esc(DICHOS[k].split(',')[0])}»</li>`).join('')}<li>${esc('«Pon» y el nombre de una canción o de un artista')}</li><li>${esc('«La emisora» y su nombre')}</li></ul>`;
const cajaVoz = () => `<p id="oye" class="oye" role="status">${HAY_OIDOR ? 'Te escucho…' : 'Este navegador no sabe oír. Escribe lo que quieres.'}</p><p class="acciones">${HAY_OIDOR ? boton('hablar-otra', 'Otra vez', { clase: 'principal' }) : ''}</p>
  <form data-f="orden" class="enlinea"><input name="x" aria-label="Escribe la orden" placeholder="O escríbela" autocomplete="off" maxlength="120"><button>Hacer</button></form><h3>Qué puedes decir</h3>${guiaVoz()}
  <p class="nota" id="oye-donde">${ES_ANDROID ? 'Oye el reconocedor de voz de tu celular. Like Music no guarda tu voz.' : 'Oye el reconocedor de tu navegador; algunos, como Chrome, mandan el sonido a su servicio. Like Music no lo guarda.'}</p>`;
const rotuloVoz = (t, clase = '') => { const n = $('#oye'); if (n) { n.textContent = t; n.classList.toggle('oyendo', !!clase); } };
/** Mientras se habla la música espera: si no, el micrófono la oye a ella. */
const pararMusica = () => { const f = HOGAR.foco(); if (f?.suena) { sonaba = true; HOGAR.alternar(); } }; const volverMusica = () => { if (sonaba && !HOGAR.foco()?.suena) HOGAR.alternar(); sonaba = false; };
export function hablarle() { HOGAR.abrirHoja('Háblame', cajaVoz()); escucharVoz(); }
function escucharVoz() {
  if (!HAY_OIDOR) return $('[data-f=orden] input')?.focus(); turnoVoz++; noVoz(); pararMusica(); rotuloVoz('Te escucho…', 'oyendo'); if (S.ajustes.sentir) navigator.vibrate?.(20);
  if (ES_ANDROID) return window.LMAndroid.orden(JSON.stringify({ o: 'oir', l: LENGUA() })); const yo = oyente = new Oidor(); yo.lang = LENGUA(); yo.interimResults = true; let dicho = '';
  yo.onresult = (e) => { if (oyente !== yo) return; dicho = [...e.results].map((r) => r[0].transcript).join(' '); if (e.results[e.results.length - 1].isFinal) { oyente = null; llegoVoz({ e: 'texto', t: dicho }); } else llegoVoz({ e: 'parcial', t: dicho }); };
  yo.onerror = (e) => { if (oyente !== yo) return; oyente = null; llegoVoz({ e: 'mal', m: { 'not-allowed': 'permiso', 'service-not-allowed': 'permiso', 'no-speech': 'nada', network: 'red', 'language-not-supported': 'idioma' }[e.error] || 'falla' }); }; yo.onend = () => { if (oyente === yo) { oyente = null; llegoVoz(dicho ? { e: 'texto', t: dicho } : { e: 'mal', m: 'nada' }); } };
  try { yo.start(); } catch { oyente = null; llegoVoz({ e: 'mal', m: 'falla' }); }
}
/** Lo que va llegando del reconocedor, del celular o del navegador. */
export function llegoVoz(x) {
  if (!$('#oye')) return; if (x.local !== undefined) { const n = $('#oye-donde'); if (n && x.local) n.textContent = 'Tu voz se entiende aquí mismo, sin salir del celular.'; } if (x.e === 'oyendo') return rotuloVoz('Te escucho…', 'oyendo'); if (x.e === 'parcial') return rotuloVoz(x.t, 'oyendo');
  if (x.e === 'mal') { volverMusica(); return rotuloVoz(PEROS[x.m] || PEROS.falla); } if (x.t) cumplir(x.t);
}
async function cumplir(texto) {
  const mio = ++turnoVoz; rotuloVoz(`«${texto}»`); const { a, q } = entender(texto) || {}; if (!a) return volverMusica(); if (a === 'ayuda') { volverMusica(); return rotuloVoz('Esto es lo que puedes decir:'); } await espera(350); if (mio !== turnoVoz) return;
  // Estas órdenes hablan de lo que sonaba antes de abrir el micrófono.
  const antes = sonaba; const hizo = await HOGAR.hacer(a, q, antes); if (hizo.deja) sonaba = false; if (!hizo.abierta) { $('#oye')?.removeAttribute('id'); HOGAR.cerrarHoja(); } if (hizo.t) { HOGAR.avisar(hizo.t); if (rige('habla') && hizo.di) await decirVoz(hizo.t); } volverMusica();
}
export function iniciarVoz(casa) { HOGAR = casa; }
export const accionesVoz = { hablar: hablarle, 'hablar-otra': escucharVoz };
export const ordenEscrita = (d) => { const x = d.x.trim(); if (x) { noVoz(); cumplir(x); } };
/** Al cerrar la hoja se deja de oír y la música sigue. */
export function cerrarVoz() { if (!$('#oye')) return; turnoVoz++; noVoz(); volverMusica(); }
