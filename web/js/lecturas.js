// Leer en otros idiomas: los números, las siglas y las palabras que se pegan al hablar. Cada idioma trae sus tablas con su voz (garganta.js); aquí van las reglas. Es igual en Like Music y en Like Book.
const RO_L = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
/** Un entero en palabras. T.n son las palabras del idioma: { u: 0 a 19 o más, d: decenas, c: cien, m: mil, M: [millón, millones] }. Pura. */
export function cifraL(l, n, T) {
  const { u, d, M } = T.n; const de = (x) => cifraL(l, x, T); if (n > 999999999999) return [...String(n)].map((c) => u[+c]).join(' '); if (n < u.length) return u[n];
  if (n < 100) {
    const a = Math.floor(n / 10); const b = n % 10; if (l === 'de') return `${b ? `${b === 1 ? 'ein' : u[b]}und` : ''}${d[a]}`; if (l === 'en') return d[a] + (b ? `-${u[b]}` : ''); if (l === 'pt') return d[a] + (b ? ` e ${u[b]}` : '');
    if (l === 'it') return !b ? d[a] : (b === 1 || b === 8 ? d[a].slice(0, -1) : d[a]) + (b === 3 ? 'tré' : u[b]); if (a === 7 || a === 9) return `${d[a - 1]}${n === 71 ? ' et ' : '-'}${u[n % 20]}`; if (n === 80) return 'quatre-vingts'; return d[a] + (!b ? '' : b === 1 && a < 8 ? ' et un' : `-${u[b]}`);
  }
  if (n < 1000) { const a = Math.floor(n / 100); const b = n % 100; if (l === 'pt') return n === 100 ? 'cem' : T.n.cs[a] + (b ? ` e ${de(b)}` : ''); if (l === 'de') return `${a === 1 ? 'ein' : u[a]}hundert${b ? de(b) : ''}`; if (l === 'en') return `${u[a]} hundred${b ? ` ${de(b)}` : ''}`; if (l === 'it') return `${a > 1 ? u[a] : ''}cento${b ? de(b) : ''}`; return `${a > 1 ? `${u[a]} ` : ''}cent${a > 1 && !b ? 's' : ''}${b ? ` ${de(b)}` : ''}`; }
  if (n < 1e6) { const a = Math.floor(n / 1000); const b = n % 1000; const e = l === 'pt' && b && (b < 101 || b % 100 === 0) ? ' e ' : ' '; if (l === 'de') return `${a === 1 ? 'ein' : de(a)}tausend${b ? de(b) : ''}`; if (l === 'it') return `${a === 1 ? 'mille' : `${de(a)}mila`}${b ? ` ${de(b)}` : ''}`; return `${a === 1 && l !== 'en' ? '' : `${de(a).replace(/cents$/, 'cent').replace(/vingts$/, 'vingt')} `}${l === 'en' ? 'thousand' : 'mil'}${l === 'fr' ? 'le' : ''}${b ? e + de(b) : ''}`; }
  const g = n < 1e9 ? 1e6 : 1e9; const a = Math.floor(n / g); const b = n % g; const k = g === 1e6 ? 0 : 2; return `${a === 1 ? { de: 'eine', it: 'un', fr: 'un', pt: 'um' }[l] || 'one' : de(a)} ${M[k + (a > 1 ? 1 : 0)]}${b ? ` ${de(b)}` : ''}`;
}
/** Un año suelto: 1987 se dice distinto en inglés y en alemán. Pura. */
export function anioL(l, n, T) { if ((l !== 'en' && l !== 'de') || n < 1100 || n > 2099 || (n >= 2000 && n < 2010) || (l === 'de' && n >= 2000)) return cifraL(l, n, T); const a = Math.floor(n / 100); const b = n % 100; if (l === 'de') return `${cifraL(l, a, T)}hundert${b ? cifraL(l, b, T) : ''}`; return `${cifraL(l, a, T)} ${!b ? 'hundred' : b < 10 ? `oh ${T.n.u[b]}` : cifraL(l, b, T)}`; }
function ordinalL(l, n, T) {
  if (T.o?.[n]) return T.o[n]; const c = cifraL(l, n, T); if (l === 'en') { const p = c.split(/(?=[ -][a-z]+$)/); const u = p.pop(); const s = u.replace(/^[ -]/, ''); const k = T.n.u.indexOf(s); return p.join('') + u.slice(0, u.length - s.length) + (T.o[k] || (s.endsWith('y') ? `${s.slice(0, -1)}ieth` : `${s}th`)); }
  if (l === 'fr') return `${c.replace(/e$/, '').replace(/cinq$/, 'cinqu').replace(/neuf$/, 'neuv').replace(/s$/, '')}ième`; if (l === 'de') return `${c}${n < 20 ? 'te' : 'ste'}`; if (l === 'it') return `${c.replace(/[aeio]$/, '')}esimo`; return c;
}
/** Escribe con palabras las cifras, las siglas y las abreviaturas. Una sigla queda como «@b @b @c»: se dice letra por letra. Pura. */
export function escritoL(l, texto, T) {
  let s = ` ${texto.normalize('NFC').replace(/[’`´ʼ]/g, "'").replace(/[\u00a0\u202f\s]+/g, ' ')} `; const mil = l === 'en' ? ',' : l === 'fr' ? ' ' : '.'; const dec = l === 'en' ? '.' : ','; const num = (x) => cifraL(l, +x, T);
  s = s.replace(/(?<=[\s("«“„])(\p{L}{1,5}\.(?:\s?\p{L}{1,2}\.)?)(?=[\s,;:)»”"])/gu, (m) => T.ab[m.toLowerCase().replace(/\s/g, '')] || m).replace(/\s*&\s*/g, ` ${T.y} `).replace(/(\d)\s*%/g, `$1 ${T.pc}`).replace(/\bR\$/g, 'R').replace(/(?<!\p{L})(R|[$€£])\s?(\d[\d.,]*)/gu, (_, a, b) => `${b.replace(/[.,]+$/, '')} ${T.mo[a]}${/[.,]$/.test(b) ? b.at(-1) : ''}`).replace(/(\d)\s?([$€£])/g, (_, a, b) => `${a} ${T.mo[b]}`);
  s = s.replace(new RegExp(`\\d{1,3}(?:[${mil}']\\d{3})+(?!\\d)`, 'g'), (m) => ` ${num(m.replace(/\D/g, ''))} `).replace(/\b(\d{1,2}):(\d{2})\b/g, (_, a, b) => `${+a}${T.h} ${+b || (l === 'en' ? "o'clock" : '')}`);
  if (l === 'en') s = s.replace(/\b(\d+)(?:st|nd|rd|th)\b/g, (_, a) => ordinalL(l, +a, T)).replace(/\b(1[1-9]|20)?(\d)0s\b/g, (_, a, b) => `${a ? `${num(a)} ` : ''}${(T.n.d[b] || 'hundred').replace(/y$/, 'ie')}s`);
  else if (l === 'fr') s = s.replace(/\b(\d+)(?:er|re|ère|e|ème|è)(?!\p{L})/gu, (_, a) => ordinalL(l, +a, T)); else if (l === 'de') s = s.replace(new RegExp(`(\\d{1,2})\\. (?=${T.meses})`, 'g'), (_, a, i, t) => `${ordinalL(l, +a, T)}${/(am|dem|den|vom|zum|beim|im) $/i.test(t.slice(0, i)) ? 'n' : ''} `); else s = s.replace(/(\d+)\s?([ºª°])/g, (_, a, b) => (b === 'ª' ? ordinalL(l, +a, T).replace(/o(?=\s|$)/g, 'a') : ordinalL(l, +a, T)));
  s = s.replace(new RegExp(`(\\d+)\\${dec}(\\d+)`, 'g'), (_, a, b) => `${num(a)} ${T.co} ${b.length < 3 && b[0] !== '0' && l !== 'en' && l !== 'de' ? num(b) : [...b].map((c) => T.n.u[+c]).join(' ')}`).replace(/(\d)\s?[-–]\s?(\d)/g, `$1 ${T.a} $2`).replace(/\d+/g, (m) => ` ${m.length > 12 || (m.length > 1 && m[0] === '0') ? [...m].map((c) => T.n.u[+c]).join(' ') : m.length === 4 ? anioL(l, +m, T) : num(m)} `);
  // Un romano solo se lee como número tras un nombre, un capítulo o un siglo. Las siglas, letra por letra si no se dejan leer.
  s = s.replace(/(?<![\p{L}'@])\p{Lu}[\p{Lu}]+(?![\p{L}'])/gu, (m, i) => {
    const k = m.toLowerCase(); if (/^[ivxlcdm]+$/.test(k) && /^m{0,3}(cm|cd|d?c{0,3})(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/.test(k)) { const antes = s.slice(0, i); if (/(\p{Lu}[\p{Ll}']+|\p{L}{4,}) $/u.test(antes)) { const n = [...k].reduce((t, c, j) => t + (RO_L[c] < (RO_L[k[j + 1]] || 0) ? -RO_L[c] : RO_L[c]), 0); return l === 'en' && /\p{Lu}\p{Ll}+ $/u.test(antes) && !/(chapter|part|volume|act|book|scene) $/i.test(antes) ? `the ${ordinalL(l, n, T)}` : num(n); } }
    return m.length < 6 && !/\p{Lu}{4}/u.test(s.slice(Math.max(0, i - 6), i)) && (!/[AEIOUÀÉÈÊÓÁÍÚÄÖÜ]/.test(m) || (m.length < 4 && T.siglas.includes(` ${k} `))) ? [...k].map((c) => `@${c}`).join(' ') : m;
  }).replace(/(?<=^|\s)(?![aàeéiouyoöAÀÉIOYEÔ]\s)(\p{Lu})(?=\s|[,;:!?])/gu, (m) => `@${m.toLowerCase()}`);
  return s.replace(/\s+/g, ' ').replace(/ (?=[,;:.!?])/g, '').trim();
}
const PAUSA_L = /[,;:.!?…]/;
/** El texto en frases y pedazos de palabras, sin sonidos todavía: [{ z: [[palabras] o signo], fin }]. Pura. */
export function trozosL(l, texto, T) {
  const limpio = escritoL(l, texto, T).replace(/[«»“”„"()[\]{}*_‹›]/g, (c) => ('([{'.includes(c) || ')]}'.includes(c) ? ', ' : ' ')).replace(/\s[-–—]+\s|—/g, ', ').replace(/\.{2,}/g, '…').replace(/[-–/]/g, ' ').replace(/[¿¡]/g, ' ').replace(/\s+([,;:.!?…])/g, '$1').replace(/,(\s*[,;:.!?…])+/g, (m) => m.trim().at(-1) || ',').replace(/^[\s,;:.]+/, ''); const r = [];
  for (const f of limpio.match(/[^.!?…]+[.!?…]*/g) || []) { const z = []; for (const t of f.match(/[^,;:.!?…]+|[,;:.!?…]+/g) || []) { if (PAUSA_L.test(t[0])) { if (z.length) z.push(t[0] === '…' ? '.' : t.includes('?') ? '?' : t[0]); continue; } const w = t.trim().toLowerCase().replace(/[^\p{L}\s'@]/gu, ' ').split(/\s+/).map((x) => x.replace(/^'+(?!s$|t|em)|'+$/g, (m, i) => (i && (l === 'fr' || l === 'it') ? "'" : ''))).filter((x) => /\p{L}/u.test(x)); if (w.length) z.push(w); } if (z.some(Array.isArray)) r.push({ z, fin: PAUSA_L.test(z.at(-1)) && !Array.isArray(z.at(-1)) ? z.at(-1) : '.' }); }
  return r;
}
/** Las partes de una palabra que se leen por aparte: «l'amour», «dell'arte», «Anna's». Pura. */
export function partesL(l, w, T) { if (w[0] === '@' || T.dice[w]) return [w]; if (l === 'en') return /.'s$/.test(w) ? [w.slice(0, -2), "'s"] : [w]; const i = w.indexOf("'"); return i > 0 && (l === 'fr' || l === 'it' || l === 'pt') ? [w.slice(0, i + 1), ...(w.slice(i + 1) ? partesL(l, w.slice(i + 1), T) : [])] : [w.replace(/'/g, '')]; }
/** Qué palabras hay que preguntarle al lector de letras. Pura. */
export const porLeerL = (l, fr, T) => [...new Set(fr.flatMap((f) => f.z.filter(Array.isArray).flat().flatMap((w) => partesL(l, w, T))).map((w) => (w.endsWith("'") ? (T.clit?.[w.slice(0, -1)] !== undefined ? '' : `${w.slice(0, -1)}o`) : w)).filter((w) => w && w[0] !== '@' && w[0] !== "'" && !T.dice[w]))];
const vocalL = /^[aeiouyàâäéèêëîïôöùûüœæáíóú]/; const VOCAL_F = /^[ˈˌ]?[aeiouɑɐɒæəɛɜɪɔʊʌᵻAIOQWYœøy]/;
/** Las frases ya en sonidos: [{ s, fin }]. son(palabra) dice lo que contestó el lector. Pura. */
export function juntarL(l, fr, son, T) {
  const flojas = T.flojas; const uno = (w) => (w[0] === '@' ? T.letras[w[1]] || '' : T.dice[w] || son(w) || '');
  return fr.map((f) => {
    let s = ''; for (const t of f.z) {
      if (!Array.isArray(t)) { s = s.trimEnd() + t + (/[.!?]/.test(t) ? '' : ' '); continue; }
      const solas = t.length > 1; const ps = t.map((w) => { const p = partesL(l, w, T); let y = ''; for (const x of p) { if (x === "'s") y += /[szʃʒʧʤ]$/.test(y) ? 'ᵻz' : /[ptkfθT]$/.test(y) ? 's' : 'z'; else if (x.endsWith("'")) { const c = x.slice(0, -1); y += T.clit?.[c] ?? (son(`${c}o`) || '').replace(/ˈ/g, '').replace(/[aeiouɔɛʊ]$/, ''); } else y += uno(x); } if (solas && flojas.includes(` ${w} `)) y = y.replace(/[ˈˌ]/g, ''); return y; });
      if (l === 'fr') t.forEach((w, i) => { const c = T.liga[w.split("'").at(-1)]; const sig = t[i + 1]; if (c && sig && vocalL.test(sig) && !T.hache.includes(` ${sig} `) && sig !== 'et' && sig !== 'oui' && sig !== 'y') ps[i] += c; else if (c && sig && sig[0] === 'h' && !T.hache.some((h) => sig.startsWith(h))) ps[i] += c; });
      if (l === 'en') t.forEach((w, i) => { const v = VOCAL_F.test(ps[i + 1] || ''); if (w === 'the') ps[i] = v ? 'ði' : 'ðə'; else if (w === 'to' && ps[i + 1]) ps[i] = v ? 'tʊ' : 'tə'; });
      s += (s && !s.endsWith(' ') ? ' ' : '') + ps.filter(Boolean).join(' ');
    } s = s.trim(); return { s: /[.!?,;:]$/.test(s) ? s : `${s}.`, fin: f.fin };
  }).filter((x) => /\p{L}/u.test(x.s));
}
