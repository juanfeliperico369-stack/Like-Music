// Dibuja los íconos PNG desde el símbolo de los estratos. Solo hace falta si cambia el logo. Requiere Playwright.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const capas = [['#2CE5C8', 13], ['#F2407A', 25], ['#FFB02E', 34], ['#5B6CFF', 25], ['#D98BFF', 13]];
const svg = (esc, radio) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 48 48"><rect width="48" height="48" rx="${radio}" fill="#0C0F22"/><g transform="translate(24 24) scale(${esc}) translate(-23.5 -24)">${capas.map(([c, w], i) => `<rect x="8" y="${5 + i * 8}" width="${w}" height="6" rx="1" fill="${c}"/>`).join('')}</g></svg>`;
const n = await chromium.launch(); const p = await n.newPage();
for (const [nombre, t, e, r] of [['icono-192', 192, 0.74, 9], ['icono-512', 512, 0.74, 9], ['icono-mascara-512', 512, 0.6, 0]]) {
  await p.setViewportSize({ width: t, height: t }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${t}px;height:${t}px}</style>${svg(e, r)}`);
  await p.screenshot({ path: new URL(`../web/icono/${nombre}.png`, import.meta.url).pathname, omitBackground: true });
}
await n.close();
