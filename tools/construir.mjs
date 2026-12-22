// Une web/ en un solo HTML (dist/index.html) y lo copia a los recursos de Android. Sin dependencias.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); const lee = (r) => readFileSync(new URL(r, raiz), 'utf8');
const { version } = JSON.parse(lee('package.json'));
// El orden importa: cada archivo solo usa al cargar lo que ya está arriba.
const ORDEN = ['base', 'identidad', 'metricas', 'historia', 'actos', 'almacen', 'estado', 'catalogo', 'etiquetas', 'importar', 'arte', 'sonido', 'reproductor', 'pulso', 'versus', 'escenas', 'ejemplo', 'puentes', 'vistas', 'relatos', 'galeria', 'letra', 'app'];
const vistos = new Map(); let js = '';
for (const n of ORDEN) {
  let t = lee(`web/js/${n}.js`);
  for (const m of t.matchAll(/^import \{([^}]+)\} from '\.\/(\w+)\.js';$/gm)) for (const x of m[1].split(',').map((s) => s.trim())) if (vistos.get(x) !== m[2]) throw new Error(`${n}.js importa «${x}» de ${m[2]}.js, pero ahí no existe o va después`);
  for (const m of t.matchAll(/^(export )?(?:async )?(?:const|let|function|class) ([\w$]+)/gm)) { if (vistos.has(m[2])) throw new Error(`«${m[2]}» está repetido en ${n}.js`); vistos.set(m[2], m[1] ? n : `${n} (privado)`); }
  t = t.replace(/^import .*$/gm, '').replace(/^export /gm, '');
  js += `\n// ---- ${n}.js ----\n${t}`;
}
js = js.replaceAll('</script', '<\\/script');
const { ICONOS } = await import('../web/js/arte.js');
const nav = [['inicio', 'Inicio'], ['biblioteca', 'Biblioteca'], ['metricas', 'Métricas'], ['puentes', 'Puentes']].map(([r, t]) => `<a href="#/${r}" data-r="${r}">${ICONOS[r]}<span>${t}</span></a>`).join('');
const html = lee('web/index.html')
  .replace('<!--CABEZA-->', () => `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icono/icono-192.png"><link rel="apple-touch-icon" href="icono/icono-192.png">\n<style>${lee('web/estilos.css')}</style>`)
  .replace('<!--NAV-->', () => nav)
  .replace('<!--CODIGO-->', () => `<script>\n'use strict';(()=>{const __VERSION__='${version}';\n${js}\n})();\n</script>`);
rmSync(new URL('dist/', raiz), { recursive: true, force: true }); mkdirSync(new URL('dist/', raiz));
writeFileSync(new URL('dist/index.html', raiz), html);
writeFileSync(new URL('dist/sw.js', raiz), lee('web/sw.js').replace('__VERSION__', version));
cpSync(new URL('web/manifest.webmanifest', raiz), new URL('dist/manifest.webmanifest', raiz)); cpSync(new URL('web/icono/', raiz), new URL('dist/icono/', raiz), { recursive: true });
const act = new URL('android/app/src/main/assets/', raiz); mkdirSync(act, { recursive: true }); cpSync(new URL('dist/index.html', raiz), new URL('index.html', act));
new Function(js); // falla aquí si hay un error de sintaxis
console.log(`Like Music ${version}: dist/index.html, ${(html.length / 1024).toFixed(0)} KB`);
