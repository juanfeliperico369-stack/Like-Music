// La sala de sonido: qué aparato suena, cómo se ajusta, qué partes de la canción se oyen y qué tanto llega a las otras apps.
import { $, ES_ANDROID, IDIOMA, enMedio, esc } from './base.js';
import { S, guardarAjustes, pistasDe } from './estado.js';
import { BANDAS, CURVAS, CLASES, MANDOS, RECOMENDADOS, RONDAS, curvaDeOido, curvaEn } from './perfiles.js';
import { AJENA, MEZCLA, textoAjena, vozAjena, salidaAhora, perfilActivo, moverPerfil, curvaActual, deSerie, guardarSonido, oirCrudo, aplicarMezcla, mezclaMovida, tonoOido, callarTono } from './sonido.js';
import { actual, refrescarSonido } from './reproductor.js';
import { abre, boton, soloIcono } from './vistas.js';
import { accionesEscoger, cerrarEscoger } from './escoger.js';
import { enFoco } from './puentes.js';

export const signo = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)} dB`;
const hzTexto = (hz) => (hz < 1000 ? `${hz} Hz` : `${(hz / 1000).toLocaleString(IDIOMA)} kHz`);
const DIALES = { fuerza: ['Volumen extra', 'Sube más allá del tope del celular, con un freno que evita que raspe.'], golpe: ['Golpe', 'Los graves que se sienten en el pecho.'], voz: ['Voz', 'Acerca o aleja a quien canta.'], claridad: ['Claridad', 'El detalle de platillos y cuerdas.'], espacio: ['Espacio', 'Abre la distancia entre los dos lados.'], nivelar: ['Nivelar', 'Lo suave sube y lo fuerte se contiene.'], balance: ['Balance', ''] };
const valorDial = (k, v) => (k === 'fuerza' || k === 'voz' ? signo(v) : k === 'balance' ? (v ? `${v < 0 ? 'Izq.' : 'Der.'} ${Math.abs(v)}` : 'Centro') : v ? String(v) : 'No');
const dial = (attr, k, nombre, d, [min, max, paso], v, texto) => `<label class="dial"><span>${nombre}${d ? `<small>${d}</small>` : ''}</span><input type="range" min="${min}" max="${max}" step="${paso}" value="${v}" ${attr}="${k}" aria-label="${nombre}"><output>${texto}</output></label>`;
const CAPAS_T = { voz: 'Voz', bateria: 'Batería', bajo: 'Bajo', resto: 'Lo demás' }; const nivelCapa = (v) => (v <= -24 ? 'Callada' : v ? signo(v) : 'Normal');
const FORMATOS = [['flac', 'FLAC'], ['alac', 'ALAC'], ['mp4a-latm', 'AAC'], ['opus', 'Opus'], ['vorbis', 'Vorbis'], ['mpeg', 'MP3'], ['eac3', 'Dolby Digital+'], ['eac3-joc', 'Dolby Atmos'], ['ac4', 'Dolby AC-4'], ['mpegh-mhm1', 'MPEG-H'], ['vnd.dts', 'DTS'], ['iamf', 'IAMF']];

/** El dibujo de la curva total: lo que de verdad le pasa al sonido, no solo las diez bandas. */
function curvaSvg(p) { const n = 80; const x = (i) => (i / n) * 320; const y = (d) => 60 - Math.max(-14, Math.min(14, d)) * 3.9; let s = ''; for (let i = 0; i <= n; i++) s += `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(curvaEn(p, 25 * 720 ** (i / n))).toFixed(1)}`; return `<svg class="curva" viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true"><path class="cero" d="M0 60H320"/><path class="area" d="${s}L320 60L0 60z"/><path class="linea" d="${s}"/></svg>`; }

