// Cómo debe sonar cada aparato: bandas, curvas, perfiles y recomendaciones. Funciones puras: se prueban en Node y Android recibe el resultado.
export const BANDAS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const CURVAS = {
  plana: ['Plana', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], bajos: ['Más bajos', [6, 5, 4, 1, 0, 0, 0, 0, 0, 0]], vocal: ['Voz al frente', [-4, -3, -1, 0, 2, 3, 4, 3, 1, 0]], aire: ['Más aire', [0, 0, 0, -1, 0, 0, 1, 2, 4, 5]],
  noche: ['De noche', [-6, -4, -2, 0, 1, 2, 2, 1, -1, -3]], calido: ['Cálido', [2, 3, 3, 2, 1, 0, -1, -2, -2, -3]], baile: ['Baile', [5, 6, 3, -1, -2, 0, 1, 2, 3, 3]], tarima: ['Tarima', [2, 2, 0, -1, 1, 2, 3, 3, 2, 2]], cuerdas: ['Cuerdas', [0, 1, 2, 1, 0, 1, 2, 3, 2, 1]], vinilo: ['Tocadiscos', [-3, 1, 3, 2, 1, 0, 0, -1, -4, -8]],
};
/** Lo que se puede mover, con sus topes: [mínimo, máximo, paso]. */
export const MANDOS = { fuerza: [0, 15, 1], golpe: [0, 10, 1], voz: [-6, 6, 1], claridad: [0, 10, 1], espacio: [0, 10, 1], nivelar: [0, 10, 1], balance: [-10, 10, 1] };
export const perfilNuevo = () => ({ g: BANDAS.map(() => 0), fuerza: 0, golpe: 0, voz: 0, claridad: 0, espacio: 0, nivelar: 0, balance: 0, hondo: 0, cuarto: 0 });
/** Pasa una curva de cinco puntos (hasta la 1.10) a las diez bandas. */
export function aDiez(g) {
  const f = [60, 230, 910, 3600, 14000]; return BANDAS.map((hz) => { if (hz <= f[0]) return g[0]; if (hz >= f[4]) return g[4]; let k = 0; while (hz > f[k + 1]) k++; const a = Math.log(hz / f[k]) / Math.log(f[k + 1] / f[k]); return Math.round(g[k] * (1 - a) + g[k + 1] * a); });
}
/** Un perfil que no mueve nada. */
export const quieto = (p) => !p || (p.g || []).every((x) => !x) && Object.entries(p).every(([k, v]) => k === 'g' || !v);
/** Ajustes de sonido completos a partir de los de cualquier versión. A quien nunca tocó nada se le enciende solo; quien lo apagó lo encuentra apagado. */
export function sonidoAlDia(a, solo = true) {
  const s = { si: false, noche: true, gusto: {}, todas: false, metodo: 0, perfiles: {}, vistos: {}, din: true, cuanto: 5, suave: true, mias: {}, ...(a.sonido || {}) }; s.general = { ...perfilNuevo(), ...(s.general || {}) };
  if (a.eq) { if (!a.sonido && Array.isArray(a.eq.g)) { s.si = !!a.eq.si; s.general.g = aDiez(a.eq.g); } delete a.eq; }
  if (s.auto === undefined) { s.auto = true; if (solo && !s.si && !Object.keys(s.perfiles).length && quieto(s.general)) { s.si = true; a.parejo = true; } }
  return s;
}

