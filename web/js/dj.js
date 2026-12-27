// El modo DJ: dos discos que se agarran con la mano, las dos ondas una sobre otra y todo lo que hace falta para pasar de una canción a la siguiente.
import { $, $$, ES_ANDROID, esc, reloj, sinMover } from './base.js';
import { S, obraDePista } from './estado.js';
import { db } from './almacen.js';
import { llave } from './identidad.js';
import { icono, portada } from './arte.js';
import { pausar } from './reproductor.js';
import { artePista, boton, soloIcono } from './vistas.js';
import { vibrarYa } from './tacto.js';
import { rige } from './acceso.js';
import { codificarSonido, armarM4a } from './cinta.js';
import { CAJA_M, MESA, abrirMesa, agacharMesa, agarrar, borrarMarcas, bpmAhora, cargarLado, cerrarMesa, cruzarVoces, efecto, fijarTono, girar, golpeCaja, golpesAMano, grabarMesa, igualar, irLado, ladoVivo, marcaMesa, mezclarYa, ordenarParaSeguir, pararGrabar, ponerCapas, ponerCruce, ponerEq, ponerFiltro, ponerFuerza, ponerTono, posLado, recordarMarcas, recordarSabido, sabido, semitonosPara, soltar, tardaMesa, tocarLado, tonoAhora, velocidad, vuelta } from './mesa.js';
import { bpmEn, casan, nombreTono, pulsoEn } from './golpe.js';
import { RITMOS, rendir, temaNuevo } from './taller.js';
import { cumplirReto, medirLienzo, pintarPublico, retosDeMesa, vReto } from './tarima.js';

const LETRA_L = ['A', 'B']; const DJ = { panel: 'filtro', raf: 0, lienzo: null, busca: '', para: 0, toques: [[], []], temas: async () => [], abrirHoja() {}, cerrarHoja() {}, avisar() {}, pintar() {}, guardar() {}, presentar() {} }; let deco = [0, 0];
const PANELES = [['filtro', 'Filtro'], ['tonos', 'Bajos y agudos'], ['capas', 'Capas'], ['caja', 'Caja de golpes'], ['vueltas', 'Repetir'], ['marcas', 'Marcas'], ['efectos', 'Efectos'], ['paso', 'Velocidad']];
export const iniciarDj = (x) => Object.assign(DJ, x);
const bpmTexto = (v) => (v ? v.toFixed(1).replace('.', ',') : '—');

