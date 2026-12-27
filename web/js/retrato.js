// El retrato de una canción: qué tan fuerte es de verdad, cuánto contraste tiene y cómo reparte el sonido. Con eso y su género se decide qué retocar.
// Funciones puras. Android hace la misma cuenta en Retrato.java; pruebas/retrato.sh comprueba que den igual.
import { BANDAS } from './perfiles.js';

/** Cómo suele repartirse el sonido en una mezcla pareja, en decibeles por octava. Aproximación propia: los estudios de miles de canciones coinciden en la bajada hacia los agudos. */
const PAREJA = [-8, 0, 0, -2, -4, -6, -9, -12, -16, -25];
/** Cada familia: nombre, en qué se aparta de la mezcla pareja, qué se le acerca y la intención que se respeta. */
export const ESTILOS_F = {
  pop: ['Pop', [0, 1, 0, 0, 0, 0, 0, 1, 1, 1], { voz: 1 }, 'La voz va adelante y el resto la acompaña.'],
  rock: ['Rock', [-4, -1, 1, 1, 1, 1, 1, 1, 0, -1], { golpe: 1 }, 'Las guitarras viven en el medio: se les abre campo y la batería pega.'],
  metal: ['Metal', [-4, 0, 1, 0, -1, 0, 2, 3, 1, 0], { golpe: 1 }, 'El ataque de la púa y del bombo tiene que oírse golpe a golpe.'],
  urbano: ['Urbano', [5, 5, 2, -1, -2, -2, -1, 0, 1, 1], { golpe: 2 }, 'Se mezcla para sentir el bajo en el cuerpo, con la voz seca y cerca.'],
  electronica: ['Electrónica', [4, 4, 1, -1, -1, -1, 0, 1, 2, 3], { golpe: 2, espacio: 2 }, 'Está hecha para una pista: fondo profundo, brillo arriba y mucho espacio.'],
  reggae: ['Reggae', [3, 5, 3, 0, -1, -1, -1, -1, -1, -2], { golpe: 2 }, 'El bajo es la melodía principal. Los agudos quedan atrás a propósito.'],
  tropical: ['Tropical', [-4, -1, 1, 1, 1, 1, 1, 2, 2, 1], { golpe: 1, claridad: 1 }, 'Campana, güiro y metales llevan el baile: se cuida que no se tapen.'],
  regional: ['Regional y folclor', [-6, -3, 0, 1, 2, 2, 1, 0, -1, -2], { voz: 1 }, 'Cuerdas, acordeón y voz, sin graves inventados.'],
  soul: ['Soul y R&B', [1, 3, 2, 1, 0, 0, 0, 0, 0, -1], { voz: 1, golpe: 1 }, 'Bajo redondo y una voz cálida, sin filo.'],
  jazz: ['Jazz y blues', [-4, -1, 1, 2, 1, 0, -1, -2, -3, -4], { espacio: 1 }, 'Se oye el cuarto donde tocaron. No se comprime ni se abrillanta.'],
  voz: ['Balada y canción', [-8, -4, 0, 2, 2, 1, 0, -1, -1, -2], { voz: 2 }, 'Importa lo que dice quien canta.'],
  clasica: ['Clásica', [-6, -4, -1, 1, 2, 0, -2, -5, -8, -10], { espacio: 2 }, 'Lo suave debe quedar suave: aquí el contraste es la música.'],
  ambiental: ['Ambiental', [-2, 1, 2, 2, 1, -1, -3, -5, -6, -7], { espacio: 3 }, 'Ancha y sin aristas, para quedarse adentro.'],
  otra: ['Sin género', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], {}, 'Se compara con una mezcla pareja y no se supone nada más.'],
};
export const EXTRAS = ['golpe', 'voz', 'claridad', 'espacio', 'nivelar'];
// El orden importa: «rock latino» es rock antes que latino, y «rhythm and blues» es soul antes que blues.
const PISTAS_F = [
  ['metal', /metal|grindcore|metalcore|djent|screamo|deathcore/], ['urbano', /hip.?hop|\brap|trap\b|drill|reggaet|reguet|dembow|crunk|urban[oa]?\b|perreo|funk carioca|dancehall|grime|mumbat|corridos tumbados/],
  ['rock', /rock(?!steady)|punk|grunge|\bemo\b|britpop|new wave|shoegaze|gothic|h[aä]rte|psychobilly/], ['reggae', /reggae|\bska\b|\bdub\b|rocksteady|mento/], ['pop', /pop\b|schlager|chanson pop|teen|europop|crossover/],
  ['electronica', /house|techno|trance|\bedm\b|electr|dance|disco|dubstep|drum and bass|synth|big beat|hi-nrg|m[aá]kina|\bmix\b|garage|chiptune|trip.?hop|freestyle|industrial|breakbeat|baile/],
  ['tropical', /salsa|cumbia|merengue|vallenat|bachata|\bson\b|mambo|guarac|tropical|joropo|porro|champeta|cuarteto|chicha|rumba|timba|\bpunta\b|samba|chachach|cha.cha|candombe|soca|calypso|afrobeat|lambada|cubana|pach[au]nga|boogaloo|mapal[eé]|plena/],
  ['soul', /soul|\br ?& ?b|rhythm|funk|g[oó]spel|motown|doo.?wop|\balma\b|new jack/], ['regional', /country|folk|folcl|ranchera|norte[nñ]|mariachi|corrido|\bbanda\b(?! sonora)|vals (?:peru|crio)|sinaloense|grupero|duranguense|bambuco|pasillo|andina|huayn|celt|celta|americana|bluegrass|flamenc|regional|tejan|texana|huapango|sertanej|cueca|zamba|milonga|criolla|tradicional|traditional|world|mundo/],
  ['jazz', /jazz|blues|swing|bebop|bossa|ragtime|big band|foxtrot/], ['voz', /balad|ballad|bolero|cantautor|songwriter|trova|canci[oó]n|chanson|fado|tango|copla|ac[uú]stic|acoustic|vocal|sentimental|crooner|villancico|navide|christmas/],
  ['clasica', /cl[aá]sic|classical|[oó]pera|barroc|baroque|orquest|orchestr|sinf|sympho|acad[eé]mic|chamber|choral|cinemat|soundtrack|score|vals|waltz|concerto|romantic era/], ['ambiental', /ambient|new age|drone|lo.?fi|meditat|chill|downtempo|experimental|sleep|spa\b/], ['rock', /indie|alternativ/], ['pop', /latin|popular|infantil|musical|himno/],
];
/** La familia de una lista de géneros, del más al menos importante. Vacío si no se reconoce ninguno. */
export function estiloDe(generos) { for (const n of generos || []) { const t = String(n).toLowerCase(); const x = PISTAS_F.find(([, re]) => re.test(t)); if (x) return x[0]; } return ''; }
/** Cómo suele repartirse el sonido en una familia. */
export const metaDe = (familia) => PAREJA.map((v, i) => v + (ESTILOS_F[familia] || ESTILOS_F.otra)[1][i]);
/** Un artista escrito de cualquier manera queda igual: «Karol G - Topic», «KarolGVEVO» y «KAROL G, Shakira». */
export const claveArtista = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().split(/,|;| & | feat\.? | ft\.? | featuring | con | with | x | y | and /)[0].replace(/ - topic$|vevo$| official$/, '').replace(/^the /, '').replace(/[^\p{L}\p{N}]+/gu, '');

