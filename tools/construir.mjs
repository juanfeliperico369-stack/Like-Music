// Une web/ en un solo HTML (dist/index.html) y lo copia a los recursos de Android. Sin dependencias.
import { IDIOMAS, CARGADOR, NAV, armar, cambiarHtml, empacar, fijos, revisar, traducir } from './idiomas.mjs';
import { readFileSync, readdirSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); const lee = (r) => readFileSync(new URL(r, raiz), 'utf8');
const { version } = JSON.parse(lee('package.json'));
// El orden importa: cada archivo solo usa al cargar lo que ya está arriba.
import { hacerZip } from './zip.mjs';
import { oficial } from './oficial.mjs';
const ORDEN = ['base', 'ficha', 'hermana', 'fonemas', 'lecturas', 'garganta', 'identidad', 'perfiles', 'retrato', 'capas', 'altura', 'metricas', 'historia', 'actos', 'saber', 'cultura', 'rastro', 'tonadas', 'tarareo', 'almacen', 'estado', 'acceso', 'sentimiento', 'nube', 'catalogo', 'etiquetas', 'importar', 'trazos', 'marca', 'compania', 'obertura', 'esteticas', 'arte', 'sonido', 'reproductor', 'golpe', 'acordes', 'medida', 'pulso', 'vivo', 'director', 'cuerpo', 'boca', 'fusion', 'taller', 'versus', 'inmersion', 'lente', 'velo', 'dedos', 'escenas', 'escenas2', 'escenas3', 'elenco', 'tinta', 'viaje', 'mesa', 'cinta', 'ejemplo', 'puentes', 'tacto', 'reconocer', 'privacidad', 'acogida', 'camino', 'larga', 'temas', 'jerga', 'traductor', 'vistas', 'relatos', 'galeria', 'enlengua', 'letra', 'partitura', 'escoger', 'sala', 'cantar', 'oido', 'karaoke', 'pentagrama', 'musicxml', 'escucha', 'atril', 'mundo', 'antena', 'dial', 'radio', 'mapa', 'amigos', 'trivia', 'disquera', 'toca', 'generos', 'barrio', 'dinamico', 'despertar', 'deseos', 'espejo', 'buscador', 'baul', 'fila', 'mano', 'alcance', 'video', 'aqui', 'mando', 'prestada', 'atiempo', 'emocion', 'leer', 'cine', 'tarima', 'dj', 'estudio', 'grabadora', 'hueco', 'escuela', 'cantalo', 'tierra', 'nombres', 'voz', 'corrido', 'cuadros', 'canal', 'jam', 'juntos', 'carretera', 'carro', 'tele', 'guia', 'locutor', 'calma', 'desarme', 'juegos', 'ambiente', 'bola', 'accesible', 'cuenta', 'salida', 'arbol', 'raices', 'app'];
// Los comentarios de línea entera se quedan en el repositorio: a la app no le sirven y pesan 140 KB.
const SOLO_NOTA = /^[ \t]*(?:\/\/.*|\/\*\*(?:(?!\*\/).)*\*\/[ \t]*)\n/gm;
const vistos = new Map(); let js = ''; let plantilla = ''; const paquete = empacar(); const cerrar = (s) => s.replaceAll('</script', '<\\/script');
for (const n of ORDEN) {
  let t = lee(`web/js/${n}.js`);
  for (const m of t.matchAll(/^import \{([^}]+)\} from '\.\/(\w+)\.js';$/gm)) for (const x of m[1].split(',').map((s) => s.trim())) if (vistos.get(x) !== m[2]) throw new Error(`${n}.js importa «${x}» de ${m[2]}.js, pero ahí no existe o va después`);
  for (const m of t.matchAll(/^(export )?(?:async )?(?:const|let|function\*?|class) ([\w$]+)/gm)) { if (vistos.has(m[2])) throw new Error(`«${m[2]}» está repetido en ${n}.js`); vistos.set(m[2], m[1] ? n : `${n} (privado)`); }
  t = t.replace(/^import .*$/gm, '').replace(/^export /gm, '').replace(SOLO_NOTA, '');
  js += `\n// ---- ${n}.js ----\n${t}`; plantilla += `\n// ---- ${n}.js ----\n${paquete.archivo(n, t)}`;
}
const { malos, faltan } = revisar(); if (malos.length) throw new Error(`Traducciones dañadas:\n${malos.join('\n')}`); for (const i of IDIOMAS) if (faltan[i].length) console.warn(`Aviso: ${i} sin traducir ${faltan[i].length} textos (salen en español). Lista: node tools/idiomas.mjs faltan ${i}`);
if (armar(plantilla, paquete.t.es, paquete.t.es) !== js) throw new Error('El código en español no se volvió a armar igual: revisa tools/idiomas.mjs');
new Function(js); for (const i of IDIOMAS) new Function(armar(plantilla, paquete.t[i], paquete.t.es)); // falla aquí si una traducción rompe el código
const idiomas = { es: { t: paquete.t.es }, ...Object.fromEntries(IDIOMAS.map((i) => [i, { ...fijos(i), t: paquete.t[i] }])) };
const { ICONOS } = await import('../web/js/arte.js'); const { marcaChica } = await import('../web/js/marca.js');
const nav = [['inicio'], ['biblioteca'], ['buscar', 'lupa'], ['radio'], ['metricas']].map(([r, ic = r], i) => `<a href="#/${r}" data-r="${r}">${ICONOS[ic]}<span>${NAV[i]}</span></a>`).join('');
const base = lee('web/base.json'); // las canciones de la trivia, dentro del mismo archivo para que sirvan sin internet
// Las sombras (GLSL) van sin comentarios ni sangría.
const sombras = Object.fromEntries(readdirSync(new URL('web/sombras/', raiz)).filter((f) => f.endsWith('.glsl')).sort().map((f) => [f.slice(0, -5), lee(`web/sombras/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s+/gm, '').trim()]));
// El hilo que mide el sonido lleva solo lo suyo: cálculo puro, sin pantalla.
const obrero = `${['perfiles', 'retrato', 'rastro', 'golpe', 'acordes', 'medida'].map((n) => lee(`web/js/${n}.js`).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n').replace(SOLO_NOTA, '')}\nonmessage = async ({ data: { n, que, l, hz } }) => { try { postMessage({ n, r: await MEDIDAS[que](l, hz) }); } catch (e) { postMessage({ n, mal: String(e.message || e) }); } };`; new Function(obrero);
// Completa, para la app y la página suelta: los nueve idiomas adentro. En la web va solo el español; otro idioma se pide aparte y queda guardado. Así la primera visita baja un tercio menos.
const pagina = (completa) => lee('web/index.html')
  .replace('<!--CABEZA-->', () => `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icono/icono-192.png"><link rel="apple-touch-icon" href="icono/icono-192.png">\n<style>${lee('web/letras.css')}${lee('web/estilos.css')}</style>`)
  .replace('<!--NAV-->', () => nav).replace('<!--MARCA-->', () => marcaChica())
  .replace('<!--CODIGO-->', () => `<script type="application/json" id="base" data-fecha="${JSON.parse(base).fecha}">${base.replaceAll('</', '<\\/')}</script>\n<script type="application/json" id="emisoras">${lee('web/emisoras.json').trim()}</script>\n<script type="text/plain" id="codigo" data-v="${version}" data-lejos="${completa ? '' : IDIOMAS.join(' ')}">const __VERSION__='${version}';\nconst SOMBRAS=${cerrar(JSON.stringify(sombras))};\nconst OBRERO=${cerrar(JSON.stringify(obrero))};\n${cerrar(plantilla)}\n</script>\n${Object.entries(idiomas).filter(([i]) => completa || i === 'es').map(([i, x]) => `<script type="application/json" data-idioma="${i}">${JSON.stringify(x).replaceAll('</', '<\\/')}</script>\n`).join('')}<script>${CARGADOR}</script>`);
rmSync(new URL('dist/', raiz), { recursive: true, force: true }); mkdirSync(new URL('dist/', raiz));
const html = pagina(true); const ligera = pagina(false); writeFileSync(new URL('dist/index.html', raiz), ligera); mkdirSync(new URL('dist/idiomas/', raiz)); for (const i of IDIOMAS) writeFileSync(new URL(`dist/idiomas/${i}-${version}.json`, raiz), JSON.stringify(idiomas[i]));
// Página pública de privacidad en cada idioma: el mismo texto de la app, sin código ni nada de afuera.
for (const i of ['es', ...IDIOMAS]) {
  const c = empacar(); const { PRIVACIDAD, VIGENTE } = await import(`data:text/javascript,${encodeURIComponent(armar(c.archivo('privacidad', lee('web/js/privacidad.js')), c.t[i], c.t.es))}`);
  const h = (i === 'es' ? lee('web/privacidad.html') : cambiarHtml(lee('web/privacidad.html'), (t) => traducir(i, 'pagina', t)).replace('lang="es-CO"', `lang="${idiomas[i].l}"`)).replace('<!--VIGENTE-->', () => VIGENTE).replace('<!--TEXTO-->', () => PRIVACIDAD.map(([t, ps]) => `<h2>${t}</h2>${ps.map((p) => `<p>${p}</p>`).join('')}`).join(''));
  writeFileSync(new URL(i === 'es' ? 'dist/privacidad.html' : `dist/privacidad.${i}.html`, raiz), h);
  if (i !== 'es') { const m = JSON.parse(lee('web/manifest.webmanifest')); const tr = (t) => traducir(i, 'pagina', t) || t; m.lang = idiomas[i].l; m.description = tr(m.description); for (const x of m.shortcuts) x.name = tr(x.name); writeFileSync(new URL(`dist/manifest.${i}.webmanifest`, raiz), JSON.stringify(m)); }
}
mkdirSync(new URL('dist/oficial/', raiz)); writeFileSync(new URL('dist/oficial/index.html', raiz), oficial(['web/js/marca.js', 'web/js/compania.js', 'web/oficial/oficial.js'], ['LM Cabina', 'LM Chivo', 'LM Rosario', 'LM Tijera', 'LM Prensa', 'LM Tubo', 'LM Plomo', 'LM Onda', 'LM Gala'])); // la página de presentación
writeFileSync(new URL('dist/base.json', raiz), base); // la que piden cada semana las apps ya instaladas
writeFileSync(new URL('dist/canales.json', raiz), lee('web/canales.json')); // el canal oficial de cada artista: se pide solo al buscar
cpSync(new URL('web/artistas/', raiz), new URL('dist/artistas/', raiz), { recursive: true }); // un archivo chico por país: se baja al abrirlo
cpSync(new URL('voces/', raiz), new URL('dist/voces/', raiz), { recursive: true }); // se bajan solo si la persona quiere; no van en el APK
writeFileSync(new URL('dist/sw.js', raiz), lee('web/sw.js').replaceAll('__VERSION__', version).replace('__MANIFIESTOS__', IDIOMAS.map((i) => `'manifest.${i}.webmanifest'`).join(', ')));
cpSync(new URL('web/manifest.webmanifest', raiz), new URL('dist/manifest.webmanifest', raiz)); cpSync(new URL('web/icono/', raiz), new URL('dist/icono/', raiz), { recursive: true });
// La extensión que cuenta lo que suena en otras pestañas, en un ZIP que se baja de la misma página.
const piezas = readdirSync(new URL('extension/', raiz)).filter((f) => /\.(js|json)$/.test(f)).sort().map((f) => [f, readFileSync(new URL(`extension/${f}`, raiz))]); writeFileSync(new URL('dist/extension.zip', raiz), hacerZip([...piezas, ['icono.png', readFileSync(new URL('web/icono/icono-192.png', raiz))]].map(([n, b]) => [`Like-Music-extension/${n}`, b])));
const act = new URL('android/app/src/main/assets/', raiz); mkdirSync(act, { recursive: true }); writeFileSync(new URL('index.html', act), html); cpSync(new URL('web/recibir.html', raiz), new URL('recibir.html', act));
console.log(`Like Music ${version}: la app ${(html.length / 1024).toFixed(0)} KB, la web ${(ligera.length / 1024).toFixed(0)} KB`);
