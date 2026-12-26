// La cinta: convierte un pedazo de la canción y su escena en un video vertical. Se dibuja cuadro por cuadro, no se graba la pantalla: sale parejo aunque el celular sea lento.
import { $, ES_ANDROID, esc, espera, reloj, veces } from './base.js';
import { letraGrande, letraTexto } from './arte.js';
import { decodificar, nivelEn } from './pulso.js';
import { PASO } from './medida.js';
import { ESCENAS, HACER } from './escenas.js';
import { CON_LENTE } from './escenas3.js';
import { CON_ELENCO } from './elenco.js';
import { partesDe } from './viaje.js';

const FPS = 30; const HZ_CINTA = 48000; const LARGA_CINTA = 10 * 60000;
// Los lados son múltiplos de 16: varios celulares no saben codificar otros. 1088 × 1920 es un video vertical normal.
const TAMANOS = [[1088, 1920, 7e6], [720, 1280, 4e6]];
const CODECS_V = ['avc1.42E028', 'avc1.420028', 'avc1.4D0028', 'vp09.00.40.08'];

// ---- El archivo MP4 ----
const enBytes = (n, k) => Array.from({ length: k }, (_, i) => Math.floor(n / 256 ** (k - 1 - i)) & 255);
const n32 = (n) => enBytes(n, 4); const n16 = (n) => enBytes(n, 2); const letras4 = (s) => [...s].map((x) => x.charCodeAt(0));
const unir = (...l) => { const p = l.map((x) => (x instanceof Uint8Array ? x : Uint8Array.from(x))); const r = new Uint8Array(p.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of p) { r.set(x, i); i += x.length; } return r; };
const caja4 = (tipo, ...l) => { const c = unir(...l); return unir(n32(c.length + 8), letras4(tipo), c); };
const llena = (tipo, v, f, ...l) => caja4(tipo, [v], enBytes(f, 3), ...l);
const MATRIZ = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(n32);
const describe = (t, ...l) => { const c = unir(...l); return unir([t, 0x80, 0x80, 0x80, c.length], c); };
const COLOR = { bt709: 1, bt470bg: 5, smpte170m: 6, 'iec61966-2-1': 13, rgb: 0 };
function muestraV({ ancho, alto, codec, desc, color }) {
  const c = color?.matrix ? [COLOR[color.primaries] ?? 1, COLOR[color.transfer] ?? 1, COLOR[color.matrix] ?? 1, color.fullRange ? 1 : 0] : [1, 1, 1, 0]; const base = unir([0, 0, 0, 0, 0, 0, 0, 1], new Uint8Array(16), n16(ancho), n16(alto), n32(0x480000), n32(0x480000), n32(0), n16(1), new Uint8Array(32), n16(24), [255, 255]);
  const colr = caja4('colr', letras4('nclx'), n16(c[0]), n16(c[1]), n16(c[2]), [c[3] << 7]);
  if (codec.startsWith('avc1')) return caja4('avc1', base, caja4('avcC', desc), colr); const [, perfil, nivel, bits] = codec.split('.').map(Number); return caja4('vp09', base, llena('vpcC', 1, 0, [perfil, nivel, bits << 4 | 1 << 1 | c[3], c[0], c[1], c[2], 0, 0]), colr);
}
function muestraA({ codec, hz, desc, kbps = 192 }) {
  const base = unir([0, 0, 0, 0, 0, 0, 0, 1], new Uint8Array(8), n16(2), n16(16), n32(0), n16(hz), n16(0));
  if (codec === 'opus') return caja4('Opus', base, caja4('dOps', [0, desc[9]], [desc[11], desc[10]], [desc[15], desc[14], desc[13], desc[12]], [desc[17], desc[16]], [desc[18]]));
  return caja4('mp4a', base, llena('esds', 0, 0, describe(3, n16(2), [0], describe(4, [0x40, 0x15], enBytes(6144, 3), n32(kbps * 1000), n32(kbps * 1000), describe(5, desc)), describe(6, [2]))));
}
/** Empaca los cuadros y el sonido ya codificados. Pura: recibe { ancho, alto, codec, desc, color, cuadros: [{ d, clave }] } y { codec, hz, desc, por, tramas: [bytes] } o null, y devuelve los pedazos del archivo. */
/** El nombre y el autor, donde los leen los reproductores. */
function tituloM4a({ titulo, autor }) { const utf = (t) => [...new TextEncoder().encode(t)]; const dato = (k, t) => unir(n32(24 + utf(t).length), [0xa9], letras4(k), caja4('data', n32(1), n32(0), utf(t))); return caja4('udta', llena('meta', 0, 0, llena('hdlr', 0, 0, n32(0), letras4('mdirappl'), new Uint8Array(9)), caja4('ilst', dato('nam', titulo), autor ? dato('ART', autor) : [], dato('too', 'Like Music')))); }
/** Solo sonido: un M4A que abre cualquier reproductor. Devuelve las partes del archivo. */
export const armarM4a = (a, titulo, autor = '') => armarMp4(null, { ...a, titulo, autor });
export function armarMp4(v, a, fps = FPS) {
  const vista_ = v?.cuadros || []; const largo = v ? vista_.length / fps : (a.tramas.length * a.por) / a.hz; const segundos = Math.ceil(largo); const orden = []; let ia = 0;
  // Un segundo de imagen y uno de sonido, por turnos: así se puede ver mientras se descarga.
  for (let s = 0; s < segundos; s++) { if (v) orden.push([0, vista_.slice(s * fps, (s + 1) * fps).map((x) => x.d)]); if (a) { const hasta = s === segundos - 1 ? a.tramas.length : Math.min(a.tramas.length, Math.round(((s + 1) * a.hz) / a.por)); if (hasta > ia) orden.push([1, a.tramas.slice(ia, hasta)]); ia = Math.max(ia, hasta); } }
  const dur = Math.round(largo * 1000); const escalaV = fps * 512;
  const pista = (n, i, base) => {
    const esV = !i; const m = orden.filter((x) => x[0] === i).map((x) => x[1]); const todas = m.flat(); const donde = []; let b = base; for (const [j, t] of orden) { if (j === i) donde.push(b); for (const x of t) b += x.length; }
    const grupos = []; m.forEach((t, j) => { if (grupos.at(-1)?.[1] !== t.length) grupos.push([j + 1, t.length]); }); const claves = esV ? v.cuadros.flatMap((x, j) => (x.clave ? n32(j + 1) : [])) : null;
    const tabla = caja4('stbl', llena('stsd', 0, 0, n32(1), esV ? muestraV(v) : muestraA(a)), llena('stts', 0, 0, n32(1), n32(todas.length), n32(esV ? 512 : a.por)), claves ? llena('stss', 0, 0, n32(claves.length / 4), claves) : [], llena('stsc', 0, 0, n32(grupos.length), grupos.flatMap(([x, y]) => [...n32(x), ...n32(y), ...n32(1)])), llena('stsz', 0, 0, n32(0), n32(todas.length), todas.flatMap((x) => n32(x.length))), llena('stco', 0, 0, n32(donde.length), donde.flatMap(n32)));
    return caja4('trak', llena('tkhd', 0, 3, n32(0), n32(0), n32(n), n32(0), n32(dur), new Uint8Array(8), n16(0), n16(esV ? 0 : 1), n16(esV ? 0 : 256), n16(0), MATRIZ, n32(esV ? v.ancho * 65536 : 0), n32(esV ? v.alto * 65536 : 0)),
      caja4('mdia', llena('mdhd', 0, 0, n32(0), n32(0), n32(esV ? escalaV : a.hz), n32(todas.length * (esV ? 512 : a.por)), n16(0x55c4), n16(0)), llena('hdlr', 0, 0, n32(0), letras4(esV ? 'vide' : 'soun'), new Uint8Array(12), letras4('Like Music'), [0]),
        caja4('minf', esV ? llena('vmhd', 0, 1, new Uint8Array(8)) : llena('smhd', 0, 0, new Uint8Array(4)), caja4('dinf', llena('dref', 0, 0, n32(1), llena('url ', 0, 1))), tabla)));
  };
  const cabeza = caja4('ftyp', letras4(v ? 'isom' : 'M4A '), n32(512), letras4(v ? 'isomiso2avc1mp41' : 'M4A mp42isom')); const indice_ = (base) => caja4('moov', llena('mvhd', 0, 0, n32(0), n32(0), n32(1000), n32(dur), n32(0x10000), n16(256), new Uint8Array(10), MATRIZ, new Uint8Array(24), n32(3)), v ? pista(1, 0, base) : [], a ? pista(v ? 2 : 1, 1, base) : [], a?.titulo ? tituloM4a(a) : []);
  const moov = indice_(cabeza.length + indice_(0).length + 8); const datos_ = orden.flatMap((x) => x[1]); return [cabeza, moov, Uint8Array.from([...n32(datos_.reduce((s, x) => s + x.length, 8)), ...letras4('mdat')]), ...datos_];
}
/** Dónde empieza el mejor pedazo: deja el cambio más fuerte cerca de la mitad. En una canción pareja, el tramo con más energía. Pura, en milisegundos. */
export function mejorTramo(p, dur) {
  const total = p.n * PASO; const tope = Math.max(0, total - dur); if (!tope) return 0; const partes = partesDe(p); let mejor = null;
  for (let i = 1; i < partes.length; i++) { const v = Math.abs(partes[i].f - partes[i - 1].f) + partes[i].f * 0.5; const s = Math.abs(partes[i].f - partes[i - 1].f); if (s > 0.06 && (!mejor || v > mejor[0])) mejor = [v, partes[i].de]; }
  if (mejor) return Math.round(Math.min(tope, Math.max(0, mejor[1] - dur * 0.45)) / 500) * 500;
  const k = Math.floor(dur / PASO); let s = 0; for (let i = 0; i < k; i++) s += p.g[i]; let max = s; let de = 0; for (let i = k; i < p.n; i++) { s += p.g[i] - p.g[i - k]; if (s > max) { max = s; de = i - k + 1; } } return Math.min(tope, Math.round((de * PASO) / 500) * 500);
}