function aparato() {
  const s = salidaAhora(); if (!ES_ANDROID) return '<section class="bloque"><h2>Este navegador</h2><p>Aquí el sonido se ajusta en tus archivos. La versión de Android reconoce cada aparato y también ajusta las demás apps.</p></section>'; if (!s.id) return '';
  const hz = Math.max(0, ...(s.hz || []), s.nativa || 0); const can = Math.max(0, ...(s.canales || [])); const f = FORMATOS.filter(([k]) => s.abre?.includes(k)).map(([, n]) => n);
  const datos_ = [hz && `Hasta ${hzTexto(hz)}`, s.bits > 16 && `${s.bits} bits`, can > 2 && `${can} canales`, s.dolby && 'Recibe Dolby', s.espacial === 2 ? 'Sonido espacial encendido' : s.espacial === 1 && 'Puede dar sonido espacial'].filter(Boolean); const generico = ['parlante', 'cable'].includes(s.tipo);
  return `<section class="aparato"><p class="sobre">Suena por</p><h2>${esc(generico ? CLASES[s.clase] : s.n)}</h2><p>${datos_.join(' · ')}</p>${generico ? '' : `<label class="casilla"><span><strong>Qué es</strong></span><select data-clase>${Object.entries(CLASES).filter(([k]) => k !== 'celular').map(([k, n]) => `<option value="${k}" ${s.clase === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`}
  <details><summary>Qué puede este celular</summary><p>Abre ${esc(f.join(', '))}. ${s.motor === 'fino' ? 'Tiene el motor de sonido completo: ecualizador fino, nivelador y freno.' : 'Tiene el motor de sonido sencillo, de antes de Android 9.'}</p>${s.tipo === 'bluetooth' ? '<p>El códec de Bluetooth (SBC, AAC, aptX, LDAC) lo escogen el celular y el aparato, y Android no se lo dice a las apps. Si tu aparato trae LDAC o aptX, se enciende en los ajustes de Bluetooth, tocando el nombre del aparato.</p>' : ''}</details></section>`;
}
function alcance() {
  const s = S.ajustes.sonido; const x = S.salida; if (!ES_ANDROID) return ''; const falla = s.si && s.todas && x?.mezclaFalla && !s.metodo;
  return `<label class="casilla"><span><strong>En todas las apps</strong><small>${s.todas && s.si ? (s.metodo ? (x?.apps?.length ? 'Suena así en las apps que comparten su sonido.' : 'Dale reproducir a otra app para engancharla.') : x?.mezcla ? 'Spotify, YouTube, TikTok y lo demás suenan con tus ajustes, aunque cierres Like Music.' : 'Spotify, YouTube, TikTok y lo demás suenan con tus ajustes.') : 'Spotify, YouTube, TikTok y lo demás suenan con tus ajustes.'}</small></span><input type="checkbox" data-sonido="todas" ${s.todas ? 'checked' : ''}></label>${falla ? `<p class="prueba">Este celular no deja ajustar todo a la vez. ${boton('sonido-metodo', 'Probar app por app', { d: { m: 1 } })}</p>` : s.metodo ? `<p class="nota">Va app por app: sirve con las que comparten su sonido, como Spotify o YouTube Music. ${boton('sonido-metodo', 'Volver a todo a la vez', { clase: 'leve', d: { m: 0 } })}</p>` : ''}`;
}
/** Lo que el ecualizador no puede: fabricar lo que un parlante chico no alcanza y juntar los dos lados como en un cuarto. */
function bajosYEspacio(p, clase, si) {
  const l = [clase !== 'audifonos' || !ES_ANDROID ? ['hondo', 'Bajos en parlantes pequeños', 'Un parlante chico no alcanza las notas más hondas. Aquí se le dan sus armónicos, que sí alcanza, y el oído completa la nota que falta.'] : null, clase === 'audifonos' ? ['cuarto', 'Como en un cuarto', 'Con audífonos cada oído oye solo su lado. Aquí le llega un poco del otro, como con dos parlantes: descansa, sobre todo en grabaciones viejas.'] : null].filter(Boolean);
  return clase === 'auditivo' ? '' : `<section class="${si ? '' : 'quietas'}"><h2>Bajos y espacio</h2>${l.map(([k, n, d]) => `<label class="casilla"><span><strong>${n}</strong><small>${d}</small></span><input type="checkbox" data-pc="${k}" ${p[k] ? 'checked' : ''}></label>`).join('')}<p class="nota">${ES_ANDROID ? 'Solo con tus archivos. Gasta un poco más de batería, por eso no viene encendido.' : 'Solo con tus archivos.'}</p></section>`;
}
export function vSonido(dinamico = '') {
  const s = S.ajustes.sonido; const p = perfilActivo(); const cual = curvaActual(); const sale = salidaAhora(); const [rec, razon] = RECOMENDADOS[sale.clase]; const ya = Object.keys(rec).every((k) => JSON.stringify(rec[k]) === JSON.stringify(p[k])); const local = !!actual() && !actual().url;
  return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Sonido</h1><button type="button" id="comparar" ${s.si ? '' : 'disabled'}>Oír sin cambios</button></header><div class="dos"><div>
  ${aparato()}
  <section><label class="casilla"><span><strong>Ajustar el sonido</strong><small>${sale.id ? 'Cada aparato guarda lo suyo y vuelve solo al conectarlo.' : 'Se guarda para la próxima vez.'}</small></span><input type="checkbox" data-sonido="si" ${s.si ? 'checked' : ''}></label>${alcance()}
  <label class="casilla"><span><strong>De noche, más suave</strong><small>Desde las 9 baja los graves que atraviesan las paredes y empareja los saltos de volumen. Se quita solo por la mañana.</small></span><input type="checkbox" data-sonido="noche" ${s.si && s.noche ? 'checked' : ''}></label>
  <div class="recomienda"><h3>Escoge con tu canción</h3><p>Oyes dos versiones de lo que está sonando y te quedas con la que más te guste. Son ${RONDAS} toques.</p>${boton('escoger', 'Empezar', { clase: 'principal', ic: 'oido' })}</div>
  <div class="recomienda"><h3>Para ${enMedio(CLASES[sale.clase])}</h3><p>${razon}</p>${s.si && deSerie() && !ya ? '<p class="nota">Ya suena así, a poco más de la mitad: se puso solo.</p>' : ''}${boton('sonido-recomendado', ya ? 'Puesto' : s.si && deSerie() ? 'Ponerlo completo' : 'Usar este ajuste')}</div></section>
  <section>${sale.max ? `<label class="dial"><span>Volumen</span><input type="range" min="0" max="${sale.max}" value="${sale.vol}" data-vol aria-label="Volumen"><output>${Math.round((sale.vol / sale.max) * 100)} %</output></label>` : ''}${casilla_('parejo', S.ajustes.parejo, 'Volumen parejo', 'Lo que suena muy fuerte se baja y las grabaciones suaves se suben un poco, para no estar cuadrando el volumen.')}<p class="nota">Más volumen cansa el oído sin que se note. Si al apagar la música te zumban los oídos, estaba muy alta.</p></section></div><div>${dinamico}
  <details class="bloque"${abre('afinar')}><summary>Afinar a mano</summary><div class="${s.si ? '' : 'quietas'}">${Object.entries(DIALES).map(([k, [n, d]]) => dial('data-pf', k, n, d, MANDOS[k], p[k], valorDial(k, p[k]))).join('')}</div>${bajosYEspacio(p, sale.clase, s.si)}<h3>Ecualizador</h3><div id="curva-viva">${curvaSvg(p)}</div><div class="curvas" role="group" aria-label="Curvas">${Object.entries(CURVAS).map(([k, [n]]) => `<button type="button" data-a="curva" data-k="${k}" aria-pressed="${s.si && cual === k}">${n}</button>`).join('')}</div>
  <div class="faders${s.si ? '' : ' quietas'}">${BANDAS.map((hz, i) => `<label><output>${signo(p.g[i]).replace(' dB', '')}</output><input type="range" min="-12" max="12" step="1" value="${p.g[i]}" data-pg="${i}" aria-label="${hzTexto(hz)}" orient="vertical"><span>${hz < 1000 ? hz : `${hz / 1000}k`}</span></label>`).join('')}</div><p class="acciones">${boton('oido-prueba', 'Ajustarlo a mi oído', { ic: 'oido' })}</p></details>
  <details class="bloque"${abre('capas')}><summary>Capas, tono y ritmo</summary><p class="nota">${local || !actual() ? 'Baja la voz para cantar tú, o deja solo el bajo para aprenderlo. Es una separación aproximada y solo sirve con tus archivos.' : 'Las apps no entregan la canción por partes, pero la voz sí se puede alejar o acercar.'}</p>${!local && enFoco() ? vVozAjena(enFoco().k) : ''}${Object.entries(CAPAS_T).map(([k, n]) => dial('data-mz', k, n, '', [-24, 6, 1], MEZCLA[k], nivelCapa(MEZCLA[k]))).join('')}<p class="acciones">${boton('capas-solo', 'Sin voz', { d: { m: '-24,0,0,0' } })}${boton('capas-solo', 'Solo voz', { d: { m: '0,-24,-24,-24' } })}${boton('capas-solo', 'Solo batería', { d: { m: '-24,0,-24,-24' } })}${boton('capas-solo', 'Solo bajo', { d: { m: '-24,-24,0,-24' } })}${mezclaMovida() || MEZCLA.tono || MEZCLA.ritmo !== 100 ? boton('capas-solo', 'Volver a la mezcla', { clase: 'leve', d: { m: '0,0,0,0' } }) : ''}</p>
  ${dial('data-mz', 'tono', 'Tono', '', [-6, 6, 1], MEZCLA.tono, String(MEZCLA.tono))}${dial('data-mz', 'ritmo', 'Ritmo', '', [60, 140, 5], MEZCLA.ritmo, `${MEZCLA.ritmo} %`)}</details></div></div>`;
}
const casilla_ = (id, si, t, d) => `<label class="casilla"><span><strong>${t}</strong><small>${d}</small></span><input type="checkbox" data-c="${id}" ${si ? 'checked' : ''}></label>`;

let turnoSonido = 0; const aplicarPronto = () => { turnoSonido ||= setTimeout(() => { turnoSonido = 0; refrescarSonido(); }, 70); };
/** Un control se mueve. Devuelve true si era de esta pantalla. */
export function moverSala(t) {
  const { pf, pg, mz } = t.dataset; const v = +t.value; const o = t.parentElement.querySelector('output');
  if (pf || pg) { if (pf) moverPerfil({ [pf]: v }); else { const g = perfilActivo().g.slice(); g[+pg] = v; moverPerfil({ g }); } o.textContent = pf ? valorDial(pf, v) : signo(v).replace(' dB', ''); $('#curva-viva').innerHTML = curvaSvg(perfilActivo()); const si = $('[data-sonido=si]'); if (si) si.checked = true; document.querySelectorAll('#vista .quietas').forEach((x) => x.classList.remove('quietas')); $('#comparar').disabled = false; aplicarPronto(); return true; }
  if (mz) { MEZCLA[mz] = v; o.textContent = mz === 'tono' ? String(v) : mz === 'ritmo' ? `${v} %` : nivelCapa(v); aplicarMezcla(); aplicarPronto(); return true; }
  if ('vol' in t.dataset) { o.textContent = `${Math.round((v / t.max) * 100)} %`; window.LMAndroid.orden(JSON.stringify({ o: 'volumen', v })); return true; } return false;
}
/** Devuelve true si el cambio era de esta pantalla. */
export async function soltarSala(t, pintar) {
  const d = t.dataset; if (d.pf || d.pg) { await guardarSonido(); pintar(); return true; } if (d.mz) { pintar(); return true; } if ('vol' in d) return true;
  if (d.pc) { moverPerfil({ [d.pc]: t.checked ? 1 : 0 }); await guardarSonido(); refrescarSonido(); pintar(); return true; }
  if (d.sonido && d.sonido !== 'si') t.blur(); if (d.sonido) { const s = S.ajustes.sonido; s[d.sonido] = t.checked; if (d.sonido !== 'si' && t.checked) s.si = true; await guardarSonido(); refrescarSonido(); pintar(); return true; }
  if ('clase' in d) { S.ajustes.sonido.vistos[S.salida.id] = { clase: t.value }; await guardarAjustes(); pintar(); return true; } return false;
}
/** Mientras se oprime «Oír sin cambios» todo suena como viene. */
export function conectarComparar() {
  const poner = (si) => { const b = $('#comparar'); b?.classList.toggle('va', si); oirCrudo(si); if (!ES_ANDROID) refrescarSonido(); }; let va = false;
  document.addEventListener('pointerdown', (e) => { if (e.target.id === 'comparar') { va = true; poner(true); } }); for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, () => { if (va) { va = false; poner(false); } });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'comparar' && e.code === 'Space' && !e.repeat) { va = true; poner(true); } }); document.addEventListener('keyup', () => { if (va) { va = false; poner(false); } }); document.addEventListener('contextmenu', (e) => { if (e.target.id === 'comparar') e.preventDefault(); });
}
/** Llegó el estado del sonido desde Android: solo se repinta si cambió algo que se ve. */
let firmaSalida = '';
export function llegoSalida(e, repintar) {
  S.salida = e; const f = JSON.stringify([e.id, e.mezcla, e.mezclaFalla, e.puestos, e.apps]); for (const v of document.querySelectorAll('[data-vol]')) if (!v.matches(':active')) { v.value = e.vol; v.nextElementSibling.textContent = `${Math.round((e.vol / e.max) * 100)} %`; } if (f !== firmaSalida) { firmaSalida = f; repintar(); }
}

