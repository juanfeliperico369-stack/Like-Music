// El letrero para el inicio de Android TV: 320 × 180, con la marca y la letra de la app. Solo hace falta si cambia el logo. Necesita Playwright: node tools/letrero.mjs
import { createRequire } from 'node:module'; import { mkdirSync, readFileSync } from 'node:fs';
import { TINTAS_MARCA, marcaChica } from '../web/js/marca.js';
const { chromium } = createRequire(import.meta.url)('playwright'); const raiz = new URL('../', import.meta.url); const d = new URL('android/app/src/main/res/drawable-xhdpi/', raiz); mkdirSync(d, { recursive: true });
const letras = readFileSync(new URL('web/letras.css', raiz), 'utf8'); const css = readFileSync(new URL('web/estilos.css', raiz), 'utf8'); const letra = process.argv[2] || (css.match(/\[data-e=cosmos\]\{[^}]*--cond:([^;}]+)/)?.[1] ?? 'system-ui');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.setContent(`<style>${letras}body{margin:0;width:320px;height:180px;background:${TINTAS_MARCA.noche};color:#F3E7D2;display:grid;grid-template-columns:150px 1fr;align-items:center}svg{width:142px;margin-left:10px}h1{font:700 46px/.95 ${letra};margin:0 0 0 8px}</style>${marcaChica()}<h1>Like<br>Music</h1>`);
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: new URL('letrero.png', d).pathname }); await b.close(); console.log(`Letrero listo, con ${letra}`);
