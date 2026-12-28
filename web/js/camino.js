// El camino: qué pantalla está debajo de cuál. Cada pestaña guarda el suyo, y «Volver» sube un paso en él; nunca repite el historial del navegador.
// Todo es puro: recibe un camino y devuelve otro. app.js lo pinta y lo guarda.
export const PESTANAS = ['inicio', 'biblioteca', 'buscar', 'radio', 'metricas'];
/** De qué pestaña cuelga una pantalla cuando se llega de la nada: un enlace, un aviso o la app recién abierta. */
const MADRES = { mando: 'inicio', puentes: 'metricas', leer: 'inicio', temas: 'metricas', siente: 'inicio', trivia: 'inicio', locutor: 'inicio', fiesta: 'inicio', tele: 'metricas', juegos: 'inicio', calma: 'inicio', colores: 'inicio', carro: 'inicio', jam: 'inicio', auto: 'inicio', dj: 'biblioteca', cantar: 'inicio', atril: 'inicio', escuela: 'biblioteca', grabadora: 'biblioteca', tierra: 'metricas', estudio: 'biblioteca', 'mr-music': 'metricas', cine: 'inicio', karaoke: 'inicio', emisoras: 'radio', sono: 'radio', sonido: 'metricas', video: 'inicio', despertar: 'metricas', letra: 'inicio', sonando: 'biblioteca', app: 'inicio', escena: 'biblioteca', deseos: 'biblioteca', mezcla: 'biblioteca', lista: 'biblioteca', 'artista-bib': 'biblioteca', 'album-bib': 'biblioteca', mapa: 'metricas', todas: 'metricas', amigos: 'metricas', resumenes: 'metricas', espejo: 'metricas', cancion: 'metricas', versus: 'metricas', artista: 'metricas', corte: 'metricas', calendario: 'metricas', dia: 'metricas', galeria: 'metricas', museo: 'metricas', actos: 'metricas', cuenta: 'metricas', estetica: 'metricas', privacidad: 'metricas', accesible: 'metricas', sentir: 'inicio', facil: 'inicio' };
/** Pantallas de un momento: se ponen encima de la pestaña y no la esperan cuando vuelves a ella. */
const ENCIMA = ['video', 'cine', 'sonando', 'letra', 'karaoke', 'atril', 'escena', 'versus', 'que-suena', 'bienvenida'];
/** Entre estas se cambia de lado, sin apilar: la escena siguiente, el mes anterior, de la letra al karaoke. */
const DE_LADO = { video: 'video', escena: 'escena', calendario: 'mes', dia: 'dia', museo: 'museo', letra: 'voz', karaoke: 'voz' };
const trozosDe = (h) => { const [tipo, ...k] = (h || '').slice(2).split('?')[0].split('/'); return [tipo || 'inicio', k.join('/')]; };
const sitioDe = (h) => trozosDe(h).filter(Boolean).join('/');
const raizDe = (t) => [`#/${t}`]; const ladoDe = (h) => { const [t, k] = trozosDe(h); return t === 'trivia' && k ? 'ronda' : DE_LADO[t]; };
/** Quita lo que estaba encima y todo lo que se abrió desde ahí. */
export const sinEncima = (pila, tipos = ENCIMA) => { const i = pila.findIndex((h, n) => n && tipos.includes(trozosDe(h)[0])); return i < 0 ? pila : pila.slice(0, i); };
export const cimaDe = (c) => c.h[c.t].at(-1);
export function caminoDe(h) { const [tipo] = trozosDe(h); const s = sitioDe(h); const raiz = PESTANAS.includes(tipo); const t = raiz ? tipo : MADRES[tipo] || 'inicio'; return { t, v: '', h: { ...Object.fromEntries(PESTANAS.map((x) => [x, raizDe(x)])), [t]: raiz ? raizDe(t) : [`#/${t}`, h || `#/${s}`] } }; }
/** Un camino guardado que ya no sirve se descarta entero. */
export const caminoSano = (c) => (c && PESTANAS.includes(c.t) && PESTANAS.every((t) => Array.isArray(c.h?.[t]) && c.h[t][0] === `#/${t}` && c.h[t].every((h) => typeof h === 'string' && h.startsWith('#/'))) ? { t: c.t, v: PESTANAS.includes(c.v) ? c.v : '', h: c.h } : null);
const pasoA = (c, t, pila, v = c.v) => ({ t, v, h: { ...c.h, [t]: pila } });
/** Abrir una pantalla. barra: se tocó la pestaña de abajo. Devuelve { c, modo }; el modo dice cómo se mueve la pantalla. */
export function irEn(c, h, barra = false) {
  const [tipo] = trozosDe(h); const s = sitioDe(h); const pila = c.h[c.t];
  if (PESTANAS.includes(s)) {
    if (tipo === c.t) { if (pila.length < 2) return { c, modo: 'arriba' }; const limpia = barra ? sinEncima(pila) : pila; return { c: pasoA(c, c.t, limpia.length < pila.length ? limpia : raizDe(c.t)), modo: 'vuelve' }; }
    return barra ? { c: pasoA(c, tipo, sinEncima(c.h[tipo]), ''), modo: 'pestana' } : { c: pasoA(c, tipo, raizDe(tipo), c.t), modo: 'pestana' };
  }
  const i = pila.findLastIndex((x) => sitioDe(x) === s); if (i >= 0) return { c: pasoA(c, c.t, [...pila.slice(0, i), h]), modo: i === pila.length - 1 ? 'mismo' : 'vuelve' };
  const lado = ladoDe(h); if (lado && lado === ladoDe(pila.at(-1))) return { c: pasoA(c, c.t, [...pila.slice(0, -1), h]), modo: 'cambia' };
  return { c: pasoA(c, c.t, pila.length < 30 ? [...pila, h] : [pila[0], ...pila.slice(2), h]), modo: ENCIMA.includes(tipo) ? 'sube' : 'entra' };
}
/** Volver: un paso atrás en la pestaña; en su comienzo, a la pestaña desde donde te trajo un enlace o a Inicio. En Inicio ya no hay a dónde: null. */
export function atrasEn(c) {
  const pila = c.h[c.t]; if (pila.length > 1) return { c: pasoA(c, c.t, pila.slice(0, -1)), modo: ENCIMA.includes(trozosDe(pila.at(-1))[0]) ? 'baja' : 'vuelve' };
  if (c.v && c.v !== c.t) return { c: { ...c, t: c.v, v: '' }, modo: 'pestana' }; return c.t === 'inicio' ? null : { c: pasoA(c, 'inicio', sinEncima(c.h.inicio), ''), modo: 'pestana' };
}