// ---- Prueba de oído ----
const ORDEN_OIDO = BANDAS.map((_, i) => i).filter((i) => BANDAS[i] !== 1000); let H = null;
const hojaOido = () => { const hz = BANDAS[ORDEN_OIDO[H.i]]; return `<p>Suenan dos tonos por turnos. Mueve el control hasta oírlos igual de fuertes. Hazlo con audífonos y en silencio.</p><p class="sobre">${H.i + 1} de ${ORDEN_OIDO.length} · ${hzTexto(hz)}</p><input id="nivel-oido" type="range" min="-12" max="24" step="1" value="${H.n[ORDEN_OIDO[H.i]]}" aria-label="Volumen del segundo tono"><p class="acciones">${boton('oido-sigue', H.i + 1 < ORDEN_OIDO.length ? 'Suenan igual' : 'Terminar', { clase: 'principal' })}${boton('oido-no', 'No lo oigo', { clase: 'leve' })}</p>`; };
const sonarOido = () => tonoOido(BANDAS[ORDEN_OIDO[H.i]], H.n[ORDEN_OIDO[H.i]]);
export const accionesSala = (x) => {
  const { pintar, avisar, abrirHoja, cerrarHoja } = x;
  const sigue = async () => { H.i++; if (H.i < ORDEN_OIDO.length) { abrirHoja('Tu oído', hojaOido()); sonarOido(); return; } callarTono(); moverPerfil({ g: curvaDeOido(H.n) }); H = null; cerrarHoja(); await guardarSonido(); refrescarSonido(); pintar(); avisar('Listo: el ecualizador quedó a la medida de tu oído. No es un examen médico.'); };
  return {
    ...accionesEscoger(x),
    curva: async (d) => { moverPerfil({ g: CURVAS[d.k][1].slice() }); await guardarSonido(); refrescarSonido(); pintar(); },
    'sonido-recomendado': async () => { moverPerfil(structuredClone(RECOMENDADOS[salidaAhora().clase][0])); await guardarSonido(); refrescarSonido(); pintar(); },
    'sonido-metodo': async (d) => { S.ajustes.sonido.metodo = +d.m; await guardarSonido(); refrescarSonido(); pintar(); },
    'capas-solo': (d) => { d.m.split(',').forEach((v, i) => { MEZCLA[Object.keys(CAPAS_T)[i]] = +v; }); if (d.m === '0,0,0,0') { MEZCLA.tono = 0; MEZCLA.ritmo = 100; } aplicarMezcla(); refrescarSonido(); pintar(); },
    'oido-prueba': () => { H = { i: 0, n: BANDAS.map(() => 0) }; abrirHoja('Tu oído', hojaOido()); sonarOido(); }, 'oido-sigue': sigue, 'oido-no': () => { H.n[ORDEN_OIDO[H.i]] = 24; return sigue(); },
  };
};
export function moverOido(v) { if (!H) return; H.n[ORDEN_OIDO[H.i]] = v; clearTimeout(H.r); H.r = setTimeout(() => H && sonarOido(), 120); }
export function cerrarOido() { cerrarEscoger(); if (H) { H = null; callarTono(); } }
/** La barra de la voz para las otras apps y los videos. Con un archivo tuyo de la misma canción, ofrece la separación de verdad. */
export function vVozAjena(k) { const [p] = pistasDe(k); return ES_ANDROID ? `<div class="voz-fuera"><label class="dial"><span>La voz</span><input type="range" min="-10" max="10" step="1" value="${AJENA.v}" data-ajena aria-label="La voz: atrás o adelante" aria-valuetext="${textoAjena(AJENA.v)}"><output>${textoAjena(AJENA.v)}</output></label>${p ? boton('voz-mia', 'Separarla en mi archivo', { d: { k } }) : ''}<details class="nota-v"><summary>Por qué no se quita del todo</summary><p>Android no le entrega a ninguna app la canción de otra. Aquí se baja o se sube la parte del sonido donde vive la voz: se aleja mucho, pero algo queda. Con un archivo tuyo sí se separa.</p></details></div>` : p ? `<p class="acciones">${boton('voz-mia', 'Separarla en mi archivo', { d: { k } })}</p>` : ''; }
export function moverAjena(t) { if (t.dataset.ajena === undefined) return false; const v = +t.value; vozAjena(v); t.setAttribute('aria-valuetext', textoAjena(v)); for (const n of document.querySelectorAll('[data-ajena]')) { if (n !== t) n.value = v; n.nextElementSibling.textContent = textoAjena(v); } return true; }