// ---- Codificar ----
/** Un error que la persona puede leer tal cual. */
const decir = (t) => Object.assign(new Error(t), { dicho: true });
const copiar = (x) => { const d = new Uint8Array(x.byteLength); x.copyTo(d); return d; };
const bytesDe = (x) => (ArrayBuffer.isView(x) ? new Uint8Array(x.buffer, x.byteOffset, x.byteLength) : new Uint8Array(x)).slice();
export const puedeFilmar = () => typeof VideoEncoder === 'function' && typeof VideoFrame === 'function';
/** Entrega un archivo a Android por pedazos: uno grande de una sola vez puede cerrar la app. */
export async function pasarArchivo(blob, nombre) {
  const POR = 768 * 1024; for (let i = 0; i < blob.size || !i; i += POR) { const b = await new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result.slice(l.result.indexOf(',') + 1)); l.onerror = () => no(l.error); l.readAsDataURL(blob.slice(i, i + POR)); }); window.LMAndroid.pedazo(nombre, b, !i); await espera(0); }
}
/** El pedazo de sonido, con entrada y salida suaves. */
async function pedazoDe(p, de, dur) {
  if (p.dur > LARGA_CINTA) throw decir('Esta versión dura más de 10 minutos. Prueba el video sin sonido.'); const b = await decodificar(p, HZ_CINTA); const hz = b.sampleRate; const n = Math.floor((dur / 1000) * hz); const i0 = Math.floor((de / 1000) * hz);
  return { hz, canales: [0, 1].map((c) => { const x = b.getChannelData(Math.min(c, b.numberOfChannels - 1)); const r = new Float32Array(n); r.set(x.subarray(i0, i0 + n)); const e = Math.min(n, hz * 0.2); const s = Math.min(n, hz * 0.9); for (let i = 0; i < e; i++) r[i] *= i / e; for (let i = 0; i < s; i++) r[n - 1 - i] *= i / s; return r; }) };
}
async function sonidoWeb({ hz, canales }) {
  if (typeof AudioEncoder !== 'function') return null;
  for (const codec of ['mp4a.40.2', 'opus']) {
    const c = { codec, sampleRate: hz, numberOfChannels: 2, bitrate: 192000 }; if (codec === 'opus' && ES_ANDROID) return null; // en Android es mejor el AAC del sistema: lo abren todas las apps
    try {
      if (!(await AudioEncoder.isConfigSupported(c)).supported) continue; const tramas = []; let desc = null; let mal = null; const e = new AudioEncoder({ output: (x, m) => { if (m?.decoderConfig?.description) desc = bytesDe(m.decoderConfig.description); tramas.push(copiar(x)); }, error: (x) => { mal = x; } }); e.configure(c);
      const n = canales[0].length; for (let i = 0; i < n; i += 4800) { const k = Math.min(4800, n - i); const d = new Float32Array(k * 2); d.set(canales[0].subarray(i, i + k)); d.set(canales[1].subarray(i, i + k), k); const x = new AudioData({ format: 'f32-planar', sampleRate: hz, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round((i / hz) * 1e6), data: d }); e.encode(x); x.close(); }
      await e.flush(); e.close(); if (mal || !desc || !tramas.length) continue; return { codec: codec === 'opus' ? 'opus' : 'aac', hz, desc, por: codec === 'opus' ? hz / 50 : 1024, tramas };
    } catch { /* se prueba el siguiente */ }
  } return null;
}
/** Android codifica el sonido con su propio AAC cuando la página no puede. */
async function sonidoAndroid({ hz, canales }) {
  const n = canales[0].length; const x = new Int16Array(n * 2); for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) x[i * 2 + c] = Math.max(-1, Math.min(1, canales[c][i])) * 32767; await pasarArchivo(new Blob([x]), 'cinta.pcm');
  const b = Uint8Array.from(atob(window.LMAndroid.aac('cinta.pcm', hz)), (y) => y.charCodeAt(0)); const tramas = []; for (let i = 0; i + 2 <= b.length;) { const k = b[i] * 256 + b[i + 1]; tramas.push(b.slice(i + 2, i + 2 + k)); i += 2 + k; } if (tramas.length < 2) return null; return { codec: 'aac', hz, desc: tramas[0], por: 1024, tramas: tramas.slice(1) };
}
export const codificarSonido = async (s) => await sonidoWeb(s) || (ES_ANDROID ? await sonidoAndroid(s) : null);