/** Qué clase de aparato es. Bluetooth no lo dice: se deduce del nombre y la persona lo puede corregir. */
export const CLASES = { celular: 'Parlante del celular', audifonos: 'Audífonos', parlante: 'Parlante', equipo: 'Equipo de sonido', carro: 'Carro', tv: 'Televisor', auditivo: 'Audífono médico' };
/** Lo que dicen los nombres de los aparatos. Android recibe esta misma tabla para decidir con la app cerrada. */
export const NOMBRES_AP = [
  ['carro', /car\b|carkit|toyota|mazda|renault|chevrolet|kia|hyundai|nissan|ford|honda|uconnect|sync|my ?link|pioneer|kenwood|alpine/i],
  ['equipo', /bar\b|soundbar|receiver|avr|denon|marantz|yamaha|onkyo|home|theat|amp|dac|fiio|topping|consol|mixer|technics/i],
  ['parlante', /flip|charge|xtreme|boom|clip|go ?\d|speaker|parlante|soundlink|srs|partybox|pulse|megaboom|emberton|stanmore|echo|nest|homepod|motion/i],
];
export function claseDe(tipo, nombre = '') {
  if (tipo === 'parlante') return 'celular'; if (tipo === 'cable') return 'audifonos'; if (tipo === 'carro' || tipo === 'tv' || tipo === 'auditivo') return tipo; if (tipo === 'linea') return 'equipo';
  for (const [k, re] of NOMBRES_AP) if (re.test(nombre)) return k;
  return 'audifonos';
}
const armarP = (g, x) => ({ ...perfilNuevo(), g, ...x });
/** Punto de partida para cada clase, con su razón. */
export const RECOMENDADOS = {
  celular: [armarP([-12, -9, -3, 2, 1, 0, 1, 2, 1, 0], { fuerza: 6, nivelar: 4, claridad: 2 }), 'Un parlante tan pequeño no puede mover los graves más hondos. Al quitárselos deja de forzarse, y esa energía se va a sonar más fuerte y más claro.'],
  audifonos: [armarP([3, 2, 1, 0, 0, 0, 1, 0, 1, 1], { espacio: 2, golpe: 1 }), 'Pegados al oído, los graves se sienten menos que en un cuarto. Se compensan un poco y se abre el espacio entre los dos lados.'],
  parlante: [armarP([-6, 0, 2, 1, 0, 0, 1, 1, 2, 1], { fuerza: 4, golpe: 2, nivelar: 3 }), 'Se cuida el fondo que el parlante no alcanza y se nivela para que llene el cuarto sin raspar.'],
  equipo: [armarP([0, 0, 0, 0, 0, 0, 0, 0, 0, 0], {}), 'Un equipo grande ya trae su propio ajuste. Aquí lo mejor es entregarle la señal entera y no estorbar.'],
  carro: [armarP([1, 3, 2, -2, -1, 0, 2, 2, 2, 1], { nivelar: 5, golpe: 2, voz: 1 }), 'El ruido de la vía tapa los graves y lo suave. Se levantan los dos para que no toque subir y bajar el volumen.'],
  tv: [armarP([-2, 0, 1, 0, 0, 1, 2, 2, 1, 0], { voz: 2, nivelar: 4 }), 'Las voces se acercan y los cambios bruscos se suavizan.'],
  auditivo: [armarP([0, 0, 0, 0, 0, 0, 0, 0, 0, 0], {}), 'Tu audífono ya está ajustado para ti. Like Music no le cambia nada ni le sube el volumen.'],
};
/** Curva total en decibeles a una frecuencia: lo mismo que hace Android en Efectos.java. */
export function curvaEn(p, hz) {
  const g = p.g; let v; if (hz <= BANDAS[0]) v = g[0]; else if (hz >= BANDAS[9]) v = g[9]; else { let k = 0; while (hz > BANDAS[k + 1]) k++; const a = Math.log2(hz / BANDAS[k]) / Math.log2(BANDAS[k + 1] / BANDAS[k]); const s = a * a * (3 - 2 * a); v = g[k] * (1 - s) + g[k + 1] * s; }
  const loma = (c, ancho) => Math.exp(-((Math.log2(hz / c) / ancho) ** 2)); return v + p.golpe * 0.9 * (hz < 70 ? 1 : loma(70, 0.8)) + p.claridad * 0.6 * (hz > 7000 ? 1 : loma(7000, 1.2)) + p.voz * loma(1500, 1.5);
}
/** Cuánto hay que bajar la entrada para que lo que se sube no reviente. */
export const colchon = (p) => { let m = 0; for (let hz = 31; hz < 16001; hz *= 1.26) m = Math.max(m, curvaEn(p, hz)); return m; };
/** De la prueba de oído a una curva: se compensa la mitad, porque el oído también se acostumbra. */
export const curvaDeOido = (niveles) => { const orden = niveles.slice().sort((a, b) => a - b); const medio = orden[orden.length >> 1]; return niveles.map((x) => Math.max(-6, Math.min(8, Math.round((x - medio) / 2)))); };

// ---- Lo que se pone solo ----
/** El ajuste con que arranca un aparato que nunca se ha tocado: el recomendado, a poco más de la mitad. */
export function deFabrica(clase) { const [r] = RECOMENDADOS[clase] || RECOMENDADOS.audifonos; const x = {}; for (const [k, v] of Object.entries(r)) x[k] = k === 'g' ? v.map((y) => Math.round(y * 0.6) || 0) : Math.round(v * 0.6) || 0; return x; }
/** De noche: por el aire se escapan los graves, que son los que atraviesan las paredes, y los saltos de volumen despiertan. h: hora con decimales. Null si no toca nada.
 *  Entra de 9 a 11 de la noche y se va de 6 a 7 de la mañana. Android hace la misma cuenta en Retrato.java. */