// ---- Medir ----
const paso = (b0, b1, b2, a1, a2) => { let x1 = 0; let x2 = 0; let y1 = 0; let y2 = 0; return (x) => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
/** El oído, según la norma ITU-R BS.1770: oye mejor los medios altos y casi nada de lo muy grave. */
function pasoOido(hz) {
  let K = Math.tan((Math.PI * 1681.974450955533) / hz); let q = 0.7071752369554196; const vh = 10 ** (3.999843853973347 / 20); const vb = vh ** 0.4996667741545416; let a = 1 + K / q + K * K;
  const alto = paso((vh + (vb * K) / q + K * K) / a, (2 * (K * K - vh)) / a, (vh - (vb * K) / q + K * K) / a, (2 * (K * K - 1)) / a, (1 - K / q + K * K) / a);
  K = Math.tan((Math.PI * 38.13547087602444) / hz); q = 0.5003270373238773; a = 1 + K / q + K * K; const bajo = paso(1, -2, 1, (2 * (K * K - 1)) / a, (1 - K / q + K * K) / a); return (x) => bajo(alto(x));
}
/** Deja pasar una octava alrededor de una frecuencia. */
function pasoBanda(f, hz) { const w = (2 * Math.PI * f) / hz; const al = Math.sin(w) / (2 * Math.SQRT2); const a = 1 + al; return paso(al / a, 0, -al / a, (-2 * Math.cos(w)) / a, (1 - al) / a); }
/** Va recibiendo muestras de los dos lados y al final dice cómo es la canción. */
export class Medidor {
  constructor(hz) { this.n = 0; this.tam = Math.round(hz * 0.4); this.oido = [pasoOido(hz), pasoOido(hz)]; this.filtros = BANDAS.map((f) => (f < hz * 0.45 ? pasoBanda(f, hz) : null)); this.s = 0; this.e = new Float64Array(10); this.bloques = []; }
  meter(a, b) {
    const x = this.oido[0](a); const y = this.oido[1](b); this.s += x * x + y * y; const m = (a + b) / 2; for (let i = 0; i < 10; i++) if (this.filtros[i]) { const v = this.filtros[i](m); this.e[i] += v * v; }
    if (++this.n >= this.tam) { this.bloques.push([this.s / this.n, ...this.e.map((v) => v / this.n)]); this.n = 0; this.s = 0; this.e.fill(0); }
  }
  /** Volumen real en LUFS, contraste en decibeles y energía por banda. Los silencios no cuentan. Null si no hubo sonido. */
  fin() {
    const db = (e) => -0.691 + 10 * Math.log10(e); const media = (l, i) => l.reduce((s, x) => s + x[i], 0) / l.length; let l = this.bloques.filter((x) => x[0] > 0 && db(x[0]) > -70); if (!l.length) return null;
    const corte = media(l, 0) / 10; l = l.filter((x) => x[0] >= corte); const o = l.map((x) => db(x[0])).sort((x, y) => x - y); const en = (q) => o[Math.min(o.length - 1, Math.floor(q * o.length))]; const r1 = (v) => Math.round(v * 10) / 10;
    return { v: r1(db(media(l, 0))), d: r1(en(0.95) - en(0.1)), b: this.filtros.map((f, i) => (f ? r1(10 * Math.log10(media(l, i + 1) + 1e-12)) : null)) };
  }
}
/** Cinco trozos de cinco segundos repartidos: bastan para el retrato y no gastan batería. */
export const TROZOS = [0.12, 0.3, 0.48, 0.66, 0.84];
export const DURA_TROZO = 5;
/** Solo los trozos que se miden, pegados: así se le entregan a otro hilo sin copiarle la canción entera. */
export function pegarTrozos(canales, hz) { const n = canales[0].length; const largo = Math.round(hz * DURA_TROZO); if (n <= largo * TROZOS.length) return canales; return canales.slice(0, 2).map((c) => { const r = new Float32Array(largo * TROZOS.length); TROZOS.forEach((q, i) => { const de = Math.floor(n * q); r.set(c.subarray(de, Math.min(n, de + largo)), i * largo); }); return r; }); }
export function medirRetrato(canales, hz) {
  const n = canales[0].length; const [a, b] = [canales[0], canales[1] || canales[0]]; const m = new Medidor(hz); const largo = Math.round(hz * DURA_TROZO);
  if (n <= largo * TROZOS.length) for (let i = 0; i < n; i++) m.meter(a[i], b[i]); else for (const q of TROZOS) { const de = Math.floor(n * q); for (let i = de; i < Math.min(n, de + largo); i++) m.meter(a[i], b[i]); }
  return m.fin();
}

// ---- Decidir ----
const tope = (v, t) => Math.max(-t, Math.min(t, v)); const cerca = (v) => Math.round(v * 10) / 10;
/** Qué se le retoca a una canción. Compara su retrato con el de su familia, perdona 2 dB, corrige menos de la mitad y nunca más de 4 dB: corregir de más borra lo que la hace distinta.
 *  Sin retrato (otra app) solo se insinúa la forma de la familia. viejo: grabación anterior a 1970, no se le suben los extremos, que ahí solo hay ruido. vivo: se toca la mitad. */
export function correccion(b, familia, { cuanto = 5, viejo = false, vivo = false } = {}) {
  const [, t, x] = ESTILOS_F[familia] || ESTILOS_F.otra; const k = cuanto / 5; let g;
  if (b) {
    const oye = b.map((v) => v !== null && Number.isFinite(v)); const media = (l) => { let s = 0; let n = 0; for (let i = 1; i < 9; i++) if (oye[i]) { s += l[i]; n++; } return n ? s / n : 0; }; const meta = PAREJA.map((v, i) => v + t[i]); const mb = media(b); const mm = media(meta);
    const c = b.map((v, i) => { if (!oye[i] || v - mb < -45) return 0; const d = meta[i] - mm - (v - mb); return Math.sign(d) * Math.max(0, Math.abs(d) - 2) * 0.45; });
    g = c.map((v, i) => tope((v * 0.5 + (c[i - 1] ?? v) * 0.25 + (c[i + 1] ?? v) * 0.25) * k, 4));
  } else g = t.map((v) => tope(v * 0.5 * k, 3));
  if (viejo) for (const i of [0, 8, 9]) g[i] = Math.min(0, g[i]); if (vivo) g = g.map((v) => v / 2);
  return { g: g.map(cerca), ...Object.fromEntries(EXTRAS.map((e) => [e, cerca((x[e] || 0) * k * (vivo ? 0.5 : 1))])) };
}
/** A bajo volumen el oído pierde primero los graves y un poco los agudos. Se devuelven según lo abajo que esté el volumen (de 0 a 1). */
const SUAVE = [5, 4.5, 3, 1, 0, 0, 0, 0, 1.5, 2.5];
export const compensar = (vol) => { const k = Math.max(0, Math.min(1, (0.6 - vol) / 0.5)); return SUAVE.map((v) => cerca(v * k)); };
/** El volumen al que se llevan todas: el mismo que usan las plataformas grandes. */
export const REFERENCIA = -14;
/** Una grabación suave se puede subir un poco, menos si tiene mucho contraste: ahí los picos no dejan campo. Android hace la misma cuenta en Retrato.java. */
export const alzaDe = (v, d) => (Number.isFinite(v) ? cerca(Math.max(0, Math.min(REFERENCIA - v, d > 8 ? 3 : 6))) : 0);
/** Lo de la persona más lo de la canción. */
export function sumarPerfil(p, c, extra = null) { return { ...p, g: p.g.map((v, i) => tope(v + c.g[i] + (extra?.[i] || 0), 14)), golpe: Math.min(10, p.golpe + c.golpe), voz: tope(p.voz + c.voz, 6), claridad: Math.min(10, p.claridad + c.claridad), espacio: Math.min(10, p.espacio + c.espacio), nivelar: Math.min(10, p.nivelar + c.nivelar) }; }
/** Qué quieren decir los números, en palabras. */
export const fuerzaEnPalabras = (v) => (v > -9 ? 'Muy fuerte' : v > -12.5 ? 'Fuerte' : v > -16.5 ? 'Media' : v > -22 ? 'Suave' : 'Muy suave');
export const contrasteEnPalabras = (d) => (d < 4 ? 'Con poco contraste' : d < 8 ? 'Con subidas y bajadas' : 'Con mucho contraste');
