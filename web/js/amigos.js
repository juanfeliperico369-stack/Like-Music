// Compararse con alguien sin servidor: un código con tus artistas y canciones más oídas, que cada quien comparte por donde quiera.
import { ES_ANDROID, esc, num } from './base.js';
import { S, datos, guardarAjustes, todasLasObras } from './estado.js';
import { llaveArtista } from './identidad.js';
import { portada } from './arte.js';
import { arteObra, boton, soloIcono, ruta } from './vistas.js';

const MARCA = 'LM2.'; const aTexto = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); const aBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const pasar_ = async (b, F) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new F('deflate-raw'))).arrayBuffer());
/** Lo que va en el código: nombre, 40 artistas y 40 canciones con sus cuentas. Nada de fechas, horas ni lugares. */
export const gustoDe = (n, r) => ({ n: n.slice(0, 40), a: r.artistas.filter((x) => x.nombre).slice(0, 40).map((x) => [x.nombre.slice(0, 60), x.n]), c: r.lista.filter((o) => o.artista).slice(0, 40).map((o) => [o.titulo.slice(0, 80), o.artista.slice(0, 60), o.n]) });
export const codificarGusto = async (g) => MARCA + aTexto(await pasar_(new TextEncoder().encode(JSON.stringify(g)), CompressionStream));
export async function leerGusto(texto) {
  const m = /LM2\.([\w-]{20,9000})/.exec(texto || ''); if (!m) return null; try { const g = JSON.parse(new TextDecoder().decode(await pasar_(aBytes(m[1]), DecompressionStream))); const t = (x) => typeof x === 'string' && x.length <= 120; const n = (x) => Number.isFinite(x) && x > 0;
    if (!t(g.n) || !Array.isArray(g.a) || !Array.isArray(g.c)) return null; return { n: g.n || '?', a: g.a.filter((x) => t(x?.[0]) && n(x[1])).slice(0, 40), c: g.c.filter((x) => t(x?.[0]) && t(x[1]) && n(x[2])).slice(0, 40) }; } catch { return null; }
}
/** Qué tan parecido es el gusto: el ángulo entre las dos listas de artistas, con raíz para que uno muy oído no tape al resto. */
export function cotejar(mio, suyo) {
  const v = (g) => new Map(g.a.map(([n, c]) => [llaveArtista(n), Math.sqrt(c)])); const [a, b] = [v(mio), v(suyo)]; let p = 0; for (const [k, x] of a) p += x * (b.get(k) || 0); const l = (m) => Math.hypot(...m.values()) || 1; const obra = ([t, ar]) => `${llaveArtista(ar)}|${llaveArtista(t)}`; const mias = new Map(mio.c.map((x) => [obra(x), x[2]]));
  return { parecido: Math.round((p / (l(a) * l(b))) * 100), artistas: suyo.a.filter(([n]) => a.has(llaveArtista(n))).map(([n, c]) => [n, mio.a.find(([m]) => llaveArtista(m) === llaveArtista(n))[1], c]), canciones: suyo.c.filter((x) => mias.has(obra(x))), nuevas: suyo.c.filter((x) => !mias.has(obra(x))) };
}
const mio = () => gustoDe(S.ajustes.apodo || '', datos('todo').resumen);
export function vAmigos(k) {
  const l = S.ajustes.amigos; const i = l.findIndex((x) => x.id === k); if (i >= 0) return vAmigo(l[i]); const yo = mio();
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Gustos en común</h1></header><p class="entrada">Manda tu código a alguien y pídele el suyo. Cada quien ve en qué se parecen y qué le falta por oír.</p>
  <div class="dos"><section class="bloque"><h2>Tu código</h2>${yo.a.length < 3 ? '<p class="nota">Necesitas al menos tres artistas escuchados.</p>' : `<p>Lleva el nombre que escribas, tus 40 artistas y tus 40 canciones más oídas. Nada más.</p><form data-f="gusto" class="enlinea"><label class="oculto" for="apodo">Tu nombre o apodo</label><input id="apodo" name="n" placeholder="Tu nombre o apodo" maxlength="40" required value="${esc(S.ajustes.apodo || '')}" autocomplete="off"><button class="principal">${ES_ANDROID ? 'Compartir' : 'Copiar'}</button></form>`}</section>
  <section class="bloque"><h2>El de alguien más</h2><form data-f="amigo" class="apilado"><label>Pega el mensaje entero<textarea name="x" rows="4" required></textarea></label><button>Comparar</button></form></section></div>
  ${l.length ? `<section><h2>Con quién te has comparado</h2><ul class="lista simple">${l.map((x) => `<li class="fila"><a href="${ruta('amigos', x.id)}"><span class="txt"><strong>${esc(x.g.n)}</strong><small>${esc(x.g.a.slice(0, 3).map((y) => y[0]).join(', '))}</small></span><span class="cuenta"><b>${cotejar(yo, x.g).parecido} %</b></span></a>${soloIcono('quitar-amigo', 'cerrar', `Quitar a ${x.g.n}`, { id: x.id })}</li>`).join('')}</ul></section>` : ''}`;
}
function vAmigo({ g }) {
  const c = cotejar(mio(), g); const obras = todasLasObras(); return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${esc(g.n)} y tú</h1></header><p class="parecido"><b>${c.parecido}</b><em>% de parecido</em></p>
  <div class="dos"><section><h2>Los dos oyen a</h2><ul class="cruce">${c.artistas.slice(0, 12).map(([n, a, b]) => `<li><strong>${esc(n)}</strong><span><i style="flex:${a}"></i><i style="flex:${b}"></i></span><small>${num(a)} tú · ${num(b)} ${esc(g.n)}</small></li>`).join('') || '<li class="nota">Ningún artista en común. Hay mucho por descubrir.</li>'}</ul></section>
  <section><h2>${esc(g.n)} te recomienda, sin saberlo</h2><ul class="lista">${c.nuevas.slice(0, 15).map(([t, a, n]) => { const o = [...obras.values()].find((x) => x.titulo === t && x.artista === a); return `<li class="fila"><span class="quieta">${portada(o?.k || t, o ? arteObra(o.k) : '')}<span class="txt"><strong>${esc(t)}</strong><small>${esc(a)} · ${num(n)}</small></span></span>${boton('deseo-de', 'Por oír', { d: { ti: t, ar: a }, clase: 'leve' })}</li>`; }).join('')}</ul></section></div>`;
}
export const formasAmigos = ({ pintar, avisar }) => ({
  gusto: async (d) => { S.ajustes.apodo = d.n.trim(); await guardarAjustes(); const t = `${S.ajustes.apodo} quiere comparar su música contigo en Like Music. Copia este mensaje entero y pégalo en «Gustos en común»: ${await codificarGusto(mio())}`; if (ES_ANDROID && window.LMAndroid.compartirTexto) return window.LMAndroid.compartirTexto(t); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); avisar('Copiado. Pégalo en el chat que quieras.'); } catch (e) { if (e.name !== 'AbortError') avisar('No se pudo copiar.'); } },
  amigo: async (d) => { const g = await leerGusto(d.x); if (!g) return avisar('Ese texto no trae un código de Like Music completo.'); const l = S.ajustes.amigos; const id = Date.now().toString(36); S.ajustes.amigos = [{ id, g }, ...l.filter((x) => x.g.n !== g.n)].slice(0, 50); await guardarAjustes(); document.activeElement?.blur(); location.hash = ruta('amigos', id); pintar(); },
});
export const accionesAmigos = ({ pintar }) => ({ 'quitar-amigo': (d) => { const antes = S.ajustes.amigos; S.ajustes.amigos = antes.filter((x) => x.id !== d.id); guardarAjustes(); pintar(); avisar('Comparación quitada.', () => { S.ajustes.amigos = antes; guardarAjustes(); pintar(); }); } });
