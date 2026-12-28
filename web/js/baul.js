// El baúl: a qué lleva cada canción. Un recuerdo es un objeto de papel (postal, boleta, carta, foto o casete) con la canción de estampilla. Todo se queda en el equipo.
import { $, ES_TV, claveDia, esc, fechaLarga, plural, reloj } from './base.js';
import { S, guardarAjustes, todasLasObras } from './estado.js';
import { db } from './almacen.js';
import { analizar, llave } from './identidad.js';
import { seguirUnion } from './metricas.js';
import { azarDe } from './cultura.js';
import { pausar } from './reproductor.js';
import { hallarMias } from './buscador.js';
import { DEL_BAUL, arteObra, boton, gruposBib, soloIcono } from './vistas.js';
import { portada } from './arte.js';

/** Para tirar del hilo. Van sin «tú» ni «usted» porque también se le hacen a otra persona. */
const HILOS_BA = ['La que sonaba en la casa los domingos', 'La de un viaje largo por carretera', 'La de la primera fiesta', 'La que alguien ponía a todo volumen', 'La que cantaba la abuela o el abuelo', 'La de los quince años', 'La del colegio, un viernes', 'La que siempre saca a bailar', 'La que ayudó en un momento duro', 'La del primer trabajo', 'La de una persona que ya no está', 'La de diciembre', 'La que sonaba en el bus', 'La que enseñó una amistad', 'La de un concierto', 'La que servía para dormir a alguien', 'La del día en que algo salió bien', 'La que da pena confesar', 'La de un lugar al que no se ha vuelto', 'La de la cocina, mientras se hacía el almuerzo', 'La de un amor que no fue', 'La de un amor que sí', 'La de una amistad que se perdió', 'La que iría al final de la película'];
const TONOS_BA = ['#C8452F', '#1F6F78', '#D99A21', '#3E5C9A', '#7A4B8C', '#4F7F3A', '#B8506E'];
const BU = { de: '', con: '', i: -1, d: null, va: null, suena: null, fotos: new Map(), red: 0, hallo: [] }; let KU = {};
const fotoBa = (t) => `baul-f:${t}`; const vozBa = (t) => `baul-v:${t}`; const TOPE_BA = 180;

// ---- Entender, sin tocar la pantalla ----
/** Qué año es «diciembre de 2009», «a los 15», «hace diez años» o «los 90». 0 si no se sabe. nace: el año de nacimiento de quien recuerda. Pura. */
export function anioBa(x, nace = 0, hoy = new Date().getFullYear()) {
  const s = llave(x || ''); const vale = (a) => (a >= 1900 && a <= hoy ? a : 0); let m = /(?:^|\D)(1[89]\d\d|20\d\d)(?!\d)/.exec(s); if (m) return vale(+m[1]);
  m = /(?:hace|ha|il y a|fa|vor|geleden|ago)\s+(\d{1,2})|(\d{1,2})\s+(?:years ago|anos atras|anni fa|jaar geleden|tahun (?:yang )?lalu)/.exec(s); if (m) return vale(hoy - +(m[1] || m[2]));
  const decada = /(?:los|anos|the|annees|anni|els|jaren|os|tahun)\s+(\d)0(?!\d)|(?:^|\s)(\d)0(?:s|er|ern)(?!\w)/.exec(s); const d = decada && +(decada[1] || decada[2]); const edad = /(?:a los|a las|con|tenia|at|age|aged|aos|com|tinha|avais|a|avec|avevo|mit|op|als|amb|war|umur|usia|was)\s+(\d{1,2})(?!\d)/.exec(s);
  if (d >= 3 && !(edad && nace && /^\s*(?:a los|at|aos|mit|als|umur)/.test(s))) return 1900 + d * 10; if (edad && nace) return vale(nace + +edad[1]); return 0;
}
/** Un «los 90» da una década, no un año: ahí no se cuentan los años. Pura. */
export const justoBa = (n) => !!n.a && (n.a % 10 > 0 || !n.cu || n.cu.includes(n.a));
/** Qué objeto es: lo decide lo que la persona contó. Pura. */
export const formaBa = (n) => (n.f ? 'foto' : n.v ? 'casete' : n.co ? 'carta' : n.lu ? 'postal' : 'boleta');
/** Lo que llega de una copia, sin confiar en ella. Pura. */
export function limpioBa(n) {
  if (!Number.isFinite(n?.t)) return null; const t = (v, m) => (typeof v === 'string' ? v.trim().slice(0, m) : ''); const r = { t: n.t, x: t(n.x, 2000) }; for (const [k, m] of [['cu', 60], ['lu', 80], ['co', 80], ['de', 60]]) if (t(n[k], m)) r[k] = t(n[k], m);
  if (Number.isInteger(n.a) && n.a >= 1900 && n.a < 2200) r.a = n.a; if (n.q) r.q = 1; if (n.f) r.f = 1; if (Number.isFinite(n.v) && n.v > 0) r.v = Math.min(TOPE_BA, Math.round(n.v)); return r.x || r.f || r.v ? r : null;
}
/** En orden de vida: por décadas, y al final lo que no tiene fecha. Pura. */
export function decadasBa(l) {
  const m = new Map(); for (const n of [...l].sort((a, b) => (a.a || 9999) - (b.a || 9999) || a.t - b.t)) { const d = n.a ? Math.floor(n.a / 10) * 10 : 0; if (!m.has(d)) m.set(d, []); m.get(d).push(n); } return [...m];
}
/** El que sale hoy: uno por día, siempre el mismo durante el día, y nunca uno guardado aparte. Pura. */
export const deHoyBa = (l, dia) => { const z = l.filter((n) => !n.q && !n.de); return z.length ? z[Math.floor(azarDe(`baul${dia}`)() * z.length)] : null; };
/** Los recuerdos como texto para Like Book: una parte por década. Pura. */
export const textoBa = (l, nombre) => decadasBa(l).map(([d, ns]) => [d ? `Años ${d}` : 'Sin fecha', ns.map((n) => { const s = nombre(n.k); return [`«${s.ti}»${s.ar ? `, ${s.ar}` : ''}. ${[n.cu || n.a, n.lu, n.co && `con ${n.co}`].filter(Boolean).join(', ')}`.replace(/\. $/, '.'), n.x].filter(Boolean); }).flat()]);

