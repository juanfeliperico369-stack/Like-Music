// Versión de muestra para publicar como página suelta en claude.ai: sin política propia, manifiesto ni salida a internet.
// Uso: node tools/construir.mjs && node tools/enlace.mjs  →  dist-enlace/index.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const raiz = new URL('../', import.meta.url); let h = readFileSync(new URL('android/app/src/main/assets/index.html', raiz), 'utf8');
const cambiar = (a, b) => { if (!a.test(h)) throw new Error(`No se encontró ${a}`); h = h.replace(a, () => b); };
cambiar(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '');
cambiar(/<link rel="manifest"[^\n]*\n/, '');
cambiar(/<title>[^<]*<\/title>/, '<title>Like Music</title>\n<meta name="claude:search" content="Like Music, reproductor y contador de música en español. Junta todas las versiones de una canción, muestra cuántas veces la oíste y la convierte en escenas interactivas: arena que vibra, partitura gráfica, picó y luz. Tiene un ejemplo listo para probar; cuatro estéticas dibujadas por código: novela gráfica, neón, cartel y vitral.">\n<script>window.LM_ENLACE=true</script>');
mkdirSync(new URL('dist-enlace/', raiz), { recursive: true }); writeFileSync(new URL('dist-enlace/index.html', raiz), h);
console.log(`dist-enlace/index.html, ${(h.length / 1024).toFixed(0)} KB`);