const NOCHE_AIRE = [-5, -4, -2, 0, 0, 0, 0, 0, -1, -2]; const NOCHE_OIDO = [-1, -1, 0, 0, 0, 0, 0, -1, -2, -2];
export const cuantaNoche = (h) => (h >= 23 || h < 6 ? 1 : h >= 21 ? (h - 21) / 2 : h < 7 ? 7 - h : 0);
export function deNoche(h, clase) { const k = cuantaNoche(h); if (!k || clase === 'carro' || clase === 'auditivo') return null; const oido = clase === 'audifonos'; const r1 = (v) => Math.round(v * k * 10) / 10 || 0; return { g: (oido ? NOCHE_OIDO : NOCHE_AIRE).map(r1), golpe: 0, voz: 0, claridad: 0, espacio: 0, nivelar: r1(oido ? 2 : 3) }; }

// ---- Comparar sin trampa ----
/** Peso de cada banda en lo fuerte que se siente una mezcla pareja: su energía por lo que el oído oye ahí (ITU-R BS.1770). */
const PESO_B = [-16, -2.7, -0.8, -2.2, -4, -5.7, -6.4, -8.3, -12, -21].map((d) => 10 ** (d / 10));
/** Cuánto más fuerte (+) o más suave (-) se siente la música con un perfil, en decibeles. Con esto se comparan dos ajustes al mismo volumen: el oído casi siempre prefiere lo que suena más duro. */
export function cambioDeFuerza(p) { let a = 0; let b = 0; BANDAS.forEach((hz, i) => { a += PESO_B[i]; b += PESO_B[i] * 10 ** (curvaEn(p, hz) / 10); }); return Math.round((10 * Math.log10(b / a) - colchon(p) * 0.7 + p.fuerza + (p.alza || 0)) * 10) / 10; }

// ---- Escoger con tu canción ----
/** Las cuatro cosas que más se notan. Cada ronda mueve una hacia un lado o hacia el otro. */
export const EJES_ = [['bajos', [1, 1, 0.8, 0.3, 0, 0, 0, 0, 0, 0]], ['cuerpo', [0, 0, 0.3, 1, 0.9, 0.3, 0, 0, 0, 0]], ['voz', [0, 0, 0, 0, 0.3, 0.9, 1, 0.7, 0, 0]], ['brillo', [0, 0, 0, 0, 0, 0, 0, 0.5, 1, 1]]];
export const RONDAS = EJES_.length * 2 + 1;
/** Empieza a escoger. Los lados se sortean: la gente tiende a quedarse con la primera que oye. */
export const empezarGusto = (base, az = Math.random) => ({ base, i: 0, v: [0, 0, 0, 0], az, lado: az() < 0.5 ? 1 : -1 });
const conEjes = (e, v) => ({ ...e.base, g: e.base.g.map((x, i) => Math.max(-12, Math.min(12, Math.round(x + EJES_.reduce((s, [, g], k) => s + g[i] * v[k], 0))))) });
export const resultadoGusto = (e) => conEjes(e, e.v);
/** Las dos versiones de esta ronda, A y B. La última compara a ciegas lo que tenías con lo que escogiste. */
export function rondaGusto(e) { if (e.i === RONDAS - 1) { const l = [e.base, resultadoGusto(e)]; return e.lado > 0 ? l : l.reverse(); } const k = e.i % 4; const paso = e.i < 4 ? 4 : 2; return [1, -1].map((s) => conEjes(e, e.v.map((x, j) => (j === k ? x + s * e.lado * paso : x)))); }
/** cual: 0 es A, 1 es B, null es «suenan igual». Devuelve true cuando ya terminó; e.queda dice si ganó lo nuevo. */
export function elegirGusto(e, cual) {
  if (e.i === RONDAS - 1) { e.queda = cual !== null && (cual === 1) === (e.lado > 0); e.i++; return true; }
  if (cual !== null) e.v[e.i % 4] += (cual ? -1 : 1) * e.lado * (e.i < 4 ? 4 : 2); e.i++; e.lado = e.az() < 0.5 ? 1 : -1; return false;
}
