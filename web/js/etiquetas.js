// Lee título, artista, álbum y carátula de MP3 (ID3v2), M4A, FLAC y OGG/Opus, sin librerías.
const bytes = async (f, a, b) => new Uint8Array(await f.slice(a, Math.min(b, f.size)).arrayBuffer());
const u32 = (d, p) => ((d[p] << 24) | (d[p + 1] << 16) | (d[p + 2] << 8) | d[p + 3]) >>> 0;
const u32le = (d, p) => (d[p] | (d[p + 1] << 8) | (d[p + 2] << 16) | (d[p + 3] << 24)) >>> 0;
const ascii = (d, a, b) => String.fromCharCode(...d.subarray(a, b));
const utf8 = (d) => new TextDecoder().decode(d);
const imagen = (d, tipo) => new Blob([d], { type: /^image\//.test(tipo) ? tipo : 'image/jpeg' });

function textoId3(d) {
  const c = d[0]; const r = d.subarray(1);
  const enc = c === 1 ? (r[0] === 0xfe && r[1] === 0xff ? 'utf-16be' : 'utf-16le') : c === 2 ? 'utf-16be' : c === 3 ? 'utf-8' : 'windows-1252';
  return new TextDecoder(enc).decode(r).replace(/^\ufeff/, '').split('\0')[0].trim();
}
/** Letra sin tiempos: codificación, idioma de 3 letras, descripción y texto. */
function letraId3(c) {
  const ancha = c[0] === 1 || c[0] === 2; let q = 4;
  if (ancha) { while (q + 1 < c.length && (c[q] || c[q + 1])) q += 2; q += 2; } else { while (q < c.length && c[q]) q++; q++; }
  const t = new Uint8Array(1 + c.length - q); t[0] = c[0]; t.set(c.subarray(q), 1); return textoId3(t);
}
async function id3(f, cab) {
  const sinc = (p) => (cab[p] << 21) | (cab[p + 1] << 14) | (cab[p + 2] << 7) | cab[p + 3];
  const v = cab[3]; const d = await bytes(f, 10, 10 + Math.min(sinc(6), 12e6));
  const r = {}; const corto = v === 2; const h = corto ? 6 : 10; let p = 0;
  const campos = { TIT2: 'ti', TT2: 'ti', TPE1: 'ar', TP1: 'ar', TALB: 'al', TAL: 'al', TDRC: 'a', TYER: 'a', TYE: 'a', TRCK: 'n', TRK: 'n', TCON: 'ge', TCO: 'ge' };
  while (p + h < d.length && d[p]) {
    const id = ascii(d, p, p + (corto ? 3 : 4));
    const n = corto ? (d[p + 3] << 16) | (d[p + 4] << 8) | d[p + 5] : v === 4 ? (d[p + 4] << 21) | (d[p + 5] << 14) | (d[p + 6] << 7) | d[p + 7] : u32(d, p + 4);
    if (n <= 0 || p + h + n > d.length) break;
    const c = d.subarray(p + h, p + h + n);
    if (campos[id]) r[campos[id]] = textoId3(c);
    else if ((id === 'USLT' || id === 'ULT') && !r.letra) r.letra = letraId3(c);
    else if ((id === 'APIC' || id === 'PIC') && !r.arte) {
      let q = 1; let tipo = 'image/jpeg';
      if (corto) q = 4; else { const z = c.indexOf(0, 1); tipo = ascii(c, 1, z); q = z + 1; }
      q++; // tipo de imagen
      if (c[0] === 1 || c[0] === 2) { while (q + 1 < c.length && (c[q] || c[q + 1])) q += 2; q += 2; } else { while (q < c.length && c[q]) q++; q++; }
      if (q < c.length) r.arte = imagen(c.subarray(q), tipo);
    }
    p += h + n;
  }
  return r;
}
function comentarios(d, p) {
  const r = {}; p += 4 + u32le(d, p); let n = u32le(d, p); p += 4;
  const campos = { TITLE: 'ti', ARTIST: 'ar', ALBUM: 'al', DATE: 'a', TRACKNUMBER: 'n', GENRE: 'ge', LYRICS: 'letra', UNSYNCEDLYRICS: 'letra' };
  while (n-- > 0 && p + 4 <= d.length) {
    const l = u32le(d, p); p += 4; const s = utf8(d.subarray(p, p + Math.min(l, 60000))); p += l;
    const i = s.indexOf('='); const c = campos[s.slice(0, i).toUpperCase()]; if (c && !r[c]) r[c] = s.slice(i + 1).trim();
  }
  return r;
}
async function flac(f) {
  const r = {}; let p = 4;
  for (let i = 0; i < 40; i++) {
    const c = await bytes(f, p, p + 4); if (c.length < 4) break;
    const tipo = c[0] & 127; const n = (c[1] << 16) | (c[2] << 8) | c[3]; p += 4;
    if (tipo === 4) Object.assign(r, comentarios(await bytes(f, p, p + n), 0));
    if (tipo === 6) { const d = await bytes(f, p, p + n); let q = 4; const lm = u32(d, q); const m = ascii(d, q + 4, q + 4 + lm); q += 4 + lm; q += 4 + u32(d, q) + 16; const ln = u32(d, q); r.arte = imagen(d.subarray(q + 4, q + 4 + ln), m); }
    p += n; if (c[0] & 128) break;
  }
  return r;
}
async function ogg(f) {
  const d = await bytes(f, 0, 262144); const s = new TextDecoder('latin1').decode(d);
  let i = s.indexOf('OpusTags'); if (i >= 0) return comentarios(d, i + 8);
  i = s.indexOf('\x03vorbis'); return i >= 0 ? comentarios(d, i + 7) : {};
}
async function mp4(f) {
  const r = {}; const campos = { '\u00a9nam': 'ti', '\u00a9ART': 'ar', '\u00a9alb': 'al', '\u00a9day': 'a', '\u00a9gen': 'ge', '\u00a9lyr': 'letra' };
  let p = 0;
  while (p + 8 < f.size) { // cajas de primer nivel hasta «moov»
    const c = await bytes(f, p, p + 16); let n = u32(c, 0); const t = ascii(c, 4, 8);
    if (n === 1) n = u32(c, 8) * 4294967296 + u32(c, 12); if (n === 0) n = f.size - p; if (n < 8) break;
    if (t === 'moov') {
      const d = await bytes(f, p, p + Math.min(n, 3e7));
      const entrar = (a, b) => {
        while (a + 8 <= b) {
          const m = u32(d, a); const k = ascii(d, a + 4, a + 8); if (m < 8 || a + m > b) break;
          if (['moov', 'udta', 'ilst'].includes(k)) entrar(a + 8, a + m); else if (k === 'meta') entrar(a + 12, a + m);
          else if ((campos[k] || k === 'covr') && ascii(d, a + 12, a + 16) === 'data') {
            const v = d.subarray(a + 24, a + 8 + u32(d, a + 8));
            if (k === 'covr') r.arte = imagen(v, v[0] === 0x89 ? 'image/png' : 'image/jpeg'); else r[campos[k]] = utf8(v).trim();
          }
          a += m;
        }
      };
      entrar(0, d.length); break;
    }
    p += n;
  }
  return r;
}
export async function leerEtiquetas(f) {
  try {
    const c = await bytes(f, 0, 12); const s = ascii(c, 0, c.length);
    if (s.startsWith('ID3')) return await id3(f, c);
    if (s.startsWith('fLaC')) return await flac(f);
    if (s.startsWith('OggS')) return await ogg(f);
    if (s.slice(4, 8) === 'ftyp') return await mp4(f);
    // ID3v1 al final del archivo
    const v1 = await bytes(f, Math.max(0, f.size - 128), f.size);
    if (ascii(v1, 0, 3) === 'TAG') { const t = (a, b) => new TextDecoder('windows-1252').decode(v1.subarray(a, b)).replace(/\0.*$/s, '').trim(); return { ti: t(3, 33), ar: t(33, 63), al: t(63, 93), a: t(93, 97) }; }
  } catch { /* archivo raro: se usa el nombre */ }
  return {};
}
