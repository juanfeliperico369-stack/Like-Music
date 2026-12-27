// La bolita de Mr Music: pequeña, transparente y siempre a la mano. Se arrastra a donde no estorbe; un toque y se le pregunta o se le pide lo que sea. Todo se contesta aquí, sin internet.
import { $, esc, num, plural } from './base.js';
import { S, guardarAjustes, todasLasObras } from './estado.js';
import { llave } from './identidad.js';
import { datosDe, fichaDe } from './cultura.js';
import { laBase } from './trivia.js';
import { boton, soloIcono } from './vistas.js';
import { enFoco } from './puentes.js';
import { pulsoListo } from './pulso.js';
import { nombreTono } from './golpe.js';
import { R } from './reproductor.js';
import { entender } from './voz.js';
import { LECCIONES, SABIDURIA, conBola, mrMusic, respuestasGuia } from './guia.js';
import { VIBRAS, perfilDe, vibraAhora } from './director.js';
import { partesDe } from './viaje.js';

const BO = { andarA: () => {}, hacer: async () => ({}), abrirHoja: () => {}, cerrarHoja: () => {}, avisar: () => {}, alternar: () => {}, dichos: [], dato: 0, tipo: '' };
export const iniciarBola = (x) => Object.assign(BO, x);
const SIN_BOLA = ['bienvenida', 'juegos', 'mr-music', 'facil', 'carro', 'karaoke'];
/** Pone o quita la bolita. En las escenas se esconde con los demás botones. */
export function ponerBola(tipo, k) {
  BO.tipo = tipo; let b = $('#mr-bola'); if (!conBola() || SIN_BOLA.includes(tipo) || (tipo === 'calma' && k)) return void b?.remove(); if (!b) { b = document.createElement('button'); b.id = 'mr-bola'; b.type = 'button'; b.setAttribute('aria-label', 'Preguntarle a Mr Music'); b.innerHTML = mrMusic('quieto'); document.body.append(b); arrastrable(b); } colocar(b); acomodarBola();
}
/** ¿Hay letra o un botón debajo de este cuadro? Mira lo que se ve, no las cajas vacías. */
function tapa_(b, r) {
  const toca = (q) => q.width && q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom; const vistos = new Set();
  for (const x of [r.left + 3, (r.left + r.right) / 2, r.right - 3]) for (let y = r.top + 2; y < r.bottom; y += 12) for (const n of document.elementsFromPoint(x, y)) {
    if (n === b || b.contains(n) || vistos.has(n)) continue; vistos.add(n); if (n.matches('main,body,html,nav')) break; if (n.closest('a,button,input,select,summary,label,img')) return true;
    for (const h of n.childNodes) if (h.nodeType === 3 && h.data.trim()) { const g = document.createRange(); g.selectNodeContents(h); for (const q of g.getClientRects()) if (toca(q)) return true; }
  }
  return false;
}
/** Si estorba, se arrima al borde y solo asoma el sombrero. Cuando queda libre, sale. Mira una vez, con la pantalla ya quieta. */
let relojAcomoda = 0;
export function acomodarBola(espera = 260) {
  clearTimeout(relojAcomoda); relojAcomoda = setTimeout(() => { const b = $('#mr-bola'); if (!b || document.hidden || b.matches('.lleva,:focus-visible')) return; const w = b.offsetWidth; if (!w) return; const y = b.offsetTop; const x = b.offsetLeft; b.classList.toggle('asoma', tapa_(b, { left: x, right: Math.min(innerWidth, x + w), top: y, bottom: y + w })); }, espera);
}
if (typeof document !== 'undefined') { addEventListener('scroll', () => acomodarBola(), { passive: true }); addEventListener('resize', () => acomodarBola(), { passive: true }); }
const alto_ = () => innerHeight - 64; function colocar(b) { const p = S.ajustes.bolaP || { l: 'd', y: innerWidth > 899 ? 0.8 : 0.4 }; b.dataset.l = p.l === 'i' ? 'i' : 'd'; b.style.top = `${Math.round(Math.max(0.09, Math.min(0.94, +p.y || 0.62)) * alto_())}px`; b.style.translate = ''; }
function arrastrable(b) {
  let d = null; b.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, movio: false }; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', (e) => { if (!d) return; const x = e.clientX - d.x; const y = e.clientY - d.y; if (!d.movio && Math.hypot(x, y) < 9) return; d.movio = true; b.classList.add('lleva'); b.style.translate = `${x}px ${y}px`; });
  const suelta_ = (e) => { if (!d) return; const m = d.movio; d = null; b.classList.remove('lleva'); if (!m) return; const r = b.getBoundingClientRect(); S.ajustes.bolaP = { l: r.left + r.width / 2 < innerWidth / 2 ? 'i' : 'd', y: Math.round((r.top / alto_()) * 1000) / 1000 }; colocar(b); guardarAjustes().catch(() => {}); b.no = true; acomodarBola(900); setTimeout(() => { b.no = false; }, 60); e.preventDefault(); };
  b.addEventListener('pointerup', suelta_); b.addEventListener('pointercancel', suelta_); b.addEventListener('click', () => { if (!b.no) abrirBola(); });
  b.addEventListener('keydown', (e) => { const p = S.ajustes.bolaP ||= { l: 'd', y: 0.62 }; if (e.key === 'ArrowUp' || e.key === 'ArrowDown') p.y = Math.max(0.09, Math.min(0.94, p.y + (e.key === 'ArrowUp' ? -0.06 : 0.06))); else if (e.key === 'ArrowLeft') p.l = 'i'; else if (e.key === 'ArrowRight') p.l = 'd'; else return; e.preventDefault(); colocar(b); b.classList.remove('asoma'); guardarAjustes().catch(() => {}); });
}
/** Palabras con las que se pregunta por la canción, y no por la app. */
const DE_CANCION = 'esta canción, la canción, quién canta, de quién es, de qué año, qué género, qué ritmo, cuántos golpes, qué velocidad, qué tono, en qué tono, háblame de, cuéntame de, qué estoy oyendo, qué suena, artista'; const PREGUNTA = 'cómo, qué, quién, cuál, cuándo, dónde, por qué, para qué, cuánto, cuántas, puedo, se puede';
const trozos_ = (t) => t.split(',').map(llave).filter(Boolean);
/** ¿Se pregunta por la canción, por la app o se pide algo? Pura. */
export function queQuiere(q) { const k = ` ${llave(q)} `; if (trozos_(DE_CANCION).some((x) => k.includes(` ${x} `))) return 'cancion'; const e = entender(q); if (trozos_(PREGUNTA).some((x) => k.startsWith(` ${x} `))) return 'app'; if (!e) return 'app'; if (e.a !== 'pon') return 'orden'; return e.q && llave(q) !== e.q ? 'orden' : 'app'; }
/** Lo que la app sabe de lo que suena. */
export function dichoCancion() {
  const f = enFoco(); if (!f) return ['No hay nada sonando. Pon algo y te cuento.']; const o = todasLasObras().get(f.k); const b = laBase(); const s = fichaDe(b, f.k); const r = [`Suena «${f.p.ti}»${f.p.ar ? `, de ${f.p.ar}` : ''}.`]; const p = f.tipo === 'local' ? pulsoListo(R.cola[R.i]) : null;
  if (o?.n) r.push(`La has oído ${plural(o.n, 'vez', 'veces')}.`); if (p?.rej) r.push(`Va a ${num(Math.round(p.rej.bpm))} golpes por minuto${p.tono ? `, en ${nombreTono(p.tono)}` : ''}.`); const v = VIBRAS[vibraAhora(f.k, p ? perfilDe(p, partesDe(p)) : null, s?.genero || '')]; if (v) r.push(`En el Cine la veo así: ${v.n}. ${v.d}`); if (s) r.push(...datosDe(b, s).slice(0, 4)); else if (r.length < 3) r.push('De ella todavía no tengo datos guardados.'); return r;
}
const chip = (a, t, d = '') => `<button type="button" class="ficha-c" data-a="${a}"${d}>${t}</button>`;
function cuerpoBola() {
  const f = enFoco(); const l = LECCIONES[BO.tipo]; const adentro = ['cine', 'escena'].includes(BO.tipo);
  return `<div class="charla-mr" id="charla-mr" role="log" aria-live="polite">${BO.dichos.length ? BO.dichos.map((x) => (x.q ? `<p class="tuyo">${esc(x.q)}</p>` : `<div class="suyo">${x.h}</div>`)).join('') : `<div class="suyo"><p>${f ? `Aquí estoy. Suena «${esc(f.p.ti)}». ¿Qué quieres saber o hacer?` : 'Aquí estoy. ¿Qué quieres saber o hacer?'}</p></div>`}</div>
  <div class="fichas-c">${f ? chip('bola-cancion', '¿Qué estoy oyendo?') : ''}${l ? chip('bola-pantalla', 'Explícame esta pantalla') : ''}${adentro ? chip('bola-toma', 'Otra toma') : f ? chip('bola-ir', 'Ponla en el Cine', ' data-h="#/cine"') : ''}${f ? chip('bola-ir', 'Juguemos', ' data-h="#/juegos"') : ''}${chip('bola-ir', 'Necesito calma', ' data-h="#/calma"')}${chip('bola-dato', 'Cuéntame un dato')}</div>
  <form data-f="bola" class="enlinea"><input name="x" maxlength="140" autocomplete="off" enterkeyhint="send" aria-label="Pregúntale o pídele algo a Mr Music" placeholder="Pon cumbia, ¿cómo quito la voz?…"><button class="principal">Enviar</button>${soloIcono('hablar', 'voz', 'Decirlo con la voz')}</form>
  <p class="acciones pie-bola">${boton('bola-ir', 'Todo lo que sé', { clase: 'leve', d: { h: '#/mr-music' } })}${boton('bola-fuera', 'Esconder la bolita', { clase: 'leve' })}</p>`;
}
export function abrirBola() { BO.abrirHoja('Mr Music', `<div id="bola-hoja">${cuerpoBola()}</div>`); alFinal(); }
const alFinal = () => { const n = $('#charla-mr'); if (n) n.scrollTop = n.scrollHeight; };
const dice = (h, q = '') => { if (q) BO.dichos.push({ q }); BO.dichos.push({ h }); BO.dichos = BO.dichos.slice(-8); const n = $('#bola-hoja'); if (n) { n.innerHTML = cuerpoBola(); alFinal(); n.querySelector('input')?.focus({ preventScroll: true }); } };
const parrafos = (l) => l.map((x) => `<p>${esc(x)}</p>`).join('');
export async function preguntarBola(q) {
  q = q.trim(); if (!q) return; const que = queQuiere(q); if (que === 'cancion') return dice(parrafos(dichoCancion()), q);
  if (que === 'orden') { const { a, q: resto } = entender(q); if (a !== 'ayuda') { const suena = !!enFoco()?.suena; if (a === 'pausa' && suena) BO.alternar(); const r = await BO.hacer(a, resto, a === 'sigue' && suena); BO.dichos = []; if (!r.abierta) BO.cerrarHoja(); if (r.t) BO.avisar(r.t); return; } }
  const l = respuestasGuia(q); dice(l || `<p>Esa no me la sé todavía. Puedo buscarla en tu música y en internet.</p><p>${`<button type="button" data-a="bola-busca" data-q="${esc(q)}">Buscar</button>`}</p>`, q);
}
export const accionesBola = {
  'bola-cancion': () => dice(parrafos(dichoCancion()), '¿Qué estoy oyendo?'), 'bola-pantalla': () => { BO.cerrarHoja(); BO.leccion(); }, 'bola-ir': ({ h }) => { BO.cerrarHoja(); BO.andarA(h); }, 'bola-toma': () => { BO.cerrarHoja(); BO.toma(); }, 'bola-busca': ({ q }) => { BO.cerrarHoja(); BO.buscar(q); },
  'bola-dato': () => { const d = SABIDURIA[(BO.dato++ + new Date().getDate()) % SABIDURIA.length]; dice(`<p><small>Lo que casi todos saben</small>${d[0]}</p><p><small>Lo poco conocido</small>${d[1]}</p>`); }, 'bola-fuera': () => { S.ajustes.bola = false; guardarAjustes(); $('#mr-bola')?.remove(); BO.cerrarHoja(); BO.avisar('Escondida. Vuelve desde Ajustes, en Mr Music.'); },
};