// ---- Lo guardado ----
const todosBa = () => Object.entries(S.ajustes.notas).flatMap(([k, l]) => l.map((n) => ({ ...n, k: seguirUnion(k, S.ajustes.uniones), casa: k })));
const hallaBa = (t) => todosBa().find((n) => n.t === +t);
const naceBa = () => +String(S.ajustes.yo?.nacio || '').slice(0, 4) || 0;
const nombreBa = (k) => { const o = todasLasObras().get(k); const g = gruposBib().mapa.get(k); const s = S.ajustes.nombresL[k]; return { k, ti: o?.titulo || g?.titulo || s?.[0] || k.split('|')[1] || k, ar: o?.artista || g?.artista || s?.[1] || '' }; };
const personasBa = () => [...new Set(todosBa().map((n) => n.de).filter(Boolean))];

// ---- Dibujar ----
const TAPA_BA = `<svg class="tapa-ba" viewBox="0 0 800 150" preserveAspectRatio="none" aria-hidden="true"><path d="M14 150V52Q14 10 74 10h652q60 0 60 42v98z" fill="#6B3F22"/><path d="M34 150V58q0-30 46-30h640q46 0 46 30v92z" fill="#E9D7B0"/><g fill="none" stroke="#C8452F" stroke-width="2" opacity=".55">${Array.from({ length: 19 }, (_, i) => `<path d="M${54 + i * 38} 28v122"/>`).join('')}</g><g fill="#1F6F78" opacity=".6">${Array.from({ length: 18 }, (_, i) => `<circle cx="${73 + i * 38}" cy="${50 + (i % 2) * 40}" r="5"/><circle cx="${73 + i * 38}" cy="${130 - (i % 2) * 40}" r="3"/>`).join('')}</g><path d="M34 96q366 34 732 0" fill="none" stroke="#6B3F22" stroke-width="7"/><path d="M150 10h34v18h-34zM616 10h34v18h-34z" fill="#D99A21"/></svg>`;
const FRENTE_BA = '<svg class="frente-ba" viewBox="0 0 800 84" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h800v76q0 8-10 8H10q-10 0-10-8z" fill="#6B3F22"/><path d="M0 0h800v12H0z" fill="#8A5630"/><path d="M0 40h800" stroke="#54301A" stroke-width="3"/><path d="M150 0h34v84h-34zM616 0h34v84h-34z" fill="#D99A21"/><path d="M372 0h56v30q0 14-28 14t-28-14z" fill="#D99A21"/><path d="M400 14v12" stroke="#54301A" stroke-width="7" stroke-linecap="round"/></svg>';
const matasello = (n) => { const lu = (n.lu || '').split(',')[0].slice(0, 14).toUpperCase(); const a = n.a || new Date(n.t).getFullYear(); return `<svg class="mata-ba" viewBox="0 0 96 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="17"/><path d="M58 18q6-4 12 0t12 0 12 0M58 28q6-4 12 0t12 0 12 0M58 38q6-4 12 0t12 0 12 0"/></g><path id="m${n.t}" d="M9 33a21 21 0 1 1 42 0" fill="none"/><text font-size="8" text-anchor="middle"><textPath href="#m${n.t}" startOffset="50%">${esc(lu)}</textPath></text><text x="30" y="34" font-size="12" font-weight="700" text-anchor="middle">${a}</text></svg>`; };
const CARRETE_BA = '<svg class="carrete-ba" viewBox="0 0 160 40" aria-hidden="true"><path d="M6 0h148v40H6z" fill="#22242B"/><path d="M36 8h88v24H36z" fill="#E9D7B0"/><g fill="#22242B"><circle cx="52" cy="20" r="9"/><circle cx="108" cy="20" r="9"/></g><path d="M61 14h38v12H61z" fill="#54301A"/><g fill="none" stroke="#E9D7B0" stroke-width="3" stroke-dasharray="3 3.3"><circle cx="52" cy="20" r="5"/><circle cx="108" cy="20" r="5"/></g></svg>';
const cuandoBa = (n) => { const nace = !n.de && naceBa(); return [n.cu || n.a, n.a && nace && n.a >= nace && !/^\D*\d{1,2}\D*$/.test(n.cu || '') ? `tenías ${n.a - nace}` : '', n.lu, n.co ? `con ${n.co}` : ''].filter(Boolean).map((x) => esc(x)).join(' · '); };
/** Un recuerdo como objeto. */
function cosaBa(n, a = 'bu-abre') {
  const az = azarDe(`cosa${n.t}`); const s = nombreBa(n.k); const f = formaBa(n); const tono = TONOS_BA[Math.floor(az() * TONOS_BA.length)]; const giro = (az() * 3.2 - 1.6).toFixed(1); const sello = `<span class="sello-ba">${portada(n.k, arteObra(n.k, 160))}</span>`; const cu = cuandoBa(n);
  const alto = f === 'foto' ? `<span class="foto-ba" data-foto="${n.t}"></span>` : f === 'casete' ? CARRETE_BA : f === 'postal' ? `<span class="correo-ba">${matasello(n)}${sello}</span>` : f === 'carta' ? '<span class="solapa-ba"></span>' : `<span class="talon-ba">${justoBa(n) ? n.a : '♪'}</span>`;
  return `<button type="button" class="llano-b cosa-ba" data-a="${a}" data-t="${n.t}" data-forma="${f}" style="--tono-ba:${tono};--giro-ba:${giro}deg">${alto}<span class="cuerpo-ba">${n.x ? `<span class="dice-ba">${esc(n.x)}</span>` : f === 'casete' ? `<span class="dice-ba">Una voz de ${reloj(n.v * 1000)}</span>` : ''}${cu ? `<small>${cu}</small>` : ''}<span class="cancion-ba">${f === 'postal' ? '' : sello}<span><b>${esc(s.ti)}</b>${s.ar ? `<small>${esc(s.ar)}</small>` : ''}</span></span></span></button>`;
}
function hiloBa() {
  const ya = new Set(S.ajustes.baul?.ya || []); if (BU.i < 0) { const az = azarDe(`hilo${claveDia(Date.now())}${ya.size}`); const libres = HILOS_BA.map((_, i) => i).filter((i) => !ya.has(i)); const l = libres.length ? libres : HILOS_BA.map((_, i) => i); BU.i = l[Math.floor(az() * l.length)]; }
  return `<section class="hilo-ba"><p class="nota">${BU.con ? `${esc(BU.con)}, una pregunta:` : 'Tira del hilo'}</p><h2>${HILOS_BA[BU.i]}</h2><p class="acciones">${boton('bu-nuevo', BU.con ? 'Guardar su respuesta' : 'Ya sé cuál', { clase: 'principal', d: { h: BU.i } })}${boton('bu-otro', 'Otra pregunta', { ic: 'azar' })}</p></section>`;
}
const CIENCIA_BA = '<details class="como-b"><summary>Por qué una canción devuelve un día entero</summary><p>Lo que casi todos conocen: una canción vieja lo lleva a uno a otra época sin pedir permiso.</p><p>Lo poco conocido: la música de los años de adolescencia suele quedarse más pegada que la de otras edades, y no solo la propia. En un estudio, gente joven también guardaba cariño por la música de cuando sus papás eran jóvenes. Por eso vale la pena sentarse a preguntar.</p><p>No todo recuerdo cae bien todos los días. El que quieras tener sin que te sorprenda, guárdalo aparte: solo sale cuando abres el baúl.</p></details>';
export function vBaul() {
  const todos = todosBa(); const gente = personasBa(); if (BU.de && !gente.includes(BU.de)) BU.de = ''; const l = todos.filter((n) => (BU.de ? n.de === BU.de : !n.de)); const cab = `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>El baúl</h1></header><p class="entrada">A qué día, a qué lugar y a quién te lleva cada canción.</p>`;
  const quien = gente.length ? `<div class="pestanas" role="group" aria-label="De quién son">${['', ...gente].map((p) => `<button type="button" data-a="bu-de" data-p="${esc(p)}" aria-pressed="${BU.de === p}">${p ? esc(p) : 'Míos'}</button>`).join('')}</div>` : ''; const cu = new Set(l.map((n) => n.k)).size;
  const dentro = l.length ? decadasBa(l).map(([d, ns]) => `<section><h2>${d ? `Años ${d}` : 'Sin fecha'}</h2><ul class="cosas-ba">${ns.map((n) => `<li>${cosaBa(n)}</li>`).join('')}</ul></section>`).join('') : `<p class="vacio-ba">Está vacío. Empieza por una sola canción.</p>`;
  return `${cab}${hiloBa()}${quien}<div class="baul-ba">${TAPA_BA}<div class="dentro-ba">${dentro}</div>${FRENTE_BA}</div>
  <p class="acciones">${boton('bu-nuevo', 'Guardar un recuerdo', { ic: 'mas', clase: l.length ? 'principal' : '' })}${cu > 1 ? boton('bu-oir', BU.de ? 'Oír su vida en orden' : 'Oír tu vida en orden', { ic: 'play' }) : ''}${boton('bu-con', BU.con ? 'Volver a los míos' : 'Sentarse con alguien', { ic: 'caras' })}${l.length ? boton('bu-escribir', 'Escribirlo en Like Book', { ic: 'afuera', clase: 'leve' }) : ''}</p>
  <p class="nota">Se queda en este equipo. Si conectaste tu cuenta, los textos van en tu copia de allá. Las fotos y las voces solo van en la que guardas desde Ajustes.</p>${CIENCIA_BA}`;
}
/** Los de una canción, en su página. */
const recuerdosBa = (k) => { const l = todosBa().filter((n) => n.k === k).sort((a, b) => (a.a || 9999) - (b.a || 9999) || b.t - a.t); return `<section class="recuerdos"><h2>Recuerdos</h2>${l.length ? `<ul class="cosas-ba">${l.map((n) => `<li>${cosaBa(n)}</li>`).join('')}</ul>` : '<p class="nota">¿A dónde te lleva esta canción?</p>'}<p class="acciones">${boton('bu-nuevo', 'Guardar un recuerdo', { ic: 'mas', d: { k } })}<a class="btn leve" href="#/baul">Abrir el baúl</a></p></section>`; };
/** Mientras suena: el recuerdo, bajito. Los guardados aparte no salen. */
function evocaBa(k) { const l = todosBa().filter((n) => n.k === k && !n.q); if (!l.length) return ''; const n = l[Math.floor(azarDe(`${k}${claveDia(Date.now())}`)() * l.length)]; const cu = [n.de, cuandoBa(n)].filter(Boolean).join(' · '); return `<button type="button" class="llano-b evoca" data-a="bu-abre" data-t="${n.t}">${n.x ? `«${esc(n.x.length > 120 ? `${n.x.slice(0, 118).trim()}…` : n.x)}»` : 'Guardaste algo de esta canción'}${cu ? `<small>${cu}</small>` : ''}</button>`; }
/** En el inicio, uno por día, y solo si ya hay. */
export function tarjetaBaul() { const n = deHoyBa(todosBa(), claveDia(Date.now())); if (!n) return ''; const anios = justoBa(n) ? new Date().getFullYear() - n.a : 0; return `<section class="del-baul"><h2>Del baúl</h2>${cosaBa(n)}<p class="nota">${anios > 0 ? `Hace ${plural(anios, 'año', 'años')}. ` : ''}<a href="#/baul">Abrirlo</a></p></section>`; }

