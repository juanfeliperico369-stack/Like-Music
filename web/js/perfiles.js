// Cómo debe sonar cada aparato: bandas, curvas, perfiles y recomendaciones. Funciones puras: se prueban en Node y Android recibe el resultado.
export const BANDAS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const CURVAS = {
  plana: ['Plana', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], bajos: ['Más bajos', [6, 5, 4, 1, 0, 0, 0, 0, 0, 0]], vocal: ['Voz al frente', [-4, -3, -1, 0, 2, 3, 4, 3, 1, 0]], aire: ['Más aire', [0, 0, 0, -1, 0, 0, 1, 2, 4, 5]],
  noche: ['De noche', [-6, -4, -2, 0, 1, 2, 2, 1, -1, -3]], calido: ['Cálido', [2, 3, 3, 2, 1, 0, -1, -2, -2, -3]], baile: ['Baile', [5, 6, 3, -1, -2, 0, 1, 2, 3, 3]], tarima: ['Tarima', [2, 2, 0, -1, 1, 2, 3, 3, 2, 2]], cuerdas: ['Cuerdas', [0, 1, 2, 1, 0, 1, 2, 3, 2, 1]], vinilo: ['Tocadiscos', [-3, 1, 3, 2, 1, 0, 0, -1, -4, -8]],
};
/** Lo que se puede mover, con sus topes: [mínimo, máximo, paso]. */
export const MANDOS = { fuerza: [0, 15, 1], golpe: [0, 10, 1], voz: [-6, 6, 1], claridad: [0, 10, 1], espacio: [0, 10, 1], nivelar: [0, 10, 1], balance: [-10, 10, 1] };
export const perfilNuevo = () => ({ g: BANDAS.map(() => 0), fuerza: 0, golpe: 0, voz: 0, claridad: 0, espacio: 0, nivelar: 0, balance: 0 });
/** Pasa una curva de cinco puntos (hasta la 1.10) a las diez bandas. */
export function aDiez(g) {
  const f = [60, 230, 910, 3600, 14000]; return BANDAS.map((hz) => { if (hz <= f[0]) return g[0]; if (hz >= f[4]) return g[4]; let k = 0; while (hz > f[k + 1]) k++; const a = Math.log(hz / f[k]) / Math.log(f[k + 1] / f[k]); return Math.round(g[k] * (1 - a) + g[k + 1] * a); });
}
/** Ajustes de sonido completos a partir de los de cualquier versión. */
export function sonidoAlDia(a) {
  const s = { si: false, todas: false, metodo: 0, perfiles: {}, vistos: {}, din: true, cuanto: 5, suave: true, mias: {}, ...(a.sonido || {}) }; s.general = { ...perfilNuevo(), ...(s.general || {}) };
  if (a.eq) { if (!a.sonido && Array.isArray(a.eq.g)) { s.si = !!a.eq.si; s.general.g = aDiez(a.eq.g); } delete a.eq; }
  return s;
}

/** Qué clase de aparato es. Bluetooth no lo dice: se deduce del nombre y la persona lo puede corregir. */
export const CLASES = { celular: 'Parlante del celular', audifonos: 'Audífonos', parlante: 'Parlante', equipo: 'Equipo de sonido', carro: 'Carro', tv: 'Televisor', auditivo: 'Audífono médico' };
export function claseDe(tipo, nombre = '') {
  if (tipo === 'parlante') return 'celular'; if (tipo === 'cable') return 'audifonos'; if (tipo === 'carro' || tipo === 'tv' || tipo === 'auditivo') return tipo; if (tipo === 'linea') return 'equipo';
  if (/car\b|carkit|toyota|mazda|renault|chevrolet|kia|hyundai|nissan|ford|honda|uconnect|sync|my ?link|pioneer|kenwood|alpine/i.test(nombre)) return 'carro';
  if (/bar\b|soundbar|receiver|avr|denon|marantz|yamaha|onkyo|home|theat|amp|dac|fiio|topping|consol|mixer|technics/i.test(nombre)) return 'equipo';
  if (/flip|charge|xtreme|boom|clip|go ?\d|speaker|parlante|soundlink|srs|partybox|pulse|megaboom|emberton|stanmore|echo|nest|homepod|motion/i.test(nombre)) return 'parlante';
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
