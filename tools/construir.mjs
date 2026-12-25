// Une web/ en un solo HTML (dist/index.html) y lo copia a los recursos de Android. Sin dependencias.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); const lee = (r) => readFileSync(new URL(r, raiz), 'utf8');
const { version } = JSON.parse(lee('package.json'));
// El orden importa: cada archivo solo usa al cargar lo que ya está arriba.
const ORDEN = ['base', 'identidad', 'metricas', 'historia', 'actos', 'saber', 'cultura', 'rastro', 'almacen', 'estado', 'nube', 'catalogo', 'etiquetas', 'importar', 'trazos', 'esteticas', 'arte', 'sonido', 'reproductor', 'pulso', 'versus', 'escenas', 'ejemplo', 'puentes', 'privacidad', 'acogida', 'vistas', 'relatos', 'galeria', 'letra', 'trivia', 'deseos', 'oido', 'espejo', 'cuenta', 'salida', 'app'];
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
const base = lee('web/base.json'); // las canciones de la trivia, dentro del mismo archivo para que sirvan sin internet
const html = lee('web/index.html')
  .replace('<!--CABEZA-->', () => `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icono/icono-192.png"><link rel="apple-touch-icon" href="icono/icono-192.png">\n<style>${lee('web/letras.css')}${lee('web/estilos.css')}</style>`)
  .replace('<!--NAV-->', () => nav)
  .replace('<!--CODIGO-->', () => `<script type="application/json" id="base" data-fecha="${JSON.parse(base).fecha}">${base.replaceAll('</', '<\\/')}</script>\n<script>\n'use strict';(()=>{const __VERSION__='${version}';\n${js}\n})();\n</script>`);
rmSync(new URL('dist/', raiz), { recursive: true, force: true }); mkdirSync(new URL('dist/', raiz));
writeFileSync(new URL('dist/index.html', raiz), html);
// Página pública de privacidad: el mismo texto de la app, sin código ni nada de afuera.
const { PRIVACIDAD, VIGENTE } = await import('../web/js/privacidad.js');
writeFileSync(new URL('dist/privacidad.html', raiz), `<!DOCTYPE html>\n<html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Privacidad de Like Music</title><style>body{margin:0 auto;padding:1.5rem 1rem 3rem;max-width:42rem;background:#F6EDDA;color:#15120F;font:1.05rem/1.6 system-ui,Roboto,sans-serif}h1{font-size:2.2rem;line-height:1.05}h2{margin:2rem 0 .4rem}p{margin:.5rem 0}a{color:#B3261A}</style></head><body><h1>Privacidad de Like Music</h1><p>Vigente desde el ${VIGENTE}.</p>${PRIVACIDAD.map(([h, ps]) => `<h2>${h}</h2>${ps.map((p) => `<p>${p}</p>`).join('')}`).join('')}<h2>Borrar tus datos</h2><p>En la app: Puentes, «Tus datos», «Borrar todo». Desinstalarla también los borra del celular.</p><p><a href="./">Abrir Like Music</a></p></body></html>\n`);
writeFileSync(new URL('dist/base.json', raiz), base); // la que piden cada semana las apps ya instaladas
writeFileSync(new URL('dist/sw.js', raiz), lee('web/sw.js').replace('__VERSION__', version));
cpSync(new URL('web/manifest.webmanifest', raiz), new URL('dist/manifest.webmanifest', raiz)); cpSync(new URL('web/icono/', raiz), new URL('dist/icono/', raiz), { recursive: true });
const act = new URL('android/app/src/main/assets/', raiz); mkdirSync(act, { recursive: true }); cpSync(new URL('dist/index.html', raiz), new URL('index.html', act));
new Function(js); // falla aquí si hay un error de sintaxis
console.log(`Like Music ${version}: dist/index.html, ${(html.length / 1024).toFixed(0)} KB`);
