// El ecualizador que escucha: junta el retrato de lo que suena con su género y muestra, sin misterio, qué le retocó y por qué.
import { $, ES_ANDROID, esc, enLista, num } from './base.js';
import { S, guardarAjustes, obraDe } from './estado.js';
import { analizar } from './identidad.js';
import { BANDAS, CURVAS } from './perfiles.js';
import { ESTILOS_F, EXTRAS, claveArtista, contrasteEnPalabras, estiloDe, fuerzaEnPalabras, metaDe } from './retrato.js';
import { GENERO, SUENA, bajaDe, decidir } from './sonido.js';
import { actual, refrescarSonido } from './reproductor.js';
import { enFoco } from './puentes.js';
import { laBase } from './trivia.js';
import { boton } from './vistas.js';

let deBase = null;
/** Qué hace cada artista, según la base propia: la familia que más se repite en sus canciones. */
function artistasBase() {
  const b = laBase(); if (!b) return {}; if (deBase?.b === b) return deBase.m; const cuentas = new Map();
  for (const s of b.canciones) { const f = estiloDe([s.genero]); if (f) for (const a of s.ar) { const k = claveArtista(a.n); let m = cuentas.get(k); if (!m) cuentas.set(k, m = {}); m[f] = (m[f] || 0) + 1; } }
  const m = {}; for (const [k, c] of cuentas) if (k) [[m[k]]] = Object.entries(c).sort((x, y) => y[1] - x[1]); deBase = { b, m }; return m;
}
let deCatalogo = null;
/** Lo que el catálogo ya averiguó de las canciones que oyes manda sobre la base. */
function artistasSabidos() {
  const n = Object.keys(S.catalogo).length; if (deCatalogo?.n === n) return deCatalogo.m; const cuentas = {};
  for (const [k, c] of Object.entries(S.catalogo)) { const f = estiloDe(c.generos); const a = claveArtista(k.split('|')[0]); if (f && a) (cuentas[a] ||= {})[f] = (cuentas[a]?.[f] || 0) + 1; }
  const m = { ...artistasBase() }; for (const [k, c] of Object.entries(cuentas)) [[m[k]]] = Object.entries(c).sort((x, y) => y[1] - x[1]); deCatalogo = { n, m }; return m;
}
/** «PSY - Gangnam Style.mp3» también dice quién canta, aunque el archivo no traiga artista. */
const quienEs = (p) => analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); const deQuienEs = (p) => claveArtista(p.ar || quienEs(p).artista);
GENERO.de = (p) => {
  if (!p?.ti) return { familia: '', viejo: false, vivo: false }; const a = deQuienEs(p); const c = S.catalogo[obraDe({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' })];
  return { familia: S.ajustes.sonido?.mias[a] || estiloDe(c?.generos) || artistasSabidos()[a] || '', viejo: c?.anio > 1000 && c.anio < 1970, vivo: quienEs(p).tipo === 'envivo' };
};
/** Android decide solo, aun con la app cerrada: se le deja la tabla de géneros y de qué familia es cada artista. */
export function mandarFamilias() {
  if (!ES_ANDROID) return; const fam = Object.fromEntries(Object.entries(ESTILOS_F).map(([k, [, t, x]]) => [k, { t, x: EXTRAS.map((e) => x[e] || 0) }]));
  window.LMAndroid.orden(JSON.stringify({ o: 'familias', fam, artistas: artistasSabidos(), mias: S.ajustes.sonido.mias }));
}

/** Lo que suena y lo que se sabe de su sonido, venga del navegador o de Android. */
function retratoAhora() {
  const f = enFoco(); if (!f || f.tipo === 'radio' && !f.cancion) return null; const p = f.p;
  if (ES_ANDROID) { const r = S.retrato; if (!r) return { p, midiendo: true }; return { p, v: r.v, d: r.d, b: r.b, baja: r.baja, midiendo: r.midiendo, fam: r.fam || '', c: r.c ? { g: r.c.slice(0, 10), ...Object.fromEntries(EXTRAS.map((e, i) => [e, r.c[10 + i]])) } : null }; }
  const r = SUENA.retrato; return SUENA.p?.id === p.id ? { p, v: r?.v, d: r?.d, b: r?.b, baja: r ? bajaDe(r) : 0, fam: SUENA.familia, c: SUENA.cambio, midiendo: !r && !actual()?.url && !!SUENA.p } : { p, fam: GENERO.de(p).familia };
}
const medio = (l) => { const x = l.filter((v, i) => i > 0 && i < 9 && Number.isFinite(v)); return x.length ? x.reduce((a, v) => a + v, 0) / x.length : 0; };
/** La franja es como suele sonar el género; la línea, la canción; los puntos, como queda. */
function dibujoRetrato(r) {
  const meta = metaDe(r.fam); const mm = medio(meta); const x = (i) => 16 + i * 32; const y = (v) => Math.max(6, Math.min(114, 44 - v * 2.6)); const suena = r.b?.some(Number.isFinite); const mb = suena ? medio(r.b) : 0;
  const franja = `${meta.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v - mm + 2.5).toFixed(1)}`).join('')}${meta.map((v, i) => [v, i]).reverse().map(([v, i]) => `L${x(i)} ${y(v - mm - 2.5).toFixed(1)}`).join('')}z`;
  const puntos = suena ? r.b.map((v, i) => (Number.isFinite(v) ? [x(i), y(v - mb), y(v - mb + (r.c?.g[i] || 0))] : null)).filter(Boolean) : [];
  return `<svg class="retrato-s" viewBox="0 0 320 120" role="img" aria-label="${suena ? 'Cómo se reparte el sonido de esta canción frente a lo usual en su género' : 'Cómo suele repartirse el sonido en este género'}"><path class="franja" d="${franja}"/>${puntos.length ? `<path class="linea" d="${puntos.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1].toFixed(1)}`).join('')}"/>${puntos.map((p) => `<circle cx="${p[0]}" cy="${p[2].toFixed(1)}" r="4"/>`).join('')}` : ''}</svg><p class="retrato-hz" aria-hidden="true"><span>Graves</span><span>Medios</span><span>Agudos</span></p>`;
}
const ZONAS = [['los graves', [0, 1, 2]], ['los medios bajos', [3, 4]], ['los medios', [5, 6]], ['los agudos', [7, 8, 9]]]; const NOM_EXTRA = { golpe: 'más golpe', voz: 'la voz más cerca', claridad: 'más claridad', espacio: 'más espacio', nivelar: 'un volumen más parejo' };
/** Lo que se hizo, dicho en una o dos frases. */
export function enFrases(c, baja = 0) {
  const s = []; const z = ZONAS.map(([n, l]) => [n, l.reduce((a, i) => a + c.g[i], 0) / l.length]); const sube = z.filter((x) => x[1] >= 0.4).map((x) => x[0]); const quita = z.filter((x) => x[1] <= -0.4).map((x) => x[0]);
  if (sube.length) s.push(`Sube ${enLista(sube)}.`); if (quita.length) s.push(`Baja ${enLista(quita)}.`); const e = EXTRAS.filter((k) => c[k] >= 0.5).map((k) => NOM_EXTRA[k]); if (e.length) s.push(`Le da ${enLista(e)}.`);
  if (baja < -0.5 && S.ajustes.parejo) s.push(`Le quita ${num(Math.round(-baja))} dB de volumen para emparejarla con las demás.`); return s.length ? s.join(' ') : 'Ya suena como pide su género: casi no la toca.';
}
function cuerpoRetrato() {
  const s = S.ajustes.sonido; const si = s.si && s.din; if (!si) return ''; if (S.salida && s.vistos[S.salida.id]?.clase === 'auditivo') return '<p class="nota">Con audífonos médicos no se toca nada: ya están ajustados para ti.</p>';
  const r = retratoAhora(); if (!r) return '<p class="nota">Pon una canción y aquí ves cómo suena de verdad.</p>'; const [, , , intencion] = ESTILOS_F[r.fam] || ESTILOS_F.otra; const mide = Number.isFinite(r.v); const { ajena } = r.p;
  return `<div class="recomienda"><h2>${esc(ajena ? r.p.ti : quienEs(r.p).titulo)}</h2><p>${esc(ajena ? r.p.ar : quienEs(r.p).artista)}</p>
  ${mide ? `<dl class="cifras-r"><div><dt>Volumen real</dt><dd>${fuerzaEnPalabras(r.v)}<small>${num(Math.round(r.v * 10) / 10)} LUFS</small></dd></div><div><dt>Contraste</dt><dd>${contrasteEnPalabras(r.d)}<small>${num(Math.round(r.d))} dB</small></dd></div></dl>` : `<p class="nota" role="status">${ajena && ES_ANDROID && !S.permisos.microfono ? 'Esta app no entrega el sonido. Con el permiso de micrófono, Android deja medir los niveles; no se graba nada.' : ajena && !ES_ANDROID ? 'De una emisora solo se usa el género.' : r.midiendo ? 'Midiendo la canción…' : 'No se pudo medir: se usa solo el género.'}</p>${ajena && ES_ANDROID && !S.permisos.microfono ? boton('medir-ajenas', 'Permitir') : ''}`}
  ${dibujoRetrato(r)}<p class="nota">${mide ? 'La franja es lo usual en el género; la línea, esta canción; los puntos, como queda.' : 'La franja es lo usual en el género.'}</p>
  <label class="casilla"><span><strong>Género</strong><small>${intencion}</small></span><select data-familia="${esc(deQuienEs(r.p))}" aria-label="Género de este artista">${Object.entries(ESTILOS_F).map(([k, [n]]) => `<option value="${k === 'otra' ? '' : k}" ${(r.fam || 'otra') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  ${ESTILOS_F[r.fam] && r.fam !== 'otra' ? `<label class="casilla"><span><strong>Tu gusto en este género</strong><small>Vale para todo lo que suene de este género.</small></span><select data-gusto="${r.fam}" aria-label="Tu gusto en este género">${Object.entries(CURVAS).map(([k, [n]]) => `<option value="${k}" ${(s.gusto[r.fam] || 'plana') === k ? 'selected' : ''}>${k === 'plana' ? 'Como viene' : n}</option>`).join('')}</select></label>` : ''}
  ${ajena && ES_ANDROID && r.p.id.startsWith('ext:') && !s.todas ? '<p class="nota">Para que también ajuste esta app, enciende «En todas las apps».</p>' : r.c ? `<p><strong>Qué hace</strong> ${enFrases(r.c, r.baja)}</p>` : ''}</div>`;
}
export function vDinamico() {
  const s = S.ajustes.sonido; const si = s.si && s.din;
  return `<section id="din"><h2>El ecualizador que escucha</h2><label class="casilla"><span><strong>Ajustar cada canción</strong><small>Mide cada una por separado y la acerca a lo que pide su género. Se suma a tus ajustes.</small></span><input type="checkbox" data-sonido="din" ${si ? 'checked' : ''}></label>
  <div id="retrato">${cuerpoRetrato()}</div>
  ${si ? `<label class="dial"><span>Cuánto<small>En 0 no toca nada. En 10 se nota mucho.</small></span><input type="range" min="0" max="10" step="1" value="${s.cuanto}" data-cuanto aria-label="Cuánto"><output>${s.cuanto}</output></label>` : ''}
  ${ES_ANDROID ? `<label class="casilla"><span><strong>Cuerpo a bajo volumen</strong><small>Con el volumen bajo el oído pierde los graves primero. Aquí se devuelven, y se van solos al subir.</small></span><input type="checkbox" data-sonido="suave" ${s.si && s.suave ? 'checked' : ''}></label>` : ''}
  <details><summary>Cómo decide</summary><p>Mide el volumen con la norma que usan la televisión y las plataformas (ITU-R BS.1770). Luego compara diez zonas del sonido con lo usual en ese género, perdona diferencias pequeñas y corrige menos de la mitad, nunca más de 4 dB por zona.</p><p>A las grabaciones de antes de 1970 no les sube los extremos, porque ahí solo hay ruido. En las que son en vivo toca la mitad.</p><p>Lo poco conocido: el oído casi siempre prefiere lo que suena más fuerte, aunque no suene mejor. Por eso «Oír sin cambios» compara las dos al mismo volumen.</p></details></section>`;
}
/** Cambia solo el retrato, sin mover la pantalla ni cerrar la lista de géneros que estés usando. */
export function refrescarRetrato() { const n = $('#retrato'); if (n && !n.contains(document.activeElement)) n.innerHTML = cuerpoRetrato(); }
SUENA.oyente = refrescarRetrato;
let turnoDin = 0;
export function moverDinamico(t) { if (!('cuanto' in t.dataset)) return false; S.ajustes.sonido.cuanto = +t.value; t.nextElementSibling.textContent = t.value; turnoDin ||= setTimeout(() => { turnoDin = 0; if (ES_ANDROID) refrescarSonido(); else decidir(); refrescarRetrato(); }, 90); return true; }
/** Devuelve true si el cambio era de aquí. */
export async function soltarDinamico(t) {
  if ('cuanto' in t.dataset) { await guardarAjustes(); return true; }
  if (t.dataset.gusto) { const { gusto } = S.ajustes.sonido; if (t.value === 'plana') delete gusto[t.dataset.gusto]; else gusto[t.dataset.gusto] = t.value; await guardarAjustes(); t.blur(); if (ES_ANDROID) refrescarSonido(); else decidir(); refrescarRetrato(); return true; }
  if (!('familia' in t.dataset)) return false; const { mias } = S.ajustes.sonido; const k = t.dataset.familia; if (!k) return true;
  mias[k] = t.value || 'otra'; await guardarAjustes(); t.blur(); mandarFamilias(); if (!ES_ANDROID) decidir(); refrescarRetrato(); return true;
}
