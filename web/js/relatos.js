// Pantallas que cuentan una historia: el Corte, el calendario, un día y las mezclas. Devuelven HTML; no cambian el estado.
import { esc, num, veces, plural, duracionLarga, claveDia } from './base.js';
import { S, datos, todasLasObras, obraDe } from './estado.js';
import { analizar, describir, familiaDe, FAMILIAS, TIPOS } from './identidad.js';
import { PERIODOS, desdePeriodo, fechaDeClave, estratosDe } from './metricas.js';
import { capitulos, familiasDe, mesDe, mezcla, MEZCLAS, ROCAS } from './historia.js';
import { cifraCapas, leyendaCapas, portada, dibujoRoca } from './arte.js';
import { nombreFuente } from './puentes.js';
import { boton, soloIcono, periodo, arteObra, ruta, gruposBib, filaGrupo, HORAS } from './vistas.js';

const pct = (x) => `${Math.round(x * 100)} %`;
export const nombrePeriodo = () => ({ 7: 'los últimos 7 días', 30: 'los últimos 30 días', 365: 'los últimos 12 meses', anio: 'este año', todo: 'toda tu historia' }[S.ajustes.periodo] || PERIODOS[0][1]);
export function datosCorte() { const { resumen: r } = datos(); return { r, c: capitulos(r, todasLasObras(), desdePeriodo(S.ajustes.periodo), S.catalogo) }; }

