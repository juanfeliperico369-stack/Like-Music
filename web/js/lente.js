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
/** Cuánta nitidez aguanta el aparato: si los cuadros se atrasan baja de una lo que haga falta, y vuelve a subir despacio. media: milisegundos por cuadro. Pura. */
export function nitidez(q, media, tope = 1) { return media > 24 ? Math.max(0.2, Math.min(tope, q) * Math.max(0.5, Math.sqrt(15 / media))) : media < 18.5 ? Math.min(tope, q * 1.05) : Math.min(tope, q); }
const PUNTOS = 880000; // más de esto no se nota y calienta el aparato
/** Lo que aguantó cada escena la última vez: la próxima arranca ahí y no trabada. */
const AGUANTE = (() => { try { return JSON.parse(localStorage.getItem('lm-nitidez')) || {}; } catch { return {}; } })();
const anotarAguante = (n, q) => { AGUANTE[n] = Math.round(q * 100) / 100; try { localStorage.setItem('lm-nitidez', JSON.stringify(AGUANTE)); } catch { /* sin espacio: se vuelve a medir */ } };
/** Pinta una sombra en `c` (lienzo común). `datos` son los valores; `dibujos`, lienzos que la sombra lee como X1 y X2. `quieto` puede ser un número: la nitidez fija de un video. */
export function crearLente(n) {
  let q = Math.max(0.25, Math.min(1, AGUANTE[n] || 0.42)); let antes = 0; let suma = 0; let cuenta = -4; let contexto = null; let texturas = {}; let fallo = false;
  const textura = (k, i, d) => { const { gl } = LENTE; let x = texturas[k]; if (!x) { x = texturas[k] = { t: gl.createTexture(), v: -1 }; } gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); if (x.v !== d.v) { x.v = d.v; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, d.lienzo); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); } };
  return {
    soltar() { if (cuenta > 0) anotarAguante(n, q); if (contexto && !contexto.isContextLost()) for (const x of Object.values(texturas)) contexto.deleteTexture(x.t); texturas = {}; },
    /** Devuelve falso si este dispositivo no pudo, y «espera» mientras la tarjeta arma la sombra. */
    pintar(c, w, h, ahora, datos, dibujos = {}, quieto = false) {
      if (fallo || !hayLente()) return false; const { gl, lienzo } = LENTE; if (contexto !== gl) { contexto = gl; texturas = {}; }
      let pr; try { pr = programaDe(n, !!quieto); } catch (e) { console.warn(e.message); fallo = true; return false; } if (!pr) { antes = 0; return 'espera'; }
      const base = c.getTransform().a; const tope = Math.min(1, Math.sqrt(PUNTOS / (w * h * base * base)));
      if (antes && ahora > antes) { if (++cuenta > 0) suma += Math.min(120, ahora - antes); if (cuenta >= (suma / cuenta > 24 ? 12 : 50)) { q = nitidez(q, suma / cuenta, tope); suma = 0; cuenta = 0; } } antes = ahora;
      const z = typeof quieto === 'number' ? quieto : quieto ? 1 : base * Math.min(q, tope); const an = Math.max(2, Math.round(w * z)); const al = Math.max(2, Math.round(h * z)); if (lienzo.width !== an || lienzo.height !== al) { lienzo.width = an; lienzo.height = al; } gl.viewport(0, 0, an, al); gl.useProgram(pr.p);
      const v = { ...datos, R: [an, al] }; let i = 0; for (const [k, d] of Object.entries(dibujos)) if (pr.u[k]) { textura(k, i, d); gl.uniform1i(pr.u[k][0], i++); }
      for (const [k, [donde, tipo]] of Object.entries(pr.u)) { const x = v[k]; if (x === undefined) continue; if (tipo === gl.FLOAT) gl.uniform1f(donde, x); else if (tipo === gl.FLOAT_VEC2) gl.uniform2fv(donde, x); else if (tipo === gl.FLOAT_VEC3) gl.uniform3fv(donde, x); else if (tipo === gl.FLOAT_VEC4) gl.uniform4fv(donde, x); }
      gl.drawArrays(gl.TRIANGLES, 0, 3); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium'; c.drawImage(lienzo, 0, 0, w, h); return true;
    },
  };
}
