// Historia: esta simulación habla de anuncios y cobros que el autor descartó el 28-dic-2026.
/** Simulación del negocio con anuncios a 24 meses. Uso: node tools/simular-negocio.mjs [corridas]
 *  Todo lo que está en CASOS es un supuesto [mínimo, máximo]; cámbialo y vuelve a correr. */
const CASOS = {
  'Sin promoción': { inst: [100, 500], pagan: [0.001, 0.003], d30: [0.01, 0.03], sigue: [0.75, 0.85], ecpm: [0.10, 0.25], promo: 0 },
  Base: { inst: [1500, 4000], pagan: [0.003, 0.008], d30: [0.025, 0.05], sigue: [0.8, 0.9], ecpm: [0.15, 0.4], promo: 50 },
  Bueno: { inst: [8000, 20000], pagan: [0.005, 0.012], d30: [0.05, 0.09], sigue: [0.85, 0.93], ecpm: [0.2, 0.6], promo: 200 },
  'Se vuelve viral': { inst: [50000, 120000], pagan: [0.006, 0.015], d30: [0.07, 0.12], sigue: [0.88, 0.95], ecpm: [0.3, 0.9], promo: 600 },
};
const DOMINIO = 5, METABRAINZ = 100, APPLE = 99, GOOGLE = 25, MARCA = 300, PRECIO = 3, NETO = 0.85;
/** modo: «todo» paga todo desde el primer día; «etapas» paga marca, iPhone y MetaBrainz cuando el mes anterior dejó más de 150 dólares. */
const VISTAS = 10, PREMIADOS = 0.15, DIAS_NUEVO = 3, DIAS_FIEL = 15;  // por día activo; días activos al mes
const RECON = 3, COSTO_RECON = 0.005, SERVIDOR = 0.0005;  // reconocimientos por fiel al mes; US$ por uso; US$ por usuario al mes
let s = 20261225; const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
const entre = ([a, b]) => a + (b - a) * azar();
function corrida(c, etapas, pago) {
  const inst = entre(c.inst), d30 = entre(c.d30), sigue = entre(c.sigue), e = entre(c.ecpm), pagan = entre(c.pagan);
  let fieles = 0, ing = 0, cos = GOOGLE + (etapas ? 0 : APPLE + MARCA), ano1 = 0, ultimo = 0, mau = 0, mes = 0, crecio = !etapas, cos1 = 0;
  for (let m = 1; m <= 24; m++) {
    const n = inst * Math.min(1, m / 6) * (0.8 + 0.4 * azar()); fieles = fieles * sigue + n * d30; mau = n + fieles;
    const dias = n * DIAS_NUEVO + fieles * DIAS_FIEL;
    if (!crecio && ultimo > 150) { crecio = true; mes = m; cos += APPLE + MARCA; }
    const g = (pago ? n * pagan * PRECIO * NETO : 0) + dias * (VISTAS * e + PREMIADOS * e * 7) / 1000;  // el video premiado paga unas 7 veces lo que un aviso nativo
    ing += g; ultimo = g; 
    cos += DOMINIO + (crecio ? METABRAINZ : 0) + (etapas && !crecio ? 0 : c.promo) + fieles * RECON * COSTO_RECON + mau * SERVIDOR + (crecio && m === mes + 12 + (mes ? 0 : 1) ? APPLE : 0); if (m === 12) { ano1 = ing; cos1 = cos; }
  }
  return { mau, fieles, ano1, ing, cos, queda: ing - cos, ano2: ing - ano1 - (cos - cos1), ultimo };
}
const N = +process.argv[2] || 4000; const f = (x) => Math.round(x).toLocaleString('es-CO');
for (const [t, etapas, pago] of [['Solo anuncios, pagando todo desde el inicio', false, false], ['Solo anuncios, gastando por etapas', true, false], ['Anuncios y quitar anuncios por 3 dólares, por etapas', true, true]]) { console.log(`\n${t}`); for (const [n, c] of Object.entries(CASOS)) {
  const l = Array.from({ length: N }, () => corrida(c, etapas, pago)); const q = (k, p) => l.map((x) => x[k]).sort((a, b) => a - b)[Math.floor(p * N)];
  console.log(n, '| usuarios al mes', f(q('mau', 0.5)), '| fieles', f(q('fieles', 0.5)), '| año 1', f(q('ano1', 0.5)), '| 24 m', f(q('ing', 0.5)), '| costos', f(q('cos', 0.5)), '| queda', f(q('queda', 0.5)), `(${f(q('queda', 0.1))} a ${f(q('queda', 0.9))})`, '| ganancia año 2', f(q('ano2', 0.5)), '| último mes', f(q('ultimo', 0.5)), '| pierde', Math.round(l.filter((x) => x.queda < 0).length / N * 100) + ' %');
} }
console.log('\nLa visión: anuncios al mes con la mitad de usuarios fieles y pago por mil de 0,30 a 0,90'); for (const u of [250000, 1e6, 1e7]) { const d = u / 2 * (DIAS_NUEVO + DIAS_FIEL); console.log(f(u), [0.3, 0.9].map((e) => f(d * e * (VISTAS + PREMIADOS * 7) / 1000)).join(' a ')); }
