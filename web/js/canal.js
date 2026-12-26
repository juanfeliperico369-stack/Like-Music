// Los dos caminos del Jam. Cerca: el celular de quien invita atiende a los demás por el mismo wifi, sin internet. Lejos: mensajes cifrados que pasan por un buzón público que no puede leerlos.
import { ES_ANDROID } from './base.js';
import { OYENTES } from './puentes.js';

const LETRAS_C = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sin 0, O, 1, I ni L: se dictan sin equivocarse
export const alAzar = (n, de = LETRAS_C) => { const b = crypto.getRandomValues(new Uint8Array(n * 3)); let r = ''; for (const x of b) if (r.length < n && x < 256 - (256 % de.length)) r += de[x % de.length]; return r.length === n ? r : r + alAzar(n - r.length, de); };
export const codigoNuevo = () => alAzar(10);
export const codigoBonito = (c) => `${c.slice(0, 5)}-${c.slice(5)}`;
/** El código que venga en un texto, un enlace o lo escrito a mano; vacío si no hay. Pura. */
export function leerCodigo(t) { const m = /(?:^|[^A-Z0-9])([2-9A-HJKMNP-Z]{5})[\s-]?([2-9A-HJKMNP-Z]{5})(?![A-Z0-9])/.exec(String(t || '').toUpperCase()); return m ? m[1] + m[2] : ''; }

// ---- MQTT 3.1.1, lo mínimo: entrar, oír un tema y publicar en otro. Puro. ----
const textoM = (s) => { const b = new TextEncoder().encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const paqueteM = (tipo, cuerpo) => { const l = []; let n = cuerpo.length; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; l.push(b); } while (n); const r = new Uint8Array(1 + l.length + cuerpo.length); r[0] = tipo; r.set(l, 1); r.set(cuerpo, 1 + l.length); return r; };
export const mqttEntrar = (id) => paqueteM(0x10, [...textoM('MQTT'), 4, 2, 0, 50, ...textoM(id)]);
export const mqttOir = (n, temas) => paqueteM(0x82, [n >> 8, n & 255, ...temas.flatMap((t) => [...textoM(t), 0])]);
export function mqttPublicar(tema, datos) { const t = textoM(tema); const c = new Uint8Array(t.length + datos.length); c.set(t); c.set(datos, t.length); return paqueteM(0x30, c); }
export const mqttPulso = () => new Uint8Array([0xc0, 0]);
export const mqttSalir = () => new Uint8Array([0xe0, 0]);
/** Junta los pedazos que llegan y devuelve los paquetes enteros: { tipo, tema, datos }. */
export function lectorM() {
  let b = new Uint8Array(0); return (x) => { const t = new Uint8Array(b.length + x.length); t.set(b); t.set(x, b.length); b = t; const r = []; for (;;) { let n = 0; let k = 1; let f = 1; for (;;) { if (k >= b.length) return r; n += (b[k] & 127) * f; f *= 128; if (!(b[k++] & 128)) break; if (k > 4) { b = new Uint8Array(0); return r; } } if (b.length < k + n) return r; const c = b.slice(k, k + n); const tipo = b[0] >> 4; b = b.slice(k + n); if (tipo === 3) { const l = (c[0] << 8) | c[1]; r.push({ tipo, tema: new TextDecoder().decode(c.slice(2, 2 + l)), datos: c.slice(2 + l) }); } else r.push({ tipo, datos: c }); } };
}

// ---- El cifrado ----
/** Del código salen la llave y el nombre del buzón. El buzón solo ve un nombre sin sentido y bytes cifrados. */
export async function llavesDe(codigo) {
  const c = globalThis.crypto; const base = await c.subtle.importKey('raw', new TextEncoder().encode(codigo), 'PBKDF2', false, ['deriveBits']); const b = new Uint8Array(await c.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode('like-music-jam-1'), iterations: 150000, hash: 'SHA-256' }, base, 384));
  return { llave: await c.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), tema: `lmj/${[...b.slice(32)].map((x) => x.toString(16).padStart(2, '0')).join('')}` };
}
const pasarF = async (b, F) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new F('deflate-raw'))).arrayBuffer());
export async function cifrar(llave, x) { const iv = crypto.getRandomValues(new Uint8Array(12)); const d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, await pasarF(new TextEncoder().encode(JSON.stringify(x)), CompressionStream))); const r = new Uint8Array(12 + d.length); r.set(iv); r.set(d, 12); return r; }
export async function descifrar(llave, b) { return JSON.parse(new TextDecoder().decode(await pasarF(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, llave, b.slice(12))), DecompressionStream))); }