/** Lo que se lee sobre el video. Queda por encima de los botones que ponen encima las otras apps. */
function rotulo(c, w, h, { titulo, artista, cuantas, plana }, entra) {
  const y = h * 0.735; const f = c.createLinearGradient(0, y - 150, 0, h); f.addColorStop(0, '#0000'); f.addColorStop(0.36, plana ? '#000d' : '#0009'); f.addColorStop(1, plana ? '#000e' : '#000b'); c.save(); c.globalAlpha = entra; c.fillStyle = f; c.fillRect(0, y - 150, w, h - y + 150); c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; const ancho = w - 84;
  let z = 38; const mide = (t) => { c.font = `800 ${z}px ${letraGrande()}`; return c.measureText(t).width; }; while (z > 24 && mide(titulo) > ancho) z -= 1; let l = [titulo]; if (mide(titulo) > ancho) { l = ['', '']; let i = 0; for (const x of titulo.split(' ')) { if (!i && mide(`${l[0]} ${x}`.trim()) > ancho) i = 1; l[i] = `${l[i]} ${x}`.trim(); } while (mide(l[1]) > ancho && l[1].length > 4) l[1] = `${l[1].slice(0, -2).trim()}…`; }
  const y0 = y - (l.length - 1) * z * 1.04 + (1 - entra) * 10; l.forEach((x, i) => c.fillText(x, 26, y0 + i * z * 1.04)); c.font = `600 17px ${letraTexto()}`; c.fillStyle = '#ffffffd9'; let ar = artista; while (c.measureText(ar).width > ancho && ar.length > 4) ar = `${ar.slice(0, -2).trim()}…`; const y1 = y + 25; if (ar) c.fillText(ar, 26, y1); c.font = `500 13px ${letraTexto()}`; c.fillStyle = '#ffffffb0'; c.fillText([cuantas, 'Like Music'].filter(Boolean).join('  ·  '), 26, y1 + (ar ? 22 : 0)); c.restore();
}
/** Un pulso tranquilo e inventado, para cuando no hay archivo que medir. */
const calma = (ms) => { const f = (ms % 1200) / 1200; return { g: 0.32 + 0.5 * Math.exp(-f * 5) + 0.12 * Math.sin(ms / 5200), a: 0.3 + 0.18 * Math.sin(ms / 2300) }; };

