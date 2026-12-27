// El buscador a la mano: se abre encima de lo que suena, busca en tus archivos con cada letra y pone la canción sin salir del reproductor.
import { $, ES_ANDROID, esc, num, plural } from './base.js';
import { S, todasLasObras } from './estado.js';
import { llave } from './identidad.js';
import { icono, portada } from './arte.js';
import { R, actual, irA, ponerDespues, tocar } from './reproductor.js';
import { enFoco } from './puentes.js';
import { artePista, boton, gruposBib, soloIcono } from './vistas.js';
import { hallarMias } from './buscador.js';

const CABEN = 40; let aMano_ = []; let AL = null;
/** Sin escribir nada: primero las que más oyes y después las demás, en su orden. Pura. */
export function deCabecera(lista, veces, cuantas = CABEN) { const con = lista.filter((g) => veces(g.k)).sort((a, b) => veces(b.k) - veces(a.k)).slice(0, cuantas); const ya = new Set(con); return [...con, ...lista.filter((g) => !ya.has(g)).slice(0, cuantas - con.length)]; }
function filasAlcance(q) {
  const { lista } = gruposBib(); const k = llave(q); const obras = todasLasObras(); const todas = k ? hallarMias(k).l : lista; aMano_ = k ? todas.slice(0, CABEN) : deCabecera(lista, (x) => obras.get(x)?.n || 0);
  if (!lista.length) return `<p class="nota">${ES_ANDROID ? 'Aquí salen las canciones de tu celular.' : 'Aquí salen las canciones que agregues.'}</p><p class="acciones">${ES_ANDROID ? boton('permiso-audio', 'Buscar mi música', { clase: 'principal' }) : boton('elegir-audio', 'Agregar archivos', { clase: 'principal' })}</p>`;
  if (/^(https?:|spotify:)/i.test(q.trim())) return `<p class="acciones">${boton('alcance-todo', 'Abrir el enlace', { ic: 'play', clase: 'principal' })}</p>`;
  const filas = aMano_.map((g, i) => `<li class="fila"><button type="button" class="toca" data-a="alcance-pon" data-i="${i}">${portada(g.k, artePista(g.pistas[0], 160))}<span class="txt"><strong>${esc(g.titulo)}</strong><small>${esc(g.artista) || 'Sin artista'}</small></span></button>${soloIcono('alcance-sigue', 'mas', `Poner ${g.titulo} de siguiente`, { i })}</li>`).join('');
  return `${filas ? `<ul class="lista simple">${filas}</ul>` : `<p class="nota">No está en tus archivos.</p>`}<p class="acciones">${k ? boton('alcance-todo', `Buscar «${esc(q.trim())}» en todo`, { ic: 'lupa', clase: aMano_.length ? 'leve' : 'principal' }) : `<a class="btn leve" href="#/biblioteca">Ver toda tu música</a>`}<small>${k && todas.length > CABEN ? `Salen ${CABEN} de ${num(todas.length)}` : plural(todas.length, 'canción', 'canciones')}</small></p>`;
}
export const iniciarAlcance = (x) => { AL = x; };
/** Pone una canción ya, sin perder la fila que venías oyendo: entra en ella y suena. Si no había fila, la hacen las encontradas. */
function ponerYa(g) { const p = g.pistas[0]; const yo = enFoco(); if (R.cola.length > 1 && !actual()?.url && (!yo || yo.tipo === 'local')) { ponerDespues(p); irA(R.i + 1); } else tocar(aMano_.map((x) => x.pistas[0]), aMano_.indexOf(g), false); }
export const buscarAlcance = (t) => { if (t.id !== 'busca-mano') return false; $('#mano-halladas').innerHTML = filasAlcance(t.value); return true; };
/** Las pantallas donde se busca encima, sin irse. */
export const CON_ALCANCE = ['sonando', 'escena', 'cine', 'letra', 'karaoke', 'mando'];
export const accionesAlcance = {
  alcance: () => { AL.abrirHoja('Tu música', `<label class="buscar">${icono('lupa')}<input id="busca-mano" type="search" placeholder="Canción o artista" aria-label="Buscar en tu música" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label><div id="mano-halladas">${filasAlcance('')}</div>`); $('#busca-mano').focus({ preventScroll: true }); },
  'alcance-pon': (d) => { const g = aMano_[+d.i]; if (!g || AL.jam({ k: g.k, ti: g.titulo, ar: g.artista })) return AL.cerrarHoja(); ponerYa(g); AL.cerrarHoja(); AL.puesta(); },
  'alcance-sigue': (d) => { const g = aMano_[+d.i]; if (!g || AL.jam({ k: g.k, ti: g.titulo, ar: g.artista })) return; ponerDespues(g.pistas[0]); AL.avisar(`Sigue: ${g.titulo}`); },
  'alcance-todo': () => { const q = $('#busca-mano').value; AL.cerrarHoja(); AL.andarA('#/buscar'); AL.buscar(q); },
};