// ---- Las puertas ----
/** Dos buzones públicos a la vez: si uno se cae, el otro sigue. Antes de publicar la app conviene uno propio (docs/JAM.md). */
const BUZONES = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
/** soy: 'casa' (quien invita) o la identidad de un invitado. Cada mensaje lleva quién lo manda y un número: el repetido se descarta. */
export async function puertaLejos(codigo, soy, { llega, estado }) {
  const { llave, tema } = await llavesDe(codigo); const casa = soy === 'casa'; const [oigo, digo] = casa ? [`${tema}/c`, `${tema}/t`] : [`${tema}/t`, `${tema}/c`]; const s = alAzar(6); let n = 0; let viva = true; const vistos = new Set(); const redes = BUZONES.map(() => null); const abiertas = () => redes.filter((r) => r?.listo).length;
  const conectar = (i, van = 0) => {
    if (!viva) return; let w; try { w = new WebSocket(BUZONES[i], ['mqtt']); } catch { return; } w.binaryType = 'arraybuffer'; const r = redes[i] = { w, listo: false, late: 0 }; const leer = lectorM();
    w.onopen = () => w.send(mqttEntrar(`lm${alAzar(14)}`)); w.onmessage = (e) => { for (const p of leer(new Uint8Array(e.data))) { if (p.tipo === 2) { if (p.datos[1]) return w.close(); w.send(mqttOir(1, [oigo])); } else if (p.tipo === 9) { r.listo = true; van = 0; r.late = setInterval(() => { if (w.readyState === 1) w.send(mqttPulso()); }, 40000); estado(abiertas()); } else if (p.tipo === 3) descifrar(llave, p.datos).then((x) => { const h = `${x.s}${x.n}`; if (!viva || vistos.has(h)) return; vistos.add(h); if (vistos.size > 600) vistos.delete(vistos.values().next().value); if (casa ? x.de !== 'casa' : x.de === 'casa' && (!x.para || x.para === soy)) llega(x.de, x.m); }).catch(() => { /* no era para este Jam */ }); } };
    w.onclose = () => { clearInterval(r.late); r.listo = false; if (!viva) return; estado(abiertas()); setTimeout(() => conectar(i, van + 1), Math.min(30000, 1500 * 2 ** Math.min(5, van))); }; w.onerror = () => {};
  }; BUZONES.forEach((_, i) => conectar(i));
  return { que: 'lejos', async manda(m, para = '') { const d = mqttPublicar(digo, await cifrar(llave, { de: soy, s, n: ++n, ...(para ? { para } : {}), m })); for (const r of redes) if (r?.listo && r.w.readyState === 1) r.w.send(d); }, cierra() { viva = false; for (const r of redes) if (r) { clearInterval(r.late); try { if (r.w.readyState === 1) r.w.send(mqttSalir()); r.w.close(); } catch { /* ya estaba cerrada */ } } } };
}
/** Quien invita, en Android: la app atiende por el wifi. Devuelve la puerta con su enlace, o null si no hay red. */
export function puertaCerca(token, { llega }) {
  if (!ES_ANDROID) return Promise.resolve(null); const orden = (x) => window.LMAndroid.orden(JSON.stringify(x)); OYENTES.jam = (e) => { let m = null; try { m = JSON.parse(e.m); } catch { return; } if (e.de !== 'casa') llega(e.de, m); };
  return new Promise((ok) => { const t = setTimeout(() => ok(null), 6000); OYENTES['jam-sala'] = (e) => { clearTimeout(t); if (!e.url) return ok(null); ok({ que: 'cerca', url: e.url, async manda(m, para = '') { orden({ o: 'jam-di', para, m: JSON.stringify(m) }); }, deja: (ids) => orden({ o: 'jam-deja', ids }), cierra() { delete OYENTES.jam; orden({ o: 'jam-cierra' }); } }); }; orden({ o: 'jam-abre', token: alAzar(12) }); });
}
/** Lo que Android deja escrito en la página cuando la abre un invitado por el wifi. */
export const SALA_CERCA = typeof window !== 'undefined' && window.LM_SALA?.base ? window.LM_SALA.base : '';
/** Un invitado que abrió el enlace del wifi. */
export function puertaInvitado(soy, { llega, estado }) {
  const e = new EventSource(`${SALA_CERCA}oye?id=${soy}`); e.onopen = () => estado(1); e.onerror = () => estado(0); e.onmessage = (x) => { try { llega('casa', JSON.parse(x.data)); } catch { /* mensaje cortado */ } };
  return { que: 'cerca', async manda(m) { await fetch(`${SALA_CERCA}di?id=${soy}`, { method: 'POST', body: JSON.stringify(m) }).catch(() => {}); }, cierra: () => e.close() };
}