/** Dibuja y codifica. `o` es lo mismo que recibe una escena; `parar()` dice si la persona se arrepintió. Devuelve el Blob, o null si se canceló. */
async function filmar({ id, o, pulso, pista, de, dur, sonido, textos, avance, parar, lienzo }) {
  let audio = null; if (sonido) { const s = await pedazoDe(pista, de, dur); if (parar()) return null; audio = await codificarSonido(s); if (!audio) throw decir('Este navegador no puede ponerle sonido al video. Prueba sin sonido, o hazlo en la app de Android.'); }
  await document.fonts?.ready; const total = Math.round((dur / 1000) * FPS); let ultimo = null;
  for (const [ancho, alto, bitrate] of TAMANOS) for (const codec of CODECS_V) {
    const conf = { codec, width: ancho, height: alto, bitrate, framerate: FPS, ...(codec.startsWith('avc1') ? { avc: { format: 'avc' } } : {}) }; const bien = await VideoEncoder.isConfigSupported(conf).catch(() => null); if (!bien?.supported) continue; if (parar()) return null;
    const cuadros = []; let desc = null; let color = null; let mal = null; const e = new VideoEncoder({ output: (x, m) => { const d = m?.decoderConfig; if (d?.description) desc = bytesDe(d.description); if (d?.colorSpace) color = d.colorSpace; cuadros.push({ d: copiar(x), clave: x.type === 'key' }); }, error: (x) => { mal = x; } });
    lienzo.width = ancho; lienzo.height = alto; const c = lienzo.getContext('2d', { alpha: false }); const z = ancho / 408; const w = 408; const h = alto / z; const escena = HACER[id]({ ...o, cada: dur / 3, sinLente: () => { mal = new Error('lente'); } });
    try {
      e.configure(conf);
      for (let i = 0; i < total && !mal; i++) {
        if (parar()) return null; const seg = i / FPS; const ms = de + seg * 1000; const t = { ms, dur: pulso ? pulso.n * PASO : pista?.dur || dur, suena: true, ahora: 1e6 + seg * 1000, pulso, quieto: false, nitido: z * 0.66, ix: Math.sin(seg * 0.5) * 0.22, iy: Math.sin(seg * 0.37) * 0.12, ...(pulso ? nivelEn(pulso, ms) : calma(ms)) };
        c.setTransform(z, 0, 0, z, 0, 0); c.globalAlpha = 1; escena.pintar(c, w, h, t); c.setTransform(z, 0, 0, z, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; rotulo(c, w, h, textos, Math.min(1, seg / 0.7)); const sale = Math.max(0, 1 - (total - 1 - i) / (FPS * 0.5)); if (sale) { c.fillStyle = `rgba(0,0,0,${sale})`; c.fillRect(0, 0, w, h); }
        const x = new VideoFrame(lienzo, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS), alpha: 'discard' }); e.encode(x, { keyFrame: i % (FPS * 2) === 0 }); x.close(); avance((i + 1) / total); do await espera(0); while (e.encodeQueueSize > 3 && !mal && !parar());
      }
      if (!mal) await e.flush(); if (mal) throw mal; if (codec.startsWith('avc1') && !desc || cuadros.length !== total) throw new Error('codificador'); return new Blob(armarMp4({ ancho, alto, codec, desc, color, cuadros }, audio), { type: 'video/mp4' });
    } catch (x) { ultimo = x; console.warn(codec, ancho, x.message); if (x.message === 'lente') break; } finally { if (e.state !== 'closed') e.close(); escena.soltar?.(); }
  }
  throw decir(ultimo?.message === 'lente' ? 'Este dispositivo no puede mostrar esta escena. Prueba otra de la lista.' : 'Este dispositivo no pudo crear el video.');
}

