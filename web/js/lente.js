// El lente: dibuja con la tarjeta gráfica (WebGL) las escenas que piden luz de verdad. Las sombras viven en web/sombras.
/* global SOMBRAS */
let LENTE = null; let sinLente = false;
/** ¿Este dispositivo puede? Se averigua una vez. */
export function hayLente() {
  if (sinLente) return false; if (LENTE && !LENTE.gl.isContextLost()) return true;
  const lienzo = document.createElement('canvas'); const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: false }); if (!gl) { sinLente = true; return false; }
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  LENTE = { lienzo, gl, programas: new Map(), listas: new Map(), aparte: gl.getExtension('KHR_parallel_shader_compile') }; return true;
}
/** Manda a compilar una sombra sin esperar la respuesta: la tarjeta trabaja aparte y al llegar al lugar ya está lista. */
export function alistarLente(n) {
  if (!SOMBRAS[n] || !hayLente()) return; const { gl, programas, listas } = LENTE; if (programas.has(n) || listas.has(n)) return; const pieza = (tipo, t) => { const s = gl.createShader(tipo); gl.shaderSource(s, t); gl.compileShader(s); return s; };
  const v = pieza(gl.VERTEX_SHADER, SOMBRAS.vertice); const f = pieza(gl.FRAGMENT_SHADER, `${SOMBRAS.comun}\n${SOMBRAS[n]}`); const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); listas.set(n, { p, v, f, t: performance.now() });
}
/** El programa de una sombra, o null si la tarjeta todavía lo está armando. Preguntar antes de tiempo congela la pantalla. */
function programaDe(n, yaMismo) {
  const { gl, programas, listas, aparte } = LENTE; if (programas.has(n)) return programas.get(n); alistarLente(n); const { p, v, f, t } = listas.get(n); if (!yaMismo && !gl.isContextLost() && (aparte ? !gl.getProgramParameter(p, aparte.COMPLETION_STATUS_KHR) : performance.now() - t < 450)) return null; listas.delete(n);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${n}: ${[v, f].map((x) => gl.getShaderInfoLog(x)).join(' ')} ${gl.getProgramInfoLog(p)}`);
  const u = {}; const total = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < total; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type]; } const r = { p, u }; programas.set(n, r); return r;
}
/** Qué hacer cuando los cuadros se atrasan. e: { q: nitidez, lento: a 30 cuadros, techo, m y qa: cómo iba antes de bajar, firme }. media: milisegundos por cuadro. Primero cede el ritmo; la imagen, después y con un piso. Si achicarla no sirvió, la culpa no era de ella (un celular ahorrando batería, por ejemplo) y se devuelve. Pura. */
export function ceder(e, media, tope = 1) {
  const q = Math.min(tope, e.q); const s = { ...e, q }; if (e.firme) return media > 95 ? { ...s, q: Math.max(0.42, q * 0.75) } : s;
  if (media > (e.lento ? 41 : 23)) {
    if (!e.lento) return { q, lento: true }; if (e.m && media > e.m * 0.9) return { q: Math.min(tope, e.qa), lento: true, firme: true };
    return { q: Math.max(0.42, q * Math.max(0.62, Math.sqrt(32 / media))), lento: true, m: media, qa: e.m ? e.qa : q, techo: q * 0.96 };
  }
  return media < (e.lento ? 36 : 19) ? { ...s, q: Math.min(tope, e.techo || 1, q * 1.08), m: 0 } : { ...s, m: 0 };
}
/** El ritmo que pide la escena de turno: cada cuánto se pinta y cuándo pintó el lente por última vez. Lo lee quien lleva los cuadros. */
export const RITMO = { ms: 10.5, lente: -1e9 };
/** Queda poca batería, o el celular está en ahorro: las escenas van a 30 cuadros y con menos puntos. Se quita solo al cargar. */
export const AHORRO = { si: false };
/** ¿Toca ahorrar? nivel de 0 a 1. Pura. */
export const tocaAhorrar = (nivel, carga, sistema = false) => !carga && (!!sistema || (Number.isFinite(nivel) && nivel <= 0.2));
/** «Escenas a máxima nitidez», en Ajustes. */
export const NITIDEZ = { maxima: false };
const PUNTOS = 1250000; // más de esto no se nota y calienta el aparato
/** Lo que aguantó cada escena la última vez: la próxima arranca ahí y no trabada. */
const AGUANTE = (() => { try { return JSON.parse(localStorage.getItem('lm-nitidez-2')) || {}; } catch { return {}; } })(); try { localStorage.removeItem('lm-nitidez'); } catch { /* sin permiso: da igual */ }
const anotarAguante = (n, e) => { AGUANTE[n] = [Math.round(e.q * 100) / 100, e.lento ? 1 : 0]; try { localStorage.setItem('lm-nitidez-2', JSON.stringify(AGUANTE)); } catch { /* sin espacio: se vuelve a medir */ } };
/** La hoja donde se dibuja la escena antes del repaso final. Se arma del tamaño de la pantalla y se usa solo la parte que haga falta: así cambiar de nitidez no cuesta nada. */
function hojaDe_(an, al) {
  const { gl } = LENTE; let h = LENTE.hoja; if (h === false) return null; if (h && h.an >= an && h.al >= al && h.an <= an * 1.6 && h.al <= al * 1.6) return h;
  if (!h) h = { t: gl.createTexture(), f: gl.createFramebuffer() }; h.an = an; h.al = al; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, h.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, an, al, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  gl.bindFramebuffer(gl.FRAMEBUFFER, h.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, h.t, 0); const bien = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); LENTE.hoja = bien || gl.isContextLost() ? h : false; return bien ? h : null;
}
const deMitad = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
/** Pinta una sombra en `c` (lienzo común). `datos` son los valores; `dibujos`, lienzos que la sombra lee como X1 y X2. `quieto` puede ser un número: la nitidez fija de un video. */
export function crearLente(n) {
  const sabido = AGUANTE[n] || [0.6, 0]; let va = { q: Math.max(0.42, Math.min(1, sabido[0])), lento: !!sabido[1] && sabido[0] < 0.97 }; let antes = 0; let demoras = []; let cuenta = -4; let contexto = null; let texturas = {}; let fallo = false;
  const textura = (k, i, d) => { const { gl } = LENTE; let x = texturas[k]; if (!x) { x = texturas[k] = { t: gl.createTexture(), v: -1 }; } gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); if (x.v !== d.v) { x.v = d.v; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, d.lienzo); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); } };
  const darle = (pr, v) => { const { gl } = LENTE; for (const [k, [donde, tipo]] of Object.entries(pr.u)) { const x = v[k]; if (x === undefined) continue; if (tipo === gl.FLOAT) gl.uniform1f(donde, x); else if (tipo === gl.FLOAT_VEC2) gl.uniform2fv(donde, x); else if (tipo === gl.FLOAT_VEC3) gl.uniform3fv(donde, x); else if (tipo === gl.FLOAT_VEC4) gl.uniform4fv(donde, x); } };
  return {
    soltar() { if (cuenta > 0) anotarAguante(n, va); if (contexto && !contexto.isContextLost()) for (const x of Object.values(texturas)) contexto.deleteTexture(x.t); texturas = {}; },
    /** Devuelve falso si este dispositivo no pudo, y «espera» mientras la tarjeta arma la sombra. */
    pintar(c, w, h, ahora, datos, dibujos = {}, quieto = false) {
      if (fallo || !hayLente()) return false; const { gl, lienzo } = LENTE; if (contexto !== gl) { contexto = gl; texturas = {}; }
      let pr; try { pr = programaDe(n, !!quieto); } catch (e) { console.warn(e.message); fallo = true; return false; } if (!pr) { antes = 0; return 'espera'; }
      const base = c.getTransform().a; const tope = Math.min(1, Math.sqrt((AHORRO.si ? 0.5 : NITIDEZ.maxima ? 2 : 1) * PUNTOS / (w * h * base * base)));
      // El cuadro típico manda, no el promedio: un tropiezo suelto no le quita nitidez a la escena.
      if (!quieto) { RITMO.lente = ahora; if (AHORRO.si) demoras = []; else if (antes && ahora - antes < 1500) { if (++cuenta > 0) demoras.push(ahora - antes); if (demoras.length >= 16 && (demoras.length >= 44 || deMitad(demoras) > (va.lento ? 41 : 23))) { const l = va.lento; va = ceder(va, deMitad(demoras), tope); demoras = []; cuenta = l === va.lento ? 0 : -4; } } antes = ahora; RITMO.ms = va.lento || AHORRO.si ? 28 : 10.5; }
      const fija = typeof quieto === 'number' ? quieto : quieto ? 1 : 0; const z = fija || base * (NITIDEZ.maxima ? tope : Math.min(va.q, tope)); const an = Math.max(2, Math.round(w * z)); const al = Math.max(2, Math.round(h * z)); const AN = fija ? an : Math.max(an, Math.round(w * base)); const AL = fija ? al : Math.max(al, Math.round(h * base));
      if (lienzo.width !== AN || lienzo.height !== AL) { lienzo.width = AN; lienzo.height = AL; }
      // Si la escena va más chica que la pantalla, pasa por la hoja y el repaso final la lleva a su tamaño.
      let fino = null; let hoja = null; if (an < AN * 0.97) { try { fino = programaDe('afinar', false); } catch (e) { console.warn(e.message); LENTE.hoja = false; } if (fino) hoja = hojaDe_(AN, AL); }
      const a_ = hoja || !(an < AN) ? an : AN; const b_ = hoja || !(an < AN) ? al : AL; if (hoja) gl.bindFramebuffer(gl.FRAMEBUFFER, hoja.f); gl.viewport(0, 0, a_, b_); gl.useProgram(pr.p);
      const v = { ...datos, R: [a_, b_], Y: hoja ? 0.25 : 1 }; let i = 0; for (const [k, d] of Object.entries(dibujos)) if (pr.u[k]) { textura(k, i, d); gl.uniform1i(pr.u[k][0], i++); }
      darle(pr, v);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (hoja) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, AN, AL); gl.useProgram(fino.p); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, hoja.t); gl.uniform1i(fino.u.X1[0], 2); darle(fino, { R: [AN, AL], I: [hoja.an, hoja.al], Z: [an / hoja.an, al / hoja.al, 0, 0], T: datos.T }); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium'; c.drawImage(lienzo, 0, 0, w, h); return true;
    },
  };
}