// ---- Fotos y voces ----
/** app.js avisa cada vez que se pinta: las fotos se cuelgan cuando ya están los marcos. */
export async function colgarBa(raiz = document) {
  for (const n of raiz.querySelectorAll('[data-foto]:empty')) { const t = n.dataset.foto; let u = BU.fotos.get(t); if (!u) { const b = await db.leer('varios', fotoBa(t)).catch(() => null); if (!b) { n.classList.add('falta-ba'); continue; } u = BU.fotos.get(t) || URL.createObjectURL(b); BU.fotos.set(t, u); } if (n.isConnected && !n.firstChild) n.innerHTML = `<img src="${u}" alt="">`; }
}
async function achicarBa(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); const e = Math.min(1, 1000 / Math.max(b.width, b.height)); const c = document.createElement('canvas'); c.width = Math.round(b.width * e); c.height = Math.round(b.height * e); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); b.close(); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.8)); }
export function callarBa() { if (BU.va) { BU.va.nada = true; BU.va.parar(); } if (BU.suena) { BU.suena.a.pause(); URL.revokeObjectURL(BU.suena.u); BU.suena = null; } }
function sonarBa(b, alAcabar) { if (BU.suena) { callarBa(); alAcabar(); return; } pausar(); const u = URL.createObjectURL(b); const a = new Audio(u); BU.suena = { a, u }; a.onended = () => { callarBa(); alAcabar(); }; a.play().catch(() => { callarBa(); alAcabar(); }); }
async function grabarBa() {
  const d = BU.d; if (BU.va) return BU.va.parar(); if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return KU.avisar('Este navegador no presta el micrófono a las páginas.'); callarBa(); let via; try { via = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch { return KU.avisar('Falta el permiso del micrófono.'); }
  if (BU.d !== d || !$('#voz-ba')) { via.getTracks().forEach((x) => x.stop()); return undefined; } pausar(); const trozos = []; const g = new MediaRecorder(via, { audioBitsPerSecond: 32000 }); const t0 = Date.now(); const va = BU.va = { nada: false, parar: () => { if (g.state !== 'inactive') g.stop(); } };
  const late = setInterval(() => { const n = $('#va-ba'); if (!n) { va.nada = true; va.parar(); return; } n.textContent = `Grabando ${reloj(Date.now() - t0)}`; if (Date.now() - t0 > TOPE_BA * 1000) va.parar(); }, 250); g.ondataavailable = (e) => trozos.push(e.data);
  g.onstop = () => { clearInterval(late); via.getTracks().forEach((x) => x.stop()); BU.va = null; const s = (Date.now() - t0) / 1000; if (!va.nada && s > 0.7) { d.vozB = new Blob(trozos, { type: g.mimeType }); d.v = Math.max(1, Math.round(s)); d.sinV = 0; } zonaBa('voz'); }; g.start(1000); return zonaBa('voz');
}

// ---- El formulario ----
const ZONAS_BA = {
  cancion: (d) => (d.k ? `<div class="elegida-ba">${portada(d.k, arteObra(d.k, 160))}<span class="txt"><strong>${esc(d.ti)}</strong><small>${esc(d.ar)}</small></span>${boton('bu-cambia', 'Cambiar', { clase: 'leve' })}</div>` : `<label>¿Cuál canción?<input id="bu-busca" type="search" placeholder="Título y artista" maxlength="120" autocomplete="off" enterkeyhint="search"></label><div id="hallo-ba"></div>`),
  voz: (d) => (ES_TV ? '' : `<p class="acciones">${BU.va ? boton('bu-graba', 'Parar', { ic: 'punto', clase: 'grabando' }) : d.vozB || (d.v && !d.sinV) ? `${boton('bu-oye', BU.suena ? 'Parar' : `Oír la voz (${reloj(d.v * 1000)})`, { ic: BU.suena ? 'pausa' : 'play' })}${boton('bu-sinvoz', 'Quitar la voz', { clase: 'leve' })}` : boton('bu-graba', d.de ? 'Grabar su voz' : 'Contarlo hablando', { ic: 'voz' })}${BU.va ? '<span class="nota" id="va-ba" role="status">Grabando…</span>' : ''}</p>`),
  foto: (d) => (ES_TV ? '' : `${d.fotoU || (d.f && !d.sinF) ? `<span class="foto-ba"${d.fotoU ? '' : ` data-foto="${d.t}"`}>${d.fotoU ? `<img src="${d.fotoU}" alt="">` : ''}</span>` : ''}<p class="acciones">${boton('bu-foto', d.fotoU || (d.f && !d.sinF) ? 'Cambiar la foto' : 'Poner una foto', { ic: 'marco' })}${d.fotoU || (d.f && !d.sinF) ? boton('bu-sinfoto', 'Quitar la foto', { clase: 'leve' }) : ''}</p>`),
};
const zonaBa = (z) => { const n = $(`#${z}-ba`); if (n && BU.d) { n.innerHTML = ZONAS_BA[z](BU.d); colgarBa(n); } };
function formaNueva(d) {
  callarBa(); BU.d = d; const c = (n, t, p, m, v = '', x = 0) => `<label>${t}<input name="${n}" maxlength="${m}" value="${esc(v)}" placeholder="${p}" autocomplete="off"${x ? ' list="gente-ba"' : ''}></label>`;
  KU.abrirHoja(d.t ? 'Cambiar el recuerdo' : Number.isInteger(d.h) ? HILOS_BA[d.h] : 'Guardar un recuerdo', `<form data-f="baul" class="apilado forma-ba"><div id="cancion-ba">${ZONAS_BA.cancion(d)}</div><label>${d.de ? '¿Qué cuenta?' : '¿Qué te trae?'}<textarea name="x" rows="4" maxlength="2000" placeholder="Con lo primero que llegue basta">${esc(d.x || '')}</textarea></label><div id="voz-ba">${ZONAS_BA.voz(d)}</div><div class="tres-ba">${c('cu', '¿Cuándo?', '2009, a los 15, los 90', 60, d.cu || d.a || '')}${c('lu', '¿Dónde?', 'Un barrio, una cocina', 80, d.lu)}${c('co', '¿Con quién?', 'Nombre o apodo', 80, d.co)}</div><div id="foto-ba">${ZONAS_BA.foto(d)}</div>
  <label class="fila-ba"><input type="checkbox" name="q"${d.q ? ' checked' : ''}><span>Guardarlo aparte<small>No aparece solo: ni en el inicio ni cuando suena.</small></span></label>${c('de', '¿De quién es este recuerdo?', 'Déjalo vacío si es tuyo', 60, d.de, 1)}<datalist id="gente-ba">${personasBa().map((p) => `<option value="${esc(p)}">`).join('')}</datalist><button class="principal">Guardar</button></form>`); colgarBa($('#hoja'));
}
let relojBa = 0;
function pintarHallo(q, red = []) {
  const n = $('#hallo-ba'); if (!n) return; const ya = new Set(); BU.hallo = [...hallarMias(llave(q)).l.slice(0, 5).map((g) => ({ k: g.k, ti: g.titulo, ar: g.artista })), ...red].filter((x) => x.k && !ya.has(x.k) && ya.add(x.k)).slice(0, 8);
  const [ti, ar = ''] = q.split(/\s+[-–—]\s+/); const suya = analizar({ ti, ar, al: '', f: 'importe' }).obra; if (!ya.has(suya)) BU.hallo.push({ k: suya, ti, ar, cruda: 1 });
  n.innerHTML = `<ul class="opciones">${BU.hallo.map((x, i) => `<li><button type="button" data-a="bu-esta" data-i="${i}"><span>${x.cruda ? `Dejarla como «${esc(x.ti)}»` : esc(x.ti)}</span><small>${x.cruda && !x.ar ? 'Sin artista' : esc(x.ar)}</small></button></li>`).join('')}</ul>`;
}
export function buscarBaul(t) {
  if (t.id !== 'bu-busca') return false; const q = t.value.trim(); clearTimeout(relojBa); const turno = ++BU.red; if (q.length < 2) { $('#hallo-ba').innerHTML = ''; return true; } pintarHallo(q);
  if (S.ajustes.enLinea && !window.LM_ENLACE) relojBa = setTimeout(async () => { try { const r = await fetch(`https://itunes.apple.com/search?${new URLSearchParams({ term: q.replace(/\s+[-–—]\s+/, ' '), entity: 'song', limit: 8 })}`, { signal: AbortSignal.timeout(8000) }); const l = (await r.json()).results || []; if (turno === BU.red) pintarHallo(q, l.map((x) => ({ k: analizar({ ti: x.trackName, ar: x.artistName, al: '', f: 'importe' }).obra, ti: x.trackName, ar: x.artistName }))); } catch { /* sin red quedan las de la persona */ } }, 450); return true;
}
/** Guarda lo escrito. Si se le cambió la canción, el recuerdo se muda con ella. */
export async function guardarBaul(f) {
  const d = BU.d; if (!d) return undefined; if (BU.va) return KU.avisar('Todavía se está grabando. Toca Parar.'); if (!d.k) { const b = $('#bu-busca'); if (b?.value.trim().length > 1) { pintarHallo(b.value.trim()); Object.assign(d, BU.hallo[0]); } else { b?.focus(); return KU.avisar('Falta decir cuál canción.'); } }
  const nace = f.de?.trim() ? 0 : naceBa(); const t = d.t || Date.now(); const a = anioBa(f.cu, nace); const n = limpioBa({ t, x: f.x, cu: f.cu.trim() === String(a) ? '' : f.cu, a, lu: f.lu, co: f.co, de: f.de, q: f.q, f: d.fotoB || (d.f && !d.sinF), v: d.vozB || !d.sinV ? d.v : 0 }); if (!n) return KU.avisar('Escribe algo, cuéntalo o pon una foto.');
  try { if (d.fotoB) await db.guardar('varios', d.fotoB, fotoBa(t)); if (d.vozB) await db.guardar('varios', d.vozB, vozBa(t)); } catch { return KU.avisar('No queda espacio para guardarlo.'); }
  if (d.sinF && !d.fotoB) await db.borrar('varios', fotoBa(t)).catch(() => {}); if (d.sinV && !d.vozB) await db.borrar('varios', vozBa(t)).catch(() => {}); const u = BU.fotos.get(String(t)); if (u) { URL.revokeObjectURL(u); BU.fotos.delete(String(t)); } if (d.fotoU) URL.revokeObjectURL(d.fotoU);
  if (d.casa) quitarBa(d.casa, t); (S.ajustes.notas[d.casa && d.k === d.k0 ? d.casa : d.k] ||= []).push(n); if (!todasLasObras().has(d.k) && !gruposBib().mapa.has(d.k)) S.ajustes.nombresL[d.k] ||= [d.ti, d.ar]; if (Number.isInteger(d.h)) { S.ajustes.baul = { ya: [...new Set([...(S.ajustes.baul?.ya || []), d.h])] }; BU.i = -1; }
  if (n.de && !d.t) BU.de = n.de; BU.d = null; await guardarAjustes(); KU.cerrarHoja(); KU.pintar(); return KU.avisar(d.t ? 'Quedó cambiado.' : 'Guardado en el baúl.');
}
const quitarBa = (k, t) => { S.ajustes.notas[k] = (S.ajustes.notas[k] || []).filter((x) => x.t !== t); if (!S.ajustes.notas[k].length) delete S.ajustes.notas[k]; };
function abrirBa(t) {
  callarBa(); const n = hallaBa(t); if (!n) return; const s = nombreBa(n.k); BU.d = null; const cu = cuandoBa(n);
  KU.abrirHoja(s.ti, `<div class="abierto-ba">${n.f ? `<span class="foto-ba" data-foto="${n.t}"></span>` : ''}${n.de ? `<p class="nota">${esc(n.de)} lo recuerda así</p>` : ''}${n.x ? `<p class="dice-ba">${esc(n.x)}</p>` : ''}${cu ? `<p>${cu}</p>` : ''}<p class="nota">${s.ar ? `${esc(s.ar)} · ` : ''}Guardado el ${fechaLarga(n.t)}${n.q ? ' · aparte' : ''}</p><p class="acciones">${n.v ? boton('bu-voz', `Oír la voz (${reloj(n.v * 1000)})`, { ic: 'voz', clase: 'principal', d: { t } }) : ''}${boton('bu-pon', 'Oír la canción', { ic: 'play', clase: n.v ? '' : 'principal', d: { t } })}${ES_TV ? '' : boton('bu-postal', 'Mandarlo como postal', { ic: 'compartir', d: { t } })}${boton('bu-edita', 'Cambiar', { d: { t } })}${boton('bu-borra', 'Borrar', { clase: 'peligro', d: { t } })}</p></div>`); colgarBa($('#hoja'));
}
/** La postal para mandar: papel, estampilla y matasellos. */
async function postalBa(n) {
  const s = nombreBa(n.k); const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'); const tono = TONOS_BA[Math.floor(azarDe(`cosa${n.t}`)() * TONOS_BA.length)]; x.fillStyle = tono; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#FBF3E0'; x.fillRect(44, 44, 992, 1262); const foto = n.f && await db.leer('varios', fotoBa(n.t)).then((b) => b && createImageBitmap(b)).catch(() => null); let y = 330;
  if (foto) { const h = 560; const e = Math.max(992 / foto.width, h / foto.height); x.save(); x.beginPath(); x.rect(44, 44, 992, h); x.clip(); x.drawImage(foto, 540 - foto.width * e / 2, 44 + h / 2 - foto.height * e / 2, foto.width * e, foto.height * e); x.restore(); y = 700; }
  else { x.fillStyle = tono; x.fillRect(836, 92, 150, 180); x.fillStyle = '#FBF3E0'; for (let i = 0; i < 9; i++) for (const [px, py] of [[836 + i * 18.75, 92], [836 + i * 18.75, 272]]) { x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill(); } for (let i = 0; i < 11; i++) for (const px of [836, 986]) { x.beginPath(); x.arc(px, 92 + i * 18, 6, 0, 7); x.fill(); } x.beginPath(); x.ellipse(894, 218, 21, 16, -0.4, 0, 7); x.fill(); x.fillRect(908, 128, 8, 90); x.beginPath(); x.moveTo(916, 128); x.quadraticCurveTo(958, 148, 940, 190); x.quadraticCurveTo(946, 160, 916, 158); x.fill(); x.strokeStyle = '#2B2622'; x.lineWidth = 4; for (const r of [70, 46]) { x.beginPath(); x.arc(760, 200, r, 0, 7); x.stroke(); } x.fillStyle = '#2B2622'; x.textAlign = 'center'; x.font = '700 32px "LM Chivo",sans-serif'; x.fillText(String(n.a || new Date(n.t).getFullYear()), 760, 211); x.textAlign = 'left'; }
  const parrafo = (t, fuente, alto, tope) => { x.font = fuente; let l = ''; const r = []; for (const w of t.split(/\s+/)) { if (l && x.measureText(`${l} ${w}`).width > 880) { r.push(l); l = w; } else l = l ? `${l} ${w}` : w; } r.push(l); if (r.length > tope) { r.length = tope; r[tope - 1] += '…'; } for (const z of r) { x.fillText(z, 100, y); y += alto; } };
  x.fillStyle = '#2B2622'; if (n.x) parrafo(n.x, 'italic 500 50px "LM Rosario",Georgia,serif', 66, foto ? 6 : 11); const cu = [n.cu || n.a, n.lu, n.co && `con ${n.co}`].filter(Boolean).join(' · '); y += 16; x.fillStyle = tono; if (cu) parrafo(cu, '600 34px "LM Chivo",sans-serif', 46, 2);
  x.fillRect(100, 1140, 880, 4); y = 1204; x.fillStyle = '#2B2622'; parrafo(s.ti, '800 46px "LM Chivo",sans-serif', 50, 1); parrafo(s.ar || ' ', '500 34px "LM Chivo",sans-serif', 40, 1); return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
async function escribirBa() {
  const l = todosBa().filter((n) => (BU.de ? n.de === BU.de : !n.de) && n.x); if (!l.length) return KU.avisar('Primero escribe al menos un recuerdo.'); const cuerpo = JSON.stringify({ t: BU.de ? `${BU.de}: su vida en canciones` : 'Mi vida en canciones', p: textoBa(l, nombreBa) }); const b = await new Response(new Blob([cuerpo]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); let s = ''; for (const c of new Uint8Array(b)) s += String.fromCharCode(c);
  const k = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return k.length > 60000 ? KU.avisar('Son muchos para mandarlos de una vez.') : KU.hermana(`recuerdos/${k}`);
}

// ---- La copia ----
const enTexto = (b) => new Promise((ok, mal) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = () => mal(l.error); l.readAsDataURL(b); });
/** Las fotos y las voces, para la copia que se guarda a mano. */
export async function mediosBaul() { const r = {}; for (const n of todosBa()) for (const [q, si, llaveM] of [['f', n.f, fotoBa], ['v', n.v, vozBa]]) { if (!si) continue; const b = await db.leer('varios', llaveM(n.t)).catch(() => null); if (b) (r[n.t] ||= {})[q] = await enTexto(b).catch(() => ''); } return r; }
export async function traerMediosBa(m) {
  for (const [t, x] of Object.entries(m || {})) for (const [q, llaveM, tipo] of [['f', fotoBa, /^data:(image\/(?:jpeg|png|webp));base64,/], ['v', vozBa, /^data:(audio\/[\w.+-]+(?:;\s?codecs=[\w.,"+-]+)?);base64,/]]) { const c = /^\d+$/.test(t) && typeof x?.[q] === 'string' && tipo.exec(x[q]); if (!c) continue; try { const s = atob(x[q].slice(c[0].length)); await db.guardar('varios', new Blob([Uint8Array.from(s, (y) => y.charCodeAt(0))], { type: c[1] }), llaveM(t)); } catch { /* una foto dañada no detiene la copia */ } }
}

export function iniciarBaul(casa) {
  KU = casa; Object.assign(DEL_BAUL, { recuerdos: recuerdosBa, evoca: evocaBa }); const oirK = (ks) => KU.poner([...new Set(ks)].map(nombreBa)); return {
    'bu-abre': (d) => abrirBa(d.t), 'bu-de': (d) => { BU.de = d.p; KU.pintar(); }, 'bu-otro': () => { const antes = BU.i; while (BU.i === antes) BU.i = Math.floor(Math.random() * HILOS_BA.length); KU.pintar(); },
    'bu-nuevo': (d) => { const s = d.k ? nombreBa(d.k) : {}; formaNueva({ ...s, k0: s.k, de: d.k ? '' : BU.con || BU.de, ...(d.h ? { h: +d.h } : {}) }); }, 'bu-edita': (d) => { const n = hallaBa(d.t); if (n) formaNueva({ ...n, ...nombreBa(n.k), k0: n.k }); },
    'bu-borra': async (d) => { const n = hallaBa(d.t); if (!n) return; const antes = S.ajustes.notas[n.casa]; quitarBa(n.casa, n.t); await guardarAjustes(); KU.cerrarHoja(); KU.pintar(); KU.avisar('Recuerdo borrado.', async () => { S.ajustes.notas[n.casa] = antes; await guardarAjustes(); KU.pintar(); }); setTimeout(() => { if (!hallaBa(n.t)) db.borrar('varios', [fotoBa(n.t), vozBa(n.t)]).catch(() => {}); }, 20000); },
    'bu-esta': (d) => { Object.assign(BU.d, BU.hallo[+d.i]); zonaBa('cancion'); }, 'bu-cambia': () => { BU.d.k = ''; zonaBa('cancion'); $('#bu-busca')?.focus(); }, 'bu-graba': grabarBa, 'bu-sinvoz': () => { callarBa(); BU.d.vozB = null; BU.d.sinV = 1; zonaBa('voz'); },
    'bu-oye': async () => { const d = BU.d; const b = d.vozB || await db.leer('varios', vozBa(d.t)).catch(() => null); if (!b) return KU.avisar('Esa voz quedó en el otro equipo.'); sonarBa(b, () => zonaBa('voz')); return zonaBa('voz'); }, 'bu-voz': async (d) => { const b = await db.leer('varios', vozBa(d.t)).catch(() => null); return b ? sonarBa(b, () => {}) : KU.avisar('Esa voz quedó en el otro equipo.'); },
    'bu-foto': () => { const n = document.createElement('input'); n.type = 'file'; n.accept = 'image/*'; n.addEventListener('change', async () => { const d = BU.d; if (!n.files[0] || !d) return; try { d.fotoB = await achicarBa(n.files[0]); if (d.fotoU) URL.revokeObjectURL(d.fotoU); d.fotoU = URL.createObjectURL(d.fotoB); d.sinF = 0; zonaBa('foto'); } catch { KU.avisar('No pude abrir esa imagen.'); } }); n.click(); }, 'bu-sinfoto': () => { const d = BU.d; if (d.fotoU) URL.revokeObjectURL(d.fotoU); Object.assign(d, { fotoU: '', fotoB: null, sinF: 1 }); zonaBa('foto'); },
    'bu-pon': (d) => { const n = hallaBa(d.t); if (n) { KU.cerrarHoja(); oirK([n.k]); } }, 'bu-oir': () => oirK(decadasBa(todosBa().filter((n) => (BU.de ? n.de === BU.de : !n.de) && !n.q)).flatMap(([, l]) => l.map((n) => n.k))), 'bu-postal': async (d) => { const n = hallaBa(d.t); if (n) KU.entregar(await postalBa(n), `postal-${llave(nombreBa(n.k).ti).replace(/\s+/g, '-').slice(0, 40) || 'baul'}.png`); }, 'bu-escribir': escribirBa,
    'bu-con': () => { if (BU.con) { BU.con = ''; BU.de = ''; BU.i = -1; return KU.pintar(); } return KU.abrirHoja('Sentarse con alguien', `<p>Hazle una pregunta y deja que cuente. Puedes grabar su voz, con su permiso. Lo que diga queda en su propio lado del baúl.</p><form data-f="baul-con" class="apilado"><label>¿Con quién estás?<input name="x" maxlength="60" required placeholder="Mi abuela, don Julio" autocomplete="off"></label><button class="principal">Empezar</button></form>`); },
  };
}
export const sentarseBa = (x) => { const n = x.trim(); if (!n) return; Object.assign(BU, { con: n, de: personasBa().includes(n) ? n : '', i: -1 }); KU.cerrarHoja(); KU.pintar(); };