// ---- La hoja ----
let CINTA = null;
const hojaCinta = () => {
  const x = CINTA; const tope = Math.max(0, x.total - x.dur);
  return `<div class="cinta"><p class="nota">${ESCENAS[x.id].n}, en vertical, para compartir en tus estados o redes.</p><h3>Duración</h3><div class="periodo" role="group" aria-label="Duración">${[15, 30, 60].map((s) => `<button type="button" data-a="cinta-dura" data-s="${s}" aria-pressed="${x.dur === s * 1000}">${s} s</button>`).join('')}</div>
  ${tope ? `<label class="dial"><span>Empieza en</span><input id="cinta-de" type="range" min="0" max="${tope}" step="500" value="${x.de}"><output>${reloj(x.de)}</output></label>${x.pulso && !x.movido ? '<p class="nota">Ya viene puesto cerca del cambio más fuerte de la canción.</p>' : ''}` : ''}
  <label class="casilla"><span><strong>Con sonido</strong><small>${x.pista ? 'Lleva ese pedazo de la canción.' : 'Solo tus archivos pueden llevar sonido. Este sale en silencio: ponle la canción desde la app donde lo publiques.'}</small></span><input id="cinta-suena" type="checkbox" ${x.sonido ? 'checked' : ''} ${x.pista ? '' : 'disabled'}></label>
  ${x.o.veces > 1 ? `<label class="casilla"><span><strong>Decir cuántas veces la has oído</strong><small>${veces(x.o.veces)}</small></span><input id="cinta-veces" type="checkbox" ${x.cuantas ? 'checked' : ''}></label>` : ''}
  <p class="acciones"><button type="button" class="principal" data-a="cinta-crear">Crear el video</button></p></div>`;
};
/** Las acciones del video. `escena()` da la escena que se ve; `pistaDe(id)`, el archivo si es propio. */
export const accionesCinta = ({ abrirHoja, avisar, entregar, escena, pistaDe, textoDeCinta }) => {
  const abrir = () => abrirHoja('Crear un video', hojaCinta());
  return {
    'video-escena': () => {
      const e = escena(); if (!e) return; if (!puedeFilmar()) return abrirHoja('Crear un video', '<p>Este navegador no puede crear videos. Funciona en la app de Android y en Chrome, Edge o Safari al día.</p>');
      if (e.id === 'luz' && !e.o.gesto?.length) return avisar('Primero dibuja con el dedo: el video muestra tu trazo.'); const pista = pistaDe(e.pista); const pulso = e.pulso || null; const dur = 15000; CINTA = { id: e.id, o: { ...e.o, alLlegar: null, alGrabar: () => {}, gesto: [...(e.o.gesto || [])] }, pista, pulso, total: pista ? (pulso ? pulso.n * PASO : pista.dur || 0) : 0, dur, de: e.id === 'luz' ? Math.max(0, e.o.gesto[0][0] - 400) : pulso ? mejorTramo(pulso, dur) : 0, movido: e.id === 'luz', sonido: !!pista, cuantas: true, k: e.k, escena: e }; abrir();
    },
    'cinta-dura': (d) => { CINTA.dur = d.s * 1000; CINTA.de = CINTA.pulso && !CINTA.movido ? mejorTramo(CINTA.pulso, CINTA.dur) : CINTA.total ? Math.min(CINTA.de, Math.max(0, CINTA.total - CINTA.dur)) : CINTA.de; abrir(); $(`[data-a=cinta-dura][data-s="${d.s}"]`)?.focus(); },
    'cinta-crear': async () => {
      const x = CINTA; if (x.va) return; x.va = true; x.fuera = false; if (x.total) x.dur = Math.min(x.dur, x.total); const lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true');
      abrirHoja('Creando el video', '<div class="cinta"><div class="cuadro-cinta"></div><progress id="cinta-va" max="1" value="0"></progress><p class="nota" id="cinta-dice" role="status">Preparando el sonido…</p><p class="acciones"><button type="button" data-a="cerrar-hoja">Cancelar</button></p></div>'); $('.cuadro-cinta').append(lienzo);
      const hoja = $('#hoja'); const fuera = () => { x.fuera = true; }; hoja.addEventListener('close', fuera, { once: true }); x.escena.pausa = true; let dicho = -1;
      try {
        const blob = await filmar({ id: x.id, o: x.o, pulso: x.pulso, pista: x.pista, de: x.de, dur: x.dur, sonido: x.sonido, textos: { ...textoDeCinta(x.k), plana: !CON_LENTE.includes(x.id) && !CON_ELENCO.includes(x.id), cuantas: x.cuantas && x.o.veces > 1 ? `La he oído ${veces(x.o.veces)}` : '' }, lienzo, parar: () => x.fuera, avance: (v) => { const n = $('#cinta-va'); if (n) n.value = v; const p = Math.floor(v * 100); if (p !== dicho && p % 5 === 0) { dicho = p; const m = $('#cinta-dice'); if (m) m.textContent = `Dibujando: ${p} %. Deja esta pantalla abierta.`; } } });
        hoja.removeEventListener('close', fuera); if (!blob || x.fuera) return; x.blob = blob; x.nombre = `like-music-${x.id}.mp4`; const u = URL.createObjectURL(blob);
        abrirHoja('Tu video está listo', `<div class="cinta"><video src="${u}" controls loop playsinline></video><p class="acciones"><button type="button" class="principal" data-a="cinta-enviar">Compartir</button><button type="button" data-a="cinta-guardar">Guardar</button></p><p class="nota">${(blob.size / 1048576).toFixed(1)} MB. Algunas redes silencian las canciones con derechos; si pasa, elige la misma canción en su biblioteca.</p></div>`); hoja.addEventListener('close', () => { hoja.querySelector('video')?.remove(); URL.revokeObjectURL(u); x.blob = null; }, { once: true });
      } catch (m) { hoja.removeEventListener('close', fuera); if (!x.fuera) abrirHoja('No salió el video', `<p>${esc(m.dicho ? m.message : 'Algo falló al crear el video. Intenta otra vez.')}</p><p class="acciones"><button type="button" data-a="video-escena">Volver a intentar</button></p>`); console.warn(m); } finally { x.va = false; x.escena.pausa = false; }
    },
    'cinta-enviar': () => CINTA?.blob && entregar(CINTA.blob, CINTA.nombre), 'cinta-guardar': async () => { if (!CINTA?.blob) return; if (!ES_ANDROID) return entregar(CINTA.blob, CINTA.nombre, '', true); await pasarArchivo(CINTA.blob, CINTA.nombre); avisar(window.LMAndroid.guardarVideo(CINTA.nombre) ? 'Guardado en tu galería, en Movies/Like Music.' : 'Este celular no dejó guardarlo. Usa «Compartir» y escoge dónde.'); },
  };
};
export function moverCinta(t) { if (!CINTA) return false; if (t.id === 'cinta-de') { CINTA.de = +t.value; CINTA.movido = true; t.nextElementSibling.textContent = reloj(CINTA.de); return true; } if (t.id === 'cinta-suena') { CINTA.sonido = t.checked; return true; } if (t.id === 'cinta-veces') { CINTA.cuantas = t.checked; return true; } return false; }