// ---- Lo que se ve ----
export function vDj() {
  const g = MESA.graba; return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Modo DJ</h1>${boton('dj-grabar', g ? `Parar <span id="dj-tiempo">${reloj(Date.now() - g.t)}</span>` : 'Grabar', { ic: 'punto', clase: g ? 'grabando' : '' })}</header>
  ${vReto('dj')}<div class="mesa"><canvas id="ondas" role="img" aria-label="Las dos canciones, una sobre otra. Cuando las rayas de los golpes coinciden, van juntas"></canvas><canvas id="publico" aria-hidden="true"></canvas>
  <div class="platos">${[0, 1].map((i) => `<section class="plato" data-l="${i}" aria-label="Plato ${LETRA_L[i]}">${platoDj(i)}</section>`).join('')}</div>
  <label class="cruce"><b aria-hidden="true">A</b><input type="range" min="-100" max="100" value="${Math.round(MESA.cruce * 100)}" data-dj="cruce" aria-label="De A a B: cuál se oye"><b aria-hidden="true">B</b></label>
  <p class="acciones centro">${boton('dj-mezclar', 'Mezclar ya', { ic: 'caras', clase: 'principal' })}<button type="button" data-a="dj-sola" aria-pressed="${MESA.sola}">${icono('azar')}<span>Que mezcle sola</span></button></p>
  <div class="periodo" role="group" aria-label="Herramientas">${PANELES.map(([k, n]) => `<button type="button" data-a="dj-panel" data-k="${k}" aria-pressed="${DJ.panel === k}">${n}</button>`).join('')}</div>
  <div class="manos" id="dj-manos">${manosDj()}</div></div>
  <section class="bloque"><h2>Cómo se hace</h2><p>Pon una canción en A y otra en B. Toca «Igualar» en la que va a entrar: queda a la misma velocidad y golpe con golpe. Después lleva la barra de un lado al otro, o toca «Mezclar ya».</p><p class="acciones"><a class="btn" href="#/estudio">Hacer tu propia pista</a></p>
  <p class="nota">Lo que casi todos saben: el DJ une canciones sin que se note el cambio. Lo poco conocido: rascar el disco nació por accidente. Hacia 1975, en el Bronx, el joven Theodore Livingston detuvo un disco con la mano para oír a su mamá, y le gustó cómo sonaba.</p>
  <p class="nota">Al igualar, la canción cambia un poco de altura, como en un tocadiscos. Lo que grabes con canciones de otras personas es para ti: para publicarlo hace falta su permiso.</p></section>`;
}
function platoDj(i) {
  const l = MESA.lados[i]; const L = LETRA_L[i]; if (!l) return `<button type="button" class="disco vacio-d llano-b" data-a="dj-poner" data-l="${i}"><span>${icono('mas')}Poner canción</span></button><p class="dj-ti"><strong>Plato ${L}</strong><small>Vacío</small></p>`;
  const o = MESA.lados[1 - i]; const cuadra = l.listo && o?.listo && l.tono && o.tono ? casan(tonoAhora(o), tonoAhora(l)) : -1; const mueve = cuadra >= 0 && cuadra < 2 ? semitonosPara(tonoAhora(o), tonoAhora(l)) : 0;
  return `<div class="disco" data-disco="${i}"${l.listo ? '' : ' data-espera'}><div class="gira">${portada(l.que.k, l.que.arte || '', '')}</div></div><p class="dj-ti"><strong>${esc(l.que.ti)}</strong><small>${esc(l.que.ar || '')}</small></p>
  ${l.listo ? `<p class="dj-datos"><b data-bpm="${i}">${bpmTexto(bpmAhora(l))}</b> <span>${nombreTono(tonoAhora(l))}</span></p>${i && cuadra >= 0 ? `<p class="dj-casa c${cuadra}">${['Los tonos chocan', 'Los tonos se parecen', 'Los tonos casan'][cuadra]}</p>${mueve ? boton('dj-casar', 'Hacer que casen', { d: { l: i } }) : ''}` : ''}
  <input type="range" class="dj-pos" min="0" max="${Math.round(l.b.duration * 10)}" value="${Math.round(posLado(l) * 10)}" data-dj="pos" data-l="${i}" aria-label="Momento de la canción ${L}">
  <div class="dj-botones">${soloIcono('dj-tocar', l.suena ? 'pausa' : 'play', `${l.suena ? 'Pausar' : 'Reproducir'} ${L}`, { l: i }, 'central')}<button type="button" data-a="dj-igualar" data-l="${i}" aria-pressed="${l.pegado}" aria-label="Igualar ${L} con ${LETRA_L[1 - i]}">Igualar</button>${soloIcono('dj-poner', 'cola', `Cambiar la canción ${L}`, { l: i })}</div>` : '<p class="nota" role="status">Oyendo sus golpes…</p>'}`;
}
const dialDj = (i, k, t, v, min, max, txt, paso = 1) => `<label class="dial"><span>${t}</span><input type="range" min="${min}" max="${max}" step="${paso}" value="${v}" data-dj="${k}" data-l="${i}" aria-label="${t} ${LETRA_L[i]}" aria-valuetext="${txt}"><output>${txt}</output></label>`;
const dbTexto = (v) => (v <= -24 ? 'Fuera' : v ? `${v > 0 ? '+' : ''}${v} dB` : 'Normal'); const filtroTexto = (v) => (Math.abs(v) < 4 ? 'Abierto' : v < 0 ? 'Solo lo grave' : 'Solo lo agudo');
function manoDj(i) {
  const l = MESA.lados[i]; const v = MESA.vias?.[i]; const L = LETRA_L[i]; if (!l?.listo) return `<p class="nota">${LETRA_L[i]}: sin canción</p>`; const p = DJ.panel; const tecla = (a, t, d, si) => `<button type="button" data-a="${a}" data-l="${i}"${Object.entries(d).map(([k, x]) => ` data-${k}="${x}"`).join('')}${si === undefined ? '' : ` aria-pressed="${!!si}"`} aria-label="${t}, ${L}">${t}</button>`;
  if (p === 'filtro') return dialDj(i, 'filtro', 'Filtro', v.filtro, -100, 100, filtroTexto(v.filtro)) + dialDj(i, 'fuerza', 'Volumen', Math.round(l.fuerza * 100), 0, 130, `${Math.round(l.fuerza * 100)} %`);
  if (p === 'tonos') return ['Bajos', 'Medios', 'Agudos'].map((t, b) => dialDj(i, `eq${b}`, t, v.eq[b], -24, 9, dbTexto(v.eq[b]))).join('');
  if (p === 'capas') return `<div class="dj-teclas llano dos-c">${CAPAS_D.map((t, k) => tecla('dj-capa', t, { n: k }, v.g[k] > 0)).join('')}</div>`;
  if (p === 'vueltas') return `<div class="dj-teclas llano">${[[0.5, '½'], [1, '1'], [2, '2'], [4, '4'], [8, '8'], [16, '16']].map(([n, t]) => tecla('dj-vuelta', t, { n }, l.lazo?.n === n)).join('')}</div><p class="nota">Golpes que se repiten. Toca otra vez para seguir.</p>`;
  if (p === 'marcas') return `<div class="dj-teclas llano">${l.marcas.map((m, k) => `<button type="button" class="m${k}" data-a="dj-marca" data-l="${i}" data-n="${k}" aria-label="Marca ${k + 1}, ${L}: ${m == null ? 'vacía' : reloj(m * 1000)}">${m == null ? '+' : reloj(m * 1000)}</button>`).join('')}</div><p class="acciones">${tecla('dj-sin-marcas', 'Borrar marcas', {})}</p>`;
  if (p === 'efectos') return `<div class="dj-teclas llano">${tecla('dj-eco', 'Eco', {}, l.efectos.eco)}${tecla('dj-corte', 'Tartamudeo', {}, l.efectos.corte)}${tecla('dj-freno', 'Frenar', {})}</div>`;
  const por = (l.rate - 1) * 100; return `${dialDj(i, 'paso', 'Velocidad', por.toFixed(1), -16, 16, `${por > 0 ? '+' : ''}${por.toFixed(1).replace('.', ',')} %`, 0.1)}<p class="acciones">${tecla('dj-toque', DJ.toques[i].length ? `Sigue el golpe: ${DJ.toques[i].length}` : 'Marcar el golpe', {})}</p>${dialDj(i, 'tono', 'Tono', v.t, -6, 6, `${v.t > 0 ? '+' : ''}${v.t}`)}`;
}
const CAPAS_D = ['Voz', 'Batería', 'Bajo', 'Lo demás'];
/** La caja es una sola para los dos platos. */
const vCaja = () => `<div class="dj-caja llano">${Object.entries(CAJA_M).map(([k, [n]]) => `<button type="button" data-a="dj-golpe" data-k="${k}">${n}</button>`).join('')}<button type="button" class="mr-b" data-a="dj-presentar"><cara-de quien="mr"></cara-de>Mr Music presenta</button></div><p class="nota">Caen solos en el golpe. Mr Music dice qué está sonando; su voz no queda en la grabación.</p>`;
const vCruces = () => `<div class="dj-cruces">${[0, 1].map((i) => boton('dj-voces', `Voz de ${LETRA_L[i]}, música de ${LETRA_L[1 - i]}`, { d: { l: i } })).join('')}<label class="casilla"><span><strong>Que las voces no se pisen</strong><small>Al mezclar, una voz sale cuando entra la otra</small></span><input type="checkbox" data-dj="relevo" ${MESA.relevo ? 'checked' : ''}></label></div><p class="nota">Separa la canción mientras suena. Es aproximado: sale mejor cuando la voz va al centro.</p>`;
const manosDj = () => DJ.panel === 'caja' ? vCaja() : `<div data-l="0">${manoDj(0)}</div><div data-l="1">${manoDj(1)}</div>${DJ.panel === 'paso' ? `<label class="casilla"><span><strong>Que la velocidad no cambie el tono</strong><small>La canción va más rápida o más lenta y la voz suena igual</small></span><input type="checkbox" data-dj="fijo" ${MESA.fijo ? 'checked' : ''}></label><p class="nota">¿Los golpes quedaron corridos? Con la canción sonando, toca «Marcar el golpe» ocho veces, al ritmo.</p>` : DJ.panel === 'capas' ? vCruces() : DJ.panel === 'tonos' ? '<p class="nota">El truco de siempre: dos bajos a la vez se estorban. Quita el de una canción cuando entre el de la otra.</p>' : ''}`;
const manosAlDia = () => { const n = $('#dj-manos'); if (!n) return; const f = document.activeElement; const s = n.contains(f) ? [f.dataset.a, f.dataset.dj, f.dataset.l, f.dataset.n] : null; n.innerHTML = manosDj(); if (s) $$('button,input', n).find((x) => x.dataset.a === s[0] && x.dataset.dj === s[1] && x.dataset.l === s[2] && x.dataset.n === s[3])?.focus({ preventScroll: true }); };
/** Repinta los platos sin tocar lo demás: si el dedo va en la barra, no la pierde. */
function platosAlDia() { for (const n of $$('.plato')) { const f = document.activeElement; const s = n.contains(f) ? f.dataset.a || f.dataset.dj : ''; n.innerHTML = platoDj(+n.dataset.l); if (s) (n.querySelector(`[data-a="${s}"]`) || n.querySelector(`[data-dj="${s}"]`))?.focus({ preventScroll: true }); } deco = $$('.plato .gira'); manosAlDia(); const b = $('[data-a=dj-sola]'); if (b) b.setAttribute('aria-pressed', MESA.sola); }

// ---- Las ondas ----
const VENTANAN = 7; let huellaDj = '';
function pintarOndas() {
  const c = $('#ondas'); if (!c) return; const z = Math.min(2, devicePixelRatio || 1); const w = c.clientWidth; const h = c.clientHeight; if (!w) return; if (c.width !== Math.round(w * z) || c.height !== Math.round(h * z)) { c.width = Math.round(w * z); c.height = Math.round(h * z); } const x = c.getContext('2d'); x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, w, h); const e = getComputedStyle(c); const [tinta, uno, dos, suave] = ['--tinta', '--accion', '--contra', '--suave'].map((k) => e.getPropertyValue(k).trim()); const mitad = h / 2; const cx = w * 0.32; const tarda = tardaMesa();
  MESA.lados.forEach((l, i) => {
    if (!l?.listo) return; const p = Math.max(0, posLado(l) - (l.suena ? tarda * l.rate : 0)); const { r } = l; const por = (VENTANAN * l.rate) / w; const base = i ? mitad + 3 : mitad - 3; const dir = i ? 1 : -1; const alto = mitad - 8; const X = (t) => cx + (t - p) / por;
    if (l.lazo) { x.globalAlpha = 0.18; x.fillStyle = i ? dos : uno; const a = Math.max(0, X(l.lazo.de)); x.fillRect(a, i ? mitad : 0, Math.min(w, X(l.lazo.a)) - a, mitad); }
    for (let px = 0; px < w; px += 3) { const t = p + (px - cx) * por; if (t < 0 || t > l.b.duration) continue; const j = Math.floor(t / r.hop); const v = (r.g[j] || 0) / 255; const a = (r.a[j] || 0) / 255; x.globalAlpha = px < cx ? 0.5 : 1; x.fillStyle = i ? dos : uno; x.fillRect(px, i ? base : base - v * alto, 2, Math.max(1, v * alto)); x.fillStyle = tinta; x.globalAlpha *= 0.55; x.fillRect(px, i ? base : base - a * alto * 0.5, 2, Math.max(1, a * alto * 0.5)); }
    x.globalAlpha = 1; if (r.bpm) { let k = Math.max(0, pulsoEn(r, p - cx * por).i); for (; k < r.golpes.length; k++) { const q = X(r.golpes[k]); if (q > w) break; const fuerte = (((k - r.uno) % 4) + 4) % 4 === 0; x.fillStyle = fuerte ? tinta : suave; const g = fuerte ? 16 : 8; x.fillRect(q - (fuerte ? 1 : 0.5), i ? h - g : 0, fuerte ? 2 : 1, g); } }
    l.marcas.forEach((m, k) => { if (m == null) return; const q = X(m); if (q < -10 || q > w) return; x.fillStyle = tinta; x.fillRect(q - 1, i ? mitad : 0, 2, mitad); x.font = '700 11px sans-serif'; x.fillText(k + 1, q + 4, i ? h - 20 : 26); });
  }); x.fillStyle = suave; x.fillRect(0, mitad - 0.5, w, 1); x.fillStyle = tinta; x.fillRect(cx - 1.5, 0, 3, h);
}
let cuadroDj = 0;
/** El ánimo de la pista: sube cuando dos canciones van pegadas y casan, baja si los golpes se pisan. */
let animo = 0.15; let orillaDj = -1; let nGolpe = 0; let fPrevia = 0;
function pintarPista() {
  const c = $('#publico'); const m = c && medirLienzo(c); if (!m) return; const [a, b] = MESA.lados; const manda = MESA.cruce > 0.5 ? b?.listo && b.suena ? b : a : a?.listo && a.suena ? a : b; const suena = manda?.listo && manda.suena; let g = 0; let ag = 0; let f = 0.99;
  MESA.lados.forEach((l, i) => { if (!l?.listo || !l.suena) return; const j = Math.floor(posLado(l) / l.r.hop); const v = i ? Math.min(1, MESA.cruce * 2) : Math.min(1, (1 - MESA.cruce) * 2); g = Math.max(g, ((l.r.g[j] || 0) / 255) * v); ag = Math.max(ag, ((l.r.a[j] || 0) / 255) * v); });
  if (suena) { f = manda.r.bpm ? pulsoEn(manda.r, posLado(manda)).f : (performance.now() % 500) / 500; if (f < fPrevia - 0.4) nGolpe++; fPrevia = f; } const dos = a?.listo && b?.listo && a.suena && b.suena; const casa = dos && a.tono && b.tono ? casan(tonoAhora(a), tonoAhora(b)) : 1; const meta = !suena ? 0.12 : dos ? (a.pegado || b.pegado ? 0.75 + casa * 0.12 : 0.3) : 0.6; animo += (meta - animo) * 0.008;
  if (sinMover() || rige('liso')) f = 0.99; const e = getComputedStyle(document.documentElement); pintarPublico(...m, { t: sinMover() ? 0 : performance.now(), f, n: nGolpe, g: rige('liso') ? 0.4 : g, a: ag, animo, cruce: MESA.cruce, colores: ['--p2', '--p4', '--p0', '--p1'].map((k) => e.getPropertyValue(k).trim()) });
  if (cuadroDj % 20) return; if (dos && (a.pegado || b.pegado)) { if (MESA.cruce < 0.05) orillaDj = 0; } else orillaDj = -1; for (const id of retosDeMesa({ lados: MESA.lados, vias: MESA.vias, cruce: MESA.cruce, orilla: orillaDj, graba: MESA.graba ? Date.now() - MESA.graba.t : 0, casan: a?.listo && b?.listo && a.tono && b.tono ? casan(tonoAhora(a), tonoAhora(b)) : -1 })) if (cumplirReto('dj', id)) break; if (orillaDj === -1 && dos && (a.pegado || b.pegado) && MESA.cruce > 0.95) orillaDj = 1;
}
function pasoDj() {
  DJ.raf = requestAnimationFrame(pasoDj); if (document.hidden || !$('#ondas')) return; ++cuadroDj; if (sinMover() && cuadroDj % 12) return; pintarOndas(); pintarPista(); let s = '';
  MESA.lados.forEach((l, i) => { s += l?.listo ? `${l.suena}${l.pegado}${l.lazo?.n || ''}${l.que.id}${MESA.vias[i].t}${MESA.vias[i].g}` : l ? 'x' : '-'; if (!l?.listo) return; const p = posLado(l); if (deco[i]?.style && !sinMover()) deco[i].style.transform = `rotate(${((p / 1.8) % 1) * 360}deg)`; { const b = $(`[data-bpm="${i}"]`); const t = bpmTexto(bpmEn(l.r, p) * l.rate); if (b && b.textContent !== t) b.textContent = t; const q = $(`.dj-pos[data-l="${i}"]`); if (q && q !== DJ.arrastra) q.value = Math.round(p * 10); } });
  if (s !== huellaDj) { huellaDj = s; platosAlDia(); } const c = $('[data-dj=cruce]'); if (c && MESA.mezclando) c.value = Math.round(MESA.cruce * 100); const g = $('#dj-tiempo'); if (g && MESA.graba) { const t = reloj(Date.now() - MESA.graba.t); if (g.textContent !== t) g.textContent = t; }
}
export function entrarDj() { cancelAnimationFrame(DJ.raf); huellaDj = ''; deco = $$('.plato .gira'); MESA.cambio = () => { if ($('.platos')) platosAlDia(); }; MESA.alPasar = (i) => { if (MESA.sola) ponerSiguiente(i); }; pasoDj(); }
/** Al salir de la pantalla se apaga todo, salvo que se esté grabando o mezclando: ahí se avisa antes. */
export function salirDj() { cancelAnimationFrame(DJ.raf); DJ.raf = 0; if (MESA.c && !MESA.graba) cerrarMesa(); else if (MESA.graba) terminarGrabacion(true); }

// ---- Qué se puede poner ----
const dePista = (p) => ({ id: p.id, ti: p.ti, ar: p.ar, k: obraDePista(p), arte: artePista(p), pista: p });
const deRitmo = (r) => { const x = RITMOS[r]; return { id: `ritmo:${r}`, ti: x.n, ar: x.d, k: `ritmo ${r}`, conocido: { bpm: x.bpm, de: 0.02, tono: { i: x.tono, menor: x.modo !== 'mayor' && x.modo !== 'mixo' } }, hacer: () => { const t = temaNuevo('ritmo', r, x.n, 5); return rendir({ ...t, partes: { ...t.partes, C: t.partes.A } }, [['A', ['bat']], ['A', ['bat', 'bajo']], ['A', ['bat', 'bajo', 'ac']], ['B', ['bat', 'bajo', 'ac', 'mel']], ['A', ['bat', 'bajo', 'ac', 'mel']], ['B', ['bat', 'bajo', 'ac']], ['A', ['bat']]].map(([p, con]) => ({ p, con }))); } }; };
const deTema = (t) => ({ id: `tema:${t.id}:${t.t}`, ti: t.n, ar: 'Hecha por ti', k: `tema ${t.id}`, conocido: { bpm: t.bpm, de: 0.02, tono: { i: t.tono, menor: t.modo === 'menor' || t.modo === 'dorico' } }, hacer: () => rendir(t) });
let ponibles = new Map();
async function abrirPoner(i) {
  DJ.para = i; DJ.busca = ''; ponibles = new Map(); const temas = await DJ.temas(); const o = MESA.lados[1 - i]; for (const p of S.pistas) if (!sabido(p.id)) { const x = await db.leer('varios', `mesa:${p.id}`).catch(() => null); if (x) recordarSabido(p.id, x); if (ponibles.size > 400) break; }
  const pistas = ordenarParaSeguir(S.pistas.map(dePista), o?.listo ? bpmAhora(o) : 0, o?.tono, sabido); DJ.lista = { temas: temas.map(deTema), pistas, ritmos: Object.keys(RITMOS).map(deRitmo) }; DJ.abrirHoja(`Poner en ${LETRA_L[i]}`, `${pistas.length > 8 ? '<label class="buscar"><input type="search" data-dj="busca" placeholder="Buscar" aria-label="Buscar"></label>' : ''}<div id="dj-lista">${listaPoner()}</div>`);
}
function filaPoner(x) { ponibles.set(x.id, x); const s = sabido(x.id) || x.conocido; const o = MESA.lados[1 - DJ.para]; const c = s?.tono && o?.tono ? casan(o.tono, s.tono) : -1; return `<li><button type="button" data-a="dj-cargar" data-k="${esc(x.id)}"><span>${esc(x.ti)}</span><small>${[esc(x.ar || ''), s?.bpm ? `${Math.round(s.bpm)} por minuto` : '', c === 2 ? 'Casa bien' : ''].filter(Boolean).join(' · ')}</small></button></li>`; }
function listaPoner() {
  const { temas, pistas, ritmos } = DJ.lista; const q = llave(DJ.busca); const va = (l) => (q ? l.filter((x) => llave(`${x.ti} ${x.ar}`).includes(q)) : l).slice(0, 80); const parte = (t, l) => (l.length ? `<h3>${t}</h3><ul class="opciones">${l.map(filaPoner).join('')}</ul>` : ''); const l = parte('Hechas por ti', va(temas)) + parte('Tu música', va(pistas)) + parte('Ritmos de la casa', va(ritmos)); return l || '<p class="nota">Nada con ese nombre.</p>';
}
const SIN_HILO = 'Este navegador no puede separar ni afinar en vivo.'; const guardarMarcas = (l) => { if (!l?.listo) return; recordarMarcas(l); if (l.que.pista) db.guardar('varios', sabido(l.que.id), `mesa:${l.que.id}`).catch(() => {}); };
async function poner(i, x) {
  try { pausar(); const l = await cargarLado(i, x); if (!l) return; if (x.pista) db.guardar('varios', sabido(x.id), `mesa:${x.id}`).catch(() => {}); if (!l.r.bpm) DJ.avisar('No encontramos un golpe claro. Márcalo tú en «Velocidad».'); } catch (e) { if (MESA.lados[i]?.que === x) MESA.lados[i] = null; DJ.avisar(e?.message?.startsWith('Esta versión') || e?.message?.startsWith('El celular') ? e.message : 'No se pudo abrir esa canción.'); platosAlDia(); }
}
/** Mezclando sola: escoge lo que mejor sigue entre unas cuantas al azar que no hayan sonado. */
async function ponerSiguiente(i) { const o = MESA.lados[1 - i]; const usadas = MESA.caja; const todas = S.pistas.length > 1 ? S.pistas.map(dePista) : Object.keys(RITMOS).map(deRitmo); let l = todas.filter((x) => !usadas.includes(x.id) && x.id !== o?.que.id); if (!l.length) { MESA.caja = []; l = todas.filter((x) => x.id !== o?.que.id); } l = l.sort(() => Math.random() - 0.5).slice(0, 40); const x = ordenarParaSeguir(l, o ? bpmAhora(o) : 0, o?.tono, (id) => sabido(id) || l.find((y) => y.id === id)?.conocido)[0]; if (!x) return; MESA.caja.push(x.id); await poner(i, x); }

// ---- Grabar ----
async function terminarGrabacion(afuera = false) {
  const p = pararGrabar(); if (afuera) setTimeout(cerrarMesa, 400); else DJ.pintar(); const x = await p; if (!x?.b?.size) return; let { b } = x;
  // Lo que el navegador graba no siempre lo abre todo el mundo: si es corta, se pasa a M4A.
  if (!b.type.includes('mp4') && x.dura < 12 * 60000) try { const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext; const d = await new Fuera(2, 1, 48000).decodeAudioData(await b.arrayBuffer()); const s = await codificarSonido({ hz: 48000, canales: [0, 1].map((k) => d.getChannelData(Math.min(k, d.numberOfChannels - 1))) }); if (s) b = new Blob(armarM4a(s, 'Mi mezcla'), { type: 'audio/mp4' }); } catch { /* queda como salió */ }
  DJ.guardar({ blob: b, nombre: 'Mi mezcla', titulo: 'Tu mezcla está lista', nota: 'Si usaste canciones de otras personas, es para ti: para publicarla hace falta su permiso.' });
}
export const accionesDj = {
  'dj-poner': (d) => abrirPoner(+d.l), 'dj-cargar': (d) => { const x = ponibles.get(d.k); abrirMesa(); DJ.cerrarHoja(); if (x) poner(DJ.para, x); }, 'dj-tocar': (d) => { abrirMesa(); pausar(); tocarLado(MESA.lados[+d.l]); },
  'dj-igualar': (d) => { const l = MESA.lados[+d.l]; if (igualar(l) === null) DJ.avisar(MESA.lados[1 - d.l]?.listo ? 'A una de las dos no se le encontró el golpe.' : 'Pon una canción en el otro plato.'); platosAlDia(); },
  'dj-mezclar': async () => { abrirMesa(); const a = ladoVivo(); if (!a) { if (!MESA.lados[0]) { await ponerSiguiente(0); } const l = MESA.lados.find((x) => x?.listo); if (l) { pausar(); ponerCruce(l.i ? 1 : -1); $('[data-dj=cruce]').value = l.i ? 100 : -100; tocarLado(l); } return; } const r = mezclarYa(); if (r === 'falta') { DJ.avisar('Buscando la que sigue…'); await ponerSiguiente(1 - a.i); mezclarYa(); } },
  'dj-sola': async () => { MESA.sola = !MESA.sola; if (!MESA.sola) return platosAlDia(); abrirMesa(); pausar(); DJ.avisar('Escoge, iguala y mezcla sola. Tú puedes meter la mano cuando quieras.'); platosAlDia(); if (!ladoVivo()) { if (!MESA.lados[0]?.listo) await ponerSiguiente(0); if (MESA.lados[0]?.listo) { ponerCruce(-1); $('[data-dj=cruce]').value = -100; tocarLado(MESA.lados[0]); } } const v = ladoVivo(); if (v && !MESA.lados[1 - v.i]?.listo) await ponerSiguiente(1 - v.i); },
  'dj-panel': (d) => { DJ.panel = d.k; for (const b of $$('[data-a=dj-panel]')) b.setAttribute('aria-pressed', b.dataset.k === d.k); manosAlDia(); }, 'dj-vuelta': (d) => { vuelta(MESA.lados[+d.l], +d.n); manosAlDia(); }, 'dj-marca': (d) => { if (marcaMesa(MESA.lados[+d.l], +d.n) === 'puesta') { vibrarYa({ ms: 20, f: 0.7 }); guardarMarcas(MESA.lados[+d.l]); } manosAlDia(); }, 'dj-sin-marcas': (d) => { const l = MESA.lados[+d.l]; borrarMarcas(l); guardarMarcas(l); manosAlDia(); },
  'dj-capa': async (d) => { const i = +d.l; const g = [...MESA.vias[i].g]; g[+d.n] = g[+d.n] ? 0 : 1; if (!(await ponerCapas(i, g))) DJ.avisar(SIN_HILO); manosAlDia(); }, 'dj-voces': async (d) => { abrirMesa(); pausar(); const r = await cruzarVoces(+d.l); if (r) return DJ.avisar({ falta: 'Pon una canción en cada plato.', golpe: 'A una de las dos no se le encontró el golpe.', hilo: SIN_HILO }[r]); $('[data-dj=cruce]').value = 0; platosAlDia(); DJ.avisar('Toca las capas para devolver lo que quieras.'); },
  'dj-casar': async (d) => { const i = +d.l; const [l, o] = [MESA.lados[i], MESA.lados[1 - i]]; if (!(await ponerTono(i, MESA.vias[i].t + semitonosPara(tonoAhora(o), tonoAhora(l))))) DJ.avisar(SIN_HILO); platosAlDia(); }, 'dj-golpe': (d) => { golpeCaja(d.k); vibrarYa({ ms: 14, f: 0.5 }); },
  'dj-presentar': async () => { const l = ladoVivo(); if (!l) return DJ.avisar('Primero ponla a sonar.'); agacharMesa(true); await DJ.presentar({ ti: l.que.ti, ar: l.que.pista ? l.que.ar : '' }); agacharMesa(false); },
  'dj-eco': (d) => { const l = MESA.lados[+d.l]; efecto(+d.l, 'eco', !l.efectos.eco); manosAlDia(); }, 'dj-corte': (d) => { const l = MESA.lados[+d.l]; efecto(+d.l, 'corte', !l.efectos.corte); manosAlDia(); }, 'dj-freno': (d) => efecto(+d.l, 'freno', true),
  'dj-toque': (d) => { const i = +d.l; const l = MESA.lados[i]; if (!l?.suena) return DJ.avisar('Primero ponla a sonar.'); const p = posLado(l); const t = DJ.toques[i]; if (t.length && (p - t.at(-1) > 2 || p < t.at(-1))) t.length = 0; t.push(p); if (t.length === 8) { DJ.avisar(golpesAMano(l, [...t]) ? 'Listo: esos son sus golpes.' : 'Los toques no fueron parejos. Prueba otra vez.'); if (l.que.pista) db.guardar('varios', sabido(l.que.id), `mesa:${l.que.id}`).catch(() => {}); t.length = 0; } manosAlDia(); },
  'dj-grabar': () => { if (MESA.graba) return terminarGrabacion(); if (!grabarMesa()) return DJ.avisar('Este navegador no puede grabar.'); DJ.pintar(); },
};
export function moverDj(t) {
  const k = t.dataset.dj; if (!k) return false; const v = +t.value; const i = +t.dataset.l; const dice = (x) => { const o = t.nextElementSibling; if (o?.tagName === 'OUTPUT') o.textContent = x; t.setAttribute('aria-valuetext', x); };
  if (k === 'cruce') { MESA.mezclando = null; ponerCruce(v / 100); } else if (k === 'busca') { DJ.busca = t.value; $('#dj-lista').innerHTML = listaPoner(); } else if (k === 'pos') { DJ.arrastra = t; dice(reloj(v * 100)); } else if (k === 'filtro') { ponerFiltro(i, v); dice(filtroTexto(v)); } else if (k === 'fuerza') { ponerFuerza(i, v / 100); dice(`${v} %`); } else if (k.startsWith('eq')) { ponerEq(i, +k[2], v); dice(dbTexto(v)); } else if (k === 'tono') { ponerTono(i, v).then((si) => { if (!si) DJ.avisar(SIN_HILO); }); dice(`${v > 0 ? '+' : ''}${v}`); } else if (k === 'relevo') { MESA.relevo = t.checked; if (t.checked) ponerCapas(0, MESA.vias?.[0].g || [1, 1, 1, 1]); return true; } else if (k === 'fijo') { fijarTono(t.checked).then((si) => { if (!si) DJ.avisar(SIN_HILO); }); return true; } else if (k === 'paso') { velocidad(MESA.lados[i], v); dice(`${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')} %`); } return true;
}
export function soltarDj(t) { if (t.dataset.dj === 'pos') { DJ.arrastra = null; irLado(MESA.lados[+t.dataset.l], +t.value / 10); return true; } return !!t.dataset.dj; }

// ---- La mano sobre el disco ----
let dedo = null; const anguloEn = (e, r) => Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => { const n = e.target.closest?.('[data-disco]'); const l = n && MESA.lados[+n.dataset.disco]; if (!l?.listo || e.button) return; e.preventDefault(); abrirMesa(); const r = n.getBoundingClientRect(); dedo = { l, r, id: e.pointerId, a: anguloEn(e, r) }; n.setPointerCapture?.(e.pointerId); agarrar(l); });
  document.addEventListener('pointermove', (e) => { if (!dedo || e.pointerId !== dedo.id) return; const a = anguloEn(e, dedo.r); let d = a - dedo.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; dedo.a = a; girar(dedo.l, d / (2 * Math.PI)); });
  for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, (e) => { if (!dedo || e.pointerId !== dedo.id) return; soltar(dedo.l); dedo = null; });
}
