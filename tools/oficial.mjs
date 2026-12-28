// Arma la página oficial (dist/oficial/index.html): un solo archivo con las letras, los dibujos de la app y la historia.
import { readFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); const lee = (r) => readFileSync(new URL(r, raiz), 'utf8');
/** De Markdown sencillo a HTML: títulos, cursivas, negritas y párrafos. Solo para textos propios. */
export const marcar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => { const x = p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>'); if (x.startsWith('# ')) return `<h3>${x.slice(2)}</h3>`; if (/^1\. /.test(x)) return `<ol>${x.split('\n').map((y) => `<li>${y.replace(/^\d+\. /, '')}</li>`).join('')}</ol>`; return `<p>${x}</p>`; }).join('\n');
/** El cuento va hasta la primera raya; después vienen las notas de trabajo, que no son para la página. */
export const cuentoDe = (r) => marcar(lee(r).split('\n---\n')[0].replace(/^# .*\n\*.*\*\n/, ''));
/** Junta los archivos de la app que la página usa, en orden, sin importaciones. */
export const juntar = (l) => l.map((r) => lee(r).replace(/^import .*$/gm, '').replace(/(^|; )export /gm, '$1')).join('\n').replaceAll('</script', '<\\/script');
export function oficial(archivos, letras) {
  const js = juntar(archivos); new Function(js);
  return lee('web/oficial/pagina.html').replace('/*LETRAS*/', () => lee('web/letras.css').split('\n').join('').match(/@font-face\{.*?\}/g).filter((x) => letras.some((n) => x.includes(`"${n}"`))).join('\n')).replace('<!--CUENTO-->', () => cuentoDe('docs/expediente/01-HISTORIA.md')).replace('/*CODIGO*/', () => js);
}
