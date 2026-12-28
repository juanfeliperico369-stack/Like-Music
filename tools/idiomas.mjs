// Idiomas sin tocar el código: el código se escribe en español y aquí se separan sus textos para cambiarlos por los de web/idiomas/*.txt.
// Un texto es una cadena o el trozo de una plantilla que queda entre dos etiquetas. Los ${…} se ven como {0}, {1}… y la traducción los puede cambiar de orden.
// Uso: node tools/idiomas.mjs            → cuenta y dice qué falta o qué sobra
//      node tools/idiomas.mjs faltan en  → lista lo que falta, listo para completar
import { readFileSync, readdirSync } from 'node:fs';
const raiz = new URL('../', import.meta.url);
/** Código de la página y nombre que ve la persona. Un idioma nuevo: su línea aquí y en web/js/acogida.js, su web/idiomas/xx.json y su values-xx/textos.xml en Android. */
export const LISTA = { es: ['es-CO', 'Español'], en: ['en', 'English'], pt: ['pt-BR', 'Português'], fr: ['fr', 'Français'], it: ['it', 'Italiano'], de: ['de', 'Deutsch'], nl: ['nl', 'Nederlands'], ca: ['ca', 'Català'], id: ['id', 'Bahasa Indonesia'] };
export const IDIOMAS = Object.keys(LISTA).filter((i) => i !== 'es');
const LETRA = /[A-Za-zÁÉÍÓÚÑÜáéíóúñü]/;
const ANTES_DE_REGEX = /(?:^|[(,=:[!&|?{};+\-*%~^<>]|\b(?:return|typeof|case|in|of|await|yield))\s*$/;

/** Parte el código en trozos: texto suelto, { c: cadena } y { p: plantilla }. Unidos en orden dan exactamente el original. */
export function trocear(s, i = 0, hastaLlave = false) {
  const out = []; let crudo = ''; let hondo = 0; const suelta = () => { if (crudo) out.push(crudo); crudo = ''; };
  const previo = () => { let p = crudo; if (!p.trim()) p = out.length ? (typeof out.at(-1) === 'string' ? out.at(-1) : ')') : ''; return p.replace(/\/\*[\s\S]*?\*\/\s*$/, ''); };
  while (i < s.length) {
    const x = s[i];
    if (x === '/' && s[i + 1] === '/') { const f = s.indexOf('\n', i); const j = f < 0 ? s.length : f; crudo += s.slice(i, j); i = j; continue; }
    if (x === '/' && s[i + 1] === '*') { const j = s.indexOf('*/', i) + 2; crudo += s.slice(i, j); i = j; continue; }
    if (x === '/' && ANTES_DE_REGEX.test(previo().slice(-40))) { let j = i + 1; let clase = false; for (; s[j] !== '/' || clase; j++) { if (s[j] === '\n') throw new Error(`expresión regular sin cerrar: ${s.slice(i, i + 60)}`); if (s[j] === '\\') j++; else if (s[j] === '[') clase = true; else if (s[j] === ']') clase = false; } crudo += s.slice(i, j + 1); i = j + 1; continue; }
    if (x === "'" || x === '"') { let j = i + 1; for (; s[j] !== x; j++) { if (j >= s.length || s[j] === '\n') throw new Error(`comilla sin cerrar: ${s.slice(i, i + 60)}`); if (s[j] === '\\') j++; } suelta(); out.push({ c: s.slice(i + 1, j), q: x }); i = j + 1; continue; }
    if (x === '`') {
      suelta(); const partes = ['']; const huecos = []; let j = i + 1;
      for (; s[j] !== '`';) { if (s[j] === '\\') { partes[partes.length - 1] += s.slice(j, j + 2); j += 2; } else if (s[j] === '$' && s[j + 1] === '{') { const [h, f] = trocear(s, j + 2, true); huecos.push(h); partes.push(''); j = f; } else partes[partes.length - 1] += s[j++]; }
      out.push({ p: partes, h: huecos }); i = j + 1; continue;
    }
    if (hastaLlave) { if (x === '{') hondo++; else if (x === '}') { if (!hondo) { suelta(); return [out, i + 1]; } hondo--; } }
    crudo += x; i++;
  }
  suelta(); return hastaLlave ? [out, i] : out;
}

const crudoA = (s) => s.replace(/\\(u\{?[0-9a-fA-F]+\}?|x[0-9a-fA-F]{2}|[\s\S])/g, (_, e) => (e[0] === 'u' ? String.fromCodePoint(parseInt(e.replace(/[u{}]/g, ''), 16)) : e[0] === 'x' ? String.fromCharCode(parseInt(e.slice(1), 16)) : { n: '\n', t: '\t' }[e] ?? e));
const aCrudo = (s, q) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replaceAll(q, `\\${q}`).replace(/\$\{/g, '\\${');
// Una cadena es texto para la persona si trae espacio, mayúscula inicial, tilde o signo; una palabra suelta en minúscula suele ser un nombre interno.
const parece = (t) => PALABRAS.has(t) || (LETRA.test(t) && (t === 'es-CO' || /^\s*[A-ZÁÉÍÓÚÑ¿¡«][a-záéíóúñü]/.test(t) || /[áéíóúñü¿¡«»…]/.test(t) || (/[a-záéíóúñ]{2,} |^ ?[a-záéíóúñ]+ $| [a-záéíóúñ]{2,}/.test(t) && !/^[a-z-]+( [a-z-]+)*$/.test(t)) || /^[a-záéíóúñ]+( [a-záéíóúñ]+)+$/.test(t)));
// Una palabra suelta también es texto en estos casos: los dos lados de un plural y esta lista corta.
const EN_PLURAL = /(?:\b(?:tras: |unidad = )|=== 1 \? (?:\u0000 : )?|\bplural\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*,\s*(?:\u0000,\s*)?)$/;
const PALABRAS = new Set(['ahora', 'ayer', 'lunes', 'martes', 'jueves', 'viernes', 'domingo', 'dispositivo', 'mes', ' (aprox.)', ' (saltada)', 'a. m.', 'p. m.']);
// Código que se parece a un texto: selectores, direcciones, atributos, medidas y nombres de error.
const CODIGO = /:\/\/|rgba\(|registerProcessor|onmessage=\(|^[\w -]{400,}$|^[[#]|^\.[\w-]|\{\d\}px|hsla?\(|xmlns|viewBox|data-|\b(?:style|class|stroke|transform|lang)=|aria-current|^[\w-]+:\{\d\}|\w\(\{|=\{|^\/|Error$|^[\w-]+-\{0\}|\{0\}\.\w+$|\bAND\b|prefers-|image\/|^Content-Type|Bearer|\{0\}(?:&|#|\?\w)/;
const CODIGO_2 = /^(?:[MLQH]|c[ft])(?:[MLQHVAZzlqhTtSs]|\{\d+\}|[\d\s.,-])+$|^\d{3} \d+px |^HTTP |^rgid:|^\{\d\}(?::00Z|T1| UTC)|^<svg$|^(?:reto|trivia|a|q|n)\{0\}$|^(?:width=device|strict-origin|body\{)|^\{0\}\/(?:files|about|\{1\}\?)/;
const IGUAL = new Set(readFileSync(new URL('web/idiomas/igual.txt', raiz), 'utf8').split('\n').filter(Boolean));
const ATRIBUTO = /\b(aria-label|placeholder|title|alt|content|label)="([^"]*)"/g;
const JUNTAS = /^<\/?(?:b|strong|em|q)>$/;

const elegir = (t, crudo, huecos, q, unidad) => (!LETRA.test(t.replace(/\{\d+\}|<[^>]*>|&#?\w+;/g, '')) || CODIGO.test(t) || CODIGO_2.test(t) || IGUAL.has(t) ? null : unidad(t, crudo, huecos, q));
/** Parte un HTML por sus etiquetas y ofrece cada pedazo de texto y cada atributo que se lee. */
function segmentar(todo, huecos, q, unidad) {
  const con = (s) => s.replace(/\u0001(\d+)\u0002/g, (_, n) => `\${${huecos[n]}}`);
  const texto = (s) => {
    const [, a, medio, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); const usados = []; const t = crudoA(medio.replace(/\u0001(\d+)\u0002/g, (_, n) => { usados.push(+n); return `{${usados.length - 1}}`; }));
    return a + (elegir(t, medio, usados.map((n) => huecos[n]), q, unidad) ?? con(medio)) + b;
  };
  const salida = [];
  for (const parte of todo.split(/(<(?:[^<>"]|"[^"]*")*>)/)) {
    if (/^<.*>$/s.test(parte) && !JUNTAS.test(parte)) salida.push([1, parte]); else if (salida.at(-1)?.[0] === 0) salida.at(-1)[1] += parte; else salida.push([0, parte]);
  }
  return salida.map(([etiqueta, s]) => (etiqueta ? con(s.replace(ATRIBUTO, (_, n, v) => `${n}="${texto(v).replace(/\$\{/g, '\u0003')}"`)).replaceAll('\u0003', '${') : texto(s))).join('');
}

/** Recorre los trozos y llama a `unidad(texto, crudo, huecos, tipo)`, que devuelve el código que va en su lugar. */
export function recorrer(trozos, unidad) {
  let previo = '';
  return trozos.map((x) => {
    if (typeof x === 'string') { previo = (previo + x).slice(-80); return x; }
    if ('c' in x) { const t = crudoA(x.c); const u = parece(t) || (LETRA.test(t) && EN_PLURAL.test(previo)); previo += '\u0000'; if (!u) return x.q + x.c + x.q; return x.q + (/<\w/.test(t) ? segmentar(x.c, [], x.q, unidad) : elegir(t, x.c, [], x.q, unidad) ?? x.c) + x.q; }
    previo += '\u0000';
    const huecos = x.h.map((h) => recorrer(h, unidad));
    return `\`${segmentar(x.p.map((p, i) => p + (i < huecos.length ? `\u0001${i}\u0002` : '')).join(''), huecos, '`', unidad)}\``;
  }).join('');
}

const leer = (r) => readFileSync(new URL(r, raiz), 'utf8');
/** Lista de textos de un archivo, en orden y sin repetir. */
export function textos(codigo) { const l = new Set(); recorrer(trocear(codigo), (t) => { l.add(t); return null; }); return [...l]; }
export const igual = (codigo) => recorrer(trocear(codigo), () => null) === codigo;
/** Los textos de una página HTML escrita a mano (web/index.html, web/privacidad.html y el manifiesto). */
/** Archivos sin textos para la persona: reglas y direcciones. */
export const SIN_TEXTO = new Set(['arbol', 'lecturas', 'jerga', 'traductor', 'tonadas']);
const PAGINAS = ['web/index.html', 'web/privacidad.html'];
export function cambiarHtml(html, unidad) { const cuerpo = html.replace(/<!--[\s\S]*?-->/g, (x) => x.replace(/./g, '\uE010')); const f = segmentar(cuerpo, [], '\uE011', (t) => { const r = unidad(t); return r ?? null; }); let i = 0; const notas = html.match(/<!--[\s\S]*?-->/g) || []; return f.replace(/\uE010+/g, () => notas[i++]); }
const deHtml = (html) => { const l = new Set(); cambiarHtml(html, (t) => { l.add(t); return null; }); return [...l]; };
export const NAV = ['Inicio', 'Biblioteca', 'Buscar', 'Radio', 'Tú'];
const deManifiesto = (m) => [m.description, ...m.shortcuts.map((x) => x.name)];

/** { archivo: [textos] } de toda la app. */
export function inventario() {
  const r = {}; for (const f of readdirSync(new URL('web/js/', raiz)).filter((x) => x.endsWith('.js') && !SIN_TEXTO.has(x.slice(0, -3))).sort()) r[f.slice(0, -3)] = textos(leer(`web/js/${f}`));
  r.pagina = [...new Set([...NAV, ...PAGINAS.flatMap((p) => deHtml(leer(p))), ...deManifiesto(JSON.parse(leer('web/manifest.webmanifest')))])]; return r;
}
const TABLAS = {}; const tabla = (i) => (TABLAS[i] ||= JSON.parse(leer(`web/idiomas/${i}.json`)));
/** La traducción de un texto. «archivo:texto» gana cuando la misma palabra cambia de sentido. Sin traducción devuelve null. */
export const traducir = (i, archivo, t) => tabla(i)[`${archivo}:${t}`] ?? tabla(i)[t] ?? null;
const sinHuecos = (s) => [...s.matchAll(/\{(\d+)\}/g)].map((m) => m[1]).sort().join(); const etiquetas = (s) => (s.match(/<[^>]*>/g) || []).sort().join();
/** Errores que dañarían la app: huecos perdidos, etiquetas distintas o comillas que cierran un atributo. */
export function revisar() {
  const inv = inventario(); const r = { faltan: {}, malos: [], sobran: [] };
  for (const i of IDIOMAS) {
    const usados = new Set(); r.faltan[i] = [];
    for (const [a, l] of Object.entries(inv)) for (const t of l) {
      const v = traducir(i, a, t); usados.add(t); usados.add(`${a}:${t}`); if (v === null) { r.faltan[i].push(`${a}:${t}`); continue; }
      if (sinHuecos(v) !== sinHuecos(t)) r.malos.push(`${i} · huecos · ${t} → ${v}`); if (etiquetas(v) !== etiquetas(t)) r.malos.push(`${i} · etiquetas · ${t} → ${v}`);
      if (v.includes('"') && !t.includes('"')) r.malos.push(`${i} · comilla recta · ${v}`); if ((t.match(/%s/g) || []).length !== (v.match(/%s/g) || []).length) r.malos.push(`${i} · %s · ${v}`);
      if (/^\s/.test(t) !== /^\s/.test(v) || /\s$/.test(t) !== /\s$/.test(v)) r.malos.push(`${i} · espacio al borde · «${t}» → «${v}»`);
    }
    for (const k of Object.keys(tabla(i))) if (!usados.has(k)) r.sobran.push(`${i} · ${k}`);
  }
  return r;
}

// ---- Para compilar ----
const [ABRE, SEPARA, CIERRA, H1, H2] = ['\uE000', '\uE001', '\uE002', '\uE003', '\uE004'];
/** Cambia los textos del código por números y guarda cada idioma aparte. El cargador (CARGADOR) lo vuelve a armar en el idioma de la persona. */
export function empacar() {
  const t = Object.fromEntries(['es', ...IDIOMAS].map((i) => [i, []])); const ids = new Map();
  const archivo = (nombre, codigo) => (SIN_TEXTO.has(nombre) ? codigo : recorrer(trocear(codigo), (texto, crudo, huecos, q) => {
    const k = `${nombre}\n${q}\n${crudo.replace(/\u0001\d+\u0002/g, '\u0001')}`; let n = ids.get(k);
    if (n === undefined) {
      ids.set(k, n = t.es.length); let c = 0; t.es.push(crudo.replace(/\u0001\d+\u0002/g, () => `${H1}${c++}${H2}`));
      for (const i of IDIOMAS) { const v = traducir(i, nombre, texto); t[i].push(v === null ? 0 : aCrudo(v, q).replace(/\{(\d+)\}/g, `${H1}$1${H2}`)); }
    }
    return `${ABRE}${n}${huecos.map((h) => SEPARA + h).join('')}${CIERRA}`;
  }));
  return { archivo, t };
}
/** Arma el código en un idioma. Va también dentro de la página. */
export function armar(plantilla, textos, base) {
  const P = plantilla.split(/([\uE000-\uE002])/); let i = 0;
  const leerHasta = () => { let o = ''; while (i < P.length) { const x = P[i]; if (x === '\uE001' || x === '\uE002') return o; i++; if (x !== '\uE000') { o += x; continue; } const n = leerHasta(); const h = []; while (P[i] === '\uE001') { i++; h.push(leerHasta()); } i++; o += (textos[n] || base[n]).replace(/\uE003(\d+)\uE004/g, (_, k) => '${' + h[k] + '}'); } return o; };
  return leerHasta();
}
/** En una tablet los textos dicen tablet. Las reglas arreglan también el artículo; las palabras no cambian en los nombres internos. */
export const PALABRA_TABLETA = {
  es: [['([Tt]u|[Ss]u) celular', '$1 tablet'], ['([Dd])el celular', '$1e la tablet'], ['([Aa])l celular', '$1 la tablet'], ['El mismo celular', 'La misma tablet'], ['el mismo celular', 'la misma tablet'], ['El celular', 'La tablet'], ['el celular', 'la tablet'], ['([EeUu]ste|[Uu]n|[Ee]se) celular', (_, a) => `${{ este: 'esta', Este: 'Esta', un: 'una', Un: 'Una', ese: 'esa', Ese: 'Esa' }[a] || a} tablet`], ['celular', 'tablet'], ['Celular', 'Tablet']],
  en: [['phone', 'tablet'], ['Phone', 'Tablet']], pt: [['celular', 'tablet'], ['Celular', 'Tablet']], it: [['telefono', 'tablet'], ['Telefono', 'Tablet']], nl: [['telefoon', 'tablet'], ['Telefoon', 'Tablet']], id: [['ponsel', 'tablet'], ['Ponsel', 'Tablet'], ['ponselmu', 'tabletmu'], ['Ponselmu', 'Tabletmu']],
  fr: [['([Dd])u téléphone', '$1e la tablette'], ['([Aa])u téléphone', 'à la tablette'], ['Le téléphone', 'La tablette'], ['le téléphone', 'la tablette'], ['Ton téléphone', 'Ta tablette'], ['ton téléphone', 'ta tablette'], ['Ce téléphone', 'Cette tablette'], ['ce téléphone', 'cette tablette'], ['([Uu])n téléphone', '$1ne tablette'], ['téléphone', 'tablette'], ['Téléphone', 'Tablette']],
  de: [['Handys', 'Tablets'], ['Handy', 'Tablet']], ca: [['([Dd])el mòbil', '$1e la tauleta'], ['([Aa])l mòbil', '$1 la tauleta'], ['El teu mòbil', 'La teva tauleta'], ['el teu mòbil', 'la teva tauleta'], ['([Dd])el teu mòbil', '$1e la teva tauleta'], ['([Dd])el mateix mòbil', '$1e la mateixa tauleta'], ['teu mòbil', 'teva tauleta'], ['El mòbil', 'La tauleta'], ['el mòbil', 'la tauleta'], ['Aquest mòbil', 'Aquesta tauleta'], ['aquest mòbil', 'aquesta tauleta'], ['([Uu])n mòbil', '$1na tauleta'], ['mòbil', 'tauleta'], ['Mòbil', 'Tauleta']],
};
export function paraTableta(reglas, t) { let r = t; for (const [a, b] of reglas) r = r.replace(new RegExp(`(?<![\\p{L}])${a}(?![\\p{L}])`, 'gu'), b); return r; }
/** Lo que corre primero en la página: escoge el idioma (el elegido, el del sistema o inglés), cambia lo fijo y pone a andar la app. */
const cargador = () => {
  const uno = (q) => document.getElementById(q); const C = uno('codigo').textContent; const cajas = Object.fromEntries([...document.querySelectorAll('script[data-idioma]')].map((x) => [x.dataset.idioma, x]));
  let suyo = ''; try { suyo = localStorage.getItem('lm-idioma') || ''; } catch { /* sin permiso para guardar: manda el del sistema */ }
  const D = uno('codigo').dataset; const lejos = D.lejos.split(' '); const pedido = [suyo, ...(navigator.languages || [navigator.language])].map((x) => String(x).slice(0, 2).toLowerCase()).find((x) => cajas[x] || lejos.includes(x)) || 'en';
  const deCaja = (i) => JSON.parse(cajas[i].textContent); const es = deCaja('es'); const armarEn = (l, T) => { const F = T.f; for (const x of [uno('codigo'), ...Object.values(cajas)]) x.remove(); // solo se lee el idioma que se usa
  const ancha = Math.min(screen.width, screen.height) >= 600 && (window.LMAndroid || /Android|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent))); window.LM_TABLETA = !!ancha; if (ancha) for (const x of [T.t, es.t]) x.forEach((t, i) => { if (t) x[i] = paraTableta(PALABRA_TABLETA[x === es.t ? 'es' : l] || [], t); });
  if (F) {
    document.documentElement.lang = T.l; const n = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (n.nextNode()) { const x = n.currentNode; const v = F[x.data.trim()]; if (v) x.data = v; }
    for (const e of document.querySelectorAll('[aria-label],meta[name=description]')) { const a = e.localName === 'meta' ? 'content' : 'aria-label'; const v = F[e.getAttribute(a)]; if (v) e.setAttribute(a, v); }
    const m = document.querySelector('link[rel=manifest]'); if (m) m.href = `manifest.${l}.webmanifest`;
  }
  const s = document.createElement('script'); s.textContent = `'use strict';(()=>{const __NOMBRES__=${JSON.stringify(T.n || {})};${armar(C, T.t, es.t)}})();`; document.body.append(s); };
  if (cajas[pedido]) return armarEn(pedido, pedido === 'es' ? es : deCaja(pedido));
  // En la web los otros idiomas van aparte. Si no llega, la app abre igual, en español.
  window.LM_IDIOMA = `idiomas/${pedido}-${D.v}.json`; fetch(window.LM_IDIOMA).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((T) => armarEn(pedido, T), () => armarEn('es', es));
};
export const CARGADOR = `(()=>{const PALABRA_TABLETA={${Object.entries(PALABRA_TABLETA).map(([k, l]) => `${k}:[${l.map(([a, b]) => `[${JSON.stringify(a)},${typeof b === 'string' ? JSON.stringify(b) : b.toString()}]`).join()}]`).join()}};${paraTableta.toString()}\n${armar.toString()}\n(${cargador.toString()})();})();`;
/** Textos fijos, nombres de lugares y código de idioma para la página. */
export function fijos(i) { const f = {}; for (const t of inventario().pagina) { const v = traducir(i, 'pagina', t); if (v) f[t] = v; } const n = JSON.parse(leer('web/idiomas/nombres.json')); return { l: LISTA[i][0], f, n: Object.fromEntries(Object.entries(n).filter(([k, v]) => v[i] && v[i] !== k).map(([k, v]) => [k, v[i]])) }; }

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const r = revisar(); const [, , que, i] = process.argv;
  if (que === 'faltan') console.log((r.faltan[i] || []).join('\n'));
  else { for (const x of IDIOMAS) console.log(`${x}: faltan ${r.faltan[x].length}`); if (r.malos.length) console.log(r.malos.join('\n')); if (r.sobran.length) console.log(`Sobran ${r.sobran.length}:\n${r.sobran.join('\n')}`); }
}