/** El Corte: se baja por tu música como por una pared de roca, capa por capa. */
export function vCorte() {
  const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>El Corte</h1></header>${periodo()}`;
  const { r, c } = datosCorte();
  if (r.n < 10) return `${cab}<section class="vacio"><h2>Falta roca para cortar</h2><p>Con diez escuchas en este periodo ya se puede ver cómo se formó tu música.</p></section>`;
  const o = r.lista[0]; const fam = familiasDe(r); const art = r.artistas.slice(0, 5); const capas = [];
  const capa = (color, sobre, cuerpo) => capas.push({ color, sobre, cuerpo });
  capa('original', 'Superficie', `<p class="numeral">${cifraCapas(r.n, estratosDe(r.lista.flatMap((x) => x.versiones)))}</p><p class="bajada">escuchas en ${nombrePeriodo()}${r.ms ? `: ${duracionLarga(r.ms)} de música` : ''}. Baja para ver de qué están hechas.</p>`);
  capa('video', 'La capa más gruesa', `<div class="con-arte">${portada(o.k, arteObra(o.k, 500), 'grande')}<div><h2><a href="${ruta('cancion', o.k)}">${esc(o.titulo)}</a></h2></div></div><p class="numeral">${cifraCapas(o.n, estratosDe(o.versiones))}<em>${o.n === 1 ? 'vez' : 'veces'}</em></p>${leyendaCapas(estratosDe(o.versiones))}<p class="bajada">${o.versiones.length > 1 ? 'La versión que más escuchaste fue:' : 'Siempre la misma versión:'} <strong>${esc(describir(o.versiones[0]))}</strong></p>`);
  if (art.length) capa('reedicion', 'Quién la depositó', `<ol class="podio">${art.map((a) => `<li><a href="${ruta('artista', a.k)}" style="--p:${(a.n / art[0].n).toFixed(3)}"><strong>${esc(a.nombre)}</strong><span>${num(a.n)}</span></a></li>`).join('')}</ol>`);
  if (fam.length > 1) capa('envivo', 'De qué está hecha', `<div class="columna" role="img" aria-label="${esc(fam.map(([f, n]) => `${FAMILIAS[f]}: ${pct(n / r.n)}`).join(', '))}">${fam.map(([f, n]) => `<i class="f-${f}" style="flex-grow:${n}"></i>`).join('')}</div><ul class="leyenda alta">${fam.map(([f, n]) => `<li><i class="f-${f}"></i>${FAMILIAS[f]} <b>${pct(n / r.n)}</b></li>`).join('')}</ul>`);
  capa('colaboracion', 'A qué hora se forma', `<h2>${HORAS[c.hora]}</h2><p class="bajada">es tu hora más musical. ${c.noche >= 0.2 ? `Entre las 10 p. m. y las 5 a. m. suena el ${pct(c.noche)} de tu música.` : c.noche < 0.05 ? 'De noche casi no suena nada.' : ''}</p><div class="relojera" aria-hidden="true">${r.horas.map((n, h) => `<i class="${h === c.hora ? 'pico' : ''}" style="height:${Math.max(3, (n / r.horas[c.hora]) * 100)}%"></i>`).join('')}</div>`);
  if (S.ajustes.periodo !== 'todo' && c.nuevas.length) capa('recopilatorio', 'Sedimento nuevo', `<p class="gigante">${num(c.nuevas.length)}</p><p class="bajada">${c.nuevas.length === 1 ? 'canción sonó' : 'canciones sonaron'} por primera vez. La que más se quedó: <a href="${ruta('cancion', c.nuevas[0].k)}"><strong>${esc(c.nuevas[0].titulo)}</strong></a>, ${veces(c.nuevas[0].n)}.</p>`);
  if (c.obsesion) capa('original', 'Un derrumbe', `<h2><a href="${ruta('cancion', c.obsesion.o.k)}">${esc(c.obsesion.o.titulo)}</a></h2><p class="bajada">sonó <strong>${veces(c.obsesion.n)}</strong> en un solo día. Fue el <a href="${ruta('dia', c.obsesion.dia)}">${new Date(fechaDeClave(c.obsesion.dia)).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</a>.</p>`);
  if (c.anio) capa('reedicion', 'Qué tan hondo llega', `<p class="gigante">${c.anio}</p><p class="bajada">es el año promedio de lo que escuchas.</p>`);
  const roca = ROCAS[c.roca];
  capa('video', 'Tu roca', `<div class="roca">${dibujoRoca(c.roca)}</div><h2>${roca.n}</h2><p class="bajada">${roca.d}</p><p class="acciones">${boton('compartir-corte', 'Compartir mi Corte', { ic: 'compartir', clase: 'principal' })}</p>`);
  return `${cab}<div class="corte">${capas.map((x, i) => `<section class="capa"><i class="veta f-${x.color}"></i><div><p class="sobre">${i + 1}. ${x.sobre}</p>${x.cuerpo}</div></section>`).join('')}</div>`;
}

const MES = (a, m, corto) => new Date(a, m, 1).toLocaleDateString('es-CO', corto ? { month: 'short' } : { month: 'long', year: 'numeric' });
export function vCalendario(k) {
  const dias = datos('todo').resumen.dias; const hoy = new Date(); const [a, m] = /^\d{4}-\d{1,2}$/.test(k) ? k.split('-').map(Number) : [hoy.getFullYear(), hoy.getMonth() + 1];
  const { celdas, total, max } = mesDe(dias, a, m - 1); const activos = celdas.filter((c) => c?.n).length; const hoyK = claveDia(hoy);
  const ir = (d) => { const f = new Date(a, m - 1 + d, 1); return ruta('calendario', `${f.getFullYear()}-${f.getMonth() + 1}`); };
  const meses = [...Array(12)].map((_, i) => mesDe(dias, a, i).total); const tope = Math.max(1, ...meses);
  return `<header class="cab"><a class="ic" href="#/metricas" aria-label="Volver a Métricas">${soloFlecha}</a><h1 class="mes">${MES(a, m - 1)}</h1>${pasos(ir, 'mes')}</header>
  <p class="entrada">${total ? `${plural(total, 'escucha', 'escuchas')} en ${plural(activos, 'día', 'días')}. Toca un día para ver qué sonó.` : 'Nada sonó este mes.'}</p>
  <div class="mesario"><b>lun</b><b>mar</b><b>mié</b><b>jue</b><b>vie</b><b>sáb</b><b>dom</b>${celdas.map((c) => (!c ? '<span></span>' : c.n ? `<a href="${ruta('dia', c.k)}" class="${c.k === hoyK ? 'hoy' : ''}" aria-label="${c.d}: ${plural(c.n, 'escucha', 'escuchas')}"><i style="opacity:${(0.1 + 0.4 * (c.n / max)).toFixed(2)}"></i><b>${c.d}</b><small>${num(c.n)}</small></a>` : `<span class="${c.k === hoyK ? 'hoy' : ''}"><b>${c.d}</b></span>`)).join('')}</div>
  <section><h2>${a}, mes por mes</h2><div class="anuario">${meses.map((n, i) => `<a href="${ruta('calendario', `${a}-${i + 1}`)}"${i === m - 1 ? ' aria-current="true"' : ''} aria-label="${MES(a, i)}: ${plural(n, 'escucha', 'escuchas')}"><span><i style="height:${n ? Math.max(3, (n / tope) * 100) : 0}%"></i></span><small>${MES(a, i, true).slice(0, 3)}</small></a>`).join('')}</div></section>`;
}
const soloFlecha = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

const pasos = (ir, que) => `<a class="ic paso" href="${ir(-1)}" aria-label="${que} anterior">${soloFlecha}</a><a class="ic paso sigue" href="${ir(1)}" aria-label="${que} siguiente">${soloFlecha}</a>`;
export function vDia(k) {
  const dia = +k; const f = new Date(fechaDeClave(dia || 0)); if (!dia || Number.isNaN(f.getTime())) return vCalendario('');
  const ini = f.getTime(); const fin = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1).getTime();
  const suyas = S.escuchas.filter((e) => e.t >= ini && e.t < fin); const sonaron = suyas.filter((e) => !e.s);
  const cuenta = new Map(); for (const e of sonaron) { const x = obraDe(e); cuenta.set(x, (cuenta.get(x) || 0) + 1); }
  const [top, n] = [...cuenta].sort((a, b) => b[1] - a[1])[0] || []; const ms = suyas.reduce((s, e) => s + (e.d || 0), 0);
  const otro = (d) => ruta('dia', claveDia(new Date(f.getFullYear(), f.getMonth(), f.getDate() + d)));
  return `<header class="cab"><a class="ic" href="${ruta('calendario', `${f.getFullYear()}-${f.getMonth() + 1}`)}" aria-label="Volver al calendario">${soloFlecha}</a><h1 class="mes">${f.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h1>${pasos(otro, 'día')}</header>
  ${sonaron.length ? `<p class="entrada">${plural(sonaron.length, 'escucha', 'escuchas')} de ${plural(cuenta.size, 'canción', 'canciones')}${ms ? `, ${duracionLarga(ms)}` : ''}.${n > 1 ? ` La del día: <strong>${esc(todasLasObras().get(top)?.titulo || '')}</strong>, ${veces(n)}.` : ''}</p>` : '<section class="vacio"><h2>Un día en silencio</h2><p>No hay escuchas guardadas de este día.</p></section>'}
  <ol class="lista simple diario">${suyas.map((e) => { const a = analizar(e); const x = obraDe(e); return `<li class="fila"><a href="${ruta('cancion', x)}"><time>${new Date(e.t).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}</time><i class="punto f-${familiaDe(a.tipo)}"></i><span class="txt"><strong>${esc(a.titulo)}</strong><small>${esc(a.artista)} · ${TIPOS[a.tipo].nombre} · ${esc(nombreFuente(e.f))}${e.s ? ' · saltada' : ''}</small></span></a></li>`; }).join('')}</ol>`;
}

export function vMezcla(id) {
  const m = MEZCLAS[id]; if (!m) return '<section class="vacio"><h1>Esta mezcla no existe</h1></section>';
  const { mapa, lista } = gruposBib(); const obras = todasLasObras();
  const filas = mezcla(id, obras, lista.map((g) => g.k)).map((k) => mapa.get(k) || { k, titulo: obras.get(k)?.titulo || '', artista: obras.get(k)?.artista || '', pistas: [] });
  const con = filas.filter((g) => g.pistas.length).length;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>${m.n}</h1></header><p class="entrada">${m.d}.</p>
  ${filas.length ? `<p class="acciones">${con ? boton('tocar-grupo', 'Reproducir', { ic: 'play', clase: 'principal', d: { tipo: 'mezcla', k: id } }) : ''}${boton('guardar-mezcla', 'Guardar como lista', { d: { id } })}</p>${con < filas.length ? `<p class="nota">${con ? `${plural(con, 'está en tus archivos', 'están en tus archivos')}. Las demás se abren` : 'No están en tus archivos. Tócalas para abrirlas'} en la app que prefieras.</p>` : ''}` : ''}
  <ul class="lista">${filas.map((g) => filaGrupo(g, 'mezcla', id)).join('') || '<li class="nota">Todavía no hay canciones que cumplan. Se llena sola con lo que escuches.</li>'}</ul>`;
}
