// Comprueba los colores de las versiones: contraste con el fondo y distancia entre ellos, también con daltonismo.
// Uso: node tools/paleta.mjs  (lee web/estilos.css). Mínimos: contraste 3, distancia 8 (OKLab × 100).
import { readFileSync } from 'node:fs';
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
export const contraste = (a, b) => { const [x, y] = [lum(lin(a)), lum(lin(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const lab = ([r, g, b]) => { const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b); const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b); const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const VISTAS = { normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], protan: [[0.152, 1.053, -0.205], [0.115, 0.786, 0.099], [-0.004, -0.048, 1.052]], deutan: [[0.367, 0.861, -0.228], [0.280, 0.673, 0.047], [-0.012, 0.043, 0.969]] };
export function distancia(a, b, vista) { const v = (h) => lab(VISTAS[vista].map((f) => Math.min(1, Math.max(0, f.reduce((s, k, i) => s + k * lin(h)[i], 0))))); const [x, y] = [v(a), v(b)]; return 100 * Math.hypot(...x.map((n, i) => n - y[i])); }
export function peor(l) { let r = Infinity; let par = ''; for (const v of Object.keys(VISTAS)) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const d = distancia(l[i], l[j], v); if (d < r) { r = d; par = `${l[i]} y ${l[j]} (${v})`; } } return [r, par]; }
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const css = readFileSync(new URL('../web/estilos.css', import.meta.url), 'utf8');
  const juegos = ['neon', 'vineta', 'cartel', 'vitral'].flatMap((e) => [[`${e} claro`, new RegExp(`\\n(?::root,)?\\[data-e=${e}\\]\\{([\\s\\S]*?)\\}`)], [`${e} oscuro`, new RegExp(`\\n(?:\\.oscuro,)?\\.oscuro\\[data-e=${e}\\]\\{([\\s\\S]*?)\\}`)]]);
  for (const [n, re] of juegos) {
    const b = css.match(re)[1]; const v = (k) => b.match(new RegExp(`--${k}:(#\\w{6})`))[1]; const l = ['original', 'video', 'reedicion', 'envivo', 'colaboracion', 'recopilatorio'].map((k) => v(`f-${k}`));
    const c = Math.min(...l.map((x) => contraste(x, v('fondo')))); const [d, par] = peor(l); const t = [['tinta', 'fondo'], ['suave', 'fondo'], ['suave', 'campo'], ['accion', 'fondo'], ['contra', 'fondo'], ['sobre', 'accion']].map(([a, f]) => [`${a}/${f}`, contraste(v(a), v(f))]); const mal = t.filter((x) => x[1] < 4.5);
    console.log(`${n}: contraste mínimo ${c.toFixed(1)}; distancia mínima ${d.toFixed(1)}, ${par}; textos ${t.map((x) => `${x[0]} ${x[1].toFixed(1)}`).join(', ')}`); if (c < 3 || d < 8 || mal.length) process.exitCode = 1;
  }
}
